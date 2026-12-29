import { describe, expect, it } from "vitest";
import { cssItems, lastValue, topItems } from "../../testing/css_items";

// (stage-ui 0.4.0, rev 10, RANGE, D26) The look of RangeInput, read as text from css/base.css. Node,
// no DOM (happy-dom does not read the CSS files). STAGE-RANGE-09 (the range in use) is a browser check.

const isRange = (selector: string) => /\.(rng|rg)(?![\w-])/.test(selector);

describe("The range look (stage-ui 0.4.0, D26)", () => {
  it("STAGE-RANGE-07: the range look is neutral and sized", () => {
    const items = cssItems().filter(({ selector }) => isRange(selector));
    const backgrounds = items.map(({ selector, body }) => ({
      selector,
      background: /(?:^|[;\s])background(?:-color)?\s*:\s*([^;]+)/.exec(body)?.[1] ?? "",
    }));
    const fill = backgrounds.some(({ background }) => background.includes("var(--p)"));
    const track = backgrounds.some(({ background }) => background.includes("var(--line2)"));
    const thumb = backgrounds.some(({ selector, background }) => selector.includes("thumb") && background.includes("var(--p)"));
    const colours = items.filter(({ body }) => /var\(--(ai|ok|bad)\)/.test(body)).map(({ selector }) => selector);
    const top = topItems();
    const bare = "div.bare:has(> .rng)";
    const border = `${lastValue(top, bare, "border") ?? ""} ${lastValue(top, bare, "border-color") ?? ""}`;

    expect({ fill, track, thumb }).toEqual({ fill: true, track: true, thumb: true });
    expect(colours).toEqual([]);
    expect({ height: lastValue(top, bare, "height"), padding: lastValue(top, bare, "padding") }).toEqual({
      height: "auto",
      padding: "0",
    });
    expect(border).toContain("transparent");
    expect(
      [".rng", "div.bare.sm > .rng", "div.bare.xs > .rng"].map((selector) => lastValue(top, selector, "--rg-thumb"))
    ).toEqual(["18px", "16px", "12px"]);
  });
});
