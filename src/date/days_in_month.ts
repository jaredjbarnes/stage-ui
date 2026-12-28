// (DS-G) Pure. The number of days of a month (1 to 12) of a year, with the leap years of the
// Gregorian calendar.
export function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}
