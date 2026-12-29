import { describe, expect, it, onTestFinished } from "vitest";
import { SaveOverlayPresenter } from "../save_overlay_presenter";

// (stage-ui 0.4.0, rev 9, SAVE) SaveOverlayPresenter waits for the end of the entry animation, not
// for a clock. The test calls handleEnterEnd where the view gets animationend, and records it into
// the same sequence as the steps. Node, no DOM. Nothing waits on time.

describe("SaveOverlayPresenter (stage-ui 0.4.0, rev 9)", () => {
  it("STAGE-SAVE-17: the overlay waits for its entry, not a clock", () => {
    const overlay = new SaveOverlayPresenter();
    const seen: string[] = [overlay.stepBroadcast.get()];
    const subscription = overlay.stepBroadcast.subscribe((step) => {
      seen.push(step);
    });
    const enterEnd = () => {
      seen.push("enter-end");
      overlay.handleEnterEnd();
    };

    onTestFinished(() => {
      subscription.unsubscribe();
      overlay.dispose();
    });
    overlay.handleSave({ kind: "saving" });
    overlay.handleSave({ kind: "saved" });
    enterEnd();
    overlay.handleSave({ kind: "idle" });
    overlay.handleSave({ kind: "saving" });
    enterEnd();
    overlay.handleSave({ kind: "failed", reason: "Offline", onRetry: () => {} });

    expect(seen).toEqual(["idle", "busy", "enter-end", "done", "idle", "busy", "enter-end", "bad"]);
  });
});
