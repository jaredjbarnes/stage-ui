import type { ParsedDayText } from "./day_text";

// (design system 0.3.0) Pure. The day in a text that a person typed. Space at the two ends is
// removed first. Letter case does not matter. The forms (en-US, the order of the field text):
//   M/D/YYYY and M-D-YYYY     "12/27/2026", "1/5/2026", "01-05-2026" (1 or 2 digits for M and D)
//   YYYY-MM-DD                "2026-12-27" (parseIsoDay)
//   Mon D, YYYY               "Dec 27, 2026", "dec 27 2026", "December 27, 2026" (the comma is
//                             optional; a month name of 3 letters or the full name of MONTH_NAMES)
// Results:
//   ""  or only space                     { kind: "empty" }
//   a known form and a real day           { kind: "day", day }
//   a known form, no such day             { kind: "refused", reason: "no_such_day" }
//                                         ("02/30/2026", "13/01/2026", "2026-02-30")
//   any other text                        { kind: "refused", reason: "not_a_date" }
//                                         ("hello", "12/27/26": a year of 2 digits is refused,
//                                         because a birth date of "26" has two meanings)
// The year must have 4 digits. No limits are checked here (see DatePickerPresenter.handleCommit).
export function parseTypedDay(text: string): ParsedDayText {
  void text;
  throw new Error("not implemented");
}
