import { MONTH_NAMES } from "./day_words";
import type { MonthRef } from "./iso_day";

// (DS-G) Pure. The title of the picker: "December 2026" (en-US). It is in a polite live region, so a
// screen reader says the new month after PageDown.
export function formatMonth({ year, month }: MonthRef): string {
  return `${MONTH_NAMES[month - 1]} ${year}`;
}
