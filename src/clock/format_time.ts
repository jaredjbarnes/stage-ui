import type { HourCycle, IsoTime } from "./iso_time";
import { isoTimeOf, minutesOf } from "./minutes_of";

// (0.4.0, TIME) Pure. The text of a time, en-US, as the other words of the pickers.
//   formatTime("09:05", 12) = "9:05 AM"   formatTime("00:00", 12) = "12:00 AM"
//   formatTime("12:30", 12) = "12:30 PM"  formatTime("21:30", 24) = "21:30"
//   formatTime("09:05", 24) = "09:05"
export function formatTime(time: IsoTime, cycle: HourCycle): string {
  if (cycle === 24) return isoTimeOf(minutesOf(time));

  const total = minutesOf(time);
  const hours = Math.floor(total / 60);
  const minutes = String(total % 60).padStart(2, "0");
  const shownHour = hours % 12 === 0 ? 12 : hours % 12;

  return `${shownHour}:${minutes} ${hours < 12 ? "AM" : "PM"}`;
}
