import type { ReactNode } from "react";
import { Icon, type IconName } from "./icon";
import { PopoverMenu } from "./popover_menu";

export interface MenuItem {
  icon: IconName;
  title: string;
  detail?: string;
  detailMono?: boolean;
  onSelect: () => void;
}

// The "…" button and its 280px popover: an icon tile, a title and a one-line
// description per item.
export function MoreMenu({
  label,
  items,
  bare,
  up,
  trigger = "dots",
  children,
}: {
  label: string;
  // The trigger's glyph; "…" by default.
  trigger?: IconName;
  items: readonly MenuItem[];
  // A borderless trigger (beside a button row) instead of the round outline. (0.4.0) Its CSS
  // modifier is `flat` (`.ib.flat`), so it never meets the `.bare` frame of BareField.
  bare?: boolean;
  // Open upwards, for a trigger near the bottom of the screen.
  up?: boolean;
  // Extra content under the items (a field, a toggle).
  children?: ReactNode;
}) {
  return (
    <PopoverMenu
      placement={up ? { side: "top", align: "start" } : undefined}
      trigger={(open, onToggle) => (
        <button
          type="button"
          className={`ib${bare ? " flat" : ""}${open ? " on" : ""}`}
          aria-label={label}
          title={label}
          aria-haspopup="menu"
          aria-expanded={open}
          onClick={onToggle}
        >
          <Icon name={trigger} />
        </button>
      )}
    >
      {(close) => (
        <>
          {items.map((it) => (
            <button
              key={it.title}
              type="button"
              role="menuitem"
              onClick={() => {
                close();
                it.onSelect();
              }}
            >
              <span className="mi">
                <Icon name={it.icon} size={18} />
              </span>
              <span>
                <span className="tt">{it.title}</span>
                {it.detail != null ? (
                  <span className={`dd${it.detailMono ? " mono" : ""}`}>{it.detail}</span>
                ) : null}
              </span>
            </button>
          ))}
          {children}
        </>
      )}
    </PopoverMenu>
  );
}
