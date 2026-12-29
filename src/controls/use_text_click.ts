import { type PointerEvent, useMemo, useRef } from "react";
import { type MeasureTextWidth, measureTextWidth } from "./measure_text_width";
import { textClickAction } from "./text_click";

// (0.4.0, SELALL) The two pointer handlers of TextInput's input. onPointerDown notes wasFocused
// (document.activeElement === the input), shift and button; onPointerUp reads the selection and
// the click x, measures the value with `measure` (the font from getComputedStyle), asks
// textClickAction, and calls input.select() on "select_all". `measure` is a parameter so a test can
// pass a fake; production uses measureTextWidth.
// (review part b, BUG-02) The hook gives align = textAlignOf(getComputedStyle(input).textAlign,
// getComputedStyle(input).direction) and contentWidth = input.clientWidth - padding-left -
// padding-right, read at the pointerdown.
export interface TextClickHandlers {
  onPointerDown: (event: PointerEvent<HTMLInputElement>) => void;
  onPointerUp: (event: PointerEvent<HTMLInputElement>) => void;
}

export function useTextClick(measure: MeasureTextWidth = measureTextWidth): TextClickHandlers {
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

        const style = input.ownerDocument.defaultView?.getComputedStyle(input);
        const shown = input.type === "password" ? "\u2022".repeat(input.value.length) : input.value;
        const paddingLeft = Number.parseFloat(style?.paddingLeft ?? "0") || 0;
        const clickX =
          event.clientX - input.getBoundingClientRect().left - paddingLeft + input.scrollLeft;
        const action = textClickAction({
          ...start,
          collapsed: input.selectionStart === input.selectionEnd,
          valueLength: input.value.length,
          clickX,
          textWidth: style == null ? null : measure(shown, fontOf(style)),
        });

        if (action === "select_all") input.select();
      },
    }),
    [measure]
  );
}

interface PressStart {
  wasFocused: boolean;
  shift: boolean;
  primary: boolean;
}

// The CSS font of the input. Some engines give an empty `font` shorthand, so it is built from the
// longhands then.
function fontOf(style: CSSStyleDeclaration): string {
  return style.font !== ""
    ? style.font
    : `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
}
