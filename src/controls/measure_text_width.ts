// (0.4.0, SELALL) The width in px of `text` drawn in the CSS `font` (getComputedStyle(input).font),
// from a canvas 2D context: ctx.font = font; ctx.measureText(text).width. One canvas for the module,
// made at the first call. It gives null when no 2D context exists (a test DOM, an old engine), so
// textClickAction answers "native" and nothing breaks. A password input measures the mask: "•"
// repeated value.length times. This adapter has no unit test: the browser check STAGE-SELALL-06
// covers it.
export type MeasureTextWidth = (text: string, font: string) => number | null;

export const measureTextWidth: MeasureTextWidth = (text, font) => {
  const context = contextOf();

  if (context == null) return null;
  context.font = font;

  return context.measureText(text).width;
};

// The one 2D context of the module, made at the first call. Null when no canvas exists (no DOM).
let context: CanvasRenderingContext2D | null | undefined;

function contextOf(): CanvasRenderingContext2D | null {
  if (context !== undefined) return context;
  try {
    context =
      typeof document === "undefined" ? null : document.createElement("canvas").getContext("2d");
  } catch {
    context = null;
  }

  return context;
}
