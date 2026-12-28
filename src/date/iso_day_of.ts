import type { DayParts, IsoDay } from "./iso_day";

// (DS-G) Pure. The "YYYY-MM-DD" text of real day parts, with zeros: {2026, 3, 7} -> "2026-03-07".
export function isoDayOf({ year, month, day }: DayParts): IsoDay {
  const pad = (value: number, size: number) => String(value).padStart(size, "0");

  return `${pad(year, 4)}-${pad(month, 2)}-${pad(day, 2)}` as IsoDay;
}
