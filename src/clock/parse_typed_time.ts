import type { HourCycle } from "./iso_time";
import { isoTimeOf } from "./minutes_of";
import type { ParsedTimeText } from "./time_text";

// (0.4.0, TIME) Pure. A forgiving parser: a person types the way they say it. It knows no limits.
// Spaces at the ends and the case of letters do not matter. Both cycles take a 24-hour form.
//   ""            -> empty
//   "9:30 AM", "9:30am", "9:30a", "930a", "9.30 am" -> 09:30
//   "9 pm", "9p"  -> 21:00     "12 am" -> 00:00     "12:15 pm" -> 12:15
//   "21:30", "2130" -> 21:30   "0930" -> 09:30
//   "9", "930"    (no AM/PM, cycle 12) -> AM for 7..11, PM for 1..6 and 12 (a working day: "3" is
//                 3 PM); cycle 24 -> 09:00, 09:30.
//   "13:00 pm", "9:75", "25:00", "0 am" -> refused no_such_time
//   "noon-ish", "9:3:0", "abc" -> refused not_a_time
// (review part b, S-04, CHANGE) Also: dots in am/pm ("9:30 a.m.", "9 p.m.") and spaces around the
// colon ("9 : 30") are taken.
export function parseTypedTime(text: string, cycle: HourCycle): ParsedTimeText {
  // (S-04) "9:30 a.m." and "9 p.m." lose their dots; "9 : 30" loses the spaces at the colon.
  const typed = text
    .trim()
    .toLowerCase()
    .replace(/\s*:\s*/g, ":")
    .replace(/([ap])\.?(m?)\.?$/, "$1$2");

  if (typed === "") return { kind: "empty" };

  const parts = partsOf(typed);

  if (parts == null) return NOT_A_TIME;

  const hour = Number(parts.hourText);
  const minute = parts.minuteText == null ? 0 : Number(parts.minuteText);

  if (minute > 59) return NO_SUCH_TIME;

  const hour24 = hour24Of(hour, parts, cycle);

  return hour24 == null ? NO_SUCH_TIME : { kind: "time", time: isoTimeOf(hour24 * 60 + minute) };
}

const NOT_A_TIME: ParsedTimeText = { kind: "refused", reason: "not_a_time" };
const NO_SUCH_TIME: ParsedTimeText = { kind: "refused", reason: "no_such_time" };

// "9:30", "9.30", "9" with an optional a/am/p/pm, or the compact digits "930", "2130".
const WITH_SEPARATOR = /^(\d{1,2})(?:[:.](\d{2}))?\s*(a|am|p|pm)?$/;
const COMPACT = /^(\d{1,2})(\d{2})\s*(a|am|p|pm)?$/;

interface TimeParts {
  hourText: string;
  minuteText: string | null;
  meridiem: "am" | "pm" | null;
}

function partsOf(typed: string): TimeParts | null {
  const found = WITH_SEPARATOR.exec(typed) ?? COMPACT.exec(typed);

  if (found == null) return null;

  const [, hourText = "", minuteText, meridiem] = found;

  return {
    hourText,
    minuteText: minuteText ?? null,
    meridiem: meridiem == null ? null : meridiem.startsWith("a") ? "am" : "pm",
  };
}

// The hour on the 24-hour clock, or null when no such hour exists.
function hour24Of(hour: number, parts: TimeParts, cycle: HourCycle): number | null {
  if (parts.meridiem != null) {
    // With AM or PM the hour is 1..12: "0 am" and "13:00 pm" do not exist.
    if (hour < 1 || hour > 12) return null;

    return (hour % 12) + (parts.meridiem === "pm" ? 12 : 0);
  }
  // A leading zero ("0930") or an hour above 12 ("2130") is the 24-hour form in both cycles.
  const written24 = parts.hourText.startsWith("0") || hour > 12;

  if (cycle === 12 && !written24) return workingDayHour(hour);

  return hour <= 23 ? hour : null;
}

// (cycle 12, no AM or PM) A working day: 7..11 are the morning; 12 and 1..6 are the afternoon.
function workingDayHour(hour: number): number {
  return hour >= 7 && hour <= 11 ? hour : (hour % 12) + 12;
}
