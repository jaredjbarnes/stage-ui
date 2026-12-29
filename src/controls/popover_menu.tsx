import { useSignalValue } from "@j13b/react-state";
import { type ReactNode, useEffect, useRef, useState } from "react";
import type { Placement } from "../overlay/placement";
import { Popover } from "../overlay/popover";
import { DisclosurePresenter } from "./disclosure_presenter";
import type { MenuTrigger } from "./menu_trigger";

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
const MENU_PLACEMENT: Placement = { side: "bottom", align: "end" };

export function PopoverMenu({
  trigger,
  menu: given,
  placement = MENU_PLACEMENT,
  className = "",
  children,
}: {
  trigger: MenuTrigger;
  menu?: DisclosurePresenter;
  placement?: Placement;
  // More classes for the popover ("wide").
  className?: string;
  children: (close: () => void) => ReactNode;
}) {
  const [own] = useState(() => (given == null ? new DisclosurePresenter() : null));
  const menu = given ?? (own as DisclosurePresenter);
  const open = useSignalValue(menu.open);
  const anchor = useRef<HTMLSpanElement>(null);

  // Only a menu that the view made is the view's to dispose.
  // (D33, TO BUILD) StrictMode kills this presenter: make it with useOwnedPresenter
  // (use_owned_presenter.ts) and remove this effect and the useState or useMemo.
  useEffect(() => () => own?.dispose(), [own]);

  return (
    <span ref={anchor} className="menu-anchor">
      {trigger(open, () => menu.handleToggle())}
      <Popover
        anchor={anchor}
        open={open}
        onClose={() => menu.handleClose()}
        role="menu"
        label="Menu"
        placement={placement}
        focus="first"
        className={`menu${className === "" ? "" : ` ${className}`}`}
      >
        {children(() => menu.handleClose())}
      </Popover>
    </span>
  );
}
