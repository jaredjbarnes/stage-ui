import { describe, expect, it } from "vitest";
import { cssItems, declarationOf, lastValue, reducedItems, topItems } from "../../testing/css_items";

// (stage-ui 0.4.0, rev 6, ACCORDION) Only the chevron moves, read as text from css/base.css. Node,
// no DOM.

describe("The motion of a disclosure (stage-ui 0.4.0)", () => {
  it("STAGE-ACC-07: only the chevron moves", () => {
    const top = topItems();
    const reducedChev = reducedItems().filter(({ selector }) => /\.disc-chev$/.test(selector));
    // The rules of the disclosure parts that animate a height.
    const heights = cssItems()
      .filter(({ selector }) => /disc|dsec|fsub/.test(selector))
      .filter(({ body }) =>
        ["transition", "transition-property", "animation"].some((name) =>
          /height/.test(declarationOf(body, name) ?? "")
        )
      )
      .map(({ selector }) => selector);

    expect(lastValue(top, ".open .disc-chev", "transform")).toBe("rotate(90deg)");
    expect(lastValue(top, ".disc-chev", "transition") ?? "").toMatch(/transform 0\.16s/);
    expect(reducedChev.map(({ body }) => declarationOf(body, "transition"))).toContain("none");
    expect(heights).toEqual([]);
  });
});
