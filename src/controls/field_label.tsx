// (design system 0.2.0, DS-G) The left side of every form row: the label, then the info icon, then
// the error mark. FieldRow, SelectRow and TextArea all draw it, so the three cannot drift.
//
//   <label class="l" for={rowId}>{label}</label>
//   {description ? <InfoTip rowId label text={description}/> : null}
//   {error ? <Icon name="alert" size={16} class="ferr" aria-hidden/> : null}
//
// The error mark: a circle with "!" in --bad, right of the label and of the info icon, 6 px gap.
// It is only a mark (aria-hidden): the error TEXT is the line under the row (FieldNoteLine), tied to
// the control by aria-describedby, so a screen reader reads it on focus and the eye reads it with
// no click. Jared: "We should have an error circle to the right of the label when the field has an
// error."
// The ring: when the focus is on the info button, the row ring does not show; the button draws its
// own ring (ring-in, round). The row ring is for the control of the row.
export interface FieldLabelProps {
  rowId: string;
  label: string;
  description?: string;
  error?: string | null;
}

export function FieldLabel(_props: FieldLabelProps): JSX.Element {
  throw new Error("not implemented");
}
