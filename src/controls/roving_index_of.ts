// (design system 0.3.0) Pure. The index that a key moves a roving focus to, in a row of `count`
// items with the focus at `at`. Swatches uses it.
//   ArrowRight, ArrowDown   at + 1; after the last, the first (it wraps).
//   ArrowLeft, ArrowUp      at - 1; before the first, the last (it wraps).
//   Home                    0.   End   count - 1.
//   any other key           null (the key is not ours; do not preventDefault).
// rtl: ArrowLeft and ArrowRight swap. ArrowUp and ArrowDown do not.
// count 0 gives null for every key.
export function rovingIndexOf(count: number, at: number, key: string, rtl = false): number | null {
  if (count <= 0) return null;
  const forward = rtl ? "ArrowLeft" : "ArrowRight";
  const back = rtl ? "ArrowRight" : "ArrowLeft";

  if (key === forward || key === "ArrowDown") return (at + 1) % count;
  if (key === back || key === "ArrowUp") return (at - 1 + count) % count;
  if (key === "Home") return 0;
  if (key === "End") return count - 1;

  return null;
}

