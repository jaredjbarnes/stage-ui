import type { TextSide } from "./text_click";

// (0.4.0, review part b, BUG-02) Pure. The physical side of the text from the computed style of
// the input.
//   textAlignOf("right", "ltr") = "right"   textAlignOf("start", "rtl") = "right"
//   textAlignOf("end", "ltr")   = "right"   textAlignOf("left", "rtl")  = "left"
//   textAlignOf("center", any)  = "center"  textAlignOf("justify", "ltr") = "left" (as start)
//   an unknown value: as start.
export function textAlignOf(textAlign: string, direction: string): TextSide {
  void textAlign;
  void direction;
  throw new Error("not implemented");
}
