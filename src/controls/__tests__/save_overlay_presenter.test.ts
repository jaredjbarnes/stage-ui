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

  it("STAGE-SAVE-21: a second saving while busy plays no new entry", () => {
    const overlay = new SaveOverlayPresenter();
    const seen: string[] = [overlay.stepBroadcast.get()];
    const subscription = overlay.stepBroadcast.subscribe((step) => {
      seen.push(step);
    });

    onTestFinished(() => {
      subscription.unsubscribe();
      overlay.dispose();
    });
    overlay.handleSave({ kind: "saving" });
    seen.push("enter-end");
    overlay.handleEnterEnd();
    // A render that made a new { kind: "saving" } object: the same save, so no new entry.
    overlay.handleSave({ kind: "saving" });
    overlay.handleSave({ kind: "saved" });

    // "done" comes with no second "enter-end".
    expect(seen).toEqual(["idle", "busy", "enter-end", "done"]);
  });

  it("STAGE-SAVE-26: each entry has its own number", () => {
    const overlay = new SaveOverlayPresenter();
    const seen: number[] = [overlay.entryBroadcast.get()];
    const subscription = overlay.entryBroadcast.subscribe((entry) => {
      seen.push(entry);
    });
    const failed = { kind: "failed", reason: "Offline", onRetry: () => {} } as const;

    onTestFinished(() => {
      subscription.unsubscribe();
      overlay.dispose();
    });
    overlay.handleSave({ kind: "saving" });
    overlay.handleEnterEnd();
    overlay.handleSave({ kind: "saved" });
    overlay.handleSave({ kind: "saving" });
    overlay.handleSave({ kind: "saving" });
    overlay.handleEnterEnd();
    overlay.handleSave(failed);
    overlay.handleSave({ kind: "saving" });

    expect(seen).toEqual([0, 1, 2, 3]);
  });
});
