import type { HourCycle } from "./iso_time";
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
export function parseTypedTime(text: string, cycle: HourCycle): ParsedTimeText {
  void text;
  void cycle;
  throw new Error("not implemented");
}
