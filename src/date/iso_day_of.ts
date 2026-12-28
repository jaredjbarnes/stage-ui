import type { DayParts, IsoDay } from "./iso_day";

// (DS-G) Pure. The "YYYY-MM-DD" text of real day parts, with zeros: {2026, 3, 7} -> "2026-03-07".
export function isoDayOf(_parts: DayParts): IsoDay {
  throw new Error("not implemented");
}
