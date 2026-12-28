import type { ReactNode } from "react";

// (design system 0.2.0) A list of things that open (agents, tools, roles, projects): List is the
// card (`.list`), ListRow a row button (`.lrow`): leading (an avatar, an icon), a title, a detail on
// one line (ellipsis: (DS-AT4) the detail element has the classes `d ellip`, and `.ellip` of
// css/base.css cuts it), trailing (a badge, a time, a chevron). min height 60 px. The whole row opens
// the thing. Focus: the ring inside the row (inset 4 px, radius 16), as stage-ui has it.
// A row with its own actions puts them in `trailing` as sm Buttons; their clicks do not open the row.
export function List({ label, children }: { label: string; children: ReactNode }): JSX.Element {
  return (
    <div className="list" role="list" aria-label={label}>
      {children}
    </div>
  );
}

// The trailing part is a sibling of the row button, never inside it: a button in a button is not
// valid HTML. A click on its free space (a badge, a time) opens the row; a click on its own button
// or link does not.
export function ListRow({
  title,
  detail,
  leading,
  trailing,
  disabled,
  onOpen,
}: {
  title: string;
  detail?: string;
  leading?: ReactNode;
  trailing?: ReactNode;
  disabled?: boolean;
  onOpen: () => void;
}): JSX.Element {
  return (
    <div className="litem" role="listitem">
      <button type="button" className="lrow ring-in" disabled={disabled} onClick={onOpen}>
        {leading}
        <span className="tx">
          <span className="t">{title}</span>
          {detail != null ? <span className="d ellip">{detail}</span> : null}
        </span>
      </button>
      {trailing != null ? (
        // No key handler: the row button is the keyboard path.
        <div
          className="trail"
          onClick={(e) => {
            const target = e.target as Element;

            if (!disabled && target.closest("button, a") == null) onOpen();
          }}
        >
          {trailing}
        </div>
      ) : null}
    </div>
  );
}
