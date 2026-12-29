// (0.4.0, SELALL) Pure. What a click INSIDE a text input does, after the browser placed the caret.
// The empty part of the input past the text acts as the frame: it selects all. A click on the text
// places the caret (native). It applies to the FIRST click only, the one that gives the input its
// focus; a click in an input that already had the focus is always native (so a second click places
// the caret, as Jared asked).
//   wasFocused  the input had the focus before this pointerdown.
//   collapsed   after the pointerup, selectionStart === selectionEnd (no drag selection).
//   shift       the shift key was down (the person extends a selection).
//   primary     button 0.
//   valueLength the length of the value. 0: native (nothing to select).
//   clickX      the x of the click in text space: clientX - input left - padding-left + scrollLeft.
//   textWidth   the width of the value in the input font, or null when it cannot be measured.
// past the text = textWidth != null and clickX > textWidth + PAST_TEXT_SLACK_PX.
// Answer "select_all" only when: !wasFocused, collapsed, !shift, primary, valueLength > 0 and past
// the text. Each other case: "native". A drag never changes (collapsed false).
//   textClickAction({ wasFocused: false, collapsed: true, shift: false, primary: true,
//                     valueLength: 12, clickX: 140, textWidth: 96 }) = "select_all"
//   … clickX: 98   -> "native" (inside the slack: a click at the end of the text places the caret)
//   … clickX: 40   -> "native" (on the text)
//   … wasFocused: true -> "native";  … textWidth: null -> "native"
// (review part b, BUG-02, CHANGE; Jared: "I couldn't just click on the text it still just
// highlighted") The text is not always at the left. A FieldRow input is text-align right. The hook
// reads the computed text-align and direction of the input and gives the PHYSICAL side of the text
// (textAlignOf, text_align_of.ts) and the content width (clientWidth - padding-left - padding-right).
//   align "left"   (default)   the text is [0, textWidth]: past = clickX > textWidth + slack.
//   align "right"              the text is [contentWidth - textWidth, contentWidth]: past =
//                              clickX < contentWidth - textWidth - slack (the empty part is LEFT).
//   align "center"             the text is centered: past = outside it by more than the slack, on
//                              either side.
// When the value is wider than the input (it scrolls), the text fills it: nothing is past.
//   … align "right", contentWidth 300, textWidth 40: clickX 280 -> "native" (on the text);
//     clickX 20 -> "select_all" (the empty left part).
export const PAST_TEXT_SLACK_PX = 4;

export type TextSide = "left" | "right" | "center";

export type TextClickAction = "select_all" | "native";

export interface TextClick {
  wasFocused: boolean;
  collapsed: boolean;
  shift: boolean;
  primary: boolean;
  valueLength: number;
  clickX: number;
  textWidth: number | null;
  // (BUG-02) Default "left". With "right" or "center", contentWidth is required.
  align?: TextSide;
  contentWidth?: number;
}

export function textClickAction(click: TextClick): TextClickAction {
  const firstPlainClick = !click.wasFocused && click.collapsed && !click.shift && click.primary;

  return firstPlainClick && click.valueLength > 0 && isPastText(click) ? "select_all" : "native";
}

// Whether the click is in the empty part of the input, by more than the slack.
function isPastText({ clickX, textWidth, align = "left", contentWidth }: TextClick): boolean {
  if (textWidth == null) return false;
  if (align === "left") return clickX > textWidth + PAST_TEXT_SLACK_PX;
  // A side other than left needs the content width. A value as wide as the input fills it.
  if (contentWidth == null || textWidth >= contentWidth) return false;
  if (align === "right") return clickX < contentWidth - textWidth - PAST_TEXT_SLACK_PX;

  const start = (contentWidth - textWidth) / 2;

  return clickX < start - PAST_TEXT_SLACK_PX || clickX > start + textWidth + PAST_TEXT_SLACK_PX;
}
