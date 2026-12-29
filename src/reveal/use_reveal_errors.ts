import type { RefObject } from "react";

// (later release, not exported)
// (design system 0.3.1, Q-DS-1) The React door of revealFirstError, with no timing.
//   refusals: a count that the app presenter adds 1 to at each REFUSED submit (never at a keystroke,
//             never at a fault of the network).
// In a layout effect that depends on `refusals` only: when refusals > 0 and it changed since the
// last draw, call revealFirstError(root.current). The effect runs after React drew the errors of
// that refusal, so the error rows are in the DOM. A draw with the same count does nothing, so a
// person who moved on is not pulled back. The count at mount does nothing (a form that opens with
// an old error does not jump).
// It returns nothing: the outcome is for tests of revealFirstError.
export function useRevealErrors(root: RefObject<HTMLElement>, refusals: number): void {
  void root;
  void refusals;
  throw new Error("not implemented");
}
