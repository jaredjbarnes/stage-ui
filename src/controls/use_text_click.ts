import type { PointerEvent } from "react";
import { type MeasureTextWidth, measureTextWidth } from "./measure_text_width";

// (0.4.0, SELALL) The two pointer handlers of TextInput's input. onPointerDown notes wasFocused
// (document.activeElement === the input), shift and button; onPointerUp reads the selection and
// the click x, measures the value with `measure` (the font from getComputedStyle), asks
// textClickAction, and calls input.select() on "select_all". `measure` is a parameter so a test can
// pass a fake; production uses measureTextWidth.
export interface TextClickHandlers {
  onPointerDown: (event: PointerEvent<HTMLInputElement>) => void;
  onPointerUp: (event: PointerEvent<HTMLInputElement>) => void;
}

export function useTextClick(measure: MeasureTextWidth = measureTextWidth): TextClickHandlers {
  void measure;
  throw new Error("not implemented");
}
