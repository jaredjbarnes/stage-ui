// Stops a scheduled run. Calling it after the run, or twice, does nothing.
export type CancelSchedule = () => void;

// Run `run` once, after `ms`. A presenter takes one of these instead of calling
// `setTimeout`, so a test can run the step when it chooses, with no real wait.
export type Schedule = (run: () => void, ms: number) => CancelSchedule;
