import type { NavMotion } from "./nav_motion";

// The stack of routes, Home first, and the motion that led to it.
export interface NavState<R> {
  stack: readonly R[];
  motion: NavMotion;
  // An entry of the app lies ahead (the person went back), so Forward can go there.
  canForward: boolean;
}
