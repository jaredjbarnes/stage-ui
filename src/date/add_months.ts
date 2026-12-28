import type { IsoDay } from "./iso_day";

// (DS-G) Pure. The same day number `count` months later (earlier when count < 0), held to the last
// day of the new month: addMonths("2026-01-31", 1) = "2026-02-28"; addMonths("2026-01-15", -1) =
// "2025-12-15".
export function addMonths(_day: IsoDay, _count: number): IsoDay {
  throw new Error("not implemented");
}
