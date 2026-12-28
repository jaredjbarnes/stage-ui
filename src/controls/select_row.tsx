// (design system 0.2.0) A choice from a list, in a form: a row with the label left and the chosen
// value right; the native select covers the whole row, so a click anywhere opens it (the stage-ui
// `.fr.pick` look). Use Segmented for 2 to 4 named views, Tick for on/off, SelectRow for anything
// else. Focus: the row ring. Never a standalone select.
// (DS-G) changed:
//   - the left side is FieldLabel: the label, the InfoTip of `description` (replaces help) and the
//     ErrorTip of `error` (no error line under the row). Both buttons sit above the select, so
//     their click or tap does not open the select.
//   - the chevron (Icon "down", 18 px, --faint) is on the VALUE side, at the right edge of the row,
//     after the value: `.fr.pick > svg { margin-left: auto }`, and the select keeps 44 px of right
//     padding (18 row padding + 18 icon + 8 gap) so its text ends before the chevron. Jared: "On
//     the selects row I want the chevron to be on the value side not the label side."
//   - disabled: the class `off` on the row, as before (the label dims too).
export interface SelectOption<K extends string> {
  key: K;
  label: string;
}

export interface SelectRowProps<K extends string> {
  label: string;
  value: K;
  options: readonly SelectOption<K>[];
  description?: string;
  error?: string | null;
  disabled?: boolean;
  onChange: (key: K) => void;
}

export function SelectRow<K extends string>(_props: SelectRowProps<K>): JSX.Element {
  throw new Error("not implemented");
}
