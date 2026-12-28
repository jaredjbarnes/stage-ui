import type { ReactNode } from "react";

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

export function FieldRow(_props: FieldRowProps): JSX.Element {
  throw new Error("not implemented");
}
