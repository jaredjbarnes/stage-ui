import { describe, expect, it } from "vitest";
import { formatDay } from "../format_day";
import { formatDayLong } from "../format_day_long";
import { formatMonth } from "../format_month";

// (design system 0.2.0, DS-G) The words of a day, fixed en-US. Pure.

describe("formatDay, formatDayLong and formatMonth (DS-G)", () => {
  it("DS-DAY-04: the words of a day are fixed en-US", () => {
    expect(formatDay("2026-12-27")).toBe("Dec 27, 2026");
    expect(formatDayLong("2026-12-27")).toBe("Sunday, December 27, 2026");
    expect(formatMonth({ year: 2026, month: 12 })).toBe("December 2026");
  });
});
