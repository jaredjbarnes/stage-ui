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

// (review part c, BUG-C03, CHANGE) A Retry must not drop the focus to <body>. Retry makes the save
// "saving", so shownErrorOf gives null and this ErrorTip (the anchor of the popover) unmounts in the
// same commit. So ErrorTip wraps the action: its onClick FIRST moves the focus to the control of the
// row (document.getElementById(rowId), the input that the row names; skip when it is missing or
// disabled), THEN calls action.onClick. The popover then closes with the focus outside it, so it
// does not try to focus the anchor that is gone.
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
      action={action == null ? undefined : focusingRow(rowId, action)}
      className={action == null ? undefined : "from-save"}
    />
  );
}

// (D23, BUG-C03) The action, with a focus move to the control of the row first.
function focusingRow(rowId: string, action: TipAction): TipAction {
  return {
    label: action.label,
    onClick: () => {
      const control = document.getElementById(rowId);
      if (control != null && !isDisabled(control)) control.focus();
      action.onClick();
    },
  };
}

function isDisabled(element: HTMLElement): boolean {
  return "disabled" in element && element.disabled === true;
}
