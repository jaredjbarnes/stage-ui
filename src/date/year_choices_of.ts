import type { IsoDay } from "./iso_day";
import { partsOf } from "./parts_of";

// (design system 0.3.0) The years of the year select in the calendar header.
export const YEARS_BACK = 120;
export const YEARS_AHEAD = 20;

export interface YearChoicesInput {
  // The day of the Today port.
  today: IsoDay;
  min?: IsoDay;
  max?: IsoDay;
  // The focused day of the calendar. Its year is always a choice.
  focused: IsoDay;
}

// Pure. The years, in ascending order, with no gap:
//   from = the year of min, else the year of today - YEARS_BACK;
//   to   = the year of max, else the year of today + YEARS_AHEAD;
//   then the range grows to include the year of `focused` (a value from before the range still
//   shows its own year).
// yearChoicesOf({ today: "2026-12-27", focused: "2026-12-27" }) = 1906 … 2046 (141 years).
// yearChoicesOf({ today: "2026-12-27", min: "2020-03-01", max: "2030-06-30", focused: "2026-12-27" })
//   = 2020 … 2030.
// yearChoicesOf({ today: "2026-12-27", focused: "1890-04-02" }) = 1890 … 2046.
export function yearChoicesOf(input: YearChoicesInput): readonly number[] {
  const yearOf = (day: IsoDay) => partsOf(day).year;
  const todayYear = yearOf(input.today);
  const focused = yearOf(input.focused);
  const from = Math.min(input.min == null ? todayYear - YEARS_BACK : yearOf(input.min), focused);
  const to = Math.max(input.max == null ? todayYear + YEARS_AHEAD : yearOf(input.max), focused);

  return Array.from({ length: to - from + 1 }, (_, index) => from + index);
}

