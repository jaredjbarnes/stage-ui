import { type KeyboardEvent, useRef } from "react";
import type { IconName } from "./icon";
import { busyLockOf } from "./busy_lock";
import { useFieldState } from "./field_context";
import { rovingIndexOf } from "./roving_index_of";
import { ToggleItem } from "./toggle_item";
import { toggledValues } from "./toggled_values";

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
  // (review C-UI040-R5) No `save` prop. A ToggleGroup has no error place (a button may not sit in a
  // radiogroup or a group), so a failed save could not stay at a label (Q-SAVE-1). A ToggleGroup
  // that saves sits in a FieldRow or a BareField, and that container takes `save`.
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

// (review part d, BUG-D02, CHANGE) ToggleGroup reads useFieldState() and busyLockOf(field.busy):
// each item gets lock.marks, its click goes through lock.change, its keydown through lock.key, and
// a roving arrow move that would change the value is dropped. A ToggleGroup in a saving FieldRow
// or SaveGroup takes no change, as R5 put its save on the row. Outside a row, busy is false.
export function ToggleGroup<K extends string>(props: ToggleGroupProps<K>): JSX.Element {
  return props.mode === "single" ? <SingleGroup {...props} /> : <MultipleGroup {...props} />;
}

function groupClass(size: "md" | "sm" | "xs"): string {
  return size === "md" ? "tgroup" : `tgroup ${size}`;
}

// A radio group: one value, a roving tabIndex, the arrows move the focus and choose.
function SingleGroup<K extends string>({
  label,
  options,
  size = "md",
  disabled = false,
  value,
  onChange,
}: SingleToggleGroupProps<K>): JSX.Element {
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const chosen = options.findIndex(({ key }) => key === value);
  const tabStop = chosen < 0 ? 0 : chosen;
  // (D29) In a saving row: no change, and the arrows do not move (lock.key blocks them).
  const lock = busyLockOf(useFieldState().busy === true);
  // A press of the chosen item does nothing: a radio group always has one value.
  const choose = lock.change((key: K) => {
    if (key !== value) onChange(key);
  });

  const handleKey = (event: KeyboardEvent<HTMLButtonElement>, at: number) => {
    const element = event.currentTarget;
    const rtl = element.ownerDocument.defaultView?.getComputedStyle(element).direction === "rtl";
    const next = rovingIndexOf(options.length, at, event.key, rtl);
    const target = next == null ? undefined : options[next];

    if (next == null || target == null) return;
    event.preventDefault();
    buttons.current[next]?.focus();
    choose(target.key);
  };

  return (
    <div role="radiogroup" aria-label={label} className={groupClass(size)}>
      {options.map((option, at) => (
        <ToggleItem
          key={option.key}
          role="radio"
          label={option.label}
          icon={option.icon}
          size={size}
          disabled={disabled}
          pressed={option.key === value}
          tabIndex={at === tabStop ? 0 : -1}
          onToggle={() => choose(option.key)}
          marks={lock.marks}
          onKeyDown={lock.key((event: KeyboardEvent<HTMLButtonElement>) => handleKey(event, at))}
          buttonRef={(element) => {
            buttons.current[at] = element;
          }}
        />
      ))}
    </div>
  );
}

// A group of ToggleButtons: a set of values, each button in the Tab order.
function MultipleGroup<K extends string>({
  label,
  options,
  size = "md",
  disabled = false,
  values,
  onChange,
}: MultipleToggleGroupProps<K>): JSX.Element {
  const keys = options.map(({ key }) => key);
  // (D29) In a saving row: no change.
  const lock = busyLockOf(useFieldState().busy === true);
  const change = lock.change(onChange);

  return (
    <div role="group" aria-label={label} className={groupClass(size)}>
      {options.map((option) => (
        <ToggleItem
          key={option.key}
          role={undefined}
          label={option.label}
          icon={option.icon}
          size={size}
          disabled={disabled}
          pressed={values.includes(option.key)}
          marks={lock.marks}
          onKeyDown={lock.key()}
          onToggle={() => change(toggledValues(values, option.key, keys))}
        />
      ))}
    </div>
  );
}
