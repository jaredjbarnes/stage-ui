import { useId } from "react";
import { FieldNoteLine, fieldNoteOf } from "./field_note";
import { Icon } from "./icon";

// (design system 0.2.0) A choice from a list, in a form: a row with the label left and the chosen
// value right with a chevron; the native select covers the whole row, so a click anywhere opens it
// (the stage-ui `.fr.pick` look). Use Segmented for 2 to 4 named views, Tick for on/off, SelectRow
// for anything else. Focus: the row ring. Never a standalone select.
export interface SelectOption<K extends string> {
  key: K;
  label: string;
}

export function SelectRow<K extends string>({
  label,
  value,
  options,
  help,
  error,
  disabled,
  onChange,
}: {
  label: string;
  value: K;
  options: readonly SelectOption<K>[];
  help?: string;
  error?: string | null;
  disabled?: boolean;
  onChange: (key: K) => void;
}): JSX.Element {
  const id = useId();
  const note = fieldNoteOf(id, help, error);
  const invalid = note?.isError ?? false;
  const byKey = new Map<string, K>(options.map(({ key }) => [key, key]));

  return (
    <div className={`fr pick ring-in-within${invalid ? " bad" : ""}${disabled ? " off" : ""}`}>
      <label className="l" htmlFor={id}>
        {label}
      </label>
      <select
        id={id}
        value={value}
        disabled={disabled}
        aria-invalid={invalid ? true : undefined}
        aria-describedby={note?.id}
        onChange={(e) => {
          const key = byKey.get(e.target.value);

          if (key != null) onChange(key);
        }}
      >
        {options.map((option) => (
          <option key={option.key} value={option.key}>
            {option.label}
          </option>
        ))}
      </select>
      <Icon name="down" size={18} />
      <FieldNoteLine note={note} />
    </div>
  );
}
