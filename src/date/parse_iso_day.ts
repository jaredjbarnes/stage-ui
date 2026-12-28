import type { DayParts } from "./iso_day";

// (DS-G) Pure. The parts of a "YYYY-MM-DD" text, or null when it is not a real day
// ("2026-02-30", "2026-13-01", "", "27/12/2026" give null).
export function parseIsoDay(_text: string): DayParts | null {
  throw new Error("not implemented");
}
