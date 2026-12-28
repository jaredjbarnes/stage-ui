// (design system 0.2.0) A choice from a list, in a form: a row with the label left and the chosen
// value right with a chevron; the native select covers the whole row, so a click anywhere opens it
// (the stage-ui `.fr.pick` look). Use Segmented for 2 to 4 named views, Tick for on/off, SelectRow
// for anything else. Focus: the row ring. Never a standalone select.
export interface SelectOption<K extends string> {
  key: K;
  label: string;
}

export function SelectRow<K extends string>(_props: {
  label: string;
  value: K;
  options: readonly SelectOption<K>[];
  help?: string;
  error?: string | null;
  disabled?: boolean;
  onChange: (key: K) => void;
}): JSX.Element {
  throw new Error("not implemented");
}
