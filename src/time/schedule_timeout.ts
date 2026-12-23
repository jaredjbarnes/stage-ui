import type { CancelSchedule } from "./schedule";

// The real `Schedule`: a `setTimeout`.
export function scheduleTimeout(run: () => void, ms: number): CancelSchedule {
  const timer = setTimeout(run, ms);

  return () => clearTimeout(timer);
}
