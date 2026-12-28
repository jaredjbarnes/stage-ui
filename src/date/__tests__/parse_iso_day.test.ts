import { describe, expect, it } from "vitest";
import { isoDayOf } from "../iso_day_of";
import { parseIsoDay } from "../parse_iso_day";

// (design system 0.2.0, DS-G) The text of a day and its parts. Pure.

describe("parseIsoDay and isoDayOf (DS-G)", () => {
  it("DS-DAY-01: only real days parse", () => {
    const parsed = ["2026-12-27", "2024-02-29", "2026-02-30", "2026-13-01", "", "27/12/2026"].map(
      parseIsoDay
    );

    expect(parsed).toEqual([
      { year: 2026, month: 12, day: 27 },
      { year: 2024, month: 2, day: 29 },
      null,
      null,
      null,
      null,
    ]);
    expect(isoDayOf({ year: 2026, month: 3, day: 7 })).toBe("2026-03-07");
  });
});
