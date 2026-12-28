import { describe, expect, it } from "vitest";
import { monthGridOf } from "../month_grid_of";

// (design system 0.2.0, DS-G) The grid of the picker. Pure.

describe("monthGridOf (DS-G)", () => {
  it("DS-DAY-03: the grid is always 6 weeks from Sunday", () => {
    const shapeOf = (grid: string[][]) => ({
      rows: grid.length,
      lengths: grid.map((week) => week.length),
      first: grid[0]?.[0],
      last: grid.at(-1)?.at(-1),
    });

    expect(shapeOf(monthGridOf({ year: 2026, month: 12 }, 0))).toEqual({
      rows: 6,
      lengths: [7, 7, 7, 7, 7, 7],
      first: "2026-11-29",
      last: "2027-01-09",
    });
    expect(shapeOf(monthGridOf({ year: 2026, month: 2 }, 0))).toEqual({
      rows: 6,
      lengths: [7, 7, 7, 7, 7, 7],
      first: "2026-02-01",
      last: "2026-03-14",
    });
  });
});
