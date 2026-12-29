import type { SaveState } from "./save_state";

// (0.4.0, SAVEGROUP) Pure. The one state that the head of a SaveGroup shows. The order is the
// order of what the person must do first:
//   invalid  a member has an error: nothing can be sent until it is fixed.
//   failed   the last write did not save; the values are still here.
//   saving   a write is in flight.
//   dirty    a value differs from the saved one (it wins over an old "saved": a new edit after the
//            save is not saved).
//   saved    the last write saved.
//   clean    nothing to say.
// (rev 11) saveGroupStateOf(changedCount: number, invalidCount, save): dirty when changedCount > 0,
// and the kind is { kind: "dirty"; count: changedCount }, for "Unsaved · N changes".
export type SaveGroupState =
  | { kind: "invalid"; count: number }
  | { kind: "failed"; onRetry: () => void }
  | { kind: "saving" }
  | { kind: "dirty"; count: number }
  | { kind: "saved" }
  | { kind: "clean" };

export function saveGroupStateOf(changedCount: number, invalidCount: number, save: SaveState): SaveGroupState {
  if (invalidCount > 0) return { kind: "invalid", count: invalidCount };
  if (save.kind === "failed") return { kind: "failed", onRetry: save.onRetry };
  if (save.kind === "saving") return { kind: "saving" };
  if (changedCount > 0) return { kind: "dirty", count: changedCount };
  if (save.kind === "saved") return { kind: "saved" };

  return { kind: "clean" };
}
