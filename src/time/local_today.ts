import { isoDayOf } from "../date/iso_day_of";
import type { IsoDay } from "../date/iso_day";

// (design system 0.2.0, DS-G) The real Today: the local date of the machine as "YYYY-MM-DD"
// (getFullYear, getMonth + 1, getDate; never toISOString, which gives the UTC day).
export function localToday(): IsoDay {
  const now = new Date();

  return isoDayOf({ year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate() });
}
