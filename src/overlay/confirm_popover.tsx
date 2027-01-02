import { type ReactNode, type RefObject } from "react";
import { Button } from "../controls/button";
import type { Placement } from "./placement";
import { Popover, type PopoverCloseReason } from "./popover";

// (0.5.4, CONFIRM) A small card that asks one question at an anchor, before an action that has a
// cost ("Architect is working. Talk anyway?"). It is a Popover (role "dialog") with the class
// `confirm-card`, and two stage-ui Buttons. It keeps no state: the owner sets `open`.
// Markup:
//   <div class="pop confirm-card tone-{tone}" role="dialog" aria-label={title}>
//     <div class="confirm-head">
//       <span class="confirm-dot" aria-hidden="true" />
//       <div class="confirm-text"><p class="confirm-title">{title}</p>
//         <div class="confirm-body">{body}</div></div>
//     </div>
//     <div class="confirm-actions">Cancel (secondary, sm), then confirm (primary, sm)</div>
//   </div>
// The title is also the label of the dialog, so a screen reader names the dialog with it.
// The primary action is last, at the right. The Tab order is the order that shows. The focus starts
// on the confirm button (Popover focus "last"): do not put it first in the DOM and turn the row
// with CSS, because then the Tab order and the visual order are not the same.
// Close: Escape, a press outside and a focus move out call onClose(reason). With no onClose they call
// onCancel, because each of them means "no". Cancel calls onCancel; the confirm button calls
// onConfirm. The card does not close itself: the owner sets `open` to false in its handler.
// CSS (base.css "Confirm card"): at most 340 px wide, 16 px inside, 14 px above the actions, an
// arrow at the anchor when the card is above or below it.
export type ConfirmTone = "warn" | "neutral";

export interface ConfirmPopoverProps {
  anchor: RefObject<HTMLElement | null>;
  open: boolean;
  // "NAME is working". Also the aria-label of the dialog.
  title: string;
  // The muted text under the title. It wraps.
  body: ReactNode;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
  // Escape, a press outside, a focus move out. Default: onCancel.
  onClose?: (reason: PopoverCloseReason) => void;
  // The colour of the dot at the left of the title. Default "warn".
  tone?: ConfirmTone;
  // Default: below the anchor, the left edges in line.
  placement?: Placement;
}

const CONFIRM_PLACEMENT: Placement = { side: "bottom", align: "start" };
// The gap to the anchor: the arrow takes 6 px of it.
const CONFIRM_OFFSET = 10;

export function ConfirmPopover({
  anchor,
  open,
  title,
  body,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
  onClose,
  tone = "warn",
  placement = CONFIRM_PLACEMENT,
}: ConfirmPopoverProps): JSX.Element {
  return (
    <Popover
      anchor={anchor}
      open={open}
      onClose={onClose ?? (() => onCancel())}
      role="dialog"
      label={title}
      placement={placement}
      offset={CONFIRM_OFFSET}
      focus="last"
      className={`confirm-card tone-${tone}`}
    >
      <div className="confirm-head">
        <span className="confirm-dot" aria-hidden="true" />
        <div className="confirm-text">
          <p className="confirm-title">{title}</p>
          <div className="confirm-body">{body}</div>
        </div>
      </div>
      <div className="confirm-actions">
        <Button label={cancelLabel} kind="secondary" size="sm" onClick={onCancel} />
        <Button label={confirmLabel} kind="primary" size="sm" onClick={onConfirm} />
      </div>
    </Popover>
  );
}
