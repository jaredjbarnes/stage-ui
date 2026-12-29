import { describe, expect, it } from "vitest";
import { cssItems, declarationOf, lastValue, normalSelector, topItems } from "../../testing/css_items";

// (stage-ui 0.4.0, rev 10, RANGE, D26) The look of RangeInput, read as text from css/base.css. Node,
// no DOM (happy-dom does not read the CSS files). STAGE-RANGE-09 (the range in use) is a browser check.
// STAGE-RANGE-07 is retired (rev 10 check: it read too wide, because an exclusion selector such as
// div.bare.ghost.bad:not(:has(> .rng)) names .rng). STAGE-RANGE-10 replaced it.
// STAGE-RANGE-10 is retired (D31, HALO: a bare range keeps the bare frame geometry). STAGE-RANGE-12
// replaces it.

// The last compound of a selector: the part after the last combinator outside parentheses.
function lastCompoundOf(selector: string): string {
  let depth = 0;
  let start = 0;

  for (let i = 0; i < selector.length; i++) {
    const char = selector[i] ?? "";

    if (char === "(") depth += 1;
    if (char === ")") depth -= 1;
    if (depth === 0 && /[\s>+~]/.test(char)) start = i + 1;
  }

  return selector.slice(start);
}

// A range rule: its last compound, outside parentheses, is .rng, .rg (with its pseudo parts) or .rv.
const isRangeRule = (selector: string) =>
  /\.(rng|rg|rv)(?![\w-])/.test(lastCompoundOf(selector).replace(/\([^()]*(\([^()]*\)[^()]*)*\)/g, ""));

describe("The range look (stage-ui 0.4.0, D26)", () => {
  it("STAGE-RANGE-12: a bare range has the frame geometry and a neutral look", () => {
    const items = cssItems().filter(({ selector }) => isRangeRule(selector));
    const backgrounds = items.map(({ selector, body }) => ({
      selector,
      background: /(?:^|[;\s])background(?:-color)?\s*:\s*([^;]+)/.exec(body)?.[1] ?? "",
    }));
    const fill = backgrounds.some(({ background }) => background.includes("var(--p)"));
    const track = backgrounds.some(({ background }) => background.includes("var(--line2)"));
    const thumb = backgrounds.some(({ selector, background }) => selector.includes("thumb") && background.includes("var(--p)"));
    const colours = items.filter(({ body }) => /var\(--(ai|ok|bad)\)/.test(body)).map(({ selector }) => selector);
    const ghostBad = cssItems()
      .map(({ selector }) => selector)
      .filter((selector) => selector.startsWith("div.bare.ghost.bad"));
    const exclusion = normalSelector(":not(:has(> .rng))");
    const top = topItems();
    const bare = "div.bare:has(> .rng)";
    const frameRules = cssItems().filter(({ selector }) => selector === normalSelector(bare));
    const ringInsets = cssItems()
      .filter(({ selector }) => selector.startsWith(normalSelector(bare)) && selector.includes("::after"))
      .filter(({ body }) => declarationOf(body, "inset") != null)
      .map(({ selector }) => selector);
    const border = `${lastValue(top, bare, "border") ?? ""} ${lastValue(top, bare, "border-color") ?? ""}`;
    const background = `${lastValue(top, bare, "background") ?? ""} ${lastValue(top, bare, "background-color") ?? ""}`;

    expect({ fill, track, thumb }).toEqual({ fill: true, track: true, thumb: true });
    expect(colours).toEqual([]);
    expect(ghostBad.length).toBeGreaterThan(0);
    expect(ghostBad.filter((selector) => !selector.includes(exclusion))).toEqual([]);
    expect(frameRules.length).toBeGreaterThan(0);
    expect(border).toContain("transparent");
    expect(background).toContain("transparent");
    expect(
      frameRules.flatMap(({ body }) =>
        ["height", "padding"].filter((name) => declarationOf(body, name) != null)
      )
    ).toEqual([]);
    expect(ringInsets).toEqual([]);
    expect(
      [".rng", "div.bare.sm > .rng", "div.bare.xs > .rng"].map((selector) => lastValue(top, selector, "--rg-thumb"))
    ).toEqual(["18px", "16px", "12px"]);
  });
});
