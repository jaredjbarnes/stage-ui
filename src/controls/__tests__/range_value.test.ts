import { describe, expect, it } from "vitest";
import { defaultRangeFormat, type RangeSpec, rangeDecimalsOf, rangeKeyValue, rangeMoveEnd, rangePercentOf, snapRangeValue } from "../range_value";

// (stage-ui 0.4.0, rev 10, RANGE, D26) The pure rules of RangeInput. Node, no DOM.

const TENTHS: RangeSpec = { min: 0, max: 5, step: 0.1 };

describe("The range rules (stage-ui 0.4.0, D26)", () => {
  it("STAGE-RANGE-01: the step grid", () => {
    expect([1.04, 1.06, -1, 9, 0.30000000000000004, Number.NaN].map((value) => snapRangeValue(value, TENTHS))).toEqual([
      1, 1.1, 0, 5, 0.3, 0,
    ]);
    expect(snapRangeValue(0.6, { min: 0, max: 1, step: 0.25 })).toBe(0.5);
  });

  it("STAGE-RANGE-02: the keys of a range", () => {
    const keys = ["ArrowRight", "ArrowUp", "ArrowLeft", "ArrowDown", "PageUp", "PageDown", "Home", "End", "Tab"];

    expect(keys.map((key) => rangeKeyValue(key, 1, TENTHS))).toEqual([1.1, 1.1, 0.9, 0.9, 1.5, 0.5, 0, 5, null]);
    expect(rangeKeyValue("ArrowRight", 5, TENTHS)).toBe(5);
  });

  it("STAGE-RANGE-03: the fill and the readout", () => {
    expect([1, 0, 5].map((value) => rangePercentOf(value, TENTHS))).toEqual([20, 0, 100]);
    expect(rangePercentOf(3, { min: 3, max: 3, step: 1 })).toBe(0);
    expect([0.1, 0.05, 1, 5].map(rangeDecimalsOf)).toEqual([1, 2, 0, 0]);
    expect([
      defaultRangeFormat(1, TENTHS),
      defaultRangeFormat(70, { min: 0, max: 100, step: 1 }),
      defaultRangeFormat(0.7, { min: 0, max: 1, step: 0.05 }),
    ]).toEqual(["1.0", "70", "0.70"]);
  });

  it("STAGE-RANGE-11: the readout uses the min decimals too", () => {
    const spec: RangeSpec = { min: 0.05, max: 1, step: 0.1 };

    expect([defaultRangeFormat(0.05, spec), defaultRangeFormat(0.15, spec)]).toEqual(["0.05", "0.15"]);
  });

  // (0.5.3, STAGE-RANGE-AT, CHANGE) A move that ends on its start value commits it too. Before
  // 0.5.3, rangeMoveEnd(2, 2) and rangeMoveEnd(0, 0) gave null.
  it("STAGE-RANGE-16: the end of a move is pure", () => {
    expect([rangeMoveEnd(null, 3), rangeMoveEnd(2, 2), rangeMoveEnd(2, 2.5), rangeMoveEnd(0, 0)]).toEqual([
      null,
      2,
      2.5,
      0,
    ]);
  });
});
