import { useSignalValue } from "@j13b/react-state";
import { type ChangeEvent, type KeyboardEvent, useCallback, useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { formatTime } from "../clock/format_time";
import type { HourCycle, IsoTime } from "../clock/iso_time";
import { DEFAULT_TIME_STEP, type TimeKey, TimePickerPresenter } from "../clock/time_picker_presenter";
import { TIME_PLACEHOLDER_12, TIME_PLACEHOLDER_24, type TimeTextOutcome } from "../clock/time_text";
import { Popover } from "../overlay/popover";
import { busyLockOf } from "./busy_lock";
import { useFieldState } from "./field_context";
import { Icon } from "./icon";

// (0.4.0, TIME, Jared 2026-12-29: "We need to make a time input too, the built is is just ugly")
// A time of day, in a FieldRow or a BareField: the sibling of the TYPED DateInput, with the same
// markup and classes, so the row and bare CSS (.dval-in, .dcal) already fit and the size scale,
// `save` (an overlay on the container) and the error disc work with no change.
//   <input id={id} class="dval-in" type="text" inputMode="text" value={picker.text}
//     placeholder={placeholder ?? (cycle 12 ? "h:mm AM" : "HH:MM")} autoComplete="off"
//     spellCheck={false} aria-describedby={describedBy} aria-invalid and disabled from the row>
//   <button type="button" class="dcal ring-in" aria-label="Choose a time" aria-haspopup="dialog"
//     aria-expanded aria-controls={listId} disabled from the row><Icon name="clock" /></button>
// (review C-UI040-R3) The Popover is role "dialog", label "Choose a time" (PopoverRole stays as it
// is), with the listbox inside it, so aria-haspopup is "dialog", as DateInput.
// The open list: a Popover (placement bottom/end, class "tlist", focus "none"), with
//   <ul role="listbox" id={listId} aria-label="Times" aria-activedescendant={focused option id}
//     tabIndex={0}>  (the listbox holds the focus; the focused option is aria-activedescendant)
//     <li role="option" id={`${listId}-${hhmm}`} aria-selected={time === value}>{formatTime}</li>
//   </ul>
//   max-height 6 options (216 px), scroll; the focused option scrolls into view; option height
//   36 px, radius --r-sm, 14 px mono; the value has the --p fill, the focused one var(--raise2).
// Act: as typed DateInput. Each keystroke in the input: handleType (no onChange). Enter or blur:
// handleCommit(value, clearable) -> onTyped(outcome) ("untouched" calls nothing); "time" also
// calls onChange(time); "cleared" onChange(null). ArrowDown in the input (or a click on the clock
// button) opens the list. In the list: handleKey and handleTypeAhead (a printable key); a click or
// Enter on an option picks: onTyped({ kind: "time", time }), onChange(time), the list closes, the
// focus goes back to the input. Escape closes, the focus goes back. A click outside closes.
// Not native: no <input type="time">, so it looks the same on each OS, and the save overlay and
// the error disc sit as on every other control.
// hourCycle 24 is cheap: it changes only formatTime, the parser default for a bare number and the
// placeholder.
export interface TimeInputProps {
  id: string;
  describedBy?: string;
  value: IsoTime | null;
  placeholder?: string;
  // Minutes between the choices of the list. Default DEFAULT_TIME_STEP (15). A typed time need
  // not be on a step ("9:07 AM" is a value).
  step?: number;
  min?: IsoTime;
  max?: IsoTime;
  clearable?: boolean;
  hourCycle?: HourCycle;
  onChange: (time: IsoTime | null) => void;
  onTyped?: (outcome: TimeTextOutcome) => void;
}

// (review part d, BUG-D01, CHANGE) The open list is part of the lock (D25): its onKeyDown goes
// through lock.key (Escape still closes it) and each option click through lock.change(pick). So a
// pick or an Enter in the list while the row saves changes nothing. The list may stay open.
export function TimeInput({
  id,
  describedBy,
  value,
  placeholder,
  step = DEFAULT_TIME_STEP,
  min,
  max,
  clearable = false,
  hourCycle = 12,
  onChange,
  onTyped,
}: TimeInputProps): JSX.Element {
  const row = useFieldState();
  // (D25) While the row saves: no typing, no list and no change.
  const lock = busyLockOf(row.busy === true);
  const input = useRef<HTMLInputElement>(null);
  const anchor = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement | null>(null);
  // The Portal mounts its children one pass after the Popover opens, so the listbox takes the
  // focus when it is attached (a stable callback ref), not in an effect of this component.
  const attachList = useCallback((element: HTMLUListElement | null) => {
    list.current = element;
    element?.focus();
  }, []);
  // Set by a pick or an Escape: the focus goes back to the text box when the list closes.
  const returnFocus = useRef(false);
  const picker = useMemo(
    () => new TimePickerPresenter({ step, min, max, cycle: hourCycle }),
    [step, min, max, hourCycle]
  );
  const open = useSignalValue(picker.open);
  const text = useSignalValue(picker.text);
  const focused = useSignalValue(picker.focused);
  const listId = `${id}-times`;
  const optionId = (time: IsoTime) => `${listId}-${time.replace(":", "")}`;

  // (D33, TO BUILD) StrictMode kills this presenter: make it with useOwnedPresenter
  // (use_owned_presenter.ts) and remove this effect and the useState or useMemo.
  useEffect(() => () => picker.dispose(), [picker]);
  // The text follows the value prop, and drops a text that was not committed.
  useLayoutEffect(() => {
    picker.handleValue(value);
  }, [picker, value]);
  // When the list closes by a pick or an Escape, the focus goes back to the text box. (This runs
  // after the Popover gave it to its anchor.)
  useLayoutEffect(() => {
    if (open) return;
    if (returnFocus.current) {
      returnFocus.current = false;
      input.current?.focus();
    }
  }, [open]);
  // The focused option scrolls into view.
  useLayoutEffect(() => {
    if (!open || focused == null) return;
    list.current?.querySelector(`#${CSS.escape(optionId(focused))}`)?.scrollIntoView?.({ block: "nearest" });
  });

  const commit = () => {
    const outcome = picker.handleCommit(value, clearable);

    // No edit since the last commit, pick or value: no callback.
    if (outcome.kind === "untouched") return;
    onTyped?.(outcome);
    if (outcome.kind === "time") onChange(outcome.time);
    else if (outcome.kind === "cleared") onChange(null);
  };
  const pick = (time: IsoTime) => {
    const outcome = picker.handlePick(time);

    if (outcome.kind !== "picked") return;
    returnFocus.current = true;
    onTyped?.({ kind: "time", time });
    onChange(time);
  };
  const onListKey = (event: KeyboardEvent<HTMLUListElement>) => {
    if (isTimeKey(event.key)) {
      event.preventDefault();
      const outcome = picker.handleKey(event.key);

      if (outcome.kind === "picked") pick(outcome.time);

      return;
    }
    // A printable key is type-ahead; any other key (Tab, Shift) only resets its buffer.
    if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      event.preventDefault();
    }
    picker.handleTypeAhead(event.key);
  };

  return (
    <>
      <input
        ref={input}
        id={id}
        className="dval-in"
        type="text"
        inputMode="text"
        value={text}
        placeholder={placeholder ?? (hourCycle === 12 ? TIME_PLACEHOLDER_12 : TIME_PLACEHOLDER_24)}
        autoComplete="off"
        spellCheck={false}
        aria-describedby={describedBy}
        aria-invalid={row.invalid ? true : undefined}
        disabled={row.disabled}
        {...lock.marks}
        onPointerDown={lock.pointer()}
        onChange={lock.change((event: ChangeEvent<HTMLInputElement>) => picker.handleType(event.target.value))}
        onKeyDown={lock.key((event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            commit();
          } else if (event.key === "ArrowDown") {
            event.preventDefault();
            picker.handleOpen(value);
          }
        })}
        onBlur={commit}
      />
      <button
        ref={anchor}
        type="button"
        className="dcal ring-in"
        aria-label="Choose a time"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={listId}
        disabled={row.disabled}
        {...lock.marks}
        onKeyDown={lock.key()}
        onPointerDown={lock.pointer()}
        onClick={lock.change(() => (open ? picker.handleClose() : picker.handleOpen(value)))}
      >
        <Icon name="clock" size={18} />
      </button>
      <Popover
        anchor={anchor}
        open={open}
        onClose={(reason) => {
          if (reason === "escape") returnFocus.current = true;
          picker.handleClose();
        }}
        role="dialog"
        label="Choose a time"
        placement={TIME_LIST_PLACEMENT}
        focus="none"
        className="tlist"
      >
        <ul
          ref={attachList}
          role="listbox"
          id={listId}
          aria-label="Times"
          aria-activedescendant={focused == null ? undefined : optionId(focused)}
          tabIndex={0}
          onKeyDown={lock.key(onListKey)}
        >
          {picker.choices.map((time) => (
            <li
              key={time}
              role="option"
              id={optionId(time)}
              aria-selected={time === value}
              className={time === focused ? "focused" : undefined}
              onClick={lock.change(() => pick(time))}
            >
              {formatTime(time, hourCycle)}
            </li>
          ))}
        </ul>
      </Popover>
    </>
  );
}

const TIME_LIST_PLACEMENT = { side: "bottom", align: "end" } as const;

const TIME_KEYS: ReadonlySet<string> = new Set<TimeKey>([
  "ArrowUp",
  "ArrowDown",
  "PageUp",
  "PageDown",
  "Home",
  "End",
  "Enter",
  " ",
]);

function isTimeKey(key: string): key is TimeKey {
  return TIME_KEYS.has(key);
}
