// (0.4.0, TOGGLE) Pure. The values of a multiple ToggleGroup after a press of `key`: the key is
// removed when it is in `values`, else added. The answer keeps the ORDER OF `options`, and drops a
// value that no option has.
//   toggledValues(["b"], "a", ["a", "b", "c"])      = ["a", "b"]
//   toggledValues(["a", "b"], "a", ["a", "b", "c"]) = ["b"]
//   toggledValues(["x"], "c", ["a", "b", "c"])      = ["c"]
export function toggledValues<K extends string>(
  values: readonly K[],
  key: K,
  options: readonly K[]
): K[] {
  void values;
  void key;
  void options;
  throw new Error("not implemented");
}
