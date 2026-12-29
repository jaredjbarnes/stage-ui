// (0.4.0, SAVE, Jared 2026-12-29: "We should give feedback on all inputs that cause a save to tell
// them its working and it worked … configure them with props") The save state of one input, as a
// prop. The app owns it (or a SaveStatusPresenter does); the input only draws it.
//   idle     nothing shows.
//   saving   a small spinner; the live words "Saving".
//   saved    a check that settles in; the live words "Saved". It goes back to idle only when the
//            app sets idle (SaveStatusPresenter does it after SAVE_SETTLE_MS through an injected
//            Schedule). The library has no timer of its own.
//   failed   a red disc button with "Retry"; the live words "Not saved: <reason>". A press calls
//            onRetry.
// An invalid value is NOT a save state: it is the `error` prop (ErrorTip) and the app never sends
// it. So an error disc (left, at the label) and a save mark (right) never mean the same thing.
export type SaveState =
  | { kind: "idle" }
  | { kind: "saving" }
  | { kind: "saved" }
  | { kind: "failed"; reason: string; onRetry: () => void };

export const SAVE_IDLE: SaveState = { kind: "idle" };

// How long "saved" shows before SaveStatusPresenter sets idle.
export const SAVE_SETTLE_MS = 1500;
