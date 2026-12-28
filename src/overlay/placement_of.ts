import type { Align, PlacementInput, PlacementResult, Side } from "./placement";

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
export function placementOf(input: PlacementInput): PlacementResult {
  const { anchor, floating, viewport, offset, margin, direction, flip } = input;
  const isVertical = input.placement.side === "top" || input.placement.side === "bottom";
  // The main axis is the axis of the side; the cross axis is the axis of the alignment.
  const main: Axis = isVertical
    ? { start: anchor.top, size: anchor.height, box: floating.height, view: viewport.height }
    : { start: anchor.left, size: anchor.width, box: floating.width, view: viewport.width };
  const cross: Axis = isVertical
    ? { start: anchor.left, size: anchor.width, box: floating.width, view: viewport.width }
    : { start: anchor.top, size: anchor.height, box: floating.height, view: viewport.height };
  // rtl turns start and end on the horizontal axis only.
  const mainTurns = !isVertical && direction === "rtl";
  const crossTurns = isVertical && direction === "rtl";

  let side = input.placement.side;
  let align = input.placement.align;
  let mainAt = mainStartOf(main, isAfter(side, mainTurns), offset);

  if (flip && !fits(main, mainAt, margin)) {
    const other = oppositeSide(side);
    const otherAt = mainStartOf(main, isAfter(other, mainTurns), offset);

    const roomOther = roomOf(main, other, mainTurns, offset, margin);
    const roomAsked = roomOf(main, side, mainTurns, offset, margin);

    if (fits(main, otherAt, margin) || roomOther > roomAsked) {
      side = other;
      mainAt = otherAt;
    }
  }

  let crossAt = crossStartOf(cross, align, crossTurns);

  if (flip && !fits(cross, crossAt, margin) && align !== "center") {
    const other: Align = align === "start" ? "end" : "start";
    const otherAt = crossStartOf(cross, other, crossTurns);

    if (fits(cross, otherAt, margin)) {
      align = other;
      crossAt = otherAt;
    }
  }

  const mainHeld = clamp(main, mainAt, margin, mainTurns);
  const crossHeld = clamp(cross, crossAt, margin, crossTurns);

  return {
    top: isVertical ? mainHeld : crossHeld,
    left: isVertical ? crossHeld : mainHeld,
    placement: { side, align },
  };
}

// One axis of the problem: the anchor from `start` with `size`, the popover of `box`, the viewport
// of `view`, all in px on that axis.
interface Axis {
  start: number;
  size: number;
  box: number;
  view: number;
}

// True when the side puts the popover after the anchor on its axis (below it, or right of it).
function isAfter(side: Side, turns: boolean): boolean {
  const after = side === "bottom" || side === "end";

  return turns ? !after : after;
}

function oppositeSide(side: Side): Side {
  switch (side) {
    case "top":
      return "bottom";
    case "bottom":
      return "top";
    case "start":
      return "end";
    case "end":
      return "start";
  }
}

function mainStartOf(axis: Axis, after: boolean, offset: number): number {
  return after ? axis.start + axis.size + offset : axis.start - offset - axis.box;
}

function crossStartOf(axis: Axis, align: Align, turns: boolean): number {
  if (align === "center") return axis.start + (axis.size - axis.box) / 2;
  const startEdges = (align === "start") !== turns;

  return startEdges ? axis.start : axis.start + axis.size - axis.box;
}

function fits(axis: Axis, at: number, margin: number): boolean {
  return at >= margin && at + axis.box <= axis.view - margin;
}

// The room on a side of the anchor for the popover, past the offset and inside the margin.
function roomOf(axis: Axis, side: Side, turns: boolean, offset: number, margin: number): number {
  return isAfter(side, turns)
    ? axis.view - margin - (axis.start + axis.size + offset)
    : axis.start - offset - margin;
}

// Holds the popover `margin` px inside the viewport. When it is larger than the viewport, the start
// edge wins (the top, or the left in ltr and the right in rtl on the horizontal axis).
function clamp(axis: Axis, at: number, margin: number, turns: boolean): number {
  const low = margin;
  const high = axis.view - margin - axis.box;

  if (high < low) return turns ? high : low;

  return Math.min(Math.max(at, low), high);
}
