import { badgeTextOf } from "./badge_text";

// (0.4.0, S9, Jared: "Agreed") A quiet count on a row or a tile: unread messages, open items.
//   <span class="badge[ attn]" aria-label={`${count} ${label}`}>{shown}</span>
// shown: the count; "99+" above 99. count 0 or less: nothing is drawn (null).
// tone "attention": the --ai fill (a count that asks for the person); "default": var(--raise2)
// with var(--ink) text. Height 20 px, radius 10, padding 0 7px, 12 px tabular figures.
// (fix batch, BADGE-WHITE, Jared: "keep our badges white instead of an accent color ... Color makes
// sense for saving and error ... but not a badge by default") CHANGE: "default" is NEUTRAL WHITE:
// .badge { background: var(--p); color: var(--onp) } (the fill of a primary button). Colour is
// opt in: tone "attention" keeps the --ai fill. The stage-ui colour rule (Jared, Q-COLOR-1): colour
// is for the save state, an error, a success and a status; everything else is ink, white or grey,
// and colour is opt in.
// `label` says what is counted ("unread"), so a screen reader says "3 unread", not "3".
// (review part b, BUG-06, CHANGE) <span class="badge" role="img" aria-label=…>: a plain span may
// not carry a name. The squad tile badge does the same.
export type BadgeTone = "default" | "attention";

export interface BadgeProps {
  count: number;
  label: string;
  tone?: BadgeTone;
}

export function Badge({ count, label, tone = "default" }: BadgeProps): JSX.Element | null {
  const shown = badgeTextOf(count);

  if (shown == null) return null;

  return (
    <span className={tone === "attention" ? "badge attn" : "badge"} role="img" aria-label={`${count} ${label}`}>
      {shown}
    </span>
  );
}
