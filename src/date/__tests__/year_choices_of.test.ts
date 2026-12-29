import { describe, expect, it } from "vitest";
import { yearChoicesOf } from "../year_choices_of";

// (design system 0.3.0) The years of the year select. Pure: today is a value, never the clock.

function yearsFrom(from: number, to: number): number[] {
  return Array.from({ length: to - from + 1 }, (_, index) => from + index);
}

describe("The year choices (design system 0.3.0)", () => {
  it("DS-DAY-07: the year choices", () => {
    const open = yearChoicesOf({ today: "2026-12-27", focused: "2026-12-27" });
    const held = yearChoicesOf({
      today: "2026-12-27",
      min: "2020-03-01",
      max: "2030-06-30",
      focused: "2026-12-27",
    });
    const grown = yearChoicesOf({ today: "2026-12-27", focused: "1890-04-02" });

    expect(open).toEqual(yearsFrom(1906, 2046));
    expect(open).toHaveLength(141);
    expect(held).toEqual(yearsFrom(2020, 2030));
    expect(grown).toEqual(yearsFrom(1890, 2046));
  });
});
