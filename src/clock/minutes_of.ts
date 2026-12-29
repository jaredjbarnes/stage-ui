import type { IsoTime } from "./iso_time";

// (0.4.0, TIME) Pure. "HH:MM" <-> minutes since midnight.
//   minutesOf("00:00") = 0   minutesOf("09:30") = 570   minutesOf("23:59") = 1439
//   isoTimeOf(570) = "09:30" isoTimeOf(0) = "00:00"
// isoTimeOf throws for a value outside 0..1439 or not a whole number (a programmer error).
export function minutesOf(time: IsoTime): number {
  void time;
  throw new Error("not implemented");
}

export function isoTimeOf(minutes: number): IsoTime {
  void minutes;
  throw new Error("not implemented");
}
