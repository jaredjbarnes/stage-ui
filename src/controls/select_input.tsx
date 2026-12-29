import { busyLockOf } from "./busy_lock";
import { useFieldState } from "./field_context";
import { Icon } from "./icon";
import type { SelectOption } from "./select_row";

// (0.3.1) The select of a choice, as a control: the native <select> and its chevron. It goes in a
// SelectRow (which now composes it) or in a BareField. One implementation, so the row and the
// bare select cannot drift.
// Draw (a fragment):
//   <select id={id} value={value} disabled={field.disabled} aria-invalid={field.invalid || undefined}
//     aria-describedby={describedBy} onChange=…>{options as <option value={key}>{label}</option>}
//   </select>
//   <Icon name="down" size={18} />   (16 in a BareField sm: the CSS sizes it, not a prop)
// field = useFieldState(). onChange gives only keys that are in `options` (as SelectRow 0.2.0).
// A value that no option has shows the first option, and nothing calls onChange.
// SelectRow 0.3.1: <div class="fr pick …"><FieldLabel …/><FieldContext.Provider value={{invalid,
// disabled}}><SelectInput id … /></FieldContext.Provider></div>. Its props and its markup do not
// change.
export interface SelectInputProps<K extends string> {
  id: string;
  describedBy?: string;
  value: K;
  options: readonly SelectOption<K>[];
  onChange: (key: K) => void;
}

export function SelectInput<K extends string>({
  id,
  describedBy,
  value,
  options,
  onChange,
}: SelectInputProps<K>): JSX.Element {
  const field = useFieldState();
  const lock = busyLockOf(field.busy === true);
  const change = lock.change(onChange);
  const byKey = new Map<string, K>(options.map(({ key }) => [key, key]));

  return (
    <>
      <select
        id={id}
        value={value}
        disabled={field.disabled}
        aria-invalid={field.invalid ? true : undefined}
        aria-describedby={describedBy}
        {...lock.marks}
        onKeyDown={lock.key()}
        onPointerDown={lock.pointer()}
        onChange={(e) => {
          // Only a key that an option has: a tampered or stale value calls nothing.
          const key = byKey.get(e.target.value);

          if (key != null) change(key);
        }}
      >
        {options.map((option) => (
          <option key={option.key} value={option.key}>
            {option.label}
          </option>
        ))}
      </select>
      <Icon name="down" size={18} />
    </>
  );
}
