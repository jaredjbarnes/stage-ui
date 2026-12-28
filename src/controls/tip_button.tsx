import type { IconName } from "./icon";

// (design system 0.2.0, DS-G) The one "icon that opens a short text" of a form row. InfoTip and
// ErrorTip are this button with a fixed icon, label and tone, so the two behave the same.
//
// Draw: <button type="button" id={id} class="ib ftip ring-in {tone}"> with Icon `icon` (16 px),
// aria-label `label`, aria-expanded, aria-controls = `${id}-pop`. Its hit box is 28 x 28 inside the
// 50 px row (no taller row). In a SelectRow it sits above the select (z-index), so a click or a tap
// on it does not open the select. Tone "info": --faint, --ink on hover. Tone "bad": --bad.
// (DS-G ruling 2) No key handler: a native button turns Enter and Space into a click, and a second
// handler would toggle two times. A service test clicks to stand for Enter; the browser scenarios
// check the real keys.
// Act: a click, a tap, Enter or Space toggles a Popover (role "dialog", aria-label `label`,
// placement bottom/start, focus "box", class "tip" plus the tone: max width 280 px, 13 px text;
// "bad" has --bad text). Escape closes it and the focus goes back to the button. A click outside or
// a Tab out closes it. It never opens by itself.
// It works in a disabled row too (the person may ask why the field is off or wrong).
// The text is NOT drawn here when closed: FieldLabel draws the hidden copy that the control names.
export type TipTone = "info" | "bad";

export interface TipButtonProps {
  id: string;
  icon: IconName;
  label: string;
  text: string;
  tone: TipTone;
}

export function TipButton(_props: TipButtonProps): JSX.Element {
  throw new Error("not implemented");
}
