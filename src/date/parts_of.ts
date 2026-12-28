import type { DayParts, IsoDay } from "./iso_day";
import { parseIsoDay } from "./parse_iso_day";

// (DS-G) The parts of an IsoDay that the code made. A text that is not a real day is a programmer
// error here (the type says IsoDay), so it throws with the value.
export function partsOf(day: IsoDay): DayParts {
  const parts = parseIsoDay(day);

  if (parts == null) throw new Error(`stage-ui: "${day}" is not a real day (YYYY-MM-DD)`);

  return parts;
}
