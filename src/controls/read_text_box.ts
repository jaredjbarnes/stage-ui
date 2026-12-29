import { textAlignOf } from "./text_align_of";
import type { ReadTextBox } from "./text_box";

// (0.4.0, C-UI040-04) The production ReadTextBox. It reads getComputedStyle(input),
// input.getBoundingClientRect(), input.clientWidth and input.scrollLeft, and gives side from
// textAlignOf. It is the only place that reads input layout for select-all. No unit test: the
// browser check STAGE-SELALL-14 covers it (as STAGE-SELALL-06 covers measureTextWidth).
// (review part c, S-C03, CHANGE) contentLeft = rect.left + input.clientLeft (the left border) +
// padding-left, so an input with a border is measured right too.
export const readTextBox: ReadTextBox = (input) => {
  const style = input.ownerDocument.defaultView?.getComputedStyle(input);

  if (style == null) return null;

  const paddingLeft = pixelsOf(style.paddingLeft);
  const paddingRight = pixelsOf(style.paddingRight);

  return {
    side: textAlignOf(style.textAlign, style.direction),
    contentLeft: input.getBoundingClientRect().left + input.clientLeft + paddingLeft,
    contentWidth: input.clientWidth - paddingLeft - paddingRight,
    scrollLeft: input.scrollLeft,
    font: fontOf(style),
  };
};

function pixelsOf(value: string): number {
  return Number.parseFloat(value) || 0;
}

// The CSS font of the input. Some engines give an empty `font` shorthand, so it is built from the
// longhands then.
function fontOf(style: CSSStyleDeclaration): string {
  return style.font !== ""
    ? style.font
    : `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
}
