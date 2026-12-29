import type { IsoDay } from "./iso_day";
import { partsOf } from "./parts_of";

// (design system 0.3.0) Pure. The day as the typed DateInput shows it, in the form that the person
// types: "MM/DD/YYYY" with two digits for the month and the day.
// formatDayNumeric("2026-01-05") = "01/05/2026". parseTypedDay(formatDayNumeric(d)) gives d.
export function formatDayNumeric(day: IsoDay): string {
  const { year, month, day: date } = partsOf(day);
  const pad = (value: number) => String(value).padStart(2, "0");

  return `${pad(month)}/${pad(date)}/${String(year).padStart(4, "0")}`;
}

