import { describe, expect, it } from "vitest";
import { declarationOf, stageCssRules } from "../../testing/css_rules";

// (stage-ui 0.3.1, SIZE) One control scale. Node, no DOM: the test reads css/tokens.css and
// css/base.css as text, as the package ships them.

// The values of a declaration in the top-level rules whose selector list holds `selector` exactly,
// in file order.
function valuesOf(selector: string, name: string): string[] {
  return stageCssRules()
    .filter(
      ({ selector: list, media }) =>
        media == null && list.split(",").some((one) => one.trim() === selector)
    )
    .map(({ body }) => declarationOf(body, name))
    .filter((value): value is string => value != null);
}

const lastOf = (selector: string, name: string) => valuesOf(selector, name).at(-1) ?? null;

const SCALE: Record<string, string> = {
  "--h-md": "44px",
  "--h-sm": "36px",
  "--h-xs": "32px",
  "--ctl-r-md": "22px",
  "--ctl-r-sm": "18px",
  "--ctl-r-xs": "16px",
  "--ctl-px-md": "18px",
  "--ctl-px-sm": "14px",
  "--ctl-px-xs": "12px",
  "--ctl-t-md": "15px",
  "--ctl-t-sm": "14px",
  "--ctl-t-xs": "13px",
};

// Each control rule and the size token that its height must use.
const RULES: Record<string, string> = {
  ".btn": "var(--h-md)",
  ".btn.sm": "var(--h-sm)",
  ".btn.xs": "var(--h-xs)",
  ".bare": "var(--h-md)",
  ".bare.sm": "var(--h-sm)",
  ".bare.xs": "var(--h-xs)",
  ".field.list": "var(--h-md)",
  ".ib": "var(--h-md)",
  ".ib.sm": "var(--h-xs)",
  ".chip": "var(--h-sm)",
  ".chip.sm": "var(--h-xs)",
  ".seg button": "var(--h-sm)",
  ".seg.sm button": "var(--h-xs)",
};

describe("The control size scale (stage-ui 0.3.1)", () => {
  it("STAGE-SIZE-02: one scale — the control rules use the tokens", () => {
    const tokens = Object.fromEntries(Object.keys(SCALE).map((name) => [name, lastOf(":root", name)]));
    const heights = Object.fromEntries(Object.keys(RULES).map((selector) => [selector, lastOf(selector, "height")]));
    const literal = Object.keys(RULES).flatMap((selector) =>
      [...valuesOf(selector, "height"), ...valuesOf(selector, "min-height")]
        .filter((value) => /\d+px/.test(value))
        .map((value) => `${selector}: ${value}`)
    );

    expect(tokens).toEqual(SCALE);
    expect(heights).toEqual(RULES);
    expect(literal).toEqual([]);
  });
});
