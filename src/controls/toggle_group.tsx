import type { IconName } from "./icon";

// (0.4.0, TOGGLE) A row of ToggleButtons for ONE value or for a SET of values. Not Segmented:
// Segmented switches between views (role tablist); a ToggleGroup chooses a value of a setting or a
// filter.
//   mode "single":   role="radiogroup" aria-label={label}; each item role="radio" aria-checked;
//                    roving tabindex (only the chosen item, or the first when no item is chosen,
//                    is in the Tab order); rovingIndexOf moves the focus AND chooses. A press of the
//                    chosen item does nothing (a radio group always has one value).
//   mode "multiple": role="group" aria-label={label}; each item is a ToggleButton (aria-pressed),
//                    each in the Tab order; a press calls onChange(toggledValues(values, key, keys)).
// Look: the items are ToggleButtons (class `btn secondary {size} ring-in tog[ on]`) in
// <div class="tgroup[ sm][ xs]">, gap 6 px. No track: it must not look like Segmented.
// Disabled: each item is disabled.
export interface ToggleOption<K extends string> {
  key: K;
  label: string;
  icon?: IconName;
}

interface ToggleGroupBase<K extends string> {
  label: string;
  options: readonly ToggleOption<K>[];
  size?: "md" | "sm" | "xs";
  disabled?: boolean;
}

export interface SingleToggleGroupProps<K extends string> extends ToggleGroupBase<K> {
  mode: "single";
  value: K;
  onChange: (value: K) => void;
}

export interface MultipleToggleGroupProps<K extends string> extends ToggleGroupBase<K> {
  mode: "multiple";
  values: readonly K[];
  onChange: (values: K[]) => void;
}

export type ToggleGroupProps<K extends string> =
  | SingleToggleGroupProps<K>
  | MultipleToggleGroupProps<K>;

export function ToggleGroup<K extends string>(props: ToggleGroupProps<K>): JSX.Element {
  void props;
  throw new Error("not implemented");
}
