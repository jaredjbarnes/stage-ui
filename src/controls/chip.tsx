// (design system 0.2.0) A filter that a person turns on or off in a bar of filters (goal filters,
// "Open only"): a 36 px pill (sm 30 px), aria-pressed; on: raise2 and --ink; off: raise and --muted.
// A count can follow the label. Not a form control: a yes/no setting is a Tick.
// Focus: the ring INSIDE the pill. Tag (0.3.0) is the static label with the same shape.
export function Chip(_props: {
  label: string;
  pressed: boolean;
  count?: number;
  small?: boolean;
  disabled?: boolean;
  onToggle: () => void;
}): JSX.Element {
  throw new Error("not implemented");
}
