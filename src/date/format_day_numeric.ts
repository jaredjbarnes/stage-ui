import type { IsoDay } from "./iso_day";

// (design system 0.3.0) Pure. The day as the typed DateInput shows it, in the form that the person
// types: "MM/DD/YYYY" with two digits for the month and the day.
// formatDayNumeric("2026-01-05") = "01/05/2026". parseTypedDay(formatDayNumeric(d)) gives d.
export function formatDayNumeric(day: IsoDay): string {
  void day;
  throw new Error("not implemented");
}
