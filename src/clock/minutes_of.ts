import { type IsoTime, MINUTES_IN_DAY } from "./iso_time";

// (0.4.0, TIME) Pure. "HH:MM" <-> minutes since midnight.
//   minutesOf("00:00") = 0   minutesOf("09:30") = 570   minutesOf("23:59") = 1439
//   isoTimeOf(570) = "09:30" isoTimeOf(0) = "00:00"
// isoTimeOf throws for a value outside 0..1439 or not a whole number (a programmer error).
export function minutesOf(time: IsoTime): number {
  const [hours = "", minutes = ""] = time.split(":");

  return Number(hours) * 60 + Number(minutes);
}

export function isoTimeOf(minutes: number): IsoTime {
  if (!Number.isInteger(minutes) || minutes < 0 || minutes >= MINUTES_IN_DAY) {
    throw new Error(
      `isoTimeOf: minutes must be a whole number in 0..${MINUTES_IN_DAY - 1}, got ${minutes}. Wrap the value into one day first.`
    );
  }

  return `${twoDigits(Math.floor(minutes / 60))}:${twoDigits(minutes % 60)}` as IsoTime;
}

function twoDigits(value: number): string {
  return String(value).padStart(2, "0");
}
