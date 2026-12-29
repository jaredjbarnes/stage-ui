import { type TipAction, TipButton } from "./tip_button";

// (design system 0.2.0, DS-G) The error of a field, behind a red circle after its label. Jared:
// "Lets have the circle error clickable and tapable." No error line under the row: the row keeps
// its centered layout and its 50 px height.
// = TipButton with id `${rowId}-err`, icon "alert", label "Error: <label>", tone "bad". (DS-G3) It
// sits LEFT of the label (Jared: "error on the left of the label and the info on the right side"). The class
// `ferr` is on the button too.
// A new error does NOT open the popover by itself: it would cover the next row and take the focus
// while the person types. The red circle, the `bad` row class and aria-invalid on the control are
// the signal; a screen reader reads the error with the control (the hidden copy).
export interface ErrorTipProps {
  rowId: string;
  label: string;
  text: string;
  // (0.4.0, SAVE rev 8) A failed save: the Retry button in the popover (TipButton `action`).
  action?: TipAction;
}

export function ErrorTip({ rowId, label, text, action }: ErrorTipProps): JSX.Element {
  // The only action of an ErrorTip is the Retry of a failed save, so it has the class from-save
  // (it fades in after the save overlay).
  return (
    <TipButton
      id={`${rowId}-err`}
      icon="alert"
      label={`Error: ${label}`}
      text={text}
      tone="bad"
      action={action}
      className={action == null ? undefined : "from-save"}
    />
  );
}
