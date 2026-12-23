// How the stack changed last, so the view knows which motion to play. A push
// brings a new panel forward, a pop drops the top one, a replace swaps the top
// panel in place, and a reset (a typed address, an unrelated history entry)
// crossfades to a stack with no simple relation to the last one.
export type NavMotion = "none" | "push" | "pop" | "replace" | "reset";
