import { dayNumberOf, partsOfDayNumber, weekdayOf } from "./day_number_of";
import { isoDayOf } from "./iso_day_of";
import type { DayParts, IsoDay, MonthRef } from "./iso_day";

// (DS-G) Pure. The days that the picker draws for `month`: always 6 weeks of 7 days (42 days), so the
// picker does not change height from month to month. Week 1 starts on the `weekStart` day on or
// before the 1st of the month; the days of the month before and after fill the gaps (the picker
// draws them faint, and they can be picked).
// monthGridOf({2026, 12}, 0)[0][0] = "2026-11-29" (the 1st is a Tuesday); [5][6] = "2027-01-09".
export function monthGridOf({ year, month }: MonthRef, weekStart: number): IsoDay[][] {
  const first: DayParts = { year, month, day: 1 };
  const back = (weekdayOf(first) - weekStart + 7) % 7;
  const start = dayNumberOf(first) - back;

  return Array.from({ length: GRID_WEEKS }, (_, week) =>
    Array.from({ length: 7 }, (_, weekday) => isoDayOf(partsOfDayNumber(start + week * 7 + weekday)))
  );
}

const GRID_WEEKS = 6;
