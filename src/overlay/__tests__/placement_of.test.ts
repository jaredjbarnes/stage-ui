import { describe, expect, it } from "vitest";
import type { Placement, PlacementInput, Rect } from "../placement";
import { placementOf } from "../placement_of";

// (design system 0.2.0, DS-G) The position of a popover. Pure: numbers in, numbers out.

// The input of DS-PLACE-01: viewport 1000 x 800, box 200 x 100, offset 8, margin 8, ltr, flip on.
const BASE: Omit<PlacementInput, "anchor" | "placement"> = {
  floating: { width: 200, height: 100 },
  viewport: { width: 1000, height: 800 },
  offset: 8,
  margin: 8,
  direction: "ltr",
  flip: true,
};

function anchorAt(left: number, top: number): Rect {
  return { left, top, width: 40, height: 20 };
}

function at(side: Placement["side"], align: Placement["align"]): Placement {
  return { side, align };
}

describe("placementOf (DS-G)", () => {
  it("DS-PLACE-01: a popover goes where it is asked", () => {
    const place = (anchor: Rect, placement: Placement) =>
      placementOf({ ...BASE, anchor, placement });

    expect(place(anchorAt(100, 100), at("bottom", "start"))).toEqual({
      top: 128,
      left: 100,
      placement: at("bottom", "start"),
    });
    expect(place(anchorAt(500, 100), at("bottom", "end"))).toEqual({
      top: 128,
      left: 340,
      placement: at("bottom", "end"),
    });
    expect(place(anchorAt(500, 100), at("bottom", "center"))).toEqual({
      top: 128,
      left: 420,
      placement: at("bottom", "center"),
    });
    expect(place(anchorAt(500, 100), at("end", "start"))).toEqual({
      top: 100,
      left: 548,
      placement: at("end", "start"),
    });
  });

  it("DS-PLACE-02: it flips to the other side at the bottom of the window", () => {
    expect(placementOf({ ...BASE, anchor: anchorAt(100, 700), placement: at("bottom", "start") })).toEqual({
      top: 592,
      left: 100,
      placement: at("top", "start"),
    });
  });

  it("DS-PLACE-03: it flips its alignment at the right edge", () => {
    expect(placementOf({ ...BASE, anchor: anchorAt(900, 100), placement: at("bottom", "start") })).toEqual({
      top: 128,
      left: 740,
      placement: at("bottom", "end"),
    });
  });

  it("DS-PLACE-04: in rtl, start is the right edge", () => {
    expect(
      placementOf({
        ...BASE,
        direction: "rtl",
        anchor: anchorAt(500, 100),
        placement: at("bottom", "start"),
      })
    ).toEqual({ top: 128, left: 340, placement: at("bottom", "start") });
  });

  it("DS-PLACE-05: when no side fits, it takes the side with more room and stays in the window", () => {
    expect(
      placementOf({
        ...BASE,
        floating: { width: 200, height: 200 },
        viewport: { width: 1000, height: 300 },
        anchor: anchorAt(100, 120),
        placement: at("bottom", "start"),
      })
    ).toEqual({ top: 92, left: 100, placement: at("bottom", "start") });
  });

  it("DS-PLACE-06: with flip off it only clamps", () => {
    expect(
      placementOf({
        ...BASE,
        flip: false,
        anchor: anchorAt(100, 700),
        placement: at("bottom", "start"),
      })
    ).toEqual({ top: 692, left: 100, placement: at("bottom", "start") });
  });
});
