import type { IBroadcast } from "@j13b/state/core";
import type { HourCycle, IsoTime } from "./iso_time";
import type { TimeCommit } from "./time_text";

// (0.4.0, TIME) The state of one TimeInput: the typed text and the open list. The same pattern as
// DatePickerPresenter (text, handleType, handleCommit, handleValue, open, focused, handleKey,
// handlePick). It reads no clock.
//
// The list: timeChoicesOf({ step, min, max }). handleOpen(value) focuses the value, or else the
// choice nearest to it (a value between two steps focuses the earlier one), or else the first
// choice at or after `anchor` (default "09:00": a list opened empty starts at the working day).
// Keys (handleKey): ArrowDown / ArrowUp one choice (it stops at the ends, no wrap); PageDown /
// PageUp one hour of choices; Home / End the first / last choice; Enter or Space picks the focused
// choice. Type-ahead (handleTypeAhead(char)): digits and a/p build a short buffer that the parser
// reads ("9" -> the first choice at 9 AM; "9", "3" -> 9:30; then "p" -> 9:30 PM); the focus goes to
// the first choice at or after the parsed time. The buffer resets on any other key, on a pick and on
// close; it never resets by time (no timer; a person who stops typing types a new digit to start
// again after a key that is not type-ahead).
// handlePick(time) gives "picked" (the text becomes formatTime(time); closes) or "refused" for a
// time outside min..max.
export type TimeKey = "ArrowUp" | "ArrowDown" | "PageUp" | "PageDown" | "Home" | "End" | "Enter" | " ";

export type TimePickOutcome = { kind: "picked"; time: IsoTime } | { kind: "refused"; reason: "before_min" | "after_max" };

export type TimeKeyOutcome = { kind: "moved"; focused: IsoTime } | TimePickOutcome | { kind: "none" };

export interface TimePickerConfig {
  step?: number;
  min?: IsoTime;
  max?: IsoTime;
  cycle?: HourCycle;
  anchor?: IsoTime;
}

// The default step of the list, in minutes.
export const DEFAULT_TIME_STEP = 15;

export class TimePickerPresenter {
  constructor(config: TimePickerConfig = {}) {
    void config;
  }

  get open(): IBroadcast<boolean> {
    throw new Error("not implemented");
  }

  get choices(): readonly IsoTime[] {
    throw new Error("not implemented");
  }

  get focused(): IBroadcast<IsoTime | null> {
    throw new Error("not implemented");
  }

  get text(): IBroadcast<string> {
    throw new Error("not implemented");
  }

  handleOpen(value: IsoTime | null): void {
    void value;
    throw new Error("not implemented");
  }

  handleKey(key: TimeKey): TimeKeyOutcome {
    void key;
    throw new Error("not implemented");
  }

  handleTypeAhead(char: string): TimeKeyOutcome {
    void char;
    throw new Error("not implemented");
  }

  handlePick(time: IsoTime): TimePickOutcome {
    void time;
    throw new Error("not implemented");
  }

  handleClose(): void {
    throw new Error("not implemented");
  }

  handleValue(value: IsoTime | null): void {
    void value;
    throw new Error("not implemented");
  }

  handleType(text: string): void {
    void text;
    throw new Error("not implemented");
  }

  handleCommit(value: IsoTime | null, clearable: boolean): TimeCommit {
    void value;
    void clearable;
    throw new Error("not implemented");
  }

  dispose(): void {
    throw new Error("not implemented");
  }
}
