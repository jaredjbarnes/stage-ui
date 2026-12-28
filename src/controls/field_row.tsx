import type { ReactNode } from "react";

// (design system 0.2.0) One field of a form: the label on the LEFT, the control on the RIGHT, in a
// row of 50 px min height. This is the ONLY form field layout. Exception: TextArea puts its label
// above (multi-line text needs the width). No other stacked field exists.
//   children(id, describedBy): the control (TextInput, DateInput, or a small custom control of the
//                library). describedBy = describedByOf(id, description, error).
//   description (DS-G, replaces help): the InfoTip after the label (FieldLabel). No line under the
//                row for it.
//   error:       the error mark right of the label (FieldLabel) AND the line under the row, inside
//                the card (13 px, --bad); the control gets aria-invalid (FieldContext) and
//                aria-describedby.
//   disabled (DS-G, new): the row gets the class `off` (opacity 0.4 on the whole row: the label,
//                the icons and the control), and FieldContext gives disabled to the control.
// Focus: the ring INSIDE the row (inset 3 px, radius 12): the whole row lights, as `.fr` does now.
export interface FieldRowProps {
  label: string;
  description?: string;
  error?: string | null;
  disabled?: boolean;
  children: (id: string, describedBy: string | undefined) => ReactNode;
}

export function FieldRow(_props: FieldRowProps): JSX.Element {
  throw new Error("not implemented");
}
