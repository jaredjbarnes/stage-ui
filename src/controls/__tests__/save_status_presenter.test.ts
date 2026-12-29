import { describe, expect, it, onTestFinished } from "vitest";
import { ManualSchedule } from "../../testing/manual_schedule";
import { SAVE_SETTLE_MS, type SaveState } from "../save_state";
import { SaveStatusPresenter, type SaveWrite } from "../save_status_presenter";

// (stage-ui 0.4.0, rev 7, SAVE) SaveStatusPresenter over a ManualSchedule. Each write is held on a
// promise that the test releases; the settle runs when the test runs the schedule. Nothing waits on
// time. A claim that a late outcome changes nothing is checked after the outcome promise itself
// resolved and the microtask queue went round (no timer).

interface Held {
  resolve: (outcome: true | string) => void;
  promise: Promise<true | string>;
}

function held(): Held {
  let resolve: (outcome: true | string) => void = () => {};
  const promise = new Promise<true | string>((r) => {
    resolve = r;
  });

  return { resolve, promise };
}

// The microtask queue goes round a fixed number of times. A step count, not a time.
async function drained(): Promise<void> {
  for (let i = 0; i < 20; i++) await Promise.resolve();
}

function openPresenter() {
  const schedule = new ManualSchedule();
  const presenter = new SaveStatusPresenter({ schedule: schedule.schedule });
  const states: SaveState[] = [presenter.stateBroadcast.get()];
  const subscription = presenter.stateBroadcast.subscribe((state) => {
    states.push(state);
  });

  onTestFinished(() => subscription.unsubscribe());

  return { schedule, presenter, states, kinds: () => states.map(({ kind }) => kind) };
}

describe("SaveStatusPresenter (stage-ui 0.4.0)", () => {
  it("STAGE-SAVE-03: the presenter: saving, saved, then idle by the schedule", async () => {
    const { schedule, presenter, kinds } = openPresenter();
    const write = held();

    onTestFinished(() => presenter.dispose());
    presenter.track(() => write.promise);
    write.resolve(true);
    await presenter.stateBroadcast.waitFor(({ kind }) => kind === "saved");
    const steps = schedule.steps.map(({ ms }) => ms);

    schedule.runAll();

    expect(kinds()).toEqual(["idle", "saving", "saved", "idle"]);
    expect(steps).toEqual([SAVE_SETTLE_MS]);
    expect(SAVE_SETTLE_MS).toBe(1500);
  });

  it("STAGE-SAVE-04: a newer write wins", async () => {
    const { presenter, kinds } = openPresenter();
    const w1 = held();
    const w2 = held();

    onTestFinished(() => presenter.dispose());
    presenter.track(() => w1.promise);
    presenter.track(() => w2.promise);
    w2.resolve(true);
    await presenter.stateBroadcast.waitFor(({ kind }) => kind === "saved");
    w1.resolve("Offline");
    await w1.promise;
    await drained();

    expect(kinds()).toEqual(["idle", "saving", "saved"]);
  });

  it("STAGE-SAVE-05: failed, then Retry", async () => {
    const { presenter, kinds } = openPresenter();
    const writes = [held(), held()];
    let runs = 0;
    const write: SaveWrite = () => {
      const next = writes[runs];

      runs += 1;
      if (next == null) throw new Error("a third write");

      return next.promise;
    };

    onTestFinished(() => presenter.dispose());
    presenter.track(write);
    writes[0]?.resolve("Offline");
    const failed = await presenter.stateBroadcast.waitFor(({ kind }) => kind === "failed");

    if (failed.kind !== "failed") throw new Error("not failed");
    failed.onRetry();
    writes[1]?.resolve(true);
    await presenter.stateBroadcast.waitFor(({ kind }) => kind === "saved");

    expect(kinds()).toEqual(["idle", "saving", "failed", "saving", "saved"]);
    expect(failed.reason).toBe("Offline");
    expect(runs).toBe(2);
  });

  it("STAGE-SAVE-06: dispose drops a late write and the settle", async () => {
    const { schedule, presenter, states } = openPresenter();
    const write = held();

    presenter.track(() => write.promise);
    presenter.dispose();
    const countAtDispose = states.length;

    write.resolve(true);
    await write.promise;
    await drained();

    expect(states.length).toBe(countAtDispose);
    expect(schedule.steps.filter(({ cancelled }) => !cancelled)).toEqual([]);
  });
});
