import { weekdayOf } from "./day_number_of";
import { MONTH_NAMES, WEEKDAY_NAMES } from "./day_words";
import { partsOf } from "./parts_of";
import type { IsoDay } from "./iso_day";

// (DS-G) Pure. "Sunday, December 27, 2026": the aria-label of a day cell.
export function formatDayLong(day: IsoDay): string {
  const parts = partsOf(day);

  return `${WEEKDAY_NAMES[weekdayOf(parts)]}, ${MONTH_NAMES[parts.month - 1]} ${parts.day}, ${parts.year}`;
}
