// @vitest-environment happy-dom
import { act } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { OverlayContext } from "../../overlay/overlay_context";
import { OverlayStack } from "../../overlay/overlay_stack";
import { click, mount, one, portal, unmountAll } from "../../testing/dom_mount";
import { FieldRow } from "../field_row";
import type { SaveState } from "../save_state";
import { TextInput } from "../text_input";

// (stage-ui 0.4.0, fix batch, BUG-03 and S-01) A press that the frame must leave to the browser: a
// press in a portaled popover of the field, and a touch press. In happy-dom. Nothing waits on time.

afterEach(unmountAll);

const none = () => {};

// A pointerdown; true when nothing called preventDefault.
function pointerDown(target: Element, pointerType: "mouse" | "touch"): boolean {
  let notPrevented = true;

  act(() => {
    notPrevented = target.dispatchEvent(
      new PointerEvent("pointerdown", { bubbles: true, cancelable: true, button: 0, pointerType })
    );
  });

  return notPrevented;
}

describe("Presses that the frame leaves native (stage-ui 0.4.0, fix batch)", () => {
  it("STAGE-SELALL-11: a press in a field popover is native", () => {
    const retries: string[] = [];
    const failed: SaveState = { kind: "failed", reason: "Offline", onRetry: () => retries.push("retry") };
    const container = mount(
      <OverlayContext.Provider value={new OverlayStack()}>
        <FieldRow label="Name" save={failed}>
          {(id, describedBy) => <TextInput id={id} describedBy={describedBy} value="hello" onChange={none} />}
        </FieldRow>
      </OverlayContext.Provider>
    );
    const input = one<HTMLInputElement>(container, "input");

    click(one<HTMLButtonElement>(container, "button.ferr"));
    const retry = [...(portal()?.querySelectorAll("button") ?? [])].find((button) => button.textContent?.trim() === "Retry");

    if (retry == null) throw new Error("no Retry in the open tip");
    const notPrevented = pointerDown(retry, "mouse");
    const inputFocused = document.activeElement === input;

    click(retry);

    expect(notPrevented).toBe(true);
    expect(inputFocused).toBe(false);
    expect(retries).toEqual(["retry"]);
  });

  it("STAGE-SELALL-12: a touch press on a row is native", () => {
    const container = mount(
      <OverlayContext.Provider value={new OverlayStack()}>
        <FieldRow label="Name">
          {(id, describedBy) => <TextInput id={id} describedBy={describedBy} value="hello" onChange={none} />}
        </FieldRow>
      </OverlayContext.Provider>
    );
    const input = one<HTMLInputElement>(container, "input");
    const label = one(container, "label");

    const notPrevented = pointerDown(label, "touch");

    expect(notPrevented).toBe(true);
    expect(document.activeElement === input).toBe(false);
  });
});
