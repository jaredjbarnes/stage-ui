import type { IsoDay, MonthRef } from "./iso_day";

// (DS-G) Pure. The days that the picker draws for `month`: always 6 weeks of 7 days (42 days), so the
// picker does not change height from month to month. Week 1 starts on the `weekStart` day on or
// before the 1st of the month; the days of the month before and after fill the gaps (the picker
// draws them faint, and they can be picked).
// monthGridOf({2026, 12}, 0)[0][0] = "2026-11-29" (the 1st is a Tuesday); [5][6] = "2027-01-09".
export function monthGridOf(_month: MonthRef, _weekStart: number): IsoDay[][] {
  throw new Error("not implemented");
}
