import type { ReactNode } from "react";
import { Icon } from "./icon";

// (0.5.0, NOTICE) The buttons of the notice parts (src/notice). The raw <button> elements of the
// library live in src/controls (DS-AUDIT-04), so NoticeToast and NoticeRow compose these. They are
// not exported from the package: an app uses NoticeToast and NoticeRow.

interface OpenProps {
  onClick: () => void;
  children: ReactNode;
}

// The body of a toast: a click opens the notice.
export function NoticeOpenButton({ onClick, children }: OpenProps): JSX.Element {
  return (
    <button type="button" className="notice-open ring-in" onClick={onClick}>
      {children}
    </button>
  );
}

// The x of a toast. Its name says which notice it dismisses.
export function NoticeCloseButton({ title, onClick }: { title: string; onClick: () => void }): JSX.Element {
  return (
    <button type="button" className="notice-x ring-in" aria-label={`Dismiss ${title}`} onClick={onClick}>
      <Icon name="x" />
    </button>
  );
}

// The row button of a NoticeRow: a click opens the notice.
export function NoticeRowButton({ onClick, children }: OpenProps): JSX.Element {
  return (
    <button type="button" className="nrow-open ring-in" onClick={onClick}>
      {children}
    </button>
  );
}

// (0.5.2, TOAST-MOTION) The "+N more" row under the toasts of a NoticeStack. Its text is
// `+${count} more`; its name is `${count} more notifications`. A click calls onClick.
// Markup: <button type="button" class="notice-more ring-in" aria-label=...>+{count} more</button>
export function NoticeMoreButton({ count, onClick }: { count: number; onClick: () => void }): JSX.Element {
  return (
    <button type="button" className="notice-more ring-in" aria-label={`${count} more notifications`} onClick={onClick}>
      +{count} more
    </button>
  );
}
