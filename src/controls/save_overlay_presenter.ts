import { type IBroadcast, Signal } from "@j13b/state/core";
import type { SaveState } from "./save_state";

// (0.4.0, SAVE rev 9; Jared's storyboard) The step that the overlay shows. It waits on the
// ANIMATION, not on a clock: when the outcome (saved or failed) comes before "Saving" has finished
// its entry, the overlay keeps "busy" until the entry ends, then shows the outcome. So a fast save
// still tells the story, with no timer and no Schedule.
//   handleSave(save): idle -> "idle"; saving -> "busy" (the entry starts: entered = false);
//     saved -> "done" when entered, else pending; failed -> "bad" when entered, else pending.
//   handleEnterEnd(): the view calls it on the animationend of the entry (sw-enter, or rm-fade-in
//     under reduced motion). entered = true; a pending outcome shows now.
//   A view where the entry has no animation (animation-name none) calls handleEnterEnd at once.
//   A new saving resets entered and drops a pending outcome.
//   (review C-UI040-R6, CHANGE) A saving that comes while the step is already "busy" changes
//   nothing to the step or to `entered`: no new entry plays (the class does not change, so no
//   animationend comes). It is the same save, or a render that made a new { kind: "saving" }
//   object. It DOES drop a pending outcome: that outcome belongs to an older save, and the entry
//   that is still running gives the next outcome its handleEnterEnd. Only a saving from idle, done
//   or bad starts an entry.
export type SaveOverlayStep = "idle" | "busy" | "done" | "bad";

export class SaveOverlayPresenter {
  private readonly _step = new Signal<SaveOverlayStep>("idle");
  // True when the entry of "Saving" has ended (or there was no entry to wait for).
  private _entered = true;
  // An outcome that came before the entry ended. It shows at handleEnterEnd.
  private _pending: SaveOverlayStep | null = null;
  private readonly _entry = new Signal<number>(0);

  // (review part c, S-C01, CHANGE) The number of the current entry: 0 at the start, +1 at each
  // saving that starts an entry (from idle, done or bad; not a saving while busy). The view keys
  // span.sword on it, so each entry is a NEW element and its entry animation always plays, even when
  // done and a new saving land in one frame with no style recalc (busy -> busy for the browser).
  get entryBroadcast(): IBroadcast<number> {
    return this._entry.broadcast;
  }

  get stepBroadcast(): IBroadcast<SaveOverlayStep> {
    return this._step.broadcast;
  }

  handleSave(save: SaveState): void {
    switch (save.kind) {
      case "idle":
        this._pending = null;
        this._entered = true;
        this._step.set("idle");
        return;
      case "saving":
        // (R6) A saving while busy plays no new entry: no new animationend would come. It still
        // drops an outcome that waited for the entry, because that outcome is now old.
        if (this._step.get() === "busy") {
          this._pending = null;

          return;
        }
        // A new save starts a new entry and drops an outcome that waited for the old one.
        this._pending = null;
        this._entered = false;
        this._entry.set(this._entry.get() + 1);
        this._step.set("busy");
        return;
      case "saved":
        this._showOutcome("done");
        return;
      case "failed":
        this._showOutcome("bad");
        return;
    }
  }

  handleEnterEnd(): void {
    this._entered = true;
    const pending = this._pending;

    this._pending = null;
    if (pending != null) this._step.set(pending);
  }

  dispose(): void {
    this._pending = null;
    this._step.dispose();
    this._entry.dispose();
  }

  // An outcome shows now when the entry ended; else it waits for the end of the entry.
  private _showOutcome(step: SaveOverlayStep): void {
    if (this._entered) this._step.set(step);
    else this._pending = step;
  }
}
