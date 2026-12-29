import { useRef } from "react";
import { busyLockOf } from "./busy_lock";
import { useFieldState } from "./field_context";

export interface SegOption<K extends string> {
  key: K;
  label: string;
  // A quiet count after the label ("Env 2").
  count?: number;
}

// (design system 0.2.0) CHANGE: each segment has `ring-in` (the ring inside the segment). Arrow keys
// move the selection (roving tabindex: only the selected segment is in the Tab order). Use it for 2
// to 4 named views; a choice of more is a SelectRow.
// (0.3.1, SIZE) A segment is sm of the control scale (36 px); small is xs (32 px). No change of size.
// A pill track of mutually exclusive choices; the selected segment is filled.
// (review part d, BUG-D02, CHANGE) Segmented reads the lock too (useFieldState, busyLockOf): in a
// saving row, a press or an arrow changes nothing. Outside a row (the view tabs), busy is false.
export function Segmented<K extends string>({
  options,
  value,
  onChange,
  label,
  small,
}: {
  options: readonly SegOption<K>[];
  value: K;
  onChange: (k: K) => void;
  label: string;
  small?: boolean;
}) {
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  // (D29) In a saving row: no change, and the arrows do not move. Outside a row, busy is false.
  const lock = busyLockOf(useFieldState().busy === true);
  const change = lock.change(onChange);
  const selected = options.findIndex(({ key }) => key === value);
  // With no match, the first segment is the one in the Tab order.
  const tabbable = selected < 0 ? 0 : selected;

  return (
    <div className={`seg${small ? " sm" : ""}`} role="tablist" aria-label={label}>
      {options.map((o, i) => (
        <button
          key={o.key}
          ref={(el) => {
            buttons.current[i] = el;
          }}
          type="button"
          role="tab"
          className="ring-in"
          aria-selected={o.key === value}
          tabIndex={i === tabbable ? 0 : -1}
          {...lock.marks}
          onClick={() => change(o.key)}
          onKeyDown={lock.key((e) => {
            const next = segmentAfterKey(e.key, i, options.length);

            if (next == null) return;
            e.preventDefault();
            const option = options[next];

            if (option == null) return;
            change(option.key);
            buttons.current[next]?.focus();
          })}
        >
          {o.label}
          {o.count != null && o.count > 0 ? <span className="n">{o.count}</span> : null}
        </button>
      ))}
    </div>
  );
}

// Pure. The segment that a key moves to, or null for a key that does not move. The arrows wrap
// around; Home and End go to the ends.
export function segmentAfterKey(key: string, at: number, count: number): number | null {
  switch (key) {
    case "ArrowRight":
    case "ArrowDown":
      return (at + 1) % count;
    case "ArrowLeft":
    case "ArrowUp":
      return (at - 1 + count) % count;
    case "Home":
      return 0;
    case "End":
      return count - 1;
    default:
      return null;
  }
}
