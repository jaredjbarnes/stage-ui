import { type ReactNode, useId } from "react";

// (design system 0.2.0) A list of things that open (agents, tools, roles, projects): List is the
// card (`.list`), ListRow a row button (`.lrow`): leading (an avatar, an icon), a title, a detail on
// one line (ellipsis: (DS-AT4) the detail element has the classes `d ellip`, and `.ellip` of
// css/base.css cuts it), trailing (a badge, a time, a chevron). min height 60 px. The whole row opens
// the thing. Focus: the ring inside the row (inset 4 px, radius 16), as stage-ui has it.
// A row with its own actions puts them in `trailing` as sm Buttons; their clicks do not open the row.
//
// (design system 0.3.0, N-52) `showLabel`: the label is also a visible title above the card.
//   showLabel true:  <h2 id={`${id}-title`} class="h2 list-title">{label}</h2> then
//                    <div class="list" role="list" aria-labelledby={`${id}-title`}> (no aria-label:
//                    the visible title names the list). A fragment: no wrapper element, so the CSS
//                    of .list and its neighbours does not change. 8 px from the title to the card,
//                    as the caption of a FormGroup. The level is h2: a panel has its h1.
//   showLabel absent or false: the 0.2.0 markup (aria-label only).
export interface ListProps {
  label: string;
  showLabel?: boolean;
  children: ReactNode;
}

export function List({ label, showLabel = false, children }: ListProps): JSX.Element {
  const id = useId();

  if (!showLabel) {
    return (
      <div className="list" role="list" aria-label={label}>
        {children}
      </div>
    );
  }

  return (
    <>
      <h2 id={`${id}-title`} className="h2 list-title">
        {label}
      </h2>
      <div className="list" role="list" aria-labelledby={`${id}-title`}>
        {children}
      </div>
    </>
  );
}

// The trailing part is a sibling of the row button, never inside it: a button in a button is not
// valid HTML. (0.5.3) A click anywhere on the row that is not on a control opens the row: the free
// space of the trailing part (a badge, a time) and also the strip of div.litem above and below it.
// The click handler is on div.litem, not on the trailing part, because .litem centers the trailing
// part and so a click above or below it lands on .litem itself. A click on a control (the row
// button, a trailing Button, a link, a switch) does only the action of that control.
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
    // No key handler: the row button is the keyboard path.
    <div
      className="litem"
      role="listitem"
      onClick={(e) => {
        const target = e.target as Element;

        // contains: a React click also bubbles up from a portal (the popover of a MoreMenu in the
        // trailing part). A click that is not in the DOM of the row does not open it.
        if (disabled || !e.currentTarget.contains(target)) return;
        if (target.closest(ROW_CONTROLS) != null) return;
        onOpen();
      }}
    >
      <button type="button" className="lrow ring-in" disabled={disabled} onClick={onOpen}>
        {leading}
        <span className="tx">
          <span className="t">{title}</span>
          {detail != null ? <span className="d ellip">{detail}</span> : null}
        </span>
      </button>
      {trailing != null ? <div className="trail">{trailing}</div> : null}
    </div>
  );
}

// The elements that do their own action. A click on one of them (or in one) does not open the row.
// The row button is here too: its own onClick opens the row, so the click must not open it again.
const ROW_CONTROLS =
  'button, a, input, select, textarea, label, [role="button"], [role="switch"], [role="checkbox"], [role="menuitem"], [contenteditable="true"]';
