import type { PointerEvent } from "react";

// (0.4.0, SELALL) The pointerdown handler of a field frame. FieldRow and BareField put it on their
// root div. It reads the event (target: closest "input, textarea, select" -> control; closest
// "button, a" inside the frame -> button; else frame), the control of the frame (":scope > input.ti"
// or a descendant input.ti -> text; textarea.tarea -> text_area; else other), the disabled flag
// (FieldContext of the frame) and event.button === 0, asks frameClickAction, and does what it
// answers. Nothing else changes in the frame. A stable callback (useCallback with `disabled`).
export function useFrameClick(disabled: boolean): (event: PointerEvent<HTMLElement>) => void {
  void disabled;
  throw new Error("not implemented");
}
