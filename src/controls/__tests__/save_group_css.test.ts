import { describe, expect, it } from "vitest";
import { type CssItem, cssItems, declarationOf, topItems } from "../../testing/css_items";

// (stage-ui 0.4.0, rev 11, SAVEGROUP, D28) Unsaved and dirty use no accent. Read as text from
// css/tokens.css and css/base.css. Node, no DOM (happy-dom does not read the CSS files).

// The last value of a declaration over the top items whose selector ends with `suffix`, or null.
function lastEndingWith(items: readonly CssItem[], suffix: string, name: string): string | null {
  let found: string | null = null;

  for (const { selector, body } of items) {
    if (selector.endsWith(suffix)) found = declarationOf(body, name) ?? found;
  }

  return found;
}

describe("Unsaved with no accent (stage-ui 0.4.0, D28)", () => {
  it("STAGE-SGROUP-16: unsaved and dirty use no accent", () => {
    const top = topItems();
    const accented = cssItems()
      .filter(({ selector }) => /\.(sgroup|shead)(?![\w-])|\.state\.unsaved|\.smark\.unsaved/.test(selector))
      .filter(({ body }) => /var\(--ai\)/.test(body))
      .map(({ selector }) => selector);
    const before = (name: string) => lastEndingWith(top, ".state.unsaved::before", name) ?? "";
    const dirtyBorder = [
      lastEndingWith(top, ".sgroup.dirty .scard", "border-color"),
      lastEndingWith(top, ".sgroup.dirty .scard", "border"),
    ].filter((value): value is string => value != null);
    const dot = (name: string) => lastEndingWith(top, ".smark.unsaved::before", name);

    expect(accented).toEqual([]);
    expect(lastEndingWith(top, ".state.unsaved", "color")).toBe("var(--muted)");
    expect(`${before("border")} ${before("border-color")}`).toContain("currentColor");
    expect(`${before("background")} ${before("background-color")}`).not.toMatch(/var\(--/);
    expect(dirtyBorder.filter((value) => !value.includes("var(--line2)"))).toEqual([]);
    expect({ width: dot("width"), radius: dot("border-radius"), background: dot("background") }).toEqual({
      width: "6px",
      radius: "50%",
      background: "var(--ink)",
    });
  });
});
