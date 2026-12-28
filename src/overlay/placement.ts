// (design system 0.2.0, DS-G) The words of the overlay position. A popover sits on one SIDE of its
// anchor and is aligned to the start, the center or the end of that side.
//   side   top | bottom: above or below the anchor. start | end: before or after it on the line
//          (start is left in ltr, right in rtl).
//   align  start | center | end along the other axis (start is left in ltr for top and bottom,
//          the top for start and end).
// This replaces the four knobs of @j13b/ui (verticalAnchor, verticalOrigin, horizontalAnchor,
// horizontalOrigin): every use in the library is "a side and an alignment".
export type Side = "top" | "bottom" | "start" | "end";
export type Align = "start" | "center" | "end";
export type TextDirection = "ltr" | "rtl";

export interface Placement {
  side: Side;
  align: Align;
}

export interface Size {
  width: number;
  height: number;
}

// A box in viewport pixels (getBoundingClientRect values).
export interface Rect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface PlacementInput {
  anchor: Rect;
  floating: Size;
  viewport: Size;
  placement: Placement;
  // The gap between the anchor and the popover, in px. Default in Popover: 8.
  offset: number;
  // The least gap between the popover and the edge of the viewport, in px. Default in Popover: 8.
  margin: number;
  direction: TextDirection;
  // Try the other side or the other alignment when the asked one does not fit. Default true.
  flip: boolean;
}

// Where the popover goes, and the placement that was used after a flip (Popover writes it to
// data-side and data-align, for the CSS).
export interface PlacementResult {
  top: number;
  left: number;
  placement: Placement;
}

export const DEFAULT_PLACEMENT: Placement = { side: "bottom", align: "end" };
export const POPOVER_OFFSET = 8;
export const VIEWPORT_MARGIN = 8;
