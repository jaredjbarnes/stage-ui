// (design system 0.2.0) The help or the error line under a form row, inside the card. The error
// replaces the help while it shows. Its id is the aria-describedby of the control.
export interface FieldNote {
  id: string;
  text: string;
  isError: boolean;
}

// Pure. The note of a row: the error first, else the help, else none.
export function fieldNoteOf(
  rowId: string,
  help: string | undefined,
  error: string | null | undefined
): FieldNote | null {
  if (error != null && error !== "") return { id: `${rowId}-error`, text: error, isError: true };
  if (help != null && help !== "") return { id: `${rowId}-help`, text: help, isError: false };

  return null;
}

export function FieldNoteLine({ note }: { note: FieldNote | null }) {
  if (note == null) return null;

  return (
    <div id={note.id} className={`fnote${note.isError ? " bad" : ""}`}>
      {note.text}
    </div>
  );
}
