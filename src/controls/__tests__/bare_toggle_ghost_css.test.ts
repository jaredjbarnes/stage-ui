import { describe, expect, it } from "vitest";
import { cssItems, normalSelector } from "../../testing/css_items";

// (stage-ui 0.4.0, review part c, BUG-C04, D23) The ghost rules of a bare field, read as text from
// css/base.css. Node, no DOM (happy-dom does not read the CSS files).

const GUARDS = [":not(:has(> .tk))", ":not(:has(> .sw))"].map(normalSelector);

describe("The ghost rules and a bare toggle (stage-ui 0.4.0, D23)", () => {
  it("STAGE-BTOG-03: the ghost rules do not reach a bare toggle", () => {
    const selectors = cssItems().map(({ selector }) => selector);
    const bad = selectors.filter((selector) => selector.startsWith("div.bare.ghost.bad"));
    const focus = selectors.filter(
      (selector) => selector.startsWith("div.bare.ghost:not(.off)") && selector.includes(":focus-within")
    );
    const unguarded = [...bad, ...focus].filter((selector) => !GUARDS.every((guard) => selector.includes(guard)));

    expect(bad.length).toBeGreaterThan(0);
    expect(focus.length).toBeGreaterThan(0);
    expect(unguarded).toEqual([]);
  });
});
