import type { PanelEntry } from "./panel_entry";

// How many panels of the stack stay in the page: the one on top and the one
// under it, which Back shows with its motion. Deeper panels keep their presenter
// (and so their state) but not their DOM. A deep stack of full panels, each with
// its own long list, would make the page slow.
export const DRAWN_DEPTH = 2;

// The entries to draw: the top DRAWN_DEPTH panels of the stack, and any panel
// that still plays its exit motion.
export function drawnEntries<R>(entries: readonly PanelEntry<R>[]): PanelEntry<R>[] {
  const live = entries.filter((e) => !e.leaving);
  const keep = new Set(live.slice(-DRAWN_DEPTH).map((e) => e.key));

  return entries.filter((e) => e.leaving || keep.has(e.key));
}
