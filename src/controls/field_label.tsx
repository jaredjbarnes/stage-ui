import { ErrorTip } from "./error_tip";
import type { TipAction } from "./tip_button";
import { InfoTip } from "./info_tip";

// (design system 0.2.0, DS-G, DS-G3) The left side of every form row: the error circle, the label,
// then the info icon. FieldRow, SelectRow and TextArea all draw it, so the three cannot drift.
//
//   {error ? <ErrorTip rowId label text={error}/> : null}
//   <label class="l" for={rowId}>{label}</label>
//   {description ? <InfoTip rowId label text={description}/> : null}
//   {description ? <span id={`${rowId}-desc`} class="sr">{description}</span> : null}
//   {error ? <span id={`${rowId}-error`} class="sr">{error}</span> : null}
//
// (DS-G3) Jared: "I would prefer to have the error on the left of the label and the info on the
// right side." Gap 4 px on each side of the label. The label moves right by 26 px (22 + 4) while an error
// shows. Accepted: the red disc must be seen first, and Jared asked for it there.
// The hidden copies are the aria-describedby of the control (describedByOf), so a screen reader
// reads the description and the error on focus, with no click. No text line is drawn under the row.
// Both icons are buttons (TipButton): a click, a tap or the keyboard opens the words in a popover.
// Tab order: the error button, the info button, then the control (the DOM order = the visual
// order, left to right).
// The ring: when the focus is on a tip button, the row ring does not show; the button draws its
// own ring (ring-in, round). The row ring is for the control of the row.
// (design system 0.3.0, S-01) Two changes. The props do not change.
//   1. The hidden error copy is a live region that is ALWAYS present:
//        <span id={`${rowId}-error`} class="sr" aria-live="polite">{hasError ? error : ""}</span>
//      It is empty when there is no error. A live region must exist before its text changes, or a
//      screen reader does not read the change. So a new error, and a changed error, are read with
//      no focus move. describedByOf does not change: the control names `${rowId}-error` only while
//      an error shows.
//   2. The label has an id: <label id={`${rowId}-label`} class="l" for={rowId}>. A control that is
//      not labelable (Swatches, a radiogroup) names itself with aria-labelledby={`${rowId}-label`}.
export interface FieldLabelProps {
  rowId: string;
  label: string;
  description?: string;
  error?: string | null;
  // (0.4.0, SAVE rev 8) The Retry of a failed save (shownErrorOf): the ErrorTip shows it in its
  // popover. Absent for a value error.
  retry?: () => void;
}

export function FieldLabel({ rowId, label, description, error, retry }: FieldLabelProps): JSX.Element {
  const hasDescription = description != null && description !== "";
  const hasError = error != null && error !== "";

  return (
    <>
      {hasError ? (
        <ErrorTip rowId={rowId} label={label} text={error} action={retryAction(retry)} />
      ) : null}
      <label id={`${rowId}-label`} className="l" htmlFor={rowId}>
        {label}
      </label>
      {hasDescription ? <InfoTip rowId={rowId} label={label} text={description} /> : null}
      {hasDescription ? (
        <span id={`${rowId}-desc`} className="sr">
          {description}
        </span>
      ) : null}
      {/* (0.3.0) Always present, so a screen reader reads a new or changed error. */}
      <span id={`${rowId}-error`} className="sr" aria-live="polite">
        {hasError ? error : ""}
      </span>
    </>
  );
}

// The popover button of a failed save, or none.
export function retryAction(retry: (() => void) | undefined): TipAction | undefined {
  return retry == null ? undefined : { label: "Retry", onClick: retry };
}
