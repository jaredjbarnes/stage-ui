// (design system 0.2.0) The error line under a form row, inside the card.
// (DS-G) changed: the help line is gone. A description is in the InfoTip popover after the label
// (FieldLabel), not under the row. The error line stays: an error must be readable with no click.
export interface FieldNote {
  id: string;
  text: string;
}

// Pure. The error note of a row, or null when there is no error ("" counts as none).
// Its id is `${rowId}-error`.
export function fieldNoteOf(_rowId: string, _error: string | null | undefined): FieldNote | null {
  throw new Error("not implemented");
}

// (DS-G) Pure. The aria-describedby of the control of a row: the id of the description text
// (`${rowId}-desc`, a visually hidden copy that FieldLabel always draws) and the id of the error
// line (`${rowId}-error`), in that order, joined by one space. undefined when there are none.
// describedByOf("r1", "The name.", "Write a name.") = "r1-desc r1-error".
export function describedByOf(
  _rowId: string,
  _description: string | undefined,
  _error: string | null | undefined
): string | undefined {
  throw new Error("not implemented");
}

// The error line: <div id class="fnote bad">, 13 px, --bad.
export function FieldNoteLine(_props: { note: FieldNote | null }): JSX.Element | null {
  throw new Error("not implemented");
}
