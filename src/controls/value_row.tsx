import type { ReactNode } from "react";

// (design system 0.2.0) A read-only fact in a form card: label left, value right (14 px, --muted),
// optional `action` (a sm ghost Button: Copy, Change). Not focusable itself. This is the "read-only"
// state of a form: a value that the person cannot edit here is a ValueRow, not a disabled input.
export function ValueRow({
  label,
  value,
  action,
}: {
  label: string;
  value: ReactNode;
  action?: ReactNode;
}): JSX.Element {
  return (
    <div className="fr value">
      <span className="l">{label}</span>
      <span className="v">{value}</span>
      {action}
    </div>
  );
}
