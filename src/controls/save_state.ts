// (0.4.0, SAVE, Jared 2026-12-29: "We should give feedback on all inputs that cause a save to tell
// them its working and it worked … configure them with props") The save state of one input, as a
// prop. The app owns it (or a SaveStatusPresenter does); the input only draws it.
//   idle     nothing shows.
//   saving   the overlay fades in and its bar sweeps (save_mark.tsx); the live words "Saving".
//   saved    the overlay plays the success beat and fades away by itself; the live words "Saved".
//            The state goes back to idle only when the app sets idle (SaveStatusPresenter does it
//            after SAVE_SETTLE_MS through an injected Schedule). The library has no timer.
//   failed   the overlay plays the error beat and fades away; the failure STAYS in the error place
//            (the ErrorTip disc, its popover "Not saved: <reason>" and a Retry that calls onRetry)
//            until the state leaves failed. The live words "Not saved: <reason>".
// An invalid value is NOT a save state: it is the `error` prop (ErrorTip) and the app never sends
// it. It wins over a failed save in the error place (shown_error.ts).
export type SaveState =
  | { kind: "idle" }
  | { kind: "saving" }
  | { kind: "saved" }
  | { kind: "failed"; reason: string; onRetry: () => void };

export const SAVE_IDLE: SaveState = { kind: "idle" };

// How long "saved" shows before SaveStatusPresenter sets idle.
export const SAVE_SETTLE_MS = 1500;
