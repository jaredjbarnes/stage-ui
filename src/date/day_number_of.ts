import type { DayParts } from "./iso_day";

const DAY_MS = 86_400_000;

// (DS-G) Pure. The day parts as a count of days since 1970-01-01, and back. The math runs in UTC, so
// no time zone and no summer time can move a day.
export function dayNumberOf({ year, month, day }: DayParts): number {
  return Math.round(Date.UTC(year, month - 1, day) / DAY_MS);
}

export function partsOfDayNumber(dayNumber: number): DayParts {
  const date = new Date(dayNumber * DAY_MS);

  return { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, day: date.getUTCDate() };
}

// 0 = Sunday.
export function weekdayOf(parts: DayParts): number {
  return new Date(dayNumberOf(parts) * DAY_MS).getUTCDay();
}
