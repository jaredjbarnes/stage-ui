// (later release, not exported)
// (design system 0.3.1, Q-DS-1: Jared 2026-12-29 "yes, jump to first problem + open tip") What
// revealFirstError did.
//   revealed  `target` got the focus. `tip` is true when the error tip of its row or group opened.
//             (A TextInput with the `invalid` prop and no row error has no tip: false.)
//   none      no problem under the root. Nothing changed: no focus move, no tip.
export type RevealOutcome = { kind: "revealed"; target: HTMLElement; tip: boolean } | { kind: "none" };

// The DOM event that opens an ErrorTip with no focus move. revealFirstError dispatches it on the
// ErrorTip button (`#<rowId>-err`). `control` is the element that has the focus; the tip closes at
// its first keydown, at its input event, or when it loses the focus.
export const REVEAL_EVENT = "stage:reveal";

export interface RevealDetail {
  control: HTMLElement;
}
