import type { ReactNode } from "react";
import { Icon, type IconName } from "../controls/icon";
import { NoticeRowButton } from "../controls/notice_buttons";
import type { NoticeTone } from "./notice_tone";

// (0.5.0, NOTICE) One row of a list of notices, in a List (role="list"). As ListRow: the row is a
// button that opens the notice; `trailing` (a Dismiss button) is a sibling, never inside it.
// Markup:
//   <div class="nrow[ unread]" role="listitem">
//     <button class="nrow-open ring-in" onClick={onOpen}>
//       <span class="nrow-icon tone-<tone>"><Icon name={icon} /></span>
//       <span class="tx"><span class="t">{title}</span><span class="d ellip">{text}</span></span>
//       <span class="nrow-time">{time}</span>
//       {unread && <span class="dot" aria-hidden="true" />}
//       <span class="sr">{typeLabel}{unread ? ", unread" : ""}</span>
//     </button>
//     {trailing}
//   </div>
// An unread row has a bold title and a dot of the tone. A read row has the --muted text colour.
export interface NoticeRowProps {
  icon: IconName;
  tone: NoticeTone;
  typeLabel: string;
  title: string;
  text: string;
  // The time text that the app made, such as "09:41" or "Dec 28".
  time: string;
  unread: boolean;
  onOpen: () => void;
  trailing?: ReactNode;
}

export function NoticeRow({
  icon,
  tone,
  typeLabel,
  title,
  text,
  time,
  unread,
  onOpen,
  trailing,
}: NoticeRowProps): JSX.Element {
  return (
    <div className={unread ? "nrow unread" : "nrow"} role="listitem">
      <NoticeRowButton onClick={onOpen}>
        <span className={`nrow-icon tone-${tone}`}>
          <Icon name={icon} />
        </span>
        <span className="tx">
          <span className="t">{title}</span>
          <span className="d ellip">{text}</span>
        </span>
        <span className="nrow-time">{time}</span>
        {unread ? <span className="dot" aria-hidden="true" /> : null}
        <span className="sr">
          {typeLabel}
          {unread ? ", unread" : ""}
        </span>
      </NoticeRowButton>
      {trailing}
    </div>
  );
}
