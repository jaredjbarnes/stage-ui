import { busyLockOf } from "./busy_lock";
import { useFieldState } from "./field_context";
import { Icon } from "./icon";

// (0.3.1) The round check of Tick, as a control: a hidden native checkbox and the 22 px circle.
// Tick (the row) now composes it; a BareField can hold it (a check with no visible text, for
// example in a table cell or a toolbar).
// Draw (a fragment):
//   <input type="checkbox" id={id} className="sr" checked={checked} disabled={field.disabled}
//     aria-invalid={field.invalid || undefined} aria-describedby={describedBy}
//     onChange={() => onToggle()} />
//   <span className="tk" aria-hidden="true"><Icon name="check" size={14} strokeWidth={2.4} /></span>
// In a BareField, the hidden <label for={id}> names it, and a click on the circle toggles it (the
// frame CSS makes the circle a click target of the label: `.bare .tk` pointer-events none over the
// checkbox, which covers the frame). field = useFieldState().
// Tick 0.3.1 keeps its props and markup: <label class="fr tick …"><span class="tx">…</span>
// <CheckInput id … /></label>, where its own id joins the label (useId).
export interface CheckInputProps {
  id: string;
  describedBy?: string;
  // (review part c, BUG-C02) The id of the label words only (Tick: `${id}-label`): aria-labelledby.
  labelledBy?: string;
  checked: boolean;
  onToggle: () => void;
}

export function CheckInput({ id, describedBy, labelledBy, checked, onToggle }: CheckInputProps): JSX.Element {
  const field = useFieldState();
  // (D25) While the row saves: no toggle. React puts a controlled checkbox back by itself.
  const lock = busyLockOf(field.busy === true);
  const toggle = lock.change(onToggle);

  return (
    <>
      <input
        type="checkbox"
        id={id}
        className="sr"
        checked={checked}
        disabled={field.disabled}
        aria-invalid={field.invalid ? true : undefined}
        aria-labelledby={labelledBy}
        aria-describedby={describedBy}
        {...lock.marks}
        onKeyDown={lock.key()}
        onPointerDown={lock.pointer()}
        onChange={() => toggle()}
      />
      <span className="tk" aria-hidden="true">
        <Icon name="check" size={14} strokeWidth={2.4} />
      </span>
    </>
  );
}
