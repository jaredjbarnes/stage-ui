// (0.4.0, S9) Pure. The text of a Badge, or null when it draws nothing.
//   badgeTextOf(0) = null   badgeTextOf(-1) = null   badgeTextOf(3) = "3"
//   badgeTextOf(99) = "99"  badgeTextOf(100) = "99+"
export const BADGE_MAX = 99;

export function badgeTextOf(count: number): string | null {
  void count;
  throw new Error("not implemented");
}
