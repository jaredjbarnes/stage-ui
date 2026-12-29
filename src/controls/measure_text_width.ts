// (0.4.0, SELALL) The width in px of `text` drawn in the CSS `font` (getComputedStyle(input).font),
// from a canvas 2D context: ctx.font = font; ctx.measureText(text).width. One canvas for the module,
// made at the first call. It gives null when no 2D context exists (a test DOM, an old engine), so
// textClickAction answers "native" and nothing breaks. A password input measures the mask: "•"
// repeated value.length times. This adapter has no unit test: the browser check STAGE-SELALL-06
// covers it.
export type MeasureTextWidth = (text: string, font: string) => number | null;

export const measureTextWidth: MeasureTextWidth = (text, font) => {
  void text;
  void font;
  throw new Error("not implemented");
};
