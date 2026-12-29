import { describe, expect, it } from "vitest";
import {
  type CssItem,
  declarationOf,
  lastValue,
  reducedItems,
  topItems,
} from "../../testing/css_items";

// (stage-ui 0.4.0, rev 6, PRESS) The press of a Button, read as text from css/tokens.css and
// css/base.css (happy-dom computes no :active and no layout). Node, no DOM.

const TRIGGERS = [":active", "[data-pressed]"] as const;
const isPress = (selector: string) => TRIGGERS.some((trigger) => selector.includes(trigger));

// The press items of the primary (.btn.primary and the legacy .btn.p).
const primaryPress = (items: readonly CssItem[]) =>
  items.filter(({ selector }) => /^\.btn\.(primary|p)(?![\w-])/.test(selector) && isPress(selector));

// The press items of every Button (.btn with no kind class).
const quietPress = (items: readonly CssItem[]) =>
  items.filter(({ selector }) => /^\.btn(?![\w.-])/.test(selector) && isPress(selector));

// The press items that miss a guard.
const unguarded = (items: readonly CssItem[]) =>
  items
    .filter(
      ({ selector }) =>
        !selector.includes(":not(:disabled)") || !selector.includes(':not([aria-busy="true"])')
    )
    .map(({ selector }) => selector);

// Each base and trigger with no press item.
function missing(items: readonly CssItem[], bases: readonly string[]): string[] {
  return bases.flatMap((base) =>
    TRIGGERS.filter(
      (trigger) =>
        !items.some(
          ({ selector }) => new RegExp(`^${base.replace(/\./g, "\\.")}(?![\\w-])`).test(selector) && selector.includes(trigger)
        )
    ).map((trigger) => `${base}${trigger}`)
  );
}

// The last value of a declaration over the bodies of these items, in file order.
function valueIn(items: readonly CssItem[], name: string): string | null {
  let found: string | null = null;

  for (const { body } of items) found = declarationOf(body, name) ?? found;

  return found;
}

const fillOf = (items: readonly CssItem[]) =>
  valueIn(items, "background") ?? valueIn(items, "background-color");

describe("The press of a Button (stage-ui 0.4.0)", () => {
  it("STAGE-PRESS-01: the primary press darkens, sinks and has an inset shadow", () => {
    const items = primaryPress(topItems());

    expect(missing(items, [".btn.primary", ".btn.p"])).toEqual([]);
    expect(unguarded(items)).toEqual([]);
    expect(fillOf(items)).toBe("var(--p-press)");
    expect(valueIn(items, "transform")).toBe("scale(0.96)");
    expect(valueIn(items, "box-shadow") ?? "").toContain("inset");
    expect(lastValue(topItems(), ":root", "--p-press")).toBe("#c4c8cf");
  });

  it("STAGE-PRESS-02: the quiet press of secondary, ghost and danger", () => {
    const items = quietPress(topItems());
    const shadow = valueIn(items, "box-shadow");

    expect(missing(items, [".btn"])).toEqual([]);
    expect(unguarded(items)).toEqual([]);
    expect(fillOf(items)).toBe("var(--raise2)");
    expect(valueIn(items, "transform")).toBe("scale(0.98)");
    expect(shadow == null || shadow === "none").toBe(true);
  });

  it("STAGE-PRESS-03: the press goes in fast and springs back", () => {
    const transition = lastValue(topItems(), ".btn", "transition") ?? "";
    const presses = [...primaryPress(topItems()), ...quietPress(topItems())];
    const slow = presses
      .filter(({ body }) => declarationOf(body, "transition-duration") !== "0.06s")
      .map(({ selector }) => selector);

    expect(transition).toMatch(/transform 0\.16s var\(--ease\)/);
    expect(transition).toMatch(/background-color 0\.16s var\(--ease\)/);
    expect(transition).toMatch(/box-shadow 0\.16s var\(--ease\)/);
    expect(presses.length).toBeGreaterThan(0);
    expect(slow).toEqual([]);
  });

  it("STAGE-PRESS-04: reduced motion keeps the press with no movement", () => {
    const reduced = reducedItems();
    const moving = [...primaryPress(topItems()), ...quietPress(topItems())].filter(
      ({ body }) => declarationOf(body, "transform") != null
    );
    // Each press that moves at the top level has its own reduced rule (the same selector, so the
    // same weight) with transform none.
    const stillMoving = moving
      .map(({ selector }) => selector)
      .filter((selector) => !/^none(\s*!important)?$/.test(lastValue(reduced, selector, "transform") ?? ""));
    const reducedPresses = reduced.filter(({ selector }) => isPress(selector));

    expect(lastValue(reduced, ".btn", "transition") ?? "").toMatch(/^none(\s*!important)?$/);
    expect(moving.length).toBeGreaterThan(0);
    expect(stillMoving).toEqual([]);
    expect(
      reducedPresses.filter(
        ({ body }) =>
          declarationOf(body, "background") != null ||
          declarationOf(body, "background-color") != null ||
          declarationOf(body, "box-shadow") != null
      )
    ).toEqual([]);
  });

  it("STAGE-PRESS-05: the old :active rules are gone", () => {
    const old = topItems().filter(
      ({ selector, body }) =>
        selector === ".btn.primary:active:not(:disabled)" && declarationOf(body, "background") === "var(--p)"
    );

    expect(old).toEqual([]);
  });
});
