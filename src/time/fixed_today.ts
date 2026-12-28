import type { IsoDay } from "../date/iso_day";
import type { Today } from "./today";

// (design system 0.2.0, DS-G) The test and gallery Today: it always gives the same day, so a test
// never reads the clock.
export function fixedToday(day: IsoDay): Today {
  return () => day;
}
