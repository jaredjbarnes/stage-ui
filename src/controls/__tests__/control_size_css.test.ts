import { describe, expect, it } from "vitest";
import { declarationOf, stageCssRules } from "../../testing/css_rules";

// (stage-ui 0.3.1, SIZE) One control scale. Node, no DOM: the test reads css/tokens.css and
// css/base.css as text, as the package ships them.

// The values of a declaration in the top-level rules whose selector list holds `selector`, in file
// order. (C-UI031-05) Both sides are normalized, so the space around ">" does not count.
function valuesOf(selector: string, name: string): string[] {
  return stageCssRules()
    .filter(
      ({ selector: list, media }) =>
        media == null && list.split(",").some((one) => normal(one) === normal(selector))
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
  // (Revision 5, BUG-01) Every BareField rule selects div.bare.
  "div.bare": "var(--h-md)",
  "div.bare.sm": "var(--h-sm)",
  "div.bare.xs": "var(--h-xs)",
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

  it("STAGE-SIZE-04: a one-row bare text area has the height of its size", () => {
    const tokens = Object.fromEntries(Object.keys(SCALE).map((name) => [name, lastOf(":root", name)]));
    const frames = ["div.bare", "div.bare.sm", "div.bare.xs"];
    const rows = frames.map((frame, index) => {
      // The rules of this size, after the md rules (a sm or xs frame matches the md rules too).
      const chain = index === 0 ? [frame] : [frames[0], frame];
      const padding = lastIn(chain.map((one) => `${one}:has(> .tarea)`), "padding");
      const font = textAreaFont(chain);
      const frameFont = pxOf(lastIn(chain, "font-size") ?? fontSizeOf(lastIn(chain, "font")), tokens);
      const size = font.size === "inherit" ? frameFont : pxOf(font.size, tokens);

      return {
        // The line height of the text area rule, else the one that the frame gives it.
        height:
          2 * pxOf(firstPart(padding), tokens) +
          pxOf(
            font.lineHeight ?? lastIn(chain.map((one) => `${one}:has(> .tarea)`), "line-height"),
            tokens
          ) +
          2,
        fontSize: size,
      };
    });

    expect(rows).toEqual([
      { height: 44, fontSize: 15 },
      { height: 36, fontSize: 14 },
      { height: 32, fontSize: 13 },
    ]);
  });

  it("STAGE-SIZE-05: the xs select margin uses the xs gap", () => {
    const margin = partsOf(lastOf("div.bare.xs > select", "margin") ?? "");
    const padding = partsOf(lastOf("div.bare.xs > select", "padding") ?? "");

    expect(margin[1]).toBe("calc(-20px - var(--ctl-px-xs))");
    expect(padding[1]).toBe("calc(20px + var(--ctl-px-xs))");
  });
});

// The last value of a declaration in the rules of these selectors, in order (a later selector of the
// list wins over an earlier one).
function lastIn(selectors: readonly string[], name: string): string | null {
  let found: string | null = null;

  for (const selector of selectors) found = lastOf(selector, name) ?? found;

  return found;
}

// The selector with one space around each ">".
function normal(selector: string): string {
  return selector.replace(/\s*>\s*/g, " > ").replace(/\s+/g, " ").trim();
}

// The parts of a shorthand value, split on the spaces outside parentheses.
function partsOf(value: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let part = "";

  for (const c of value.trim()) {
    if (c === "(") depth += 1;
    if (c === ")") depth -= 1;
    if (c === " " && depth === 0) {
      if (part !== "") parts.push(part);
      part = "";
    } else part += c;
  }
  if (part !== "") parts.push(part);

  return parts;
}

const firstPart = (value: string | null): string => partsOf(value ?? "")[0] ?? "";

// A px value, a token var(--x) of the scale, or NaN.
function pxOf(value: string | null, tokens: Record<string, string | null>): number {
  const text = (value ?? "").trim();
  const token = /^var\((--[\w-]+)\)$/.exec(text);
  const resolved = token == null ? text : (tokens[token[1] ?? ""] ?? "");
  const px = /^(\d+(?:\.\d+)?)px$/.exec(resolved);

  return px == null ? Number.NaN : Number(px[1]);
}

// The font size of a font shorthand ("15px / 22px var(--sans)" gives 15px), or null.
function fontSizeOf(font: string | null): string | null {
  return font == null ? null : (partsOf(font.replace("/", " / "))[0] ?? null);
}

// The font size and line height of the text area in a frame of this chain: the rules
// "<frame> > .tarea" or "<frame> .tarea", the font shorthand or the longhands.
function textAreaFont(chain: readonly string[]): { size: string | null; lineHeight: string | null } {
  let size: string | null = null;
  let lineHeight: string | null = null;

  for (const frame of chain) {
    for (const selector of [`${frame} > .tarea`, `${frame} .tarea`]) {
      const font = lastOf(selector, "font");

      if (font != null) {
        const parts = partsOf(font.replace("/", " / "));
        const slash = parts.indexOf("/");

        size = parts[0] ?? size;
        if (slash >= 0) lineHeight = parts[slash + 1] ?? lineHeight;
      }
      size = lastOf(selector, "font-size") ?? size;
      lineHeight = lastOf(selector, "line-height") ?? lineHeight;
    }
  }
  return { size, lineHeight };
}
