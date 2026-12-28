import { ErrorTip } from "./error_tip";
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
export interface FieldLabelProps {
  rowId: string;
  label: string;
  description?: string;
  error?: string | null;
}

export function FieldLabel({ rowId, label, description, error }: FieldLabelProps): JSX.Element {
  const hasDescription = description != null && description !== "";
  const hasError = error != null && error !== "";

  return (
    <>
      <label className="l" htmlFor={rowId}>
        {label}
      </label>
      {hasDescription ? <InfoTip rowId={rowId} label={label} text={description} /> : null}
      {hasError ? <ErrorTip rowId={rowId} label={label} text={error} /> : null}
      {hasDescription ? (
        <span id={`${rowId}-desc`} className="sr">
          {description}
        </span>
      ) : null}
      {hasError ? (
        <span id={`${rowId}-error`} className="sr">
          {error}
        </span>
      ) : null}
    </>
  );
}
