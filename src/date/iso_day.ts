// (design system 0.2.0, DS-G) A calendar day with no time and no time zone: "YYYY-MM-DD", the format
// of <input type="date"> before, so an app keeps the values it stores. All day math is on these
// strings or on DayParts, never on a Date in local time (a Date moves a day across a time zone).
export type IsoDay = `${number}-${number}-${number}`;

export interface DayParts {
  year: number;
  // 1 to 12.
  month: number;
  // 1 to 31.
  day: number;
}

// A month on the calendar: the month that the picker shows.
export interface MonthRef {
  year: number;
  // 1 to 12.
  month: number;
}

// 0 = Sunday. The picker starts its weeks on Sunday (en-US), as the native picker did here.
export const WEEK_START = 0;
