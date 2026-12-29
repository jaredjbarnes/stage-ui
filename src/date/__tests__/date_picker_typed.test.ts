import { afterEach, describe, expect, it } from "vitest";
import { fixedToday } from "../../time/fixed_today";
import { type DatePickerConfig, DatePickerPresenter } from "../date_picker_presenter";
import type { DayCommit } from "../day_text";
import type { IsoDay } from "../iso_day";

// (design system 0.3.0) DatePickerPresenter: the year select and the typed text. A fixed Today, no
// DOM, no clock: the test calls the handlers and reads the broadcasts after each call.

const made: DatePickerPresenter[] = [];

afterEach(() => {
  for (const presenter of made.splice(0)) presenter.dispose();
});

function pickerOf(today: IsoDay, config: Partial<DatePickerConfig> = {}): DatePickerPresenter {
  const presenter = new DatePickerPresenter({ today: fixedToday(today), ...config });

  made.push(presenter);

  return presenter;
}

describe("DatePickerPresenter, year and typed text (design system 0.3.0)", () => {
  it("DS-DATE-15: the year select moves the focused day", () => {
    const first = pickerOf("2026-12-27");
    const leap = pickerOf("2024-02-29");
    const held = pickerOf("2026-12-27", { min: "2026-06-01" });

    first.handleYear(2001);
    leap.handleYear(2025);
    held.handleYear(2001);

    expect({ focused: first.focused.get(), month: first.month.get() }).toEqual({
      focused: "2001-12-27",
      month: { year: 2001, month: 12 },
    });
    expect({ focused: leap.focused.get(), month: leap.month.get() }).toEqual({
      focused: "2025-02-28",
      month: { year: 2025, month: 2 },
    });
    expect({ focused: held.focused.get(), month: held.month.get() }).toEqual({
      focused: "2026-06-01",
      month: { year: 2026, month: 6 },
    });
  });

  it("DS-DATE-16: a typed day commits and is normalized", () => {
    const picker = pickerOf("2026-12-27");

    picker.handleValue(null);
    picker.handleType("2026-12-27");
    const outcome = picker.handleCommit(null, false);

    expect(outcome).toEqual({ kind: "day", day: "2026-12-27" });
    expect(picker.text.get()).toBe("12/27/2026");
  });

  it("DS-DATE-17: a refused text stays and says why", () => {
    const picker = pickerOf("2026-12-27", { min: "2026-01-01", max: "2026-12-31" });
    const outcomes: DayCommit[] = [];
    const texts: string[] = [];

    picker.handleValue(null);
    for (const typed of ["02/30/2026", "12/31/2025", "01/01/2027"]) {
      picker.handleType(typed);
      outcomes.push(picker.handleCommit(null, false));
      texts.push(picker.text.get());
    }

    expect(outcomes).toEqual([
      { kind: "refused", reason: "no_such_day", text: "02/30/2026" },
      { kind: "refused", reason: "before_min", text: "12/31/2025" },
      { kind: "refused", reason: "after_max", text: "01/01/2027" },
    ]);
    expect(texts).toEqual(["02/30/2026", "12/31/2025", "01/01/2027"]);
  });

  it("DS-DATE-18: an empty text clears or is kept", () => {
    const clearable = pickerOf("2026-12-27");
    const fixed = pickerOf("2026-12-27");
    const blank = pickerOf("2026-12-27");

    clearable.handleValue("2026-12-27");
    fixed.handleValue("2026-12-27");
    blank.handleValue(null);
    for (const picker of [clearable, fixed, blank]) picker.handleType("");

    const cleared = clearable.handleCommit("2026-12-27", true);
    const kept = fixed.handleCommit("2026-12-27", false);
    const keptBlank = blank.handleCommit(null, false);

    expect(cleared).toEqual({ kind: "cleared" });
    expect({ outcome: kept, text: fixed.text.get() }).toEqual({ outcome: { kind: "kept" }, text: "12/27/2026" });
    expect({ outcome: keptBlank, text: blank.text.get() }).toEqual({ outcome: { kind: "kept" }, text: "" });
  });

  it("DS-DATE-28: the presenter commits only an edit", () => {
    const picker = pickerOf("2026-12-27");
    const commits: DayCommit[] = [];

    picker.handleValue("2026-12-27");
    commits.push(picker.handleCommit("2026-12-27", false));
    picker.handleType("x");
    commits.push(picker.handleCommit("2026-12-27", false));
    commits.push(picker.handleCommit("2026-12-27", false));
    picker.handlePick("2026-12-20");
    const textAfterPick = picker.text.get();

    commits.push(picker.handleCommit("2026-12-20", false));

    expect(commits).toEqual([
      { kind: "untouched" },
      { kind: "refused", reason: "not_a_date", text: "x" },
      { kind: "refused", reason: "not_a_date", text: "x" },
      { kind: "untouched" },
    ]);
    expect(textAfterPick).toBe("12/20/2026");
  });
});
