// (design system 0.2.0) A filter that a person turns on or off in a bar of filters (goal filters,
// "Open only"): a 36 px pill (sm 30 px), aria-pressed; on: raise2 and --ink; off: raise and --muted.
// A count can follow the label. Not a form control: a yes/no setting is a Tick.
// (0.3.1, SIZE) Chip is sm of the control scale (36 px); Chip small is xs (32 px, was 30).
// Focus: the ring INSIDE the pill. Tag (0.3.0) is the static label with the same shape.
export function Chip({
  label,
  pressed,
  count,
  small = false,
  disabled,
  onToggle,
}: {
  label: string;
  pressed: boolean;
  count?: number;
  small?: boolean;
  disabled?: boolean;
  onToggle: () => void;
}): JSX.Element {
  return (
    <button
      type="button"
      className={`chip ring-in${small ? " sm" : ""}`}
      aria-pressed={pressed}
      disabled={disabled}
      onClick={onToggle}
    >
      {label}
      {count != null ? <b>{count}</b> : null}
    </button>
  );
}
