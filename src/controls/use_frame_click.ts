import { type PointerEvent, useCallback } from "react";
import { type FrameHolds, type FrameTarget, frameClickAction } from "./frame_click";

// (0.4.0, SELALL) The pointerdown handler of a field frame. FieldRow and BareField put it on their
// root div. It reads the event (target: closest "input, textarea, select" -> control; closest
// "button, a" inside the frame -> button; else frame), the control of the frame (":scope > input.ti"
// or a descendant input.ti -> text; textarea.tarea -> text_area; else other), the disabled flag
// (FieldContext of the frame) and event.button === 0, asks frameClickAction, and does what it
// answers. Nothing else changes in the frame. A stable callback (useCallback with `disabled`).
export function useFrameClick(disabled: boolean): (event: PointerEvent<HTMLElement>) => void {
  return useCallback(
    (event: PointerEvent<HTMLElement>) => {
      const frame = event.currentTarget;
      const target = event.target instanceof Element ? event.target : null;
      const control = frame.querySelector<HTMLInputElement | HTMLTextAreaElement>(
        "input.ti, textarea.tarea"
      );
      const action = frameClickAction({
        // (S-01) A touch press may start a scroll: the browser decides.
        target: event.pointerType === "touch" ? "outside" : targetOf(frame, target),
        holds: holdsOf(control),
        disabled,
        primary: event.button === 0,
      });

      if (action === "native" || control == null) return;
      // The press must not move the focus to the frame, nor start a selection of the label.
      event.preventDefault();
      control.focus();
      if (action === "select_all") control.select();
      else control.setSelectionRange(control.value.length, control.value.length);
    },
    [disabled]
  );
}

// What the press hit. (BUG-03) A target that is not a DOM child of the frame (a press in a portaled
// popover of the field, which bubbles through React) is "outside".
function targetOf(frame: HTMLElement, target: Element | null): FrameTarget {
  if (target == null) return "frame";
  if (!frame.contains(target)) return "outside";
  if (target.closest("input, textarea, select") != null) return "control";

  const button = target.closest("button, a");

  return button != null && frame.contains(button) ? "button" : "frame";
}

function holdsOf(control: HTMLInputElement | HTMLTextAreaElement | null): FrameHolds {
  if (control == null) return "other";

  return control.tagName === "TEXTAREA" ? "text_area" : "text";
}
