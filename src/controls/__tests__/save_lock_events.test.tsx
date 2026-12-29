// @vitest-environment happy-dom
import { act, type ReactElement } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { OverlayContext } from "../../overlay/overlay_context";
import { OverlayStack } from "../../overlay/overlay_stack";
import { click, focusOn, mount, one, unmountAll } from "../../testing/dom_mount";
import { mountRedrawable, unmountRedrawable } from "../../testing/dom_redraw";
import { FieldRow } from "../field_row";
import { SaveGroup } from "../save_group";
import type { SaveState } from "../save_state";
import { SelectRow } from "../select_row";
import { Switch } from "../switch";
import { TextInput } from "../text_input";
import { Tick } from "../tick";

// (stage-ui 0.4.0, rev 10, SAVE-LOCK, D25) A control takes no change while its row saves, but it is
// not disabled: the focus and the Tab order stay. In happy-dom. Nothing waits on time.

afterEach(() => {
  unmountAll();
  unmountRedrawable();
});

const none = () => {};
const overlays = new OverlayStack();
const failed: SaveState = { kind: "failed", reason: "Offline", onRetry: none };
const inOverlay = (element: ReactElement) => <OverlayContext.Provider value={overlays}>{element}</OverlayContext.Provider>;

// A keydown on a target; true when a handler called preventDefault.
function keyPrevented(target: Element, name: string): boolean {
  let prevented = false;

  act(() => {
    prevented = !target.dispatchEvent(new KeyboardEvent("keydown", { key: name, bubbles: true, cancelable: true }));
  });

  return prevented;
}

const lockOf = (input: HTMLElement) => ({
  readOnly: (input as HTMLInputElement).readOnly,
  busy: input.getAttribute("aria-busy"),
  ariaDisabled: input.getAttribute("aria-disabled"),
  disabled: (input as HTMLInputElement).disabled,
});

describe("The save lock (stage-ui 0.4.0, D25)", () => {
  it("STAGE-SAVE-32: a text field cannot change while it saves, and keeps the focus", () => {
    const nameRow = (save: SaveState) =>
      inOverlay(
        <FieldRow label="Name" save={save}>
          {(id, describedBy) => <TextInput id={id} describedBy={describedBy} value="Ada" onChange={none} />}
        </FieldRow>
      );
    const { container, redraw } = mountRedrawable(nameRow({ kind: "idle" }));
    const input = one<HTMLInputElement>(container, "input");

    focusOn(input);
    redraw(nameRow({ kind: "saving" }));
    const saving = { ...lockOf(input), focused: document.activeElement === input };

    redraw(nameRow(failed));
    const after = lockOf(input);

    expect(saving).toMatchObject({ readOnly: true, busy: "true", disabled: false, focused: true });
    expect({ readOnly: after.readOnly, busy: after.busy }).toEqual({ readOnly: false, busy: null });
  });

  it("STAGE-SAVE-33: a choice cannot change while it saves", () => {
    const seen: string[] = [];
    const container = mount(
      inOverlay(
        <>
          <SelectRow
            label="Effort"
            value="low"
            options={[
              { key: "low", label: "Low" },
              { key: "high", label: "High" },
            ]}
            onChange={(key) => seen.push(`change ${key}`)}
            save={{ kind: "saving" }}
          />
          <Tick label="Mute" checked={false} onToggle={() => seen.push("toggle")} save={{ kind: "saving" }} />
        </>
      )
    );
    const select = one<HTMLSelectElement>(container, "select");
    const tick = one<HTMLInputElement>(container, "label.fr.tick input");

    act(() => {
      select.value = "high";
      select.dispatchEvent(new Event("change", { bubbles: true }));
    });
    const arrowDown = keyPrevented(select, "ArrowDown");
    const tab = keyPrevented(select, "Tab");

    click(tick);

    expect(seen).toEqual([]);
    expect([select, tick].map((input) => ({ ariaDisabled: input.getAttribute("aria-disabled"), disabled: input.disabled }))).toEqual([
      { ariaDisabled: "true", disabled: false },
      { ariaDisabled: "true", disabled: false },
    ]);
    expect({ arrowDown, tab }).toEqual({ arrowDown: true, tab: false });
  });

  it("STAGE-SAVE-34: every member is locked while the group saves", () => {
    const group = (save: SaveState) =>
      inOverlay(
        <SaveGroup title="When" changedCount={0} invalidCount={0} save={save} onCommit={none} onRevert={none}>
          <FieldRow label="Time">
            {(id, describedBy) => <TextInput id={id} describedBy={describedBy} value="9:00" onChange={none} />}
          </FieldRow>
          <Switch label="All day" on={false} onToggle={none} />
        </SaveGroup>
      );
    const { container, redraw } = mountRedrawable(group({ kind: "saving" }));
    const text = one<HTMLInputElement>(container, "div.fr input");
    const toggle = one<HTMLInputElement>(container, 'input[role="switch"]');
    const read = () => ({ readOnly: text.readOnly, switchAriaDisabled: toggle.getAttribute("aria-disabled") === "true" });
    const saving = read();

    redraw(group(failed));

    expect(saving).toEqual({ readOnly: true, switchAriaDisabled: true });
    expect(read()).toEqual({ readOnly: false, switchAriaDisabled: false });
  });
});
