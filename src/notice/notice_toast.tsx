import type { IconName } from "../controls/icon";
import type { NoticeTone } from "./notice_tone";

// (0.5.0, NOTICE) One toast card of a NoticeStack. It draws only: the app presenter owns the list,
// the timers and the clicks.
// Markup:
//   <li class="notice tone-<tone>">
//     <button class="notice-open ring-in" onClick={onOpen}>
//       <Icon name={icon} /> <span class="sr">{typeLabel}: </span>
//       <span class="t">{title}</span> <span class="d">{text}</span>
//     </button>
//     <button class="notice-x" aria-label={`Dismiss ${title}`} onClick={onClose}><Icon name="x" /></button>
//   </li>
// Width 360 px, radius var(--r-lg), the --pop surface with --e-pop-shadow, a 3 px bar of the tone at
// the left. The title is one line (ellipsis); the text is at most two lines. With
// prefers-reduced-motion it shows with no slide.
export interface NoticeToastProps {
  icon: IconName;
  tone: NoticeTone;
  // The words of the type for a screen reader, such as "Alert".
  typeLabel: string;
  title: string;
  text: string;
  onOpen: () => void;
  onClose: () => void;
}

export function NoticeToast(props: NoticeToastProps): JSX.Element {
  throw new Error(`NoticeToast: not implemented (${props.title})`);
}
