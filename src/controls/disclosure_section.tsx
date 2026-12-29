import { type ReactNode, useId } from "react";
import type { DisclosureSource } from "./disclosure_source";
import { ErrorTip } from "./error_tip";
import { Icon } from "./icon";
import { useDisclosureState } from "./use_disclosure_state";

// (0.4.0, ACCORDION) The accordion OUTSIDE a FormGroup: a caption that opens and closes a whole
// group or any content ("Advanced", "Older runs").
//   <section class="dsec[ bad][ open]">
//     <h2 class="cap gcap">
//       [<ErrorTip rowId={id} label={title} text={error} />]
//       <button type="button" class="dsec-btn ring-in" id={`${id}-head`} aria-expanded={open}
//               aria-controls={`${id}-body`}>{title}<Icon name="chev" size={14} className="disc-chev" /></button>
//     </h2>
//     <div id={`${id}-body`} role="region" aria-labelledby={`${id}-head`} hidden={!open}>{children}</div>
//   </section>
// The caption has the look of the FormGroup caption (.gcap), so a folded FormGroup reads as a
// FormGroup: put the FormGroup (with no title) as the child. The level is h2, as List's title.
// State, keyboard, error and motion: the same rules as DisclosureRow.
// (review batch, ACC-RING, Jared's Focus screenshot: "it looks really odd") The head button was
// sized to its caps text, so its inner ring (inset 3 px) lay on the letters and the chevron.
// CHANGE: .dsec-btn { padding: 8px 12px; margin: -8px -12px; --r: 10px; border-radius: 10px }:
// the ring sits in the padding, 5 px clear of the text, and the caption does not move.
export type DisclosureSectionProps = {
  title: string;
  error?: string | null;
  defaultOpen?: boolean;
  source?: DisclosureSource;
  children: ReactNode;
};

export function DisclosureSection({
  title,
  error,
  defaultOpen = false,
  source,
  children,
}: DisclosureSectionProps): JSX.Element {
  const id = useId();
  const { open, toggle } = useDisclosureState(source, defaultOpen);
  const invalid = error != null && error !== "";

  return (
    <section className={`dsec${invalid ? " bad" : ""}${open ? " open" : ""}`}>
      <h2 className="cap gcap">
        {invalid ? <ErrorTip rowId={id} label={title} text={error} /> : null}
        <button
          type="button"
          className="dsec-btn ring-in"
          id={`${id}-head`}
          aria-expanded={open}
          aria-controls={`${id}-body`}
          onClick={toggle}
        >
          {title}
          <Icon name="chev" size={14} className="disc-chev" />
        </button>
      </h2>
      <div id={`${id}-body`} role="region" aria-labelledby={`${id}-head`} hidden={!open}>
        {children}
      </div>
    </section>
  );
}
