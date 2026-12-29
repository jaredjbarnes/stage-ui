// (0.4.0, TOGGLE, Jared 2026-12-29: "We also need a toggle buttons") THE on/off SETTING that works
// at once: "Show retired", "Mute", "Notifications". A Tick is a choice that a form saves later; a
// Switch changes the setting when the person presses it. Use a Switch only when the change takes
// effect at once.
// A row like Tick: the label and an optional detail at the left, the switch at the right; the whole
// row toggles. Markup:
//   <label class="fr switch ring-in-within[ off]">
//     <span class="tx"><span class="l">{label}</span>[<span class="d">{detail}</span>]</span>
//     <SwitchInput …/>
//   </label>
// Disabled: the row gets `off` (opacity 0.4), the input is disabled. Focus: the row ring.
export interface SwitchProps {
  label: string;
  detail?: string;
  on: boolean;
  disabled?: boolean;
  onToggle: () => void;
}

export function Switch(props: SwitchProps): JSX.Element {
  void props;
  throw new Error("not implemented");
}
