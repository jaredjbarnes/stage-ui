import { MONTH_NAMES } from "./day_words";
import { partsOf } from "./parts_of";
import type { IsoDay } from "./iso_day";

// (DS-G) Pure. The day as the person reads it: "Dec 27, 2026" (en-US short month, no weekday).
// The text of the DateInput button. (The day cell aria-label is formatDayLong.) Fixed en-US words, not the machine locale, so markup tests give one answer.
export function formatDay(day: IsoDay): string {
  const { year, month, day: date } = partsOf(day);

  return `${MONTH_NAMES[month - 1].slice(0, 3)} ${date}, ${year}`;
}
