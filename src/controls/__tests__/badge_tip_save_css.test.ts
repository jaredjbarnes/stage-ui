import { describe, expect, it } from "vitest";
import { declarationOf, lastValue, topItems } from "../../testing/css_items";

// (stage-ui 0.4.0, rev 7) The tooltip and the save mark, read as text from css/base.css. Node, no
// DOM (happy-dom does not read the CSS files).
// STAGE-SAVE-01, -02 and -07 are retired (Revision 8). SAVE-01 and SAVE-02 were in
// save_mark_events.test.tsx, which is removed; SAVE-07 was here. Their successors (SAVE-09, -10,
// -12, -13, -14) are held until Jared rules on the look of the save states.

describe("The CSS of the tooltip and the save mark (stage-ui 0.4.0)", () => {
  it("STAGE-TIP-02: the tooltip CSS", () => {
    const top = topItems();
    const show = [".has-tip:hover .tip", ".has-tip:focus-visible .tip"].map((selector) => ({
      selector,
      opacity: lastValue(top, selector, "opacity"),
      delay: lastValue(top, selector, "transition-delay"),
    }));
    const hidden = top.filter(
      ({ selector, body }) =>
        selector.includes("[data-tip-hidden]") && /\.tip$/.test(selector) && declarationOf(body, "opacity") === "0"
    );

    expect({
      opacity: lastValue(top, ".tip", "opacity"),
      events: lastValue(top, ".tip", "pointer-events"),
    }).toEqual({ opacity: "0", events: "none" });
    expect(show).toEqual([
      { selector: ".has-tip:hover .tip", opacity: "1", delay: "0.4s" },
      { selector: ".has-tip:focus-visible .tip", opacity: "1", delay: "0.4s" },
    ]);
    expect(hidden.length).toBeGreaterThan(0);
  });
});
