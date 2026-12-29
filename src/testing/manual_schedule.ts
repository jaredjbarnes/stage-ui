import type { CancelSchedule, Schedule } from "../time/schedule";

// (0.4.0, SAVE) A Schedule that runs nothing by itself. Each call is recorded with its ms; the test
// runs the pending steps when it chooses (`runAll`). So a test never waits on time.
export interface ScheduledStep {
  ms: number;
  cancelled: boolean;
  ran: boolean;
}

export class ManualSchedule {
  private readonly _steps: (ScheduledStep & { run: () => void })[] = [];

  // The Schedule to inject.
  readonly schedule: Schedule = (run, ms): CancelSchedule => {
    const step = { run, ms, cancelled: false, ran: false };

    this._steps.push(step);

    return () => {
      step.cancelled = true;
    };
  };

  // Each call so far, in order.
  get steps(): readonly ScheduledStep[] {
    return this._steps.map(({ ms, cancelled, ran }) => ({ ms, cancelled, ran }));
  }

  // Run each step that is not cancelled and has not run.
  runAll(): void {
    for (const step of this._steps) {
      if (step.cancelled || step.ran) continue;
      step.ran = true;
      step.run();
    }
  }
}
