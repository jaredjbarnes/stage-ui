import type { FocusEvent } from "react";
import { focusLeftGroup } from "./focus_left_group";

// (0.4.1 rev b, BUG-02) Whether a blur of a text input leaves the frame of the input (the closest
// .fr or div.bare). A move to the eye button or the error disc of the same row stays in the frame,
// so it gives no commit. A null next focus leaves (the window lost the focus). An input with no
// frame always leaves. text_input.tsx and text_area_input.tsx call it.
export function blurLeftFrame(event: FocusEvent<HTMLElement>): boolean {
  const frame = event.currentTarget.closest(".fr, div.bare");

  if (frame == null) return true;

  const next = event.relatedTarget instanceof Element ? event.relatedTarget : null;

  return focusLeftGroup(frame, next);
}
