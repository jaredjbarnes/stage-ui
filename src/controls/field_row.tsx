import { type ReactNode, useId } from "react";
import { FieldContext } from "./field_context";
import { FieldNoteLine, fieldNoteOf } from "./field_note";

// (design system 0.2.0) One field of a form: the label on the LEFT, the control on the RIGHT, in a
// row of 50 px min height. This is the ONLY form field layout. Exception: TextArea puts its label
// above (multi-line text needs the width). No other stacked field exists.
//   children(id, describedBy): the control (TextInput, or a small custom control of the library).
//   help:  a faint line under the row, inside the card (13 px, --faint).
//   error: a line under the row, inside the card (13 px, --bad); the control gets aria-invalid and
//          aria-describedby; the error replaces the help while it shows.
// Focus: the ring INSIDE the row (inset 3 px, radius 12): the whole row lights, as `.fr` does now.
// Disabled: the label and the control at opacity 0.4.
export interface FieldRowProps {
  label: string;
  help?: string;
  error?: string | null;
  children: (id: string, describedBy: string | undefined) => ReactNode;
}

export function FieldRow({ label, help, error, children }: FieldRowProps): JSX.Element {
  const id = useId();
  const note = fieldNoteOf(id, help, error);
  const invalid = note?.isError ?? false;

  return (
    <div className={`fr ring-in-within${invalid ? " bad" : ""}`}>
      <label className="l" htmlFor={id}>
        {label}
      </label>
      <FieldContext.Provider value={{ invalid }}>{children(id, note?.id)}</FieldContext.Provider>
      <FieldNoteLine note={note} />
    </div>
  );
}
