import { describe, expect, it } from "vitest";
import { lastValue, topItems } from "../../testing/css_items";

// (stage-ui 0.4.0, fix batch job 3, MONEY, D20) The "$" prefix of a money TextInput, read as text
// from css/base.css. Node, no DOM (happy-dom does not read the CSS files).
// STAGE-MONEY-02 (the money rows in use) is a browser check.

describe("The money prefix (stage-ui 0.4.0, D20)", () => {
  it("STAGE-MONEY-01: in a row the dollar sign hugs the value", () => {
    const top = topItems();
    const read = (selector: string, names: readonly string[]) =>
      Object.fromEntries(names.map((name) => [name, lastValue(top, selector, name)]));

    expect(read(".fr .pre", ["margin-left", "margin-right"])).toEqual({
      "margin-left": "auto",
      "margin-right": "4px",
    });
    expect(read(".fr .pre + input.ti", ["flex", "field-sizing", "min-width"])).toEqual({
      flex: "0 1 auto",
      "field-sizing": "content",
      "min-width": "2ch",
    });
    expect(lastValue(top, "div.bare .pre", "margin-left")).not.toBe("auto");
    expect(lastValue(top, "div.bare > .ti", "flex")).toBe("1");
  });
});
