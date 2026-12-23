import type { NavMotion } from "../nav/nav_motion";

// The motion that the stage plays next, between two panels. `id` changes on
// each new transition, so the view plays each one exactly once.
export interface StackTransition {
  id: number;
  motion: NavMotion;
  fromKey: string | null;
  toKey: string;
}
