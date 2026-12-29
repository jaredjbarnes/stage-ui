import { describe, expect, it } from "vitest";
import { type CssItem, cssItems, declarationOf, lastValue, topItems } from "../../testing/css_items";

// (stage-ui 0.4.0, fix batch) The CSS of the review fixes, read as text from css/tokens.css and
// css/base.css. Node, no DOM (happy-dom does not read the CSS files).
// STAGE-TIP-02 is retired (review part b, BUG-01: the tip class is btip). STAGE-TIP-06 replaces it.

// The last value of a declaration over the bodies of these items, in file order.
function valueIn(items: readonly CssItem[], name: string): string | null {
  let found: string | null = null;

  for (const { body } of items) found = declarationOf(body, name) ?? found;

  return found;
}

const isPress = (selector: string) => selector.includes(":active") || selector.includes("[data-pressed]");

describe("The CSS of the fix batch (stage-ui 0.4.0)", () => {
  it("STAGE-TIP-06: the tip CSS uses .btip only", () => {
    const top = topItems();
    const hiding = top
      .filter(
        ({ selector, body }) =>
          /tip(?![\w-])/.test(selector) &&
          declarationOf(body, "opacity") === "0" &&
          declarationOf(body, "pointer-events") === "none"
      )
      .map(({ selector }) => selector);

    expect(hiding.length).toBeGreaterThan(0);
    expect(hiding.filter((selector) => !selector.includes(".btip"))).toEqual([]);
    expect(
      [".has-tip:hover .btip", ".has-tip:focus-visible .btip"].map((selector) => ({
        opacity: lastValue(top, selector, "opacity"),
        delay: lastValue(top, selector, "transition-delay"),
      }))
    ).toEqual([
      { opacity: "1", delay: "0.4s" },
      { opacity: "1", delay: "0.4s" },
    ]);
  });

  it("STAGE-PRESS-08: the press keeps the label steady", () => {
    const top = topItems();
    const presses = top.filter(({ selector }) => /^\.btn(?![\w-])/.test(selector) && isPress(selector));
    const changes = presses.flatMap(({ selector, body }) =>
      ["padding", "border", "border-width", "font-weight", "letter-spacing"]
        .filter((name) => declarationOf(body, name) != null)
        .map((name) => `${selector}: ${name}`)
    );

    expect({
      backface: lastValue(top, ".btn", "backface-visibility"),
      smoothing: lastValue(top, ".btn", "-webkit-font-smoothing"),
    }).toEqual({ backface: "hidden", smoothing: "antialiased" });
    // (C-UI040-06) The press rules carry the two guards of STAGE-PRESS-02, so ".btn:active" and
    // ".btn[data-pressed]" of the scenario name the guarded press rules.
    const guards = ':not(:disabled):not([aria-busy="true"])';
    expect(
      [".btn:hover:not(:disabled)", ".btn:focus-visible", `.btn:active${guards}`, `.btn[data-pressed]${guards}`].map(
        (selector) => lastValue(top, selector, "will-change")
      )
    ).toEqual(["transform", "transform", "transform", "transform"]);
    expect(presses.length).toBeGreaterThan(0);
    expect(changes).toEqual([]);
  });

  it("STAGE-SWATCH-01: swatches fit their frame at every size", () => {
    const top = topItems();
    const sized = (frame: string) =>
      valueIn(
        top.filter(({ selector }) => selector.startsWith(frame) && /\.swatch$/.test(selector)),
        "width"
      );
    const chosen = lastValue(top, '.swatch[aria-checked="true"]', "box-shadow") ?? "";
    // No frame ring: a ::after rule of the swatches frame that hides it, or a ring selector that
    // leaves the swatches frame out.
    const hiddenRing = cssItems().some(
      ({ selector, body }) =>
        selector.startsWith("div.bare:has( > .swatches)") &&
        selector.includes("::after") &&
        (declarationOf(body, "display") === "none" || declarationOf(body, "content") === "none")
    );
    const excluded = cssItems()
      .filter(({ selector }) => selector.startsWith(".ring-in-within") && selector.includes("::after"))
      .every(({ selector }) => selector.includes(".swatches"));

    expect(chosen.startsWith("inset")).toBe(true);
    expect(chosen.split(",").every((shadow) => shadow.trim().startsWith("inset"))).toBe(true);
    expect([lastValue(top, ".swatch", "width"), sized("div.bare.sm"), sized("div.bare.xs")]).toEqual([
      "28px",
      "24px",
      "20px",
    ]);
    expect(hiddenRing || excluded).toBe(true);
  });

  it("STAGE-BTOG-01: a bare tick or switch has no box", () => {
    const top = topItems();
    const looks = ["tk", "sw"].map((control) => {
      const frame = `div.bare:has( > .${control})`;
      const hoverFills = top
        .filter(({ selector }) => selector.startsWith("div.bare") && selector.includes(":hover"))
        .filter(({ selector }) => !selector.includes(`.${control}`) || selector.startsWith(frame))
        .filter(({ selector }) => !selector.startsWith("div.bare") || !/:not\([^)]*\.(tk|sw)/.test(selector))
        .map(({ selector, body }) => ({ selector, fill: declarationOf(body, "background") }))
        .filter(({ fill }) => fill != null);
      const ownHover = hoverFills.filter(({ selector }) => selector.startsWith(frame));
      const genericHover = hoverFills.filter(({ selector }) => !selector.startsWith(frame) && !selector.includes(":has("));
      const ring = cssItems().find(({ selector }) => selector.includes(`:has( > .${control})`) && selector.includes("::after"));

      return {
        height: lastValue(top, frame, "height"),
        padding: lastValue(top, frame, "padding"),
        border: lastValue(top, frame, "border-color"),
        background: lastValue(top, frame, "background"),
        hover:
          ownHover.length > 0
            ? ownHover.every(({ fill }) => fill === "transparent" || fill === "none")
            : genericHover.length === 0,
        ring: ring == null ? null : declarationOf(ring.body, "inset"),
      };
    });

    expect(looks).toEqual([
      { height: "auto", padding: "0", border: "transparent", background: "transparent", hover: true, ring: "-4px" },
      { height: "auto", padding: "0", border: "transparent", background: "transparent", hover: true, ring: "-4px" },
    ]);
  });

  it("STAGE-RING-01: ring selectors draw on focus-visible or the sticky mark", () => {
    const bases = [".ring-in", ".ring-in-within", ".fx", ".fr"];
    const ringItems = (base: string) =>
      cssItems().filter(
        ({ selector }) =>
          new RegExp(`^${base.replace(/\./g, "\\.")}(?![\\w-])[:\\[]`).test(selector) && selector.includes("::after")
      );
    const all = bases.flatMap(ringItems);
    const withinFocus = all.filter(({ selector }) => selector.includes(":focus-within")).map(({ selector }) => selector);
    const noTrigger = all
      .filter(({ selector }) => !selector.includes(":focus-visible") && !selector.includes("[data-focus-ring]"))
      .map(({ selector }) => selector);
    const unmarked = bases.filter((base) => !ringItems(base).some(({ selector }) => selector.includes("[data-focus-ring]")));

    expect(withinFocus).toEqual([]);
    expect(noTrigger).toEqual([]);
    expect(unmarked).toEqual([]);
    expect(ringItems(".ring-in-within").some(({ selector }) => selector.includes(".ftip"))).toBe(true);
  });

  it("STAGE-ACC-09: the section head ring is clear of the text", () => {
    const top = topItems();

    expect({
      padding: lastValue(top, ".dsec-btn", "padding"),
      margin: lastValue(top, ".dsec-btn", "margin"),
      radius: lastValue(top, ".dsec-btn", "border-radius"),
      r: lastValue(top, ".dsec-btn", "--r"),
    }).toEqual({ padding: "8px 12px", margin: "-8px -12px", radius: "10px", r: "10px" });
  });
});
