import { describe, expect, it, onTestFinished } from "vitest";
import { ManualSchedule } from "../../testing/manual_schedule";
import { SavePlayerPresenter } from "../save_player_presenter";

// (stage-ui 0.4.0, rev 10, PLAYER, D27) The app model of the gallery save player. The fake write
// answers through an injected ManualSchedule: the test runs the step when it chooses, and waits on
// the save state, never on time. Node, no DOM. STAGE-PLAYER-02 (the player in use) is a browser check.

describe("SavePlayerPresenter (stage-ui 0.4.0, D27)", () => {
  it("STAGE-PLAYER-01: the gallery player runs a save again and again", async () => {
    const manual = new ManualSchedule();
    const player = new SavePlayerPresenter({ schedule: manual.schedule });
    const kinds: string[] = [player.saveBroadcast.get().kind];
    const running: boolean[] = [player.runningBroadcast.get()];
    const kindSub = player.saveBroadcast.subscribe((save) => {
      kinds.push(save.kind);
    });
    const runningSub = player.runningBroadcast.subscribe((value) => {
      running.push(value);
    });

    onTestFinished(() => {
      kindSub.unsubscribe();
      runningSub.unsubscribe();
      player.dispose();
    });
    player.handlePlay();
    player.handlePlay();
    const firstSteps = manual.steps.length;

    manual.runAll();
    await player.saveBroadcast.waitFor(({ kind }) => kind === "saved");
    player.handleOutcome("fails");
    player.handleDelay(2500);
    player.handlePlay();
    const newStep = manual.steps.at(-1);

    manual.runAll();
    await player.saveBroadcast.waitFor(({ kind }) => kind === "failed");
    player.handleDelay(9000);
    const clampedHigh = player.delayMsBroadcast.get();
    player.handleDelay(-1);

    expect(kinds).toEqual(["idle", "saving", "saved", "saving", "failed"]);
    expect(running).toEqual([false, true, false, true, false]);
    expect(firstSteps).toBe(1);
    expect(newStep?.ms).toBe(2500);
    expect([clampedHigh, player.delayMsBroadcast.get()]).toEqual([5000, 0]);
  });

  it("STAGE-PLAYER-03: the player Retry plays a fresh save with the choice of now", async () => {
    const manual = new ManualSchedule();
    const player = new SavePlayerPresenter({ schedule: manual.schedule });
    const kinds: string[] = [player.saveBroadcast.get().kind];
    const subscription = player.saveBroadcast.subscribe((save) => {
      kinds.push(save.kind);
    });

    onTestFinished(() => {
      subscription.unsubscribe();
      player.dispose();
    });
    player.handleOutcome("fails");
    player.handlePlay();
    manual.runAll();
    const failed = await player.saveBroadcast.waitFor(({ kind }) => kind === "failed");

    player.handleOutcome("succeeds");
    player.handleDelay(300);
    if (failed.kind === "failed") failed.onRetry();
    const newStep = manual.steps.at(-1);

    manual.runAll();
    // The retry ends either way (a fresh answer saves; an old answer fails again), so the wait ends.
    await player.saveBroadcast.waitFor(({ kind }) => kind !== "saving");

    expect(kinds).toEqual(["idle", "saving", "failed", "saving", "saved"]);
    expect(newStep?.ms).toBe(300);
  });
});
