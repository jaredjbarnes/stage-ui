import { type ReactNode, useId } from "react";
import type { DisclosureSource } from "./disclosure_source";
import { ErrorTip } from "./error_tip";
import { Icon } from "./icon";
import { useDisclosureState } from "./use_disclosure_state";

// (0.4.0, ACCORDION) The accordion INSIDE a FormGroup: a row that looks like NavRow, but its chevron
// turns down (rotate(90deg)) and its child rows open in place, under it, in the same card.
//   <div class="fr disc[ bad][ open]">
//     [<ErrorTip rowId={id} label={label} text={error} />]
//     <button type="button" class="disc-btn ring-in" id={`${id}-head`} aria-expanded={open}
//             aria-controls={`${id}-rows`} disabled>
//       <span class="l">{label}</span>[<span class="v">{summary}</span>]
//       <Icon name="chev" size={16} className="disc-chev" />
//     </button>
//   </div>
//   <div class="fsub" id={`${id}-rows`} role="region" aria-labelledby={`${id}-head`} hidden={!open}>
//     {children}   (FieldRow, SelectRow, Tick, Switch, NavRow …: the same thin line between rows,
//                   and an indent of 18 px on the left, so the person sees that they belong to it)
//   </div>
// A fragment: the head row and the rows are children of the FormGroup card, so the card radius and
// the row lines do not change. Closed rows stay in the DOM with `hidden` (aria-controls needs the
// element; a hidden row is not focusable and not read).
// The keyboard: the native button (Enter, Space). The open state: see DisclosureSource; with no
// source, its own DisclosurePresenter(defaultOpen).
// error (a string or null): the error disc at the left of the head and the class `bad`, open or
// closed, so a problem in a hidden row always shows. It never opens the rows by itself (the layout
// must not move under the person); the app opens them at Save through its DisclosurePresenter.
// Motion: only the chevron turns (transform 0.16s var(--ease)). The rows appear at once (no height
// animation). prefers-reduced-motion: reduce: no transition.
export type DisclosureRowProps = {
  label: string;
  summary?: string;
  error?: string | null;
  disabled?: boolean;
  defaultOpen?: boolean;
  source?: DisclosureSource;
  children: ReactNode;
};

export function DisclosureRow({
  label,
  summary,
  error,
  disabled = false,
  defaultOpen = false,
  source,
  children,
}: DisclosureRowProps): JSX.Element {
  const id = useId();
  const { open, toggle } = useDisclosureState(source, defaultOpen);
  const invalid = error != null && error !== "";

  return (
    <>
      <div className={`fr disc${invalid ? " bad" : ""}${open ? " open" : ""}`}>
        {invalid ? <ErrorTip rowId={id} label={label} text={error} /> : null}
        <button
          type="button"
          className="disc-btn ring-in"
          id={`${id}-head`}
          aria-expanded={open}
          aria-controls={`${id}-rows`}
          disabled={disabled}
          onClick={toggle}
        >
          <span className="l">{label}</span>
          {summary != null ? <span className="v">{summary}</span> : null}
          <Icon name="chev" size={16} className="disc-chev" />
        </button>
      </div>
      <div
        className="fsub"
        id={`${id}-rows`}
        role="region"
        aria-labelledby={`${id}-head`}
        hidden={!open}
      >
        {children}
      </div>
    </>
  );
}
