import type { ReactNode } from "react";
import type { SaveState } from "./save_state";

// (0.4.0, SAVEGROUP) Jared 2026-12-29: "the dev needs to place the inputs intentionally together
// visually, they are grouped together in a way that says they will be saved together, Then when
// bluring that container it saves all three, and has errors come back and values say unsaved with
// feedback." The look is in .claude/plans/save-states-mock.html.
//
// A UI shell. It holds no values: the app's model (a presenter) holds the draft and the saved values,
// knows which fields bind, validates every member and does the ONE write. Stage UI stays dumb.
//   - Members are normal rows (FieldRow, SelectRow, Tick, Switch) with NO `save` prop. Each gets
//     `unsaved` (draft differs from saved) and its own `error` from the app.
//   - focusout from the root with focusLeftGroup(root, relatedTarget) true, while dirty and
//     invalidCount is 0: onCommit(). A move between members is not a leave. While invalidCount > 0
//     a leave does nothing: nothing is sent.
//   - Escape inside the root: onRevert(); the event stops there (a panel does not also close).
//   - A refusal: the app sets each member's own error, keeps every typed value (so each changed row
//     still shows its unsaved dot) and sets save failed; Retry calls onRetry of the SaveState.
//
// LOOK (not a FormGroup; a FormGroup is only layout and each of its rows saves alone):
//   a card with a 1 px var(--line2) border, radius 16; a head strip INSIDE the card, 40 px, a
//   var(--line) line under it: the link icon (15), the title (600), the hint "Saves together"
//   (--faint), and the state at the right. Border var(--ai) while dirty; var(--bad) when invalid or
//   failed. A line under the card for invalid and failed.
//   Head state: clean nothing | dirty a dot and "Unsaved" (--ai) | invalid "Fix N fields" (--bad) |
//   saving a spinner and "Saving" | saved a check and "Saved" (--ok) | failed "Not saved" + Retry.
//   Live words (aria-live polite, in the head): "", "Saving", "Saved", "Not saved",
//   "Not saved. Fix N fields".
// Markup:
//   <div class="sgroup[ dirty| bad]" role="group" aria-labelledby={`${id}-title`}>
//     <div class="scard">
//       <div class="shead"><Icon name="link" size={15} /><span class="t" id={`${id}-title`}>{title}</span>
//         <span class="hint">Saves together</span><span class="state[ unsaved| done| bad]">…</span>
//         <span class="sr" aria-live="polite">{words}</span></div>
//       {children}
//     </div>
//     <div class="smsg">{"" | "Nothing was sent. Fix the red field." |
//                         "The server did not save the group. Your values are still here."}</div>
//   </div>
// In an accordion: a closing accordion hides the focused input; the browser gives focusout with no
// relatedTarget, so the group commits.
// A panel that closes while dirty: focusout may not fire on unmount, so the APP's model commits on
// the panel's hide or dispose (when valid) or keeps the panel open with its leave bar (when invalid).
export interface SaveGroupProps {
  title: string;
  dirty: boolean;
  invalidCount: number;
  save: SaveState;
  onCommit: () => void;
  onRevert: () => void;
  children: ReactNode;
}

export function SaveGroup(props: SaveGroupProps): JSX.Element {
  void props;
  throw new Error("not implemented");
}
