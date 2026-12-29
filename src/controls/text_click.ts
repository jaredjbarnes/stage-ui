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
export const PAST_TEXT_SLACK_PX = 4;

export type TextClickAction = "select_all" | "native";

export interface TextClick {
  wasFocused: boolean;
  collapsed: boolean;
  shift: boolean;
  primary: boolean;
  valueLength: number;
  clickX: number;
  textWidth: number | null;
}

export function textClickAction(click: TextClick): TextClickAction {
  const pastText = click.textWidth != null && click.clickX > click.textWidth + PAST_TEXT_SLACK_PX;
  const firstPlainClick = !click.wasFocused && click.collapsed && !click.shift && click.primary;

  return firstPlainClick && click.valueLength > 0 && pastText ? "select_all" : "native";
}
