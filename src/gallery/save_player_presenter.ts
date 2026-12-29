import type { IBroadcast } from "@j13b/state/core";
import type { SaveState } from "../controls/save_state";
import type { Schedule } from "../time/schedule";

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

export class SavePlayerPresenter {
  constructor(config: SavePlayerConfig = {}) {
    void config;
    throw new Error("not implemented");
  }

  get saveBroadcast(): IBroadcast<SaveState> {
    throw new Error("not implemented");
  }

  // True from Play until the write answers (the save state is "saving").
  get runningBroadcast(): IBroadcast<boolean> {
    throw new Error("not implemented");
  }

  get outcomeBroadcast(): IBroadcast<SavePlayOutcome> {
    throw new Error("not implemented");
  }

  get delayMsBroadcast(): IBroadcast<number> {
    throw new Error("not implemented");
  }

  // Starts one save. While a save runs, it does nothing.
  handlePlay(): void {
    throw new Error("not implemented");
  }

  handleOutcome(outcome: SavePlayOutcome): void {
    void outcome;
    throw new Error("not implemented");
  }

  // Clamped to 0..SAVE_PLAYER_MAX_DELAY_MS. It applies to the next Play.
  handleDelay(ms: number): void {
    void ms;
    throw new Error("not implemented");
  }

  dispose(): void {
    throw new Error("not implemented");
  }
}
