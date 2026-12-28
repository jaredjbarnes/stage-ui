import { afterEach, describe, expect, it } from "vitest";
import { fixedToday } from "../../time/fixed_today";
import { DatePickerPresenter, type DatePickerConfig, type DateKey } from "../date_picker_presenter";
import type { IsoDay, MonthRef } from "../iso_day";

// (design system 0.2.0, DS-G) DatePickerPresenter with a fixed Today. No DOM, no clock: the test
// calls the handlers and reads the broadcasts after each call.

const TODAY: IsoDay = "2026-12-27";
const made: DatePickerPresenter[] = [];

afterEach(() => {
  for (const presenter of made.splice(0)) presenter.dispose();
});

function pickerOf(config: Partial<DatePickerConfig> = {}): DatePickerPresenter {
  const presenter = new DatePickerPresenter({ today: fixedToday(TODAY), ...config });

  made.push(presenter);

  return presenter;
}

// The focused day and the month after each key, in order.
function stepsOf(presenter: DatePickerPresenter, keys: readonly DateKey[]) {
  const focused: IsoDay[] = [];
  const months: MonthRef[] = [];

  for (const key of keys) {
    presenter.handleKey(key);
    focused.push(presenter.focused.get());
    months.push(presenter.month.get());
  }

  return { focused, months };
}

describe("DatePickerPresenter (DS-G)", () => {
  it("DS-DATE-01: the calendar opens on the value, else on today", () => {
    const picker = pickerOf();

    picker.handleOpen(null);
    const first = {
      open: picker.open.get(),
      month: picker.month.get(),
      focused: picker.focused.get(),
    };

    picker.handleClose();
    picker.handleOpen("2026-03-07");

    expect(first).toEqual({ open: true, month: { year: 2026, month: 12 }, focused: "2026-12-27" });
    expect(picker.month.get()).toEqual({ year: 2026, month: 3 });
    expect(picker.focused.get()).toBe("2026-03-07");
  });

  it("DS-DATE-02: the keys move the focused day", () => {
    const picker = pickerOf();

    picker.handleOpen(null);
    const steps = stepsOf(picker, ["ArrowRight", "ArrowDown", "PageUp", "Home", "End"]);

    expect(steps.focused).toEqual([
      "2026-12-28",
      "2027-01-04",
      "2026-12-04",
      "2026-11-29",
      "2026-12-05",
    ]);
    expect(steps.months).toEqual([
      { year: 2026, month: 12 },
      { year: 2027, month: 1 },
      { year: 2026, month: 12 },
      { year: 2026, month: 11 },
      { year: 2026, month: 12 },
    ]);
  });

  it("DS-DATE-03: a move stops at min and max", () => {
    const picker = pickerOf({ min: "2026-12-20", max: "2026-12-31" });

    picker.handleOpen(null);

    expect(stepsOf(picker, ["ArrowDown", "ArrowUp", "PageUp"]).focused).toEqual([
      "2026-12-31",
      "2026-12-24",
      "2026-12-20",
    ]);
  });

  it("DS-DATE-04: today outside the limits opens on the nearest limit", () => {
    const picker = pickerOf({ min: "2027-01-10" });

    picker.handleOpen(null);

    expect(picker.focused.get()).toBe("2027-01-10");
    expect(picker.month.get()).toEqual({ year: 2027, month: 1 });
  });

  it("DS-DATE-05: a pick in the limits closes; a pick outside is refused", () => {
    const picker = pickerOf({ max: "2026-12-31" });

    picker.handleOpen(null);
    const outside = picker.handlePick("2027-02-01");
    const openAfterRefusal = picker.open.get();
    const inside = picker.handlePick("2026-12-30");

    expect(outside).toEqual({ kind: "refused", reason: "after_max" });
    expect(openAfterRefusal).toBe(true);
    expect(inside).toEqual({ kind: "picked", day: "2026-12-30" });
    expect(picker.open.get()).toBe(false);
  });

  it("DS-DATE-06: Enter and Space pick the focused day", () => {
    const byEnter = pickerOf();
    const bySpace = pickerOf();

    byEnter.handleOpen("2026-12-27");
    bySpace.handleOpen("2026-12-27");

    expect(byEnter.handleKey("Enter")).toEqual({ kind: "picked", day: "2026-12-27" });
    expect(bySpace.handleKey(" ")).toEqual({ kind: "picked", day: "2026-12-27" });
    expect([byEnter.open.get(), bySpace.open.get()]).toEqual([false, false]);
  });

  it("DS-DATE-07: the month buttons keep the day in the month", () => {
    const picker = pickerOf();

    picker.handleOpen("2026-01-31");
    picker.handleMonth(1);
    const forward = { month: picker.month.get(), focused: picker.focused.get() };

    picker.handleMonth(-1);

    expect(forward).toEqual({ month: { year: 2026, month: 2 }, focused: "2026-02-28" });
    expect(picker.month.get()).toEqual({ year: 2026, month: 1 });
    expect(picker.focused.get()).toBe("2026-01-28");
  });

  it("DS-DATE-08: in rtl, the arrows swap", () => {
    const picker = pickerOf({ direction: "rtl" });

    picker.handleOpen("2026-12-27");

    expect(picker.handleKey("ArrowLeft")).toEqual({ kind: "moved", focused: "2026-12-28" });
  });
});
