import type { IsoDay } from "./iso_day";

// (DS-G) Pure. Less than 0 when a is before b, 0 when they are the same day, more than 0 when a is
// after b. The text order of two IsoDay values is their day order.
export function compareDays(a: IsoDay, b: IsoDay): number {
  return a < b ? -1 : a > b ? 1 : 0;
}
