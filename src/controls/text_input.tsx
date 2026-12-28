// (design system 0.2.0) The input INSIDE a FieldRow. Right-aligned, 14 px mono, --muted at rest and
// --ink when focused (the stage-ui `.fr input` look). Never used outside a FieldRow.
//   text | email     plain text.
//   password         masked; `revealable` adds an eye Button (ghost, icon only) after it.
//   number           inputMode numeric; whole numbers; min and max are shown in help, not enforced
//                    by the browser (the domain refuses).
//   money            inputMode decimal, a "$" prefix in --faint; the text goes to the domain as typed.
//   (DS-G) date is removed: use DateInput (the calendar popover). Jared: "Lets build a custom date
//   picker, the popover experience there is not very good."
// readOnly: the value shows, it can be selected and copied, the ring shows on focus, no edit. For a
// value that is never edited, use ValueRow, not a read-only input.
// (DS-G) disabled comes from the row (FieldRow disabled, through FieldContext), not from a prop, so
// the label and the input can never disagree. The reveal Button is disabled with it.
export type TextInputKind = "text" | "email" | "password" | "number" | "money";

export interface TextInputProps {
  id: string;
  describedBy?: string;
  kind?: TextInputKind;
  value: string;
  placeholder?: string;
  readOnly?: boolean;
  invalid?: boolean;
  revealable?: boolean;
  onChange: (text: string) => void;
  onEnter?: () => void;
}

export function TextInput(_props: TextInputProps): JSX.Element {
  throw new Error("not implemented");
}

type InputMode = "numeric" | "decimal" | undefined;

// The native input of each kind. number and money stay type text: the domain refuses a bad value,
// the browser does not.
export const INPUT_OF: Readonly<Record<TextInputKind, { type: string; inputMode: InputMode }>> = {
  text: { type: "text", inputMode: undefined },
  email: { type: "email", inputMode: undefined },
  password: { type: "password", inputMode: undefined },
  number: { type: "text", inputMode: "numeric" },
  money: { type: "text", inputMode: "decimal" },
};
