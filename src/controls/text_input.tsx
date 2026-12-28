import { useState } from "react";
import { Button } from "./button";
import { useFieldState } from "./field_context";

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

export function TextInput({
  id,
  describedBy,
  kind = "text",
  value,
  placeholder,
  disabled,
  readOnly,
  invalid,
  revealable = false,
  onChange,
  onEnter,
}: TextInputProps): JSX.Element {
  const row = useFieldState();
  const [shown, setShown] = useState(false);
  const { type, inputMode } = INPUT_OF[kind];
  const input = (
    <input
      id={id}
      className="ti"
      type={kind === "password" && shown ? "text" : type}
      inputMode={inputMode}
      value={value}
      placeholder={placeholder}
      disabled={disabled}
      readOnly={readOnly}
      aria-invalid={invalid || row.invalid ? true : undefined}
      aria-describedby={describedBy}
      autoComplete="off"
      spellCheck={false}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === "Enter" && onEnter != null) {
          e.preventDefault();
          onEnter();
        }
      }}
    />
  );

  return (
    <>
      {kind === "money" ? <span className="pre">$</span> : null}
      {input}
      {kind === "password" && revealable ? (
        <Button
          label={shown ? "Hide the password" : "Show the password"}
          kind="ghost"
          size="sm"
          icon="eye"
          iconOnly
          disabled={disabled}
          onClick={() => setShown((was) => !was)}
        />
      ) : null}
    </>
  );
}

type InputMode = "numeric" | "decimal" | undefined;

// The native input of each kind. number and money stay type text: the domain refuses a bad value,
// the browser does not.
const INPUT_OF: Readonly<Record<TextInputKind, { type: string; inputMode: InputMode }>> = {
  text: { type: "text", inputMode: undefined },
  email: { type: "email", inputMode: undefined },
  password: { type: "password", inputMode: undefined },
  number: { type: "text", inputMode: "numeric" },
  money: { type: "text", inputMode: "decimal" },
  date: { type: "date", inputMode: undefined },
};
