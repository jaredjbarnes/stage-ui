import type { IsoDay } from "./iso_day";

// (DS-G) Pure. The day as the person reads it: "Dec 27, 2026" (en-US short month, no weekday).
// The text of the DateInput button. (The day cell aria-label is formatDayLong.) Fixed en-US words, not the machine locale, so markup tests give one answer.
export function formatDay(_day: IsoDay): string {
  throw new Error("not implemented");
}
