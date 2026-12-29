import type { TextSide } from "./text_click";

// (0.4.0, review part b, BUG-02) Pure. The physical side of the text from the computed style of
// the input.
//   textAlignOf("right", "ltr") = "right"   textAlignOf("start", "rtl") = "right"
//   textAlignOf("end", "ltr")   = "right"   textAlignOf("left", "rtl")  = "left"
//   textAlignOf("center", any)  = "center"  textAlignOf("justify", "ltr") = "left" (as start)
//   an unknown value: as start.
export function textAlignOf(textAlign: string, direction: string): TextSide {
  const rtl = direction === "rtl";

  switch (textAlign) {
    case "left":
    case "-webkit-left":
      return "left";
    case "right":
    case "-webkit-right":
      return "right";
    case "center":
    case "-webkit-center":
      return "center";
    case "end":
      return rtl ? "left" : "right";
    default:
      // "start", "justify", "match-parent" and each unknown value: as start.
      return rtl ? "right" : "left";
  }
}
