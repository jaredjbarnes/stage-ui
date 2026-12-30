import { afterEach, describe, expect, it } from "vitest";
import { NoticePresencePresenter, type NoticeSlot } from "../notice_presence";

// (0.5.2, TOAST-MOTION) The presence rules of the notice slots, with no DOM. Each test reads the
// slots as "key:phase" strings, in page order. Nothing waits on time.

const cleanups: (() => void)[] = [];

afterEach(() => {
  for (const cleanup of cleanups.splice(0)) cleanup();
});

function open(): NoticePresencePresenter {
  const presenter = new NoticePresencePresenter();

  cleanups.push(() => presenter.dispose());

  return presenter;
}

const view = (slots: readonly NoticeSlot[]): string[] => slots.map((s) => `${s.key}:${s.phase}`);

const slotsOf = (presenter: NoticePresencePresenter): string[] => view(presenter.slotsBroadcast.get());

// Each value that slotsBroadcast sends from now on.
function sent(presenter: NoticePresencePresenter): string[][] {
  const values: string[][] = [];
  const subscription = presenter.slotsBroadcast.subscribe((slots) => values.push(view(slots)));

  cleanups.unshift(() => subscription.unsubscribe());

  return values;
}

describe("NoticePresencePresenter (TOAST-MOTION)", () => {
  it("NOTICE-PRES-01: new keys are slots in, in order", () => {
    const presenter = open();

    presenter.handleKeys(["a", "b"]);

    expect(slotsOf(presenter)).toEqual(["a:in", "b:in"]);
  });

  it("NOTICE-PRES-02: a removed key stays out at its place until handleExitDone", () => {
    const presenter = open();

    presenter.handleKeys(["a", "b", "c"]);
    presenter.handleKeys(["a", "c"]);
    const leaving = slotsOf(presenter);

    presenter.handleExitDone("b");

    expect(leaving).toEqual(["a:in", "b:out", "c:in"]);
    expect(slotsOf(presenter)).toEqual(["a:in", "c:in"]);
  });

  it("NOTICE-PRES-03: a new key on top while one leaves", () => {
    const presenter = open();

    presenter.handleKeys(["a", "b"]);
    presenter.handleKeys(["n", "a"]);

    expect(slotsOf(presenter)).toEqual(["n:in", "a:in", "b:out"]);
  });

  it("NOTICE-PRES-04: a key that comes back while out is in again, and its late exit changes nothing", () => {
    const presenter = open();

    presenter.handleKeys(["a", "b"]);
    presenter.handleKeys(["a"]);
    presenter.handleKeys(["b", "a"]);
    presenter.handleExitDone("b");

    expect(slotsOf(presenter)).toEqual(["b:in", "a:in"]);
  });

  it("NOTICE-PRES-05: handleExitDone of an unknown key, or a second call, changes nothing", () => {
    const presenter = open();

    presenter.handleKeys(["a", "b"]);
    presenter.handleKeys(["a"]);
    presenter.handleExitDone("b");
    const values = sent(presenter);

    presenter.handleExitDone("b");
    presenter.handleExitDone("unknown");

    expect(values).toEqual([]);
    expect(slotsOf(presenter)).toEqual(["a:in"]);
  });

  it("NOTICE-PRES-06: the same keys again give no new value", () => {
    const presenter = open();
    const values = sent(presenter);

    presenter.handleKeys(["a"]);
    presenter.handleKeys(["a"]);

    expect(values).toEqual([["a:in"]]);
  });

  it("NOTICE-PRES-07: the leaving slot keeps its place under the slot that was above it", () => {
    const presenter = open();

    presenter.handleKeys(["a", "b", "c", "d"]);
    presenter.handleKeys(["a", "d"]);

    expect(slotsOf(presenter)).toEqual(["a:in", "b:out", "c:out", "d:in"]);
  });

  it("NOTICE-PRES-08: a new toast goes above a leaving top slot", () => {
    const presenter = open();

    presenter.handleKeys(["A", "B"]);
    presenter.handleKeys(["B"]);
    presenter.handleKeys(["N", "B"]);

    expect(slotsOf(presenter)).toEqual(["N:in", "A:out", "B:in"]);
  });

  it("NOTICE-PRES-09: a new toast goes above the only leaving slot", () => {
    const presenter = open();

    presenter.handleKeys(["A"]);
    presenter.handleKeys([]);
    presenter.handleKeys(["N"]);

    expect(slotsOf(presenter)).toEqual(["N:in", "A:out"]);
  });

  it("NOTICE-PRES-10: a leaving run at the top stays together, under the new toast", () => {
    const presenter = open();

    presenter.handleKeys(["A", "B", "C"]);
    presenter.handleKeys(["N", "C"]);

    expect(slotsOf(presenter)).toEqual(["N:in", "A:out", "B:out", "C:in"]);
  });
});
