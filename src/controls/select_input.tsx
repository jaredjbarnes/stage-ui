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

export function SelectInput<K extends string>(props: SelectInputProps<K>): JSX.Element {
  void props;
  throw new Error("not implemented");
}
