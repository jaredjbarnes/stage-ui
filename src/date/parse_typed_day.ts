import type { ParsedDayText } from "./day_text";
import { MONTH_NAMES } from "./day_words";
import { daysInMonth } from "./days_in_month";
import { isoDayOf } from "./iso_day_of";

// (design system 0.3.0) Pure. The day in a text that a person typed. Space at the two ends is
// removed first. Letter case does not matter. The forms (en-US, the order of the field text):
//   M/D/YYYY and M-D-YYYY     "12/27/2026", "1/5/2026", "01-05-2026" (1 or 2 digits for M and D)
//                             (rev 1b, S-02) one separator: "12/27-2026" is not_a_date
//   YYYY-MM-DD                "2026-12-27" (parseIsoDay)
//   Mon D, YYYY               "Dec 27, 2026", "dec 27 2026", "December 27, 2026" (the comma is
//                             optional; a month name of 3 letters or the full name of MONTH_NAMES)
//                             (rev 1b, S-02) after the day: a comma, a comma and space, or space:
//                             "Dec 27,2026" gives a day
// Results:
//   ""  or only space                     { kind: "empty" }
//   a known form and a real day           { kind: "day", day }
//   a known form, no such day             { kind: "refused", reason: "no_such_day" }
//                                         ("02/30/2026", "13/01/2026", "2026-02-30")
//   any other text                        { kind: "refused", reason: "not_a_date" }
//                                         ("hello", "12/27/26": a year of 2 digits is refused,
//                                         because a birth date of "26" has two meanings)
// The year must have 4 digits. (Rev 1b, BUG-06) A year below MIN_TYPED_YEAR is no_such_day: the
// date math (Date.UTC) reads the years 0 to 99 as 1900 to 1999, and "0019" is a typing slip.
// No limits are checked here (see DatePickerPresenter.handleCommit).
export const MIN_TYPED_YEAR = 1000;

export function parseTypedDay(text: string): ParsedDayText {
  const words = text.trim().toLowerCase();

  if (words === "") return { kind: "empty" };
  const numeric = /^(\d{1,2})([/-])(\d{1,2})\2(\d{4})$/.exec(words);

  if (numeric != null) return dayOf(Number(numeric[4]), Number(numeric[1]), Number(numeric[3]));
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(words);

  if (iso != null) return dayOf(Number(iso[1]), Number(iso[2]), Number(iso[3]));
  const named = /^([a-z]+)\s+(\d{1,2})(?:,\s*|\s+)(\d{4})$/.exec(words);
  const month = named == null ? -1 : monthOfName(named[1] ?? "");

  if (named == null || month < 1) return NOT_A_DATE;

  return dayOf(Number(named[3]), month, Number(named[2]));
}

const NOT_A_DATE: ParsedDayText = { kind: "refused", reason: "not_a_date" };

// A day of a known form: the day, or no_such_day.
function dayOf(year: number, month: number, day: number): ParsedDayText {
  if (year < MIN_TYPED_YEAR || month < 1 || month > 12 || day < 1 || day > daysInMonth(year, month)) {
    return { kind: "refused", reason: "no_such_day" };
  }

  return { kind: "day", day: isoDayOf({ year, month, day }) };
}

// 1..12 for a month name of 3 letters or the full name (lower case), else -1.
function monthOfName(name: string): number {
  const index = MONTH_NAMES.findIndex((full) => {
    const lower = full.toLowerCase();

    return name === lower || name === lower.slice(0, 3);
  });

  return index < 0 ? -1 : index + 1;
}

