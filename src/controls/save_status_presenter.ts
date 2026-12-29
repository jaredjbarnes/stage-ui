import { type IBroadcast, Signal } from "@j13b/state/core";
import type { CancelSchedule, Schedule } from "../time/schedule";
import { scheduleTimeout } from "../time/schedule_timeout";
import { SAVE_IDLE, SAVE_SETTLE_MS, type SaveState } from "./save_state";

// (0.4.0, SAVE) An optional helper for an app: it runs one write and gives the SaveState of one
// input. The app passes stateBroadcast's value to the input's `save` prop.
//   track(write): the state goes to saving, then awaits write():
//     resolves true      -> saved; then schedule(idle, SAVE_SETTLE_MS).
//     resolves a string  -> failed with that reason; onRetry calls track(write) again.
//     rejects            -> failed with "The save did not finish".
//   A newer track() wins: the outcome of an older write is dropped (an epoch number). A newer
//   track() also cancels a pending settle.
//   dispose(): cancels the settle and ends the signal. A write that ends after dispose changes nothing.
// `schedule` is injected (default scheduleTimeout), so a test runs the settle by hand and never
// waits on time. Each write is held on a promise in a test.
export type SaveWrite = () => Promise<true | string>;

export interface SaveStatusConfig {
  settleMs?: number;
  schedule?: Schedule;
}

// The reason of a write that rejected (or threw): the app gave no words of its own.
const SAVE_DID_NOT_FINISH = "The save did not finish";

const SAVING: SaveState = { kind: "saving" };
const SAVED: SaveState = { kind: "saved" };

// (review part d, suspicion) A write that never answers keeps the row "saving" (and locked, D25).
// The time limit belongs to the app's write (it knows its server): the write rejects or answers a
// reason after its own time limit. stage-ui does not pick one.
export class SaveStatusPresenter {
  private readonly _state = new Signal<SaveState>(SAVE_IDLE);
  private readonly _settleMs: number;
  private readonly _schedule: Schedule;
  // Each track() takes the next number. An outcome applies only while its number is the newest.
  private _epoch = 0;
  private _disposed = false;
  private _cancelSettle: CancelSchedule = noop;

  constructor(config: SaveStatusConfig = {}) {
    this._settleMs = config.settleMs ?? SAVE_SETTLE_MS;
    this._schedule = config.schedule ?? scheduleTimeout;
  }

  get stateBroadcast(): IBroadcast<SaveState> {
    return this._state.broadcast;
  }

  // Runs one write. A write after dispose does nothing: the input that showed the state is gone.
  track(write: SaveWrite): void {
    if (this._disposed) return;

    const epoch = ++this._epoch;

    this._cancelSettle();
    this._cancelSettle = noop;
    // A newer write while one is in flight is still "saving": no second broadcast.
    if (this._state.get().kind !== "saving") this._state.set(SAVING);
    void this._run(write, epoch);
  }

  dispose(): void {
    if (this._disposed) return;
    this._disposed = true;
    this._cancelSettle();
    this._cancelSettle = noop;
    this._state.dispose();
  }

  private async _run(write: SaveWrite, epoch: number): Promise<void> {
    const outcome = await outcomeOf(write);

    if (this._disposed || epoch !== this._epoch) return;
    if (outcome === true) {
      this._state.set(SAVED);
      this._cancelSettle = this._schedule(() => this._settle(epoch), this._settleMs);

      return;
    }
    this._state.set({ kind: "failed", reason: outcome, onRetry: () => this.track(write) });
  }

  private _settle(epoch: number): void {
    if (this._disposed || epoch !== this._epoch) return;
    this._cancelSettle = noop;
    this._state.set(SAVE_IDLE);
  }
}

// The outcome of one write, as data. A rejection or a throw is a failure with our own words.
async function outcomeOf(write: SaveWrite): Promise<true | string> {
  try {
    return await write();
  } catch {
    return SAVE_DID_NOT_FINISH;
  }
}

function noop(): void {}
