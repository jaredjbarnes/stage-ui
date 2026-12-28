import { useSignalValue } from "@j13b/react-state";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { DisclosurePresenter } from "./disclosure_presenter";
import type { MenuTrigger } from "./menu_trigger";
import type { Placement } from "../overlay/placement";

// A trigger and the popover that it opens. Esc or a click outside closes it;
// the open focuses the first button in it. `children` gets `close`, for an item
// that closes the menu when it is selected.
//
// The open state is a `DisclosurePresenter`. Give `menu` when a presenter must
// open or close it, or read its state. With no `menu`, the view keeps its own,
// as an uncontrolled widget.
//
// (DS-G) changed: the box is a Popover (role "menu", focus "first", anchor = the wrapper span) in
// the Portal, placed by placementOf, so a scroll box never clips it and it flips at the edge of the
// window. `placement` replaces the classes "up" and "left" (default bottom/end; MoreMenu `up` gives
// top/start). `className` keeps only "wide". Escape returns the focus to the trigger (Popover rule).
export function PopoverMenu({
  trigger,
  menu: given,
  className = "",
  children,
}: {
  trigger: MenuTrigger;
  menu?: DisclosurePresenter;
  placement?: Placement;
  // More classes for the popover ("up", "left", "wide").
  className?: string;
  children: (close: () => void) => ReactNode;
}) {
  const [own] = useState(() => (given == null ? new DisclosurePresenter() : null));
  const menu = given ?? (own as DisclosurePresenter);
  const open = useSignalValue(menu.open);
  const boxRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open) return;

    const onDown = (e: PointerEvent): void => {
      if (boxRef.current != null && !boxRef.current.contains(e.target as Node)) menu.handleClose();
    };
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === "Escape") {
        // The menu takes this Esc; it must not also go Back.
        e.stopPropagation();
        menu.handleClose();
        boxRef.current?.querySelector<HTMLButtonElement>("button")?.focus();
      }
    };

    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey, true);
    boxRef.current?.querySelector<HTMLButtonElement>(".popover button")?.focus();

    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey, true);
    };
  }, [open, menu]);

  // Only a menu that the view made is the view's to dispose.
  useEffect(() => () => own?.dispose(), [own]);

  return (
    <span ref={boxRef} style={{ position: "relative", flex: "none" }}>
      {trigger(open, () => menu.handleToggle())}
      {open ? (
        <div className={`popover ${className}`.trim()} role="menu">
          {children(() => menu.handleClose())}
        </div>
      ) : null}
    </span>
  );
}
