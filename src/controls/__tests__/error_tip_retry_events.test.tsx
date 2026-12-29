// @vitest-environment happy-dom
import { useState } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { OverlayContext } from "../../overlay/overlay_context";
import { OverlayStack } from "../../overlay/overlay_stack";
import { click, focusOn, mount, one, portal, unmountAll } from "../../testing/dom_mount";
import { FieldRow } from "../field_row";
import type { SaveState } from "../save_state";
import { TextInput } from "../text_input";

// (stage-ui 0.4.0, review part c, BUG-C03, D23) A keyboard Retry in the ErrorTip of a failed save.
// The app sets "saving" on retry, so the disc (the popover anchor) goes away. In happy-dom. A
// browser turns Enter on a button into a click; happy-dom does not, so "Enter" is a click here.
// Nothing waits on time.

afterEach(unmountAll);

const none = () => {};

// A FieldRow "Name" whose app sets saving when the person asks for a retry.
function RetryRow({ retries, overlays }: { retries: string[]; overlays: OverlayStack }) {
  const [save, setSave] = useState<SaveState>({
    kind: "failed",
    reason: "Offline",
    onRetry: () => {
      retries.push("retry");
      setSave({ kind: "saving" });
    },
  });

  return (
    <OverlayContext.Provider value={overlays}>
      <FieldRow label="Name" save={save}>
        {(id, describedBy) => <TextInput id={id} describedBy={describedBy} value="ada" onChange={none} />}
      </FieldRow>
    </OverlayContext.Provider>
  );
}

describe("Retry in an ErrorTip (stage-ui 0.4.0, D23)", () => {
  it("STAGE-SAVE-25: a keyboard Retry keeps the focus in the row", () => {
    const retries: string[] = [];
    const container = mount(<RetryRow retries={retries} overlays={new OverlayStack()} />);
    const input = one<HTMLInputElement>(container, "input");
    const disc = one<HTMLButtonElement>(container, "button.ferr");

    focusOn(disc);
    click(disc);
    const retry = [...(portal()?.querySelectorAll<HTMLButtonElement>('[role="dialog"] button') ?? [])].find(
      (button) => button.textContent?.trim() === "Retry"
    );

    expect(retry).toBeDefined();
    focusOn(retry as HTMLButtonElement);
    click(retry as HTMLButtonElement);

    expect(retries).toEqual(["retry"]);
    expect(document.activeElement).toBe(input);
  });
});
