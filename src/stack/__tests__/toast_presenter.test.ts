import { describe, expect, it } from "vitest";
import { TOAST_MS, ToastPresenter } from "../toast_presenter";

// A schedule that the test runs by hand.
function handSchedule(): {
  schedule: (run: () => void, ms: number) => () => void;
  runs: { run: () => void; ms: number; cancelled: boolean }[];
} {
  const runs: { run: () => void; ms: number; cancelled: boolean }[] = [];

  return {
    runs,
    schedule: (run, ms) => {
      const r = { run, ms, cancelled: false };

      runs.push(r);

      return () => {
        r.cancelled = true;
      };
    },
  };
}

describe("ToastPresenter", () => {
  it("a toast hides when its scheduled step runs", () => {
    const hand = handSchedule();
    const toast = new ToastPresenter(hand.schedule);

    toast.show("Copied");

    expect(toast.toastBroadcast.get()?.text).toBe("Copied");
    expect(hand.runs[0].ms).toBe(TOAST_MS);

    hand.runs[0].run();

    expect(toast.toastBroadcast.get()).toBeNull();

    toast.dispose();
  });

  it("a new toast replaces the old one, and the old step cannot hide it", () => {
    const hand = handSchedule();
    const toast = new ToastPresenter(hand.schedule);

    toast.show("First");
    toast.show("Second", true);
    hand.runs[0].run();

    expect(hand.runs[0].cancelled).toBe(true);
    expect(toast.toastBroadcast.get()).toEqual({ id: 2, text: "Second", bad: true });

    toast.dispose();
  });
});
