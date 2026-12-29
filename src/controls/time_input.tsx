import type { HourCycle, IsoTime } from "../clock/iso_time";
import type { TimeTextOutcome } from "../clock/time_text";

// (0.4.0, TIME, Jared 2026-12-29: "We need to make a time input too, the built is is just ugly")
// A time of day, in a FieldRow or a BareField: the sibling of the TYPED DateInput, with the same
// markup and classes, so the row and bare CSS (.dval-in, .dcal) already fit and the size scale,
// `save` (an overlay on the container) and the error disc work with no change.
//   <input id={id} class="dval-in" type="text" inputMode="text" value={picker.text}
//     placeholder={placeholder ?? (cycle 12 ? "h:mm AM" : "HH:MM")} autoComplete="off"
//     spellCheck={false} aria-describedby={describedBy} aria-invalid and disabled from the row>
//   <button type="button" class="dcal ring-in" aria-label="Choose a time" aria-haspopup="listbox"
//     aria-expanded aria-controls={listId} disabled from the row><Icon name="clock" /></button>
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

export function TimeInput(props: TimeInputProps): JSX.Element {
  void props;
  throw new Error("not implemented");
}
