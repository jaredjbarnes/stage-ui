import type { TextSide } from "./text_click";

// (0.4.0, C-UI040-04, CHANGE) The committed layout of one text input at a press. It is the second
// read seam of useTextClick, beside MeasureTextWidth. The hook reads no layout itself: happy-dom has
// no layout, and a test must not patch the layout getters. A test passes a fake ReadTextBox.
//   side         the physical side of the text: textAlignOf(computed textAlign, direction)
//   contentLeft  the client x where the content box starts: rect.left + padding-left
//   contentWidth clientWidth - padding-left - padding-right
//   scrollLeft   the horizontal scroll of the input
//   font         the CSS font of the input (the font shorthand, else built from the longhands)
export interface TextBox {
  side: TextSide;
  contentLeft: number;
  contentWidth: number;
  scrollLeft: number;
  font: string;
}

// Null when the input has no computed style (no window). Then the hook answers "native".
export type ReadTextBox = (input: HTMLInputElement) => TextBox | null;
