import type { RevealOutcome } from "./reveal_outcome";

// (later release, not exported)
// (design system 0.3.1, Q-DS-1) After a REFUSED submit: show the person the first problem. The app
// calls it (through useRevealErrors); the library never calls it while a person types.
//
// The first problem: the first element under `root`, in DOM order, that matches
//   [aria-invalid="true"], .fgroup.bad
// (one querySelector of the two selectors gives DOM order).
//   A control (aria-invalid): target = the control. Exceptions:
//     a radiogroup (Swatches) -> its checked radio, else its first radio;
//     a typed DateInput        -> its input (it has the aria-invalid);
//     a disabled control is skipped (it cannot take the focus).
//     Its tip: the button `#<control id>-err` when it exists (FieldRow, SelectRow, TextArea,
//     DateInput, Swatches: the row id is the control id).
//   A group (.fgroup.bad): target = the first enabled, focusable control inside its `.group`; its
//     tip = the ErrorTip button in its caption (`.gcap .ferr`). With no focusable control, the
//     target is the ErrorTip button itself.
// Then, in this order:
//   1. target.scrollIntoView({ block: "nearest" })  (the panel scroller brings it into view)
//   2. target.focus({ preventScroll: true })
//   3. the tip button gets new CustomEvent(REVEAL_EVENT, { detail: { control: target } }).
//      TipButton opens its Popover with focus "none" (the focus stays on the target).
// It gives "none" when nothing matches, and changes nothing then.
export function revealFirstError(root: HTMLElement): RevealOutcome {
  void root;
  throw new Error("not implemented");
}
