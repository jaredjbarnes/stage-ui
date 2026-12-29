import type { IBroadcast } from "@j13b/state/core";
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
export type SaveOverlayStep = "idle" | "busy" | "done" | "bad";

export class SaveOverlayPresenter {
  get stepBroadcast(): IBroadcast<SaveOverlayStep> {
    throw new Error("not implemented");
  }

  handleSave(save: SaveState): void {
    void save;
    throw new Error("not implemented");
  }

  handleEnterEnd(): void {
    throw new Error("not implemented");
  }

  dispose(): void {
    throw new Error("not implemented");
  }
}
