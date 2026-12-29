import { busyLockOf } from "./busy_lock";
import { useFieldState } from "./field_context";

// (0.4.0, TOGGLE) The switch itself, for a Switch row or a BareField:
//   <input type="checkbox" role="switch" class="sr" id={id} checked={on} aria-checked={on}
//          disabled={field.disabled} aria-describedby={describedBy} onChange={onToggle} />
//   <span class="sw" aria-hidden="true"><span class="knob" /></span>
// The input is the real control (Space toggles it, a screen reader says "switch, on"). `disabled`
// comes from FieldContext, as CheckInput.
// Look (tokens only): the track 40 x 24 px, radius 12; the knob 18 px, 3 px from the edge.
//   off: track var(--raise2) with a 1 px var(--line2) border; knob var(--muted) at the left.
//   on:  track var(--p); knob var(--onp) at the right (translateX(16px); rtl: -16px).
// Motion: the knob moves with transform 0.16s var(--ease); the track fill with 0.16s.
// prefers-reduced-motion: reduce: no transition (the knob jumps).
export interface SwitchInputProps {
  id?: string;
  describedBy?: string;
  // (review part c, BUG-C02) The id of the label words only (Switch: `${id}-label`): aria-labelledby.
  labelledBy?: string;
  on: boolean;
  onToggle: () => void;
}

export function SwitchInput({ id, describedBy, labelledBy, on, onToggle }: SwitchInputProps): JSX.Element {
  const field = useFieldState();
  // (D25) While the row saves: no toggle. React puts a controlled checkbox back by itself.
  const lock = busyLockOf(field.busy === true);
  const toggle = lock.change(onToggle);

  return (
    <>
      <input
        type="checkbox"
        role="switch"
        className="sr"
        id={id}
        checked={on}
        aria-checked={on}
        disabled={field.disabled}
        aria-labelledby={labelledBy}
        aria-describedby={describedBy}
        {...lock.marks}
        onKeyDown={lock.key()}
        onPointerDown={lock.pointer()}
        onChange={() => toggle()}
      />
      <span className="sw" aria-hidden="true">
        <span className="knob" />
      </span>
    </>
  );
}
