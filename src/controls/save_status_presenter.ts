import type { IBroadcast } from "@j13b/state/core";
import type { Schedule } from "../time/schedule";
import type { SaveState } from "./save_state";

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

export class SaveStatusPresenter {
  constructor(config: SaveStatusConfig = {}) {
    void config;
  }

  get stateBroadcast(): IBroadcast<SaveState> {
    throw new Error("not implemented");
  }

  track(write: SaveWrite): void {
    void write;
    throw new Error("not implemented");
  }

  dispose(): void {
    throw new Error("not implemented");
  }
}
