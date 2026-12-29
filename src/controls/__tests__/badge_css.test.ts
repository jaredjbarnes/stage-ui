import { describe, expect, it } from "vitest";
import { cssItems, declarationOf, lastValue, topItems } from "../../testing/css_items";

// (stage-ui 0.4.0, BADGE-WHITE, D22) The colours of Badge, read as text from css/base.css. Node, no
// DOM (happy-dom does not read the CSS files). STAGE-BADGE-05 (the badge in use) is a browser check.

const COLOUR_PROPERTIES = ["background", "background-color", "color"];

describe("The badge colours (stage-ui 0.4.0, D22)", () => {
  it("STAGE-BADGE-04: a badge is white by default; colour is opt in", () => {
    const top = topItems();
    // Each other rule of a badge (not .badge and not .badge.attn) that sets a colour token.
    const others = cssItems()
      .filter(({ selector }) => /^\.badge(?![\w-])/.test(selector))
      .filter(({ selector, media }) => media != null || (selector !== ".badge" && selector !== ".badge.attn"))
      .flatMap(({ selector, body }) =>
        COLOUR_PROPERTIES.filter((name) => /var\(--/.test(declarationOf(body, name) ?? "")).map(
          (name) => `${selector}: ${name}`
        )
      );

    expect({
      background: lastValue(top, ".badge", "background"),
      color: lastValue(top, ".badge", "color"),
    }).toEqual({ background: "var(--p)", color: "var(--onp)" });
    expect(lastValue(top, ".badge.attn", "background")).toBe("var(--ai)");
    expect(others).toEqual([]);
  });
});
