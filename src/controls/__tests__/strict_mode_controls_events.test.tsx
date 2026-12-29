// @vitest-environment happy-dom
import { StrictMode } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { OverlayContext } from "../../overlay/overlay_context";
import { OverlayStack } from "../../overlay/overlay_stack";
import { click, one, portal } from "../../testing/dom_mount";
import { mountRedrawable, unmountRedrawable } from "../../testing/dom_redraw";
import { DisclosureRow } from "../disclosure_row";
import { FieldRow } from "../field_row";
import type { SaveState } from "../save_state";
import { TextInput } from "../text_input";
import { TipButton } from "../tip_button";

// (stage-ui 0.4.0, D33) The library controls that make a presenter still work under StrictMode, where
// React runs each effect cleanup once and keeps the state. In happy-dom. Nothing waits on time.
// (C-UI040-08) STAGE-OWN-03 is P1 and a GUARD: it passes before D33 too, because Signal.dispose
// does not block a later set. The red gates of D33 are STAGE-OWN-04 and STAGE-GAL-01.

afterEach(unmountRedrawable);

const none = () => {};
const overlays = new OverlayStack();

const page = (save: SaveState) => (
  <StrictMode>
    <OverlayContext.Provider value={overlays}>
      <div id="row">
        <FieldRow label="Name" save={save}>
          {(id, describedBy) => <TextInput id={id} describedBy={describedBy} value="ada" onChange={none} />}
        </FieldRow>
      </div>
      <TipButton id="why" icon="info" label="Why" text="Because." tone="info" />
      <DisclosureRow label="Advanced">
        <span />
      </DisclosureRow>
    </OverlayContext.Provider>
  </StrictMode>
);

describe("Controls under StrictMode (stage-ui 0.4.0, D33)", () => {
  it("STAGE-OWN-03: the library controls work under StrictMode", () => {
    const { container, redraw } = mountRedrawable(page({ kind: "idle" }));

    redraw(page({ kind: "saving" }));
    const mark = one(container, "#row span.smark");

    click(one<HTMLButtonElement>(container, "button#why"));
    const tip = portal()?.querySelector('[role="dialog"][aria-label="Why"]') ?? null;
    const head = one<HTMLButtonElement>(container, "button.disc-btn");

    click(head);

    expect(mark.classList.contains("busy")).toBe(true);
    expect(tip).not.toBeNull();
    expect(head.getAttribute("aria-expanded")).toBe("true");
  });
});
