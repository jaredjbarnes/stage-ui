import { describe, expect, it } from "vitest";
import { rovingIndexOf } from "../roving_index_of";

// (design system 0.3.0) The roving index of Swatches. Pure.

describe("rovingIndexOf (design system 0.3.0)", () => {
  it("DS-SWATCH-04: the roving index table", () => {
    const rows: [number, number, string, boolean?][] = [
      [3, 0, "ArrowRight"],
      [3, 2, "ArrowRight"],
      [3, 0, "ArrowLeft"],
      [3, 1, "Home"],
      [3, 1, "End"],
      [3, 1, "ArrowUp"],
      [3, 1, "Tab"],
      [0, 0, "ArrowRight"],
      [3, 0, "ArrowRight", true],
    ];

    expect(rows.map(([count, at, key, rtl]) => rovingIndexOf(count, at, key, rtl))).toEqual([
      1, 0, 2, 0, 2, 0, null, null, 2,
    ]);
  });
});
