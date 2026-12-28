import { daysInMonth } from "./days_in_month";
import { isoDayOf } from "./iso_day_of";
import { partsOf } from "./parts_of";
import type { IsoDay } from "./iso_day";

// (DS-G) Pure. The same day number `count` months later (earlier when count < 0), held to the last
// day of the new month: addMonths("2026-01-31", 1) = "2026-02-28"; addMonths("2026-01-15", -1) =
// "2025-12-15".
export function addMonths(day: IsoDay, count: number): IsoDay {
  const parts = partsOf(day);
  const index = parts.year * 12 + (parts.month - 1) + count;
  const year = Math.floor(index / 12);
  const month = index - year * 12 + 1;

  return isoDayOf({ year, month, day: Math.min(parts.day, daysInMonth(year, month)) });
}
