import { describe, expect, it } from "vitest";
import { addDays } from "../add_days";
import { addMonths } from "../add_months";
import { compareDays } from "../compare_days";

// (design system 0.2.0, DS-G) The steps of the picker over days and months. Pure.

describe("addDays, addMonths and compareDays (DS-G)", () => {
  it("DS-DAY-02: day and month steps cross the edges", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2024-03-01", -1)).toBe("2024-02-29");
    expect(addMonths("2026-01-31", 1)).toBe("2026-02-28");
    expect(addMonths("2026-01-15", -1)).toBe("2025-12-15");
    expect(compareDays("2026-12-27", "2027-01-01")).toBeLessThan(0);
  });
});
