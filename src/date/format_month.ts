import type { MonthRef } from "./iso_day";

// (DS-G) Pure. The title of the picker: "December 2026" (en-US). It is in a polite live region, so a
// screen reader says the new month after PageDown.
export function formatMonth(_month: MonthRef): string {
  throw new Error("not implemented");
}
