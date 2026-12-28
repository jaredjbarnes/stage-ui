import { dayNumberOf, partsOfDayNumber } from "./day_number_of";
import { isoDayOf } from "./iso_day_of";
import { partsOf } from "./parts_of";
import type { IsoDay } from "./iso_day";

// (DS-G) Pure. The day `count` days after `day` (before it when count < 0), across months and years:
// addDays("2026-12-31", 1) = "2027-01-01"; addDays("2024-03-01", -1) = "2024-02-29".
export function addDays(day: IsoDay, count: number): IsoDay {
  return isoDayOf(partsOfDayNumber(dayNumberOf(partsOf(day)) + count));
}
