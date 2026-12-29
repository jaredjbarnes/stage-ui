import { type IBroadcast, Signal } from "@j13b/state/core";
import { formatTime } from "./format_time";
import { type HourCycle, type IsoTime, MINUTES_IN_DAY } from "./iso_time";
import { minutesOf } from "./minutes_of";
import { parseTypedTime } from "./parse_typed_time";
import { timeChoicesOf } from "./time_choices_of";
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
// (review part b, BUG-07) Type-ahead: when buffer + char does not parse to a time, the buffer starts
// again from char alone ("p" then "3" goes to 3:00 PM; it is never dead). When buffer + char
// parses, it refines (HOLD: "2" then "3" is 23:00; to search again, press any key that is not
// type-ahead, as an arrow).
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

// The time where a list that opens with no value starts: the working day.
const DEFAULT_ANCHOR: IsoTime = "09:00";

// The keys that build the type-ahead buffer: digits, and a / p (with an optional m) for AM / PM.
const TYPE_AHEAD = /^[0-9apm]$/i;

export class TimePickerPresenter {
  private readonly _open = new Signal<boolean>(false);
  private readonly _focused = new Signal<IsoTime | null>(null);
  private readonly _text = new Signal<string>("");
  private readonly _choices: readonly IsoTime[];
  private readonly _min: number;
  private readonly _max: number;
  private readonly _cycle: HourCycle;
  private readonly _anchor: IsoTime;
  // The choices of one hour: the size of a PageUp / PageDown move.
  private readonly _page: number;
  // True from a keystroke to the next value, pick or commit that is not refused.
  private _edited = false;
  private _buffer = "";

  constructor(config: TimePickerConfig = {}) {
    const step = config.step ?? DEFAULT_TIME_STEP;

    this._choices = timeChoicesOf({ step, min: config.min, max: config.max });
    this._min = config.min == null ? 0 : minutesOf(config.min);
    this._max = config.max == null ? MINUTES_IN_DAY - 1 : minutesOf(config.max);
    if (this._min > this._max) {
      throw new Error(
        `TimePickerPresenter: min must not be after max, got min ${config.min} and max ${config.max}.`
      );
    }
    this._cycle = config.cycle ?? 12;
    this._anchor = config.anchor ?? DEFAULT_ANCHOR;
    this._page = Math.max(1, Math.floor(60 / step));
  }

  // ─── The list ───

  get open(): IBroadcast<boolean> {
    return this._open.broadcast;
  }

  get choices(): readonly IsoTime[] {
    return this._choices;
  }

  get focused(): IBroadcast<IsoTime | null> {
    return this._focused.broadcast;
  }

  handleOpen(value: IsoTime | null): void {
    this._buffer = "";
    this._focused.set(this._choices[this._openIndex(value)] ?? null);
    this._open.set(true);
  }

  handleKey(key: TimeKey): TimeKeyOutcome {
    this._buffer = "";
    const focused = this._focused.get();

    if (!this._open.get() || focused == null) return NONE;

    const at = this._choices.indexOf(focused);
    const last = this._choices.length - 1;

    switch (key) {
      case "ArrowDown":
        return this._moveTo(Math.min(at + 1, last), at);
      case "ArrowUp":
        return this._moveTo(Math.max(at - 1, 0), at);
      case "PageDown":
        return this._moveTo(Math.min(at + this._page, last), at);
      case "PageUp":
        return this._moveTo(Math.max(at - this._page, 0), at);
      case "Home":
        return this._moveTo(0, at);
      case "End":
        return this._moveTo(last, at);
      case "Enter":
      case " ":
        return this.handlePick(focused);
    }
  }

  handleTypeAhead(char: string): TimeKeyOutcome {
    if (!this._open.get() || !TYPE_AHEAD.test(char)) {
      this._buffer = "";

      return NONE;
    }
    const typed = char.toLowerCase();
    const refined = parseTypedTime(this._buffer + typed, this._cycle);
    // (BUG-07) When buffer + char is not a time, the search starts again from char alone, so the
    // type-ahead is never dead ("p" then "3" goes to 3:00 PM).
    const parsed = refined.kind === "time" ? refined : parseTypedTime(typed, this._cycle);

    this._buffer = refined.kind === "time" ? this._buffer + typed : typed;
    if (parsed.kind !== "time") return NONE;

    const target = minutesOf(parsed.time);
    const at = this._choices.findIndex((choice) => minutesOf(choice) >= target);

    if (at < 0) return NONE;

    return this._moveTo(at, -1);
  }

  handlePick(time: IsoTime): TimePickOutcome {
    const minutes = minutesOf(time);

    if (minutes < this._min) return { kind: "refused", reason: "before_min" };
    if (minutes > this._max) return { kind: "refused", reason: "after_max" };
    this._text.set(formatTime(time, this._cycle));
    this._edited = false;
    this.handleClose();

    return { kind: "picked", time };
  }

  handleClose(): void {
    this._buffer = "";
    this._open.set(false);
  }

  // ─── The text box ───

  get text(): IBroadcast<string> {
    return this._text.broadcast;
  }

  handleValue(value: IsoTime | null): void {
    this._text.set(this._textOf(value));
    this._edited = false;
  }

  handleType(text: string): void {
    this._text.set(text);
    this._edited = true;
  }

  handleCommit(value: IsoTime | null, clearable: boolean): TimeCommit {
    if (!this._edited) return { kind: "untouched" };

    const text = this._text.get();
    const parsed = parseTypedTime(text, this._cycle);

    switch (parsed.kind) {
      case "refused":
        return { kind: "refused", reason: parsed.reason, text };
      case "empty":
        this._edited = false;
        if (value != null && clearable) return { kind: "cleared" };
        this._text.set(this._textOf(value));

        return { kind: "kept" };
      case "time": {
        const minutes = minutesOf(parsed.time);

        if (minutes < this._min) return { kind: "refused", reason: "before_min", text };
        if (minutes > this._max) return { kind: "refused", reason: "after_max", text };
        this._edited = false;
        this._text.set(formatTime(parsed.time, this._cycle));

        return { kind: "time", time: parsed.time };
      }
    }
  }

  dispose(): void {
    this._open.dispose();
    this._focused.dispose();
    this._text.dispose();
  }

  // ─── Helpers ───

  private _textOf(value: IsoTime | null): string {
    return value == null ? "" : formatTime(value, this._cycle);
  }

  // The value itself, else the last choice before it (the earlier step), else the first choice. No
  // value: the first choice at or after the anchor, else the last choice.
  private _openIndex(value: IsoTime | null): number {
    if (value == null) {
      const anchor = minutesOf(this._anchor);
      const at = this._choices.findIndex((choice) => minutesOf(choice) >= anchor);

      return at < 0 ? this._choices.length - 1 : at;
    }

    const target = minutesOf(value);
    let found = 0;

    this._choices.forEach((choice, index) => {
      if (minutesOf(choice) <= target) found = index;
    });

    return found;
  }

  // A move to `index`. The same place (an end of the list) is no move.
  private _moveTo(index: number, from: number): TimeKeyOutcome {
    const choice = this._choices[index];

    if (choice == null || index === from) return NONE;
    this._focused.set(choice);

    return { kind: "moved", focused: choice };
  }
}

const NONE: TimeKeyOutcome = { kind: "none" };
