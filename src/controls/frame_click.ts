// (0.4.0, SELALL, Jared 2026-12-29: "On click on an input row on text input it should select all the
// text, if its not clicking on the text. So if click on the text let it put the cursor there.")
// Pure. What a press on a field frame (FieldRow `div.fr`, BareField `div.bare`) does, when the press
// is NOT on the control itself.
//   target   what the press hit: "control" (the input, textarea or select), "button" (a button or a
//            link inside the frame: ErrorTip, InfoTip, the password eye), or "frame" (each other
//            part: the label text, the padding, the "$" prefix, the count).
//   holds    the control in the frame: "text" (input.ti), "text_area" (textarea.tarea) or "other".
//   disabled the frame is disabled (FieldContext). readOnly does NOT stop it: select all helps a copy.
//   primary  the main button of a pointer (button 0). A right or middle press is native.
// Answer:
//   select_all  the frame calls preventDefault on the pointerdown, focuses the input and selects
//               all of its value (input.select()).
//   focus_end   the frame calls preventDefault, focuses the text area and puts the caret at the end
//               (a text area never selects all: Jared asked it for the text input).
//   native      the frame does nothing.
//   frameClickAction({ target: "frame", holds: "text", disabled: false, primary: true }) = "select_all"
//   frameClickAction({ target: "control", … })  = "native"
//   frameClickAction({ target: "button", … })   = "native"
//   frameClickAction({ …, holds: "other" })     = "native" (a select or a date opens on its own)
//   frameClickAction({ …, disabled: true })     = "native"
// (review part b, BUG-03, CHANGE) "outside": the target is not a DOM child of the frame (a press in
// a portaled popover of the field bubbles through React). Always "native".
// (review part b, S-01, CHANGE) A touch press (pointerType "touch") is "outside" too: a pointerdown
// can be the start of a scroll, so the frame does nothing and the browser decides.
export type FrameTarget = "control" | "button" | "frame" | "outside";
export type FrameHolds = "text" | "text_area" | "other";
export type FrameClickAction = "select_all" | "focus_end" | "native";

export interface FrameClick {
  target: FrameTarget;
  holds: FrameHolds;
  disabled: boolean;
  primary: boolean;
}

export function frameClickAction(click: FrameClick): FrameClickAction {
  if (click.target !== "frame" || click.disabled || !click.primary) return "native";

  switch (click.holds) {
    case "text":
      return "select_all";
    case "text_area":
      return "focus_end";
    case "other":
      return "native";
  }
}
