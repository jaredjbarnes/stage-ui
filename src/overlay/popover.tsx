import { type ReactNode, type RefObject, useContext, useLayoutEffect, useRef, useState } from "react";
import { FocusScopeContext } from "./focus_scope_context";
import { useOverlayStack } from "./overlay_context";
import { DEFAULT_PLACEMENT, type Placement } from "./placement";
import { PopoverBox } from "./popover_box";
import { Portal } from "./portal";

// (0.4.0, SAVEGROUP rev 8, review R1) Two additions. 1. The root gets data-focus-scope={scopeId}
// when a FocusScopeContext is above it (focus_scope_context.ts), so a focus move into a member's
// popover is not a leave of the group. 2. The Escape that closes the popover calls preventDefault,
// so a SaveGroup around it does not also revert (React bubbles keys out of a portal).
// (design system 0.2.0, DS-G) A box that floats next to an anchor element. It is the one overlay of
// the library: the field description (InfoTip), the date picker (DateInput) and PopoverMenu use it;
// Tooltip, Dialog and Toast (0.3.0) use its Portal and OverlayStack.
//
// Draw: in a Portal, only while `open`. The box has the class `pop` (the --e-pop look: --pop,
// --line2 border, radius 22, the shadow), role `role`, aria-label `label`, data-side and data-align
// of the used placement.
// Position: placementOf, written to the box as the CSS variables --pop-top and --pop-left in a
// layout callback, never through React state (kept from @j13b/ui use_tether: no frame at an old
// place). (0.5.4) It also writes --pop-anchor-x: the center of the anchor, in px from the left edge
// of the box. An arrow of a box uses it, so the arrow points at the anchor after a flip or a clamp.
// It runs again on a resize of the anchor or of the box (one ResizeObserver, made once by
// a stable callback ref), on a window resize, and on a scroll of any parent (capture listener).
// Close: it calls onClose(reason); the owner sets open to false. Popover keeps no open state.
//   "escape"     Escape while it is the top layer of the OverlayStack. The event stops there, so
//                Escape does not also go Back or close a lower layer.
//   "outside"    a pointerdown that is not inside it (OverlayStack.isInside: the box, the anchor,
//                or a child overlay). A pointerdown on the anchor is NOT outside: the anchor's own
//                click toggles it.
//   "focus_out"  the focus goes to an element that is not inside it (Tab out of the box).
// Focus:
//   on open      focus "first": the first enabled button, input or [tabindex] in the box;
//                "last": the last of them, for a box that puts its main action last (ConfirmPopover);
//                "box": the box itself (tabindex -1), for a box of text; "none": the focus stays.
//   on close     if the focus is in the box, or the reason is "escape", the focus goes back to the
//                anchor. On "outside" the focus stays where the pointer put it.
export type PopoverRole = "dialog" | "menu";
// (0.5.4) New: "last". The Tab order stays the order of the DOM; only the start point changes.
export type PopoverFocus = "first" | "last" | "box" | "none";
export type PopoverCloseReason = "escape" | "outside" | "focus_out";

export interface PopoverProps {
  anchor: RefObject<HTMLElement | null>;
  open: boolean;
  onClose: (reason: PopoverCloseReason) => void;
  role: PopoverRole;
  label: string;
  // The id of the box, for aria-controls on the anchor.
  id?: string;
  placement?: Placement;
  offset?: number;
  flip?: boolean;
  focus?: PopoverFocus;
  // More classes for the box ("wide", "tip", "cal").
  className?: string;
  children: ReactNode;
}

export function Popover(props: PopoverProps): JSX.Element | null {
  const stack = useOverlayStack();
  const scope = useContext(FocusScopeContext);
  const latest = useRef({ props, stack });

  latest.current = { props, stack };
  // One box for the life of the Popover, so its callback ref is stable.
  const [box] = useState(
    () => new PopoverBox({ props: () => latest.current.props, stack: () => latest.current.stack })
  );

  // A new placement, offset or content: place again before the paint.
  useLayoutEffect(() => {
    box.place();
  });

  if (!props.open) return null;
  const { side, align } = props.placement ?? DEFAULT_PLACEMENT;

  return (
    <Portal>
      <div
        ref={box.ref}
        id={props.id}
        className={`pop${props.className != null && props.className !== "" ? ` ${props.className}` : ""}`}
        role={props.role}
        aria-label={props.label}
        tabIndex={props.focus === "box" ? -1 : undefined}
        data-side={side}
        data-align={align}
        data-focus-scope={scope?.scopeId}
      >
        {props.children}
      </div>
    </Portal>
  );
}
