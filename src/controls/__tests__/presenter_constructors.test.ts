import { describe, expect, it } from "vitest";
import { TimePickerPresenter } from "../../clock/time_picker_presenter";
import { DatePickerPresenter } from "../../date/date_picker_presenter";
import { SavePlayerPresenter } from "../../gallery/save_player_presenter";
import { ManualSchedule } from "../../testing/manual_schedule";
import { fixedToday } from "../../time/fixed_today";
import { DisclosurePresenter } from "../disclosure_presenter";
import { SaveOverlayPresenter } from "../save_overlay_presenter";
import { SaveStatusPresenter } from "../save_status_presenter";

// (stage-ui 0.4.0, D33b) A presenter constructor starts no outside work, so a copy that React drops
// in the StrictMode double render is safe garbage (use_owned_presenter.ts). A ManualSchedule records
// each call and runs nothing. Node, no DOM. Nothing waits on time.

describe("Presenter constructors (stage-ui 0.4.0, D33b)", () => {
  it("STAGE-OWN-05: a presenter constructor starts no work", () => {
    const manual = new ManualSchedule();
    const made = [
      new SaveStatusPresenter({ schedule: manual.schedule }),
      new SavePlayerPresenter({ schedule: manual.schedule }),
      new SaveOverlayPresenter(),
      new DisclosurePresenter(),
      new DatePickerPresenter({ today: fixedToday("2026-12-29") }),
      new TimePickerPresenter(),
    ];
    const atConstruction = manual.steps.length;
    const player = made[1] as SavePlayerPresenter;

    player.handlePlay();
    const afterPlay = manual.steps.length;

    for (const presenter of made) presenter.dispose();

    expect(made).toHaveLength(6);
    expect(atConstruction).toBe(0);
    expect(afterPlay).toBeGreaterThanOrEqual(1);
  });
});
