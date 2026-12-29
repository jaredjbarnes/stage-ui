import { describe, expect, it } from "vitest";
import { declarationOf, stageCssRules } from "../../testing/css_rules";

// (stage-ui 0.4.0, Revision 5) The BareField rules of css/base.css, read as text (happy-dom computes
// no layout). Node, no DOM.
// STAGE-BARE-11 is retired (D30: money draws no "$", so there is no prefix style).

// Each selector of the CSS, one item of each comma list, with its rule body.
function selectorItems(): { selector: string; body: string }[] {
  return stageCssRules().flatMap(({ selector, body }) =>
    selector.split(",").map((one) => ({ selector: one.trim().replace(/\s+/g, " "), body }))
  );
}

// The selectors that hold the class bare.
const bareItems = () => selectorItems().filter(({ selector }) => /\.bare(?![\w-])/.test(selector));

// The first compound selector: the part before the first space or ">".
const frameOf = (selector: string) => selector.split(/[\s>]/)[0] ?? "";

describe("The BareField CSS (Revision 5)", () => {
  it("STAGE-BARE-09: hand-written ib bare markup keeps the 0.3.0 look", () => {
    const items = bareItems();
    const other = items.filter(
      ({ selector }) => !selector.startsWith("div.bare") && selector !== ".ib.bare"
    );
    const alias = items.filter(({ selector }) => selector === ".ib.bare");

    expect(other.map(({ selector }) => selector)).toEqual([]);
    expect(alias.map(({ body }) => declarationOf(body, "border"))).toEqual(["0"]);
  });

  it("STAGE-BARE-10: a disabled bare frame has no hover change", () => {
    const live = bareItems().filter(({ selector }) => /:hover|:focus-within/.test(selector));
    const withoutOff = live.filter(({ selector }) => !frameOf(selector).includes(":not(.off)"));
    const offHover = selectorItems().filter(({ selector }) => selector === "div.bare.off:hover");

    expect(live.length).toBeGreaterThan(0);
    expect(withoutOff.map(({ selector }) => selector)).toEqual([]);
    expect(offHover).toEqual([]);
  });
});
