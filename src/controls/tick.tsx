import { Icon } from "./icon";

// (design system 0.2.0) THE on/off control: a row with the name and an optional detail on the left
// and a round check on the right (22 px, --p when on, a line ring when off). The whole row toggles.
// role="switch" is not used: a check states a fact, as in the agent form today.
// Focus: the row ring. Disabled: opacity 0.4.
// (0.3.1) Tick composes CheckInput (the hidden checkbox and the circle). Its props and markup do
// not change. For a check that stands alone, use BareField + CheckInput.
// TickGroup: a FormGroup of Ticks with an optional title; it is a FormGroup, so it mixes with rows.
export function Tick({
  label,
  detail,
  checked,
  disabled,
  onToggle,
}: {
  label: string;
  detail?: string;
  checked: boolean;
  disabled?: boolean;
  onToggle: () => void;
}): JSX.Element {
  return (
    <label className={`fr tick ring-in-within${disabled ? " off" : ""}`}>
      <span className="tx">
        <span className="l">{label}</span>
        {detail != null ? <span className="d">{detail}</span> : null}
      </span>
      <input
        type="checkbox"
        className="sr"
        checked={checked}
        disabled={disabled}
        onChange={() => onToggle()}
      />
      <span className="tk" aria-hidden="true">
        <Icon name="check" size={14} strokeWidth={2.4} />
      </span>
    </label>
  );
}
