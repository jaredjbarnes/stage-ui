import type { SaveState } from "./save_state";

// (0.4.0, SAVE rev 8) Pure. What the error place of a field shows: the value error, or a failed
// save with its Retry, or nothing.
//   A value error (the `error` prop) wins: the value is invalid, so it was never sent, and a
//   Retry would send it again. A failed save shows only when there is no value error.
//   shownErrorOf("Too long", failed)  = { text: "Too long" }
//   shownErrorOf(null, failed(Offline)) = { text: "Not saved: Offline", retry: onRetry }
//   shownErrorOf(null, saving)          = null
export interface ShownError {
  text: string;
  retry?: () => void;
}

export function shownErrorOf(error: string | null | undefined, save: SaveState | undefined): ShownError | null {
  if (error != null && error !== "") return { text: error };
  if (save?.kind === "failed") return { text: `Not saved: ${save.reason}`, retry: save.onRetry };

  return null;
}
