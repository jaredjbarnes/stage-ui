import { type IBroadcast, type ISubscription, Signal } from "@j13b/state/core";
import { SaveStatusPresenter } from "../controls/save_status_presenter";
import type { SaveState } from "../controls/save_state";
import type { CancelSchedule, Schedule } from "../time/schedule";
import { scheduleTimeout } from "../time/schedule_timeout";

// (0.4.0 gallery, Jared: "click a button to make it go again and again and pick if it fails or
// succeeds" ... "like a second of loading ... make that adjustable") The app model of the SaveMark
// sample. Gallery code only; no network. It owns one SaveStatusPresenter (the same schedule) and a
// fake write: the write answers after delayMs through the injected Schedule, with true (Succeeds)
// or "Offline" (Fails). The sample renders a FieldRow, a BareField, a Tick and a SaveGroup that all
// take saveBroadcast, a Play button (disabled while runningBroadcast is true), a ToggleGroup
// Succeeds / Fails, and a FieldRow "Save time" with RangeInput 0 to 5 s, step 0.1, format "1.0 s".
export type SavePlayOutcome = "succeeds" | "fails";

export const SAVE_PLAYER_DEFAULT_DELAY_MS = 1000;
export const SAVE_PLAYER_MAX_DELAY_MS = 5000;

export interface SavePlayerConfig {
  schedule?: Schedule;
}

// (review part d, BUG-D06, CHANGE) The write given to track() makes a NEW fake answer at each call
// (() => this._fakeWrite(outcome, delay) with the CURRENT outcome and delay), so Retry of a failed
// save plays a fresh save with the choice of now, not the old resolved answer.
export class SavePlayerPresenter {
  private readonly _schedule: Schedule;
  private readonly _status: SaveStatusPresenter;
  private readonly _running = new Signal<boolean>(false);
  private readonly _outcome = new Signal<SavePlayOutcome>("succeeds");
  private readonly _delayMs = new Signal<number>(SAVE_PLAYER_DEFAULT_DELAY_MS);
  // Kept in a field: subscriptions are weak references.
  private readonly _statusSubscription: ISubscription<SaveState>;
  private _cancelWrite: CancelSchedule = noop;

  constructor(config: SavePlayerConfig = {}) {
    this._schedule = config.schedule ?? scheduleTimeout;
    this._status = new SaveStatusPresenter({ schedule: this._schedule });
    // Running follows the save state. It changes only when the answer changes, so each listener
    // sees one value for each change.
    this._statusSubscription = this._status.stateBroadcast.subscribe((save) => {
      const running = save.kind === "saving";
      if (running !== this._running.get()) this._running.set(running);
    });
  }

  get saveBroadcast(): IBroadcast<SaveState> {
    return this._status.stateBroadcast;
  }

  // True from Play until the write answers (the save state is "saving").
  get runningBroadcast(): IBroadcast<boolean> {
    return this._running.broadcast;
  }

  get outcomeBroadcast(): IBroadcast<SavePlayOutcome> {
    return this._outcome.broadcast;
  }

  get delayMsBroadcast(): IBroadcast<number> {
    return this._delayMs.broadcast;
  }

  // Starts one save. While a save runs, it does nothing. The fake write calls the Schedule at once
  // (synchronously, inside handlePlay), so the step exists when handlePlay returns.
  handlePlay(): void {
    if (this._running.get()) return;
    // (D29) Each call of the write makes a fresh answer with the outcome and delay of now, so a
    // Retry plays a new save. track() calls the write at once, so the step exists on return.
    this._status.track(() => this._fakeWrite(this._outcome.get(), this._delayMs.get()));
  }

  handleOutcome(outcome: SavePlayOutcome): void {
    this._outcome.set(outcome);
  }

  // Clamped to 0..SAVE_PLAYER_MAX_DELAY_MS. It applies to the next Play.
  handleDelay(ms: number): void {
    // A NaN gives 0: no wait.
    const clamped = Math.min(SAVE_PLAYER_MAX_DELAY_MS, Math.max(0, Number.isNaN(ms) ? 0 : ms));

    this._delayMs.set(clamped);
  }

  dispose(): void {
    this._cancelWrite();
    this._cancelWrite = noop;
    this._statusSubscription.unsubscribe();
    this._status.dispose();
    this._running.dispose();
    this._outcome.dispose();
    this._delayMs.dispose();
  }

  // The fake write: it answers after `delayMs` through the Schedule. No network.
  private _fakeWrite(outcome: SavePlayOutcome, delayMs: number): Promise<true | string> {
    return new Promise((resolve) => {
      this._cancelWrite = this._schedule(() => {
        this._cancelWrite = noop;
        resolve(outcome === "succeeds" ? true : "Offline");
      }, delayMs);
    });
  }
}

const noop = () => {};
