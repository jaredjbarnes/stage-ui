import type { IsoTime } from "./iso_time";

// (0.4.0, TIME) The result of a time that a person types into a TimeInput. The same shape as
// day_text.ts, so an app sets and clears its field error from one callback (onTyped).
//   not_a_time    the text has no form that the parser knows ("noon-ish", "9:3:0").
//   no_such_time  the form is known, but the time does not exist ("13:00 PM", "9:75", "25:00").
//   before_min / after_max   a real time outside min..max.
export type TimeTextRefusalReason = "not_a_time" | "no_such_time" | "before_min" | "after_max";

export type ParsedTimeText =
  | { kind: "time"; time: IsoTime }
  | { kind: "empty" }
  | { kind: "refused"; reason: Extract<TimeTextRefusalReason, "not_a_time" | "no_such_time"> };

// One commit (Enter, or the focus leaves the text box). The same rules as DayTextOutcome:
//   time     onChange(time), also when it equals the value. The text becomes formatTime(time).
//   cleared  the text is empty, the field is clearable and has a value. onChange(null).
//   kept     nothing changes; the text goes back to the value.
//   refused  no onChange; the text stays as typed.
export type TimeTextOutcome =
  | { kind: "time"; time: IsoTime }
  | { kind: "cleared" }
  | { kind: "kept" }
  | { kind: "refused"; reason: TimeTextRefusalReason; text: string };

// "untouched": no keystroke since the last commit, pick or value. No callback.
export type TimeCommit = TimeTextOutcome | { kind: "untouched" };

export const TIME_TEXT_WORDS: Readonly<Record<TimeTextRefusalReason, string>> = {
  not_a_time: "Write the time as 9:30 AM.",
  no_such_time: "That time does not exist.",
  before_min: "That time is too early.",
  after_max: "That time is too late.",
};

// The placeholder of an empty TimeInput, for each hour cycle.
export const TIME_PLACEHOLDER_12 = "h:mm AM";
export const TIME_PLACEHOLDER_24 = "HH:MM";
