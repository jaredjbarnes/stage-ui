import type { IsoTime } from "./iso_time";

// (0.4.0, TIME) Pure. The times of the picker list: from 00:00 in `step` minutes, only those in
// min..max (both ends included).
//   timeChoicesOf({ step: 30 }) = ["00:00", "00:30", …, "23:30"] (48 times)
//   timeChoicesOf({ step: 15, min: "09:00", max: "10:00" }) = ["09:00", "09:15", "09:30", "09:45", "10:00"]
// step must be a whole number in 1..720 that divides 1440 (5, 10, 15, 20, 30, 60 …); else it throws
// with the value and the fix (a programmer error, found at the first render).
export interface TimeChoicesInput {
  step: number;
  min?: IsoTime;
  max?: IsoTime;
}

export function timeChoicesOf(input: TimeChoicesInput): IsoTime[] {
  void input;
  throw new Error("not implemented");
}
