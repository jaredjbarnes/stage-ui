import { type RefObject, useLayoutEffect } from "react";

// (design system 0.3.0) The autoFocus of TextInput and TextArea: the element gets the focus ONE
// time, when it mounts, with preventScroll. A later draw never moves the focus again, so a person
// who moved on is not pulled back. (React's own autoFocus scrolls the page.)
export function useMountFocus(ref: RefObject<HTMLElement>, autoFocus: boolean): void {
  // Only the value at mount counts: the empty list runs the effect one time.
  useLayoutEffect(() => {
    if (autoFocus) ref.current?.focus({ preventScroll: true });
  }, []);
}
