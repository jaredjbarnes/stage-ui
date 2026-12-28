import type { IsoDay } from "./iso_day";

// (DS-G) Pure. The day `count` days after `day` (before it when count < 0), across months and years:
// addDays("2026-12-31", 1) = "2027-01-01"; addDays("2024-03-01", -1) = "2024-02-29".
export function addDays(_day: IsoDay, _count: number): IsoDay {
  throw new Error("not implemented");
}
