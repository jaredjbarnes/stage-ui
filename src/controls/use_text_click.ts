import { type PointerEvent, useMemo, useRef } from "react";
import { type MeasureTextWidth, measureTextWidth } from "./measure_text_width";
import { readTextBox } from "./read_text_box";
import type { ReadTextBox } from "./text_box";
import { textClickAction } from "./text_click";

// (0.4.0, SELALL) The two pointer handlers of TextInput's input. onPointerDown notes wasFocused
// (document.activeElement === the input), shift and button; onPointerUp reads the selection and
// the click x, measures the value with `measure` (the font from getComputedStyle), asks
// textClickAction, and calls input.select() on "select_all". `measure` is a parameter so a test can
// pass a fake; production uses measureTextWidth.
// (review part b, BUG-02) The hook gives align = textAlignOf(getComputedStyle(input).textAlign,
// getComputedStyle(input).direction) and contentWidth = input.clientWidth - padding-left -
// padding-right, read at the pointerdown.
// (C-UI040-04, CHANGE) All layout reads go through `readBox` (default readTextBox): side,
// contentLeft, contentWidth, scrollLeft and font. The hook calls readBox once at the pointerup and
// passes align = side and contentWidth to textClickAction; clickX = event.clientX - contentLeft +
// scrollLeft; textWidth = measure(shown, font). A null box gives "native". The hook itself calls no
// getComputedStyle, getBoundingClientRect or clientWidth. STAGE-SELALL-13 proves the wiring with
// fakes for both seams. TextInput keeps useTextClick() with no argument: no context and no prop
// (no product consumer needs one).
export interface TextClickHandlers {
  onPointerDown: (event: PointerEvent<HTMLInputElement>) => void;
  onPointerUp: (event: PointerEvent<HTMLInputElement>) => void;
}

export function useTextClick(
  measure: MeasureTextWidth = measureTextWidth,
  readBox: ReadTextBox = readTextBox
): TextClickHandlers {
  // What the pointerdown saw, for the pointerup of the same press. A ref: no render.
  const down = useRef<PressStart | null>(null);

  return useMemo(
    () => ({
      onPointerDown: (event: PointerEvent<HTMLInputElement>) => {
        const input = event.currentTarget;

        down.current = {
          wasFocused: input.ownerDocument.activeElement === input,
          shift: event.shiftKey,
          primary: event.button === 0,
        };
      },
      onPointerUp: (event: PointerEvent<HTMLInputElement>) => {
        const start = down.current;
        const input = event.currentTarget;

        down.current = null;
        if (start == null) return;

        const box = readBox(input);

        if (box == null) return;

        const shown = input.type === "password" ? "\u2022".repeat(input.value.length) : input.value;
        const action = textClickAction({
          ...start,
          collapsed: input.selectionStart === input.selectionEnd,
          valueLength: input.value.length,
          clickX: event.clientX - box.contentLeft + box.scrollLeft,
          textWidth: measure(shown, box.font),
          align: box.side,
          contentWidth: box.contentWidth,
        });

        if (action === "select_all") input.select();
      },
    }),
    [measure, readBox]
  );
}

interface PressStart {
  wasFocused: boolean;
  shift: boolean;
  primary: boolean;
}
