// @vitest-environment happy-dom
import { afterEach, describe, expect, it } from "vitest";
import { OverlayContext } from "../../overlay/overlay_context";
import { OverlayStack } from "../../overlay/overlay_stack";
import { mountRedrawable, unmountRedrawable } from "../../testing/dom_redraw";
import { FieldRow } from "../field_row";
import type { SaveState } from "../save_state";
import { TextInput } from "../text_input";

// (stage-ui 0.4.0, review part c, S-C01, D23) The view half of the entry number: each entry draws a
// new span.sword, so its entry animation always plays. A saving while busy keeps the same node. In
// happy-dom there is no CSS, so each entry ends at once. The test compares node identity across
// renders. Nothing waits on time.

afterEach(unmountRedrawable);

const none = () => {};
const overlays = new OverlayStack();

const nameRow = (save: SaveState) => (
  <OverlayContext.Provider value={overlays}>
    <FieldRow label="Name" save={save}>
      {(id, describedBy) => <TextInput id={id} describedBy={describedBy} value="ada" onChange={none} />}
    </FieldRow>
  </OverlayContext.Provider>
);

describe("The Saving word of each entry (stage-ui 0.4.0, D23)", () => {
  it("STAGE-SAVE-28: each entry draws a new Saving word", () => {
    const { container, redraw } = mountRedrawable(nameRow({ kind: "saving" }));
    const word = () => container.querySelector("span.smark > span.sword");
    const a = word();

    redraw(nameRow({ kind: "saving" }));
    const b = word();

    redraw(nameRow({ kind: "saved" }));
    redraw(nameRow({ kind: "saving" }));
    const c = word();

    expect(a).not.toBeNull();
    expect(b).toBe(a);
    expect(c).not.toBe(a);
    expect(c?.textContent).toBe("Saving");
  });
});
