import { describe, expect, it } from "vitest";
import { cssItems, declarationOf } from "../../testing/css_items";

// (stage-ui 0.4.0, D30, Jared: "I don't want start adornments yet") No prefix CSS is left. Read as
// text from css/tokens.css and css/base.css. Node, no DOM (happy-dom does not read the CSS files).
// STAGE-MONEY-01 and STAGE-MONEY-02 are retired (D30 drops D20: there is no "$" to place).

describe("No prefix CSS (stage-ui 0.4.0, D30)", () => {
  it("STAGE-MONEY-04: no prefix CSS is left", () => {
    const items = cssItems();
    const prefixes = items.filter(({ selector }) => /\.pre(?![\w-])/.test(selector)).map(({ selector }) => selector);
    const sized = items
      .filter(({ selector }) => /^\.fr(?![\w-]).*\binput\.ti(?![\w-])/.test(selector))
      .filter(({ body }) => declarationOf(body, "field-sizing") != null)
      .map(({ selector }) => selector);

    expect(prefixes).toEqual([]);
    expect(sized).toEqual([]);
  });
});
