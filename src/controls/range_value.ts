// (0.4.0, RANGE, Jared: "we need to make sure we make ranges for our ui") The pure rules of
// RangeInput. They take all data as arguments. No DOM.
export interface RangeSpec {
  min: number;
  max: number;
  step: number;
}

// The number of decimals of the step: 0.1 -> 1, 0.05 -> 2, 1 -> 0, 5 -> 0.
export function rangeDecimalsOf(step: number): number {
  const text = String(Math.abs(step));
  const exponent = /e-(\d+)$/.exec(text);
  if (exponent != null) {
    const mantissa = text.slice(0, exponent.index);
    const dot = mantissa.indexOf(".");

    return Number(exponent[1]) + (dot < 0 ? 0 : mantissa.length - dot - 1);
  }
  const dot = text.indexOf(".");

  return dot < 0 ? 0 : text.length - dot - 1;
}

// The value on the step grid, inside [min, max], rounded to the decimals of the step (so
// 0.30000000000000004 gives 0.3). The grid starts at min. A NaN gives min.
export function snapRangeValue(value: number, spec: RangeSpec): number {
  if (Number.isNaN(value)) return spec.min;
  const decimals = gridDecimalsOf(spec);
  const round = (n: number) => Number(n.toFixed(decimals));
  const clamped = Math.min(spec.max, Math.max(spec.min, value));
  if (spec.step <= 0) return round(clamped);
  const snapped = round(spec.min + Math.round((clamped - spec.min) / spec.step) * spec.step);

  // A max that is not on the grid: the last grid point below it.
  return snapped > spec.max ? round(snapped - spec.step) : snapped;
}

// The new value for a key, or null when the key is not a range key (the browser keeps it, so Tab
// works). ArrowRight and ArrowUp +step; ArrowLeft and ArrowDown -step; PageUp and PageDown
// +/- the larger of step and (max - min) / 10, snapped; Home min; End max. The result is snapped.
// RangeInput does each of these keys itself (preventDefault), so every engine moves the same way.
export function rangeKeyValue(key: string, value: number, spec: RangeSpec): number | null {
  const page = Math.max(spec.step, (spec.max - spec.min) / 10);
  const next = RANGE_KEY_MOVES.get(key)?.(value, spec, page);

  return next == null ? null : snapRangeValue(next, spec);
}

// The place of the value on the track, 0 to 100 (the --pct of the fill). min === max gives 0.
export function rangePercentOf(value: number, spec: RangeSpec): number {
  const span = spec.max - spec.min;
  if (span <= 0) return 0;

  return ((Math.min(spec.max, Math.max(spec.min, value)) - spec.min) / span) * 100;
}

// The default readout: the value with the decimals of the step ("1.0", "70", "0.70").
// (review part d, BUG-D05, CHANGE) The decimals are the larger of the step and min decimals, the
// same as snapRangeValue: min 0.05, step 0.1 gives "0.05" and "0.15", never "0.1".
export function defaultRangeFormat(value: number, spec: RangeSpec): string {
  return value.toFixed(gridDecimalsOf(spec));
}

type RangeKeyMove = (value: number, spec: RangeSpec, page: number) => number;

// The move of each range key. A key that is not here is not a range key. (A Map, so a key such as
// "constructor" finds nothing on Object.prototype.)
const RANGE_KEY_MOVES: ReadonlyMap<string, RangeKeyMove> = new Map(Object.entries({
  ArrowRight: (value, spec) => value + spec.step,
  ArrowUp: (value, spec) => value + spec.step,
  ArrowLeft: (value, spec) => value - spec.step,
  ArrowDown: (value, spec) => value - spec.step,
  PageUp: (value, _spec, page) => value + page,
  PageDown: (value, _spec, page) => value - page,
  Home: (_value, spec) => spec.min,
  End: (_value, spec) => spec.max,
} satisfies Record<string, RangeKeyMove>));

// The decimals of the step grid: the larger of the step and min decimals (the grid starts at min).
function gridDecimalsOf(spec: RangeSpec): number {
  return Math.max(rangeDecimalsOf(spec.step), rangeDecimalsOf(spec.min));
}

// (D32, BUG-E01) The end of a slider move: the value to commit, or null. null when no move is open
// (start null: a stray pointerup, a right-click). Pure; the view keeps start.
// (0.5.3, STAGE-RANGE-AT, CHANGE) A move that ends on its start value commits too. The user did a
// full move and let go, so the app hears it; an app that saves only on a change compares the value.
export function rangeMoveEnd(start: number | null, final: number): number | null {
  return start == null ? null : final;
}
