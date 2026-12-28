import { daysInMonth } from "./days_in_month";
import type { DayParts } from "./iso_day";

// (DS-G) Pure. The parts of a "YYYY-MM-DD" text, or null when it is not a real day
// ("2026-02-30", "2026-13-01", "", "27/12/2026" give null).
export function parseIsoDay(text: string): DayParts | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);

  if (match == null) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (month < 1 || month > 12 || day < 1 || day > daysInMonth(year, month)) return null;

  return { year, month, day };
}
