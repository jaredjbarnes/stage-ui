import { describe, expect, it } from "vitest";
import * as stageUi from "../../index";
import { ManualSchedule } from "../../testing/manual_schedule";
import { GalleryPresenter } from "../gallery_presenter";

// (stage-ui 0.4.0 gallery, D34) The root presenter of the gallery owns and ends the players. A
// ManualSchedule records each call and each cancel, and runs nothing. Node, no DOM. Nothing waits on
// time: a wait that dispose rejects settles in the microtask queue.
// STAGE-GAL-03 is retired (C-UI040-10: "a second dispose does not throw" did not prove that the
// players end). STAGE-GAL-06 replaces it.

// The kind check of DS-GAL-01 (gallery_catalog.test.ts): a class is a function whose source starts
// with "class".
function kindOf(value: unknown): "class" | "function" | "other" {
  if (typeof value !== "function") return "other";

  return Function.prototype.toString.call(value).startsWith("class") ? "class" : "function";
}

describe("GalleryPresenter (stage-ui 0.4.0, D34)", () => {
  it("STAGE-GAL-05: the package exports the gallery root presenter", () => {
    const exported: Record<string, unknown> = stageUi;

    expect({ GalleryPresenter: kindOf(exported.GalleryPresenter), DesignGallery: kindOf(exported.DesignGallery) }).toEqual({
      GalleryPresenter: "class",
      DesignGallery: "function",
    });
  });

  it("STAGE-GAL-06: the gallery root presenter owns and ends its players", async () => {
    const manual = new ManualSchedule();
    const gallery = new GalleryPresenter({ schedule: manual.schedule });
    const { saveIndicators, rangeCycle } = gallery;

    saveIndicators.handlePlay();
    const afterFirstPlay = {
      saveIndicators: saveIndicators.saveBroadcast.get().kind,
      rangeCycle: rangeCycle.saveBroadcast.get().kind,
    };

    rangeCycle.handlePlay();
    const pending = manual.steps.filter(({ cancelled, ran }) => !cancelled && !ran).length;
    // Each wait is settled into a word, so a rejection is data and never unhandled.
    const waits = [saveIndicators, rangeCycle].map((player) =>
      player.saveBroadcast.waitFor(({ kind }) => kind === "saved").then(
        () => "resolved",
        () => "rejected"
      )
    );

    gallery.dispose();
    const settled = await Promise.all(waits);
    let thrown: unknown = null;

    try {
      gallery.dispose();
    } catch (error) {
      thrown = error;
    }

    expect(saveIndicators).not.toBe(rangeCycle);
    expect(afterFirstPlay).toEqual({ saveIndicators: "saving", rangeCycle: "idle" });
    expect(settled).toEqual(["rejected", "rejected"]);
    expect(pending).toBeGreaterThanOrEqual(2);
    expect(manual.steps.filter(({ cancelled, ran }) => !cancelled && !ran)).toEqual([]);
    expect(thrown).toBeNull();
  });
});
