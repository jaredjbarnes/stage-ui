import { describe, expect, it } from "vitest";
import { type FrameClick, frameClickAction } from "../frame_click";
import { textAlignOf } from "../text_align_of";
import { type TextClick, textClickAction } from "../text_click";

// (stage-ui 0.4.0, rev 6, SELALL) The two pure rules of select-all in a text row. The text width is
// a given number (the MeasureTextWidth seam): no layout, no canvas. Node, no DOM.

describe("Select-all in a text row (stage-ui 0.4.0)", () => {
  it("STAGE-SELALL-01: the frame rule", () => {
    const base: FrameClick = { target: "frame", holds: "text", disabled: false, primary: true };
    const cases: FrameClick[] = [
      base,
      { ...base, holds: "text_area" },
      { ...base, target: "control" },
      { ...base, target: "button" },
      { ...base, holds: "other" },
      { ...base, disabled: true },
      { ...base, primary: false },
    ];

    expect(cases.map(frameClickAction)).toEqual([
      "select_all",
      "focus_end",
      "native",
      "native",
      "native",
      "native",
      "native",
    ]);
  });

  it("STAGE-SELALL-02: the text rule", () => {
    const base: TextClick = {
      wasFocused: false,
      collapsed: true,
      shift: false,
      primary: true,
      valueLength: 12,
      clickX: 140,
      textWidth: 96,
    };
    const cases: TextClick[] = [
      base,
      { ...base, clickX: 98 },
      { ...base, clickX: 40 },
      { ...base, wasFocused: true },
      { ...base, collapsed: false },
      { ...base, shift: true },
      { ...base, valueLength: 0 },
      { ...base, textWidth: null },
    ];

    expect(cases.map(textClickAction)).toEqual([
      "select_all",
      "native",
      "native",
      "native",
      "native",
      "native",
      "native",
      "native",
    ]);
  });

  it("STAGE-SELALL-08: a right-aligned row: a click on the text places the caret", () => {
    const base: TextClick = {
      wasFocused: false,
      collapsed: true,
      shift: false,
      primary: true,
      valueLength: 5,
      align: "right",
      contentWidth: 300,
      textWidth: 40,
      clickX: 280,
    };

    expect([280, 20, 258].map((clickX) => textClickAction({ ...base, clickX }))).toEqual([
      "native",
      "select_all",
      "native",
    ]);
  });

  it("STAGE-SELALL-09: the side of the text from the computed style", () => {
    const styles: [string, string][] = [
      ["right", "ltr"],
      ["start", "rtl"],
      ["end", "ltr"],
      ["left", "rtl"],
      ["center", "ltr"],
      ["justify", "ltr"],
      ["start", "ltr"],
    ];

    expect(styles.map(([align, direction]) => textAlignOf(align, direction))).toEqual([
      "right",
      "right",
      "right",
      "left",
      "center",
      "left",
      "left",
    ]);
  });
});
