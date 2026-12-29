import type { IsoDay } from "./iso_day";

// (design system 0.3.0) The result of a day that a person types into a typed DateInput.
//
// parseTypedDay gives a ParsedDayText. It knows no limits.
// DatePickerPresenter.handleCommit adds the limits (min, max) and the clear rule, and gives a
// DayTextOutcome. The DateInput gives each DayTextOutcome to `onTyped`, and calls onChange for
// "day" and "cleared". So the app sets and clears its own field error from one callback:
//   onTyped={(o) => setError(o.kind === "refused" ? DAY_TEXT_WORDS[o.reason] : null)}
// Failures are data: a refused text is an outcome, never a throw.

// Why a typed text is not a day that the field can take.
//   not_a_date   the text has no form that the parser knows ("hello", "12/27/26", "27.12.2026").
//   no_such_day  the form is known, but the day does not exist ("02/30/2026", "13/01/2026").
//   before_min   a real day before `min`.
//   after_max    a real day after `max`.
export type DayTextRefusalReason = "not_a_date" | "no_such_day" | "before_min" | "after_max";

// What parseTypedDay gives: the limits are not checked here.
export type ParsedDayText =
  | { kind: "day"; day: IsoDay }
  | { kind: "empty" }
  | { kind: "refused"; reason: Extract<DayTextRefusalReason, "not_a_date" | "no_such_day"> };

// What one commit of the typed text gives (Enter, or the focus leaves the text box).
//   day       a real day in min..max. onChange(day) is called, also when it is the same day as
//             the value (so the app can clear an old error). The text becomes formatDayNumeric(day).
//   cleared   the text is empty, the field is `clearable` and has a value. onChange(null).
//   kept      nothing changes: the text is empty and the field cannot be cleared, or it is empty
//             and the value is null. The text goes back to the value (formatDayNumeric, or "").
//             No onChange.
//   refused   no onChange. The text stays as the person typed it, so the person can correct it.
export type DayTextOutcome =
  | { kind: "day"; day: IsoDay }
  | { kind: "cleared" }
  | { kind: "kept" }
  | { kind: "refused"; reason: DayTextRefusalReason; text: string };

// (Rev 1b, BUG-04) What handleCommit gives. "untouched": the person typed nothing since the last
// commit, pick or new value. DateInput then calls no callback, so onTyped never gets it.
export type DayCommit = DayTextOutcome | { kind: "untouched" };

// The default words of each refusal, for an app that has no words of its own. Fixed en-US, as the
// other words of the picker.
export const DAY_TEXT_WORDS: Readonly<Record<DayTextRefusalReason, string>> = {
  not_a_date: "Write the day as MM/DD/YYYY.",
  no_such_day: "That day does not exist.",
  before_min: "That day is too early.",
  after_max: "That day is too late.",
};

// The placeholder of an empty typed DateInput.
export const TYPED_DATE_PLACEHOLDER = "MM/DD/YYYY";
