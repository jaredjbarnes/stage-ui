import type { NavMotion } from "./nav_motion";

// The motion between two stacks of addresses. Longer, with the old stack as its
// base, is a push. Shorter, and a base of the old stack, is a pop. The same
// depth with only the top changed is a replace. Anything else is a reset.
export function motionBetween(prev: readonly string[], next: readonly string[]): NavMotion {
  if (isPrefix(prev, next)) return "push";
  if (isPrefix(next, prev)) return "pop";

  if (prev.length === next.length && prev.slice(0, -1).every((k, i) => k === next[i])) {
    return "replace";
  }

  return "reset";
}

function isPrefix(short: readonly string[], long: readonly string[]): boolean {
  return short.length < long.length && short.every((k, i) => k === long[i]);
}
