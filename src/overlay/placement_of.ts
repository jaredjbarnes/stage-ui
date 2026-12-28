import type { PlacementInput, PlacementResult } from "./placement";

// (design system 0.2.0, DS-G) Pure. The position of a popover. It reads no DOM, so a test gives
// numbers and checks numbers. The rules, in order:
//   1. Put the popover on `side` at `offset` px from the anchor, aligned by `align`
//      (ltr: start = the left edges meet; rtl: start = the right edges meet; center = the centers).
//   2. If `flip` and the popover goes past the viewport (less `margin`) on the MAIN axis, try the
//      opposite side. Use it if it fits. If neither side fits, use the side with more room.
//   3. If `flip` and it goes past the viewport on the CROSS axis, try the opposite alignment
//      (start <-> end; center has no opposite). Use it if it fits.
//   4. Clamp what is left into the viewport, `margin` px from each edge. (When the popover is
//      larger than the viewport, the top and the start edges win.)
// The result names the placement that was used, so the CSS can draw an arrow or a motion.
// Kept from @j13b/ui calculate_position: flip one axis at a time, then the least overflow, then the
// clamp; rtl turns start and end.
export function placementOf(_input: PlacementInput): PlacementResult {
  throw new Error("not implemented");
}
