import type { IsoDay } from "./iso_day";

// (DS-G) Pure. Less than 0 when a is before b, 0 when they are the same day, more than 0 when a is
// after b. The text order of two IsoDay values is their day order.
export function compareDays(_a: IsoDay, _b: IsoDay): number {
  throw new Error("not implemented");
}
