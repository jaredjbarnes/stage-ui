// (design system 0.2.0) THE on/off control: a row with the name and an optional detail on the left
// and a round check on the right (22 px, --p when on, a line ring when off). The whole row toggles.
// role="switch" is not used: a check states a fact, as in the agent form today.
// Focus: the row ring. Disabled: opacity 0.4.
// TickGroup: a FormGroup of Ticks with an optional title; it is a FormGroup, so it mixes with rows.
export function Tick(_props: {
  label: string;
  detail?: string;
  checked: boolean;
  disabled?: boolean;
  onToggle: () => void;
}): JSX.Element {
  throw new Error("not implemented");
}
