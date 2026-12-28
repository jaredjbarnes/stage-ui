// (design system 0.2.0) The ids that tie a form row's texts to its control.
// (DS-G) changed: no text line is drawn under a row. The description is in the InfoTip popover and
// the error is in the ErrorTip popover, both after the label (FieldLabel). Jared: "didn't like the
// error message pushing up on what looked to be centered together." So FieldNote, fieldNoteOf and
// FieldNoteLine are removed. FieldLabel draws a visually hidden copy of each text, with these ids,
// so a screen reader reads both with the control and with no click.

// (DS-G) Pure. The aria-describedby of the control of a row: the id of the hidden description copy
// (`${rowId}-desc`) and the id of the hidden error copy (`${rowId}-error`), in that order, joined by
// one space. undefined when there are none. "" counts as none.
// describedByOf("r1", "The name.", "Write a name.") = "r1-desc r1-error".
export function describedByOf(
  rowId: string,
  description: string | undefined,
  error: string | null | undefined
): string | undefined {
  const ids = [
    description != null && description !== "" ? `${rowId}-desc` : null,
    error != null && error !== "" ? `${rowId}-error` : null,
  ].filter((id): id is string => id != null);

  return ids.length === 0 ? undefined : ids.join(" ");
}
