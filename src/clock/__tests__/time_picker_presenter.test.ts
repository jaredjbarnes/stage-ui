import { describe, expect, it, onTestFinished } from "vitest";
import { type TimePickerConfig, TimePickerPresenter } from "../time_picker_presenter";

// (stage-ui 0.4.0, rev 8b, TIME) TimePickerPresenter: where the list opens, its keys, type-ahead and
// the commit of a typed text. It reads no clock. Node, no DOM.

function picker(config: TimePickerConfig = {}): TimePickerPresenter {
  const presenter = new TimePickerPresenter(config);

  onTestFinished(() => presenter.dispose());

  return presenter;
}

describe("TimePickerPresenter (stage-ui 0.4.0)", () => {
  it("STAGE-TIME-06: where the list opens", () => {
    const steps = picker({ step: 15 });
    const focusedAfter = (value: "10:30" | "10:37" | null) => {
      steps.handleOpen(value);
      const focused = steps.focused.get();

      steps.handleClose();

      return focused;
    };
    const opened = [focusedAfter("10:30"), focusedAfter("10:37"), focusedAfter(null)];
    const late = picker({ step: 15, min: "13:00" });

    late.handleOpen(null);

    expect(opened).toEqual(["10:30", "10:30", "09:00"]);
    expect(late.focused.get()).toBe("13:00");
  });

  it("STAGE-TIME-07: the keys of the list", () => {
    const list = picker({ step: 15, min: "09:00", max: "11:00" });

    list.handleOpen("09:00");
    const up = list.handleKey("ArrowUp");
    const seen: (string | null)[] = [list.focused.get()];

    for (const key of ["ArrowDown", "PageDown", "End", "ArrowDown", "Home"] as const) {
      list.handleKey(key);
      seen.push(list.focused.get());
    }
    const enter = list.handleKey("Enter");

    expect(up).toEqual({ kind: "none" });
    expect(seen).toEqual(["09:00", "09:15", "10:15", "11:00", "11:00", "09:00"]);
    expect(enter).toEqual({ kind: "picked", time: "09:00" });
    expect(list.open.get()).toBe(false);
  });

  it("STAGE-TIME-08: type-ahead", () => {
    const list = picker({ step: 15 });

    list.handleOpen("09:00");
    const seen: (string | null)[] = [];

    for (const char of ["1", "0", "p"]) {
      list.handleTypeAhead(char);
      seen.push(list.focused.get());
    }
    list.handleKey("ArrowDown");
    seen.push(list.focused.get());
    list.handleTypeAhead("7");
    seen.push(list.focused.get());

    expect(seen).toEqual(["13:00", "10:00", "22:00", "22:15", "07:00"]);
  });

  it("STAGE-TIME-09: the outcomes of a commit", () => {
    const field = picker({ min: "08:00" });
    const texts: string[] = [];

    field.handleValue("09:00");
    const untouched = field.handleCommit("09:00", false);

    field.handleType("7am");
    const early = field.handleCommit("09:00", false);

    field.handleType("");
    const kept = field.handleCommit("09:00", false);

    texts.push(field.text.get());
    field.handleType("");
    const cleared = field.handleCommit("09:00", true);

    field.handleType("10:20a");
    const time = field.handleCommit("09:00", false);

    texts.push(field.text.get());

    expect([untouched, early, kept, cleared, time]).toEqual([
      { kind: "untouched" },
      { kind: "refused", reason: "before_min", text: "7am" },
      { kind: "kept" },
      { kind: "cleared" },
      { kind: "time", time: "10:20" },
    ]);
    expect(texts).toEqual(["9:00 AM", "10:20 AM"]);
  });

  it("STAGE-TIME-16: type-ahead starts again when it cannot go on", () => {
    const list = picker({ step: 15 });

    list.handleOpen("09:00");
    const p = list.handleTypeAhead("p");
    const afterP = list.focused.get();

    list.handleTypeAhead("3");

    expect(p).toEqual({ kind: "none" });
    expect(afterP).toBe("09:00");
    expect(list.focused.get()).toBe("15:00");
  });
});
