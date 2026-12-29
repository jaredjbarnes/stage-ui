import type { SaveState } from "./save_state";

// (0.4.0, SAVE) The mark of a SaveState. Each container that takes `save` draws it in one place:
//   a row (FieldRow, SelectRow, Tick, Switch, TextArea head): the LAST child of the row, after the
//     control, in a slot at the right edge, min-width 20 px (the row keeps its height; the slot is
//     always there while `save` is given). idle, saving and saved fit in 20 px, so nothing moves;
//     failed grows to hold "Retry" (a SelectRow then gives its select more right padding).
//   a bare frame (BareField): the last child of the frame, after the control (after the chevron of
//     a select), in the same 20 px slot.
//   a group (ToggleGroup): after the last item.
//   a ToggleButton, a Button: none; put <SaveMark> beside it (an exported part).
// Markup (always the slot, so the place is stable):
//   <span class="smark[ busy| done| bad| unsaved]">   ("saved" is NOT used: base.css has an old .saved rule.)
//     saving: <span class="spin xs" aria-hidden="true" />
//     saved:  <Icon name="check" size={14} />          (--ok; opacity and scale 0.9 -> 1 in 0.2s)
//     failed: <button type="button" class="smark-retry ring-in" aria-label={`Not saved: ${reason}. Retry`}
//               onClick={onRetry}><Icon name="alert" size={14} /> Retry</button>   (--bad)
//     <span class="sr" aria-live="polite">{"" | "Saving" | "Saved" | `Not saved: ${reason}`}</span>
//   </span>
// prefers-reduced-motion: reduce: the spinner does not turn (a static ring) and the check has no
// transition. idle: the slot is empty and the live text is "". unsaved (a SaveGroup member, from
// the row prop `unsaved`, not a SaveState): an 8 px --ai dot and the sr word "Unsaved".
export interface SaveMarkProps {
  save: SaveState;
}

export function SaveMark(props: SaveMarkProps): JSX.Element {
  void props;
  throw new Error("not implemented");
}
