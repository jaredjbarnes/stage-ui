// (0.4.0, RANGE, Jared: "we need to make sure we make ranges for our ui") The pure rules of
// RangeInput. They take all data as arguments. No DOM.
export interface RangeSpec {
  min: number;
  max: number;
  step: number;
}

// The number of decimals of the step: 0.1 -> 1, 0.05 -> 2, 1 -> 0, 5 -> 0.
export function rangeDecimalsOf(step: number): number {
  void step;
  throw new Error("not implemented");
}

// The value on the step grid, inside [min, max], rounded to the decimals of the step (so
// 0.30000000000000004 gives 0.3). The grid starts at min. A NaN gives min.
export function snapRangeValue(value: number, spec: RangeSpec): number {
  void value;
  void spec;
  throw new Error("not implemented");
}

// The new value for a key, or null when the key is not a range key (the browser keeps it, so Tab
// works). ArrowRight and ArrowUp +step; ArrowLeft and ArrowDown -step; PageUp and PageDown
// +/- the larger of step and (max - min) / 10, snapped; Home min; End max. The result is snapped.
// RangeInput does each of these keys itself (preventDefault), so every engine moves the same way.
export function rangeKeyValue(key: string, value: number, spec: RangeSpec): number | null {
  void key;
  void value;
  void spec;
  throw new Error("not implemented");
}

// The place of the value on the track, 0 to 100 (the --pct of the fill). min === max gives 0.
export function rangePercentOf(value: number, spec: RangeSpec): number {
  void value;
  void spec;
  throw new Error("not implemented");
}

// The default readout: the value with the decimals of the step ("1.0", "70", "0.70").
export function defaultRangeFormat(value: number, spec: RangeSpec): string {
  void value;
  void spec;
  throw new Error("not implemented");
}
