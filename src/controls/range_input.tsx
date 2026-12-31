import { type CSSProperties, type KeyboardEvent, type PointerEvent, useRef } from "react";
import { busyLockOf } from "./busy_lock";
import { useFieldState } from "./field_context";
import {
  defaultRangeFormat,
  rangeKeyValue,
  rangeMoveEnd,
  rangePercentOf,
  type RangeSpec,
  snapRangeValue,
} from "./range_value";

// (0.4.0, RANGE) A number in a range: a slider and its value. The control of the FieldRow family:
// it goes in a FieldRow (label left; slider and value right) or in a BareField (alone; the label is
// sr). A BareField IS the way a control stands alone in stage-ui, so there is no third form.
//   <span class="rng" style={{ "--rv-ch": `${readoutChars}ch` }}>
//     <input type="range" class="rg" id={id} min max step value
//            style={{ "--pct": `${rangePercentOf(value, spec)}%` }}
//            aria-valuetext={format(value)} aria-describedby={describedBy}
//            aria-invalid={field.invalid || undefined} disabled={field.disabled}
//            [aria-busy="true" aria-disabled="true" while field.busy] />
//     <output class="rv" for={id} aria-hidden="true">{format(value)}</output>
//   </span>
// format: (value) => string, default defaultRangeFormat. The unit goes in format ("1.0 s", "70%").
// readoutChars: the longer of format(min) and format(max), in characters, so the readout never
//   changes width as the value moves.
// The output is aria-hidden: the input already says aria-valuetext, so the value is read once.
// Keys: onKeyDown asks rangeKeyValue; a number -> preventDefault and onChange(number) (when it
//   differs). Pointer: the native drag; onChange(snapRangeValue(Number(event.target.value))).
//   (0.5.3, STAGE-RANGE-AT) A native change with no move open (assistive technology sets the value
//   with no pointer and no key) calls onChange and then onCommit with the snapped value.
// No ring class on span.rng: the row (FieldRow .fr, BareField div.bare) draws the one ring (D21).
// While the row saves (field.busy, see field_context.ts) the control takes no change: keys other
//   than busyKeyPasses lets through are blocked, the pointerdown is blocked (preventDefault, then focus the
//   input by script so the focus and the ring stay), and onChange is not called.
// Look (css/base.css, from save-states-mock.html rev 10; neutral by the colour rule, D22):
//   .rng { display flex; align-items center; gap 12px; flex 0 1 260px; min-width 120px;
//          margin-left auto; --rg-h 4px; --rg-thumb 18px }
//   track: height var(--rg-h), radius 999px, background linear-gradient(90deg, var(--p) 0
//          var(--pct), var(--line2) var(--pct) 100%) (Firefox: -moz-range-progress var(--p));
//   thumb: var(--rg-thumb) circle, background var(--p), box-shadow 0 1px 3px rgba(0,0,0,.45);
//          scale(1.12) on :active (no transition under reduced motion);
//   .rv: 13px var(--mono), tabular figures, var(--muted), min-width var(--rv-ch), text-align right.
//   .fr:has(> .rng) { cursor: default }
//   (rev 10 check) A bare range is in the ghost exclusions too: div.bare.ghost.bad,
//     div.bare.ghost hover and focus-within, and the bare hover all add :not(:has(> .rng)), as for
//     the bare toggles. A bare range with an error shows the disc and no red border.
//   (HALO, Jared: "give the range a little more room to breath with the halo") A bare range keeps
//     the GEOMETRY of a bare frame of its size: height var(--h-md|sm|xs) and padding 0
//     var(--ctl-px-md|sm|xs); only the border and the fill are transparent. The ring is the normal
//     bare ring (inset 3px, radius calc(var(--ctl-r-*) - 3px)); it has no ::after inset rule.
//     So the thumb has 7, 4 and 4 px above and below it inside the ring, the track ends 12, 8 and
//     6 px from it, and a bare range is as tall as the other bare controls beside it.
//   div.bare:has(> .rng): a transparent border and background only.
//   div.bare.sm > .rng { --rg-thumb: 16px }; div.bare.xs > .rng { --rg-h: 3px; --rg-thumb: 12px;
//     gap 8px } and .rv 12px. md is the default (a FieldRow).
//   Both themes: only tokens, no fixed colour except the thumb shadow.
export interface RangeInputProps extends RangeSpec {
  id: string;
  describedBy?: string;
  value: number;
  onChange: (value: number) => void;
  format?: (value: number) => string;
  // (Jared: the save cycle on a range; D32, BUG-E01) onCommit gets the value at the END OF A MOVE.
  // onChange follows the drag; onCommit is where an app starts a save, so one move makes at most
  // ONE save. (0.5.3, STAGE-RANGE-AT, CHANGE) Each move ends with one onCommit, also when the final
  // value equals the start. An app that saves only on a change compares the value itself.
  //   A move STARTS on a primary pointerdown on the input (button 0; the busy lock already refuses
  //   it while the row saves), or on the keydown of a range key when no move is open. The start
  //   keeps the `value` prop of that moment. The pointerdown also calls
  //   setPointerCapture(pointerId) (when the element has it), so the let-go reaches the input in
  //   every engine (S-E01).
  //   A move ENDS on pointerup, pointercancel (a touch drag that becomes a scroll, S-E02), the keyup
  //   of a range key, or blur. The end reads snapRangeValue(Number(input.value)) and calls
  //   rangeMoveEnd(start, final) (range_value.ts). A number goes to onCommit; null sends nothing
  //   (no open move: a stray pointerup or a right-click).
  //   The open move is a ref in the view (number | null), cleared at each end.
  //   (0.5.3, STAGE-RANGE-AT) A native change with no open move is a move of its own: assistive
  //   technology (a screen reader swipe, voice control) sets the value with no pointer and no key.
  //   It calls onChange and then onCommit with the same snapped value.
  // While the row saves (D25) no move starts, and a commit is dropped by the lock.
  onCommit?: (value: number) => void;
}

export function RangeInput({
  id,
  describedBy,
  value,
  min,
  max,
  step,
  onChange,
  onCommit,
  format,
}: RangeInputProps): JSX.Element {
  const field = useFieldState();
  const spec: RangeSpec = { min, max, step };
  const formatOf = format ?? ((n: number) => defaultRangeFormat(n, spec));
  const lock = busyLockOf(field.busy === true);
  // A disabled range takes no change either (a key event still reaches a disabled input).
  const change = field.disabled ? noop : lock.change(onChange);
  const commit = field.disabled || onCommit == null ? noop : lock.change(onCommit);
  // (D32) The open move: the value at its start, or null. One move makes at most one commit.
  const moveStart = useRef<number | null>(null);
  const startMove = () => {
    if (moveStart.current == null) moveStart.current = value;
  };
  // The end of a move: the final value goes to onCommit (rangeMoveEnd gives null with no open move).
  const endMove = (input: HTMLInputElement) => {
    const start = moveStart.current;

    moveStart.current = null;
    const final = rangeMoveEnd(start, snapRangeValue(Number(input.value), spec));

    if (final != null) commit(final);
  };
  const onPointerDown = (event: PointerEvent<HTMLInputElement>) => {
    if (event.button !== 0) return;
    startMove();
    // The let-go reaches the input in every engine.
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };
  const readoutChars = Math.max(formatOf(min).length, formatOf(max).length);
  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    const next = rangeKeyValue(event.key, value, spec);

    if (next == null) return;
    // Each range key is done here, so every engine moves the same way.
    event.preventDefault();
    startMove();
    if (next !== value) change(next);
  };

  return (
    <span className="rng" style={{ "--rv-ch": `${readoutChars}ch` } as CSSProperties}>
      <input
        type="range"
        className="rg"
        id={id}
        min={min}
        max={max}
        step={step}
        value={value}
        style={{ "--pct": `${rangePercentOf(value, spec)}%` } as CSSProperties}
        aria-valuetext={formatOf(value)}
        aria-describedby={describedBy}
        aria-invalid={field.invalid ? true : undefined}
        disabled={field.disabled}
        {...lock.marks}
        onKeyDown={lock.key(onKeyDown)}
        onPointerDown={lock.pointer(onPointerDown)}
        onPointerUp={(event) => endMove(event.currentTarget)}
        onPointerCancel={(event) => endMove(event.currentTarget)}
        onBlur={(event) => endMove(event.currentTarget)}
        onKeyUp={(event) => {
          // Only the keyup of a range key ends a move.
          if (rangeKeyValue(event.key, value, spec) != null) endMove(event.currentTarget);
        }}
        onChange={(event) => {
          const next = snapRangeValue(Number(event.target.value), spec);

          change(next);
          // No open move: the change came from assistive technology, so it is a whole move.
          if (moveStart.current == null) commit(next);
        }}
      />
      <output className="rv" htmlFor={id} aria-hidden="true">
        {formatOf(value)}
      </output>
    </span>
  );
}

const noop = () => {};
