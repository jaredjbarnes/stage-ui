import type { ReactNode } from "react";
import type { DisclosureSource } from "./disclosure_source";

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
export type DisclosureSectionProps = {
  title: string;
  error?: string | null;
  defaultOpen?: boolean;
  source?: DisclosureSource;
  children: ReactNode;
};

export function DisclosureSection(props: DisclosureSectionProps): JSX.Element {
  void props;
  throw new Error("not implemented");
}
