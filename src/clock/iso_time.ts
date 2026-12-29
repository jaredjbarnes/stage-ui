// (0.4.0, TIME, Jared 2026-12-29: "We need to make a time input too, the built is is just ugly")
// A time of day with no day and no time zone: "HH:MM", 24-hour, two digits each ("09:30",
// "21:05"), the value format of <input type="time">, so an app keeps the values it stores.
// All time math is on these strings or on minutes since midnight (0..1439), never on a Date.
export type IsoTime = `${number}:${number}`;

// 12: "9:30 AM" (the default, as the MM/DD/YYYY choice of DateInput). 24: "21:30".
export type HourCycle = 12 | 24;

// The minutes in one day.
export const MINUTES_IN_DAY = 1440;
