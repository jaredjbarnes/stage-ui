import { describe, expect, it } from "vitest";
import { declarationOf, lastValue, reducedItems, topItems } from "../../testing/css_items";

// (stage-ui 0.4.0, rev 7) The tooltip and the save mark, read as text from css/base.css. Node, no
// DOM (happy-dom does not read the CSS files).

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

  it("STAGE-SAVE-07: reduced motion", () => {
    const top = topItems();
    const reduced = reducedItems();
    const check = lastValue(top, ".smark.done svg", "transition") ?? "";

    expect(lastValue(top, ".smark", "width") ?? lastValue(top, ".smark", "min-width")).toBe("20px");
    expect(check).toMatch(/opacity 0\.2s/);
    expect(check).toMatch(/transform 0\.2s/);
    expect(lastValue(reduced, ".smark.done svg", "transition")).toBe("none");
    expect(lastValue(reduced, ".smark .spin", "animation")).toBe("none");
  });
});
