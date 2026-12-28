// (design system 0.2.0) The input INSIDE a FieldRow. Right-aligned, 14 px mono, --muted at rest and
// --ink when focused (the stage-ui `.fr input` look). Never used outside a FieldRow.
//   text | email     plain text.
//   password         masked; `revealable` adds an eye Button (ghost, icon only) after it.
//   number           inputMode numeric; whole numbers; min and max are shown in help, not enforced
//                    by the browser (the domain refuses).
//   money            inputMode decimal, a "$" prefix in --faint; the text goes to the domain as typed.
//   date             the native date picker, right-aligned.
// readOnly: the value shows, it can be selected and copied, the ring shows on focus, no edit. For a
// value that is never edited, use ValueRow, not a read-only input.
export type TextInputKind = "text" | "email" | "password" | "number" | "money" | "date";

export interface TextInputProps {
  id: string;
  describedBy?: string;
  kind?: TextInputKind;
  value: string;
  placeholder?: string;
  disabled?: boolean;
  readOnly?: boolean;
  invalid?: boolean;
  revealable?: boolean;
  onChange: (text: string) => void;
  onEnter?: () => void;
}

export function TextInput(_props: TextInputProps): JSX.Element {
  throw new Error("not implemented");
}
