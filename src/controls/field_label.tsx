import { ErrorTip } from "./error_tip";
import { InfoTip } from "./info_tip";

// (design system 0.2.0, DS-G) The left side of every form row: the label, then the info icon, then
// the error circle. FieldRow, SelectRow and TextArea all draw it, so the three cannot drift.
//
//   <label class="l" for={rowId}>{label}</label>
//   {description ? <InfoTip rowId label text={description}/> : null}
//   {error ? <ErrorTip rowId label text={error}/> : null}
//   {description ? <span id={`${rowId}-desc`} class="sr">{description}</span> : null}
//   {error ? <span id={`${rowId}-error`} class="sr">{error}</span> : null}
//
// The hidden copies are the aria-describedby of the control (describedByOf), so a screen reader
// reads the description and the error on focus, with no click. No text line is drawn under the row.
// The error circle: right of the label and of the info icon, 6 px gap, --bad. It is a button
// (ErrorTip), not a mark: a click, a tap or the keyboard opens the error words in a popover.
// Tab order: the info button, the error button, then the control (the DOM order = the visual
// order, left to right).
// The ring: when the focus is on the info or the error button, the row ring does not show; the
// button draws its own ring (ring-in, round). The row ring is for the control of the row.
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
