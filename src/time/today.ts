import type { IsoDay } from "../date/iso_day";

// (design system 0.2.0, DS-G) The day it is now, in the person's time zone. A presenter takes one of
// these instead of reading the clock, so a test gives a fixed day.
export type Today = () => IsoDay;
