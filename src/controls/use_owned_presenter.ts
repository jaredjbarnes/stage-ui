import type { DependencyList } from "react";

// (0.4.0, D33, StrictMode) The one way a view owns a presenter that it makes. Before D33, each view
// did `useState(() => new P())` (or useMemo) plus `useEffect(() => () => p.dispose(), [p])`. In
// React StrictMode (dev) React runs each effect, then its cleanup, then the effect again, and keeps
// the state. So the cleanup disposed the presenter that the view still used, and the control was
// dead (the gallery SaveMark player: Play did nothing). An app in StrictMode got the same.
//
// The rule (behaviour, not a method):
//   - The first render makes the presenter (make()), so the first paint has it.
//   - Each render with the same deps (Object.is, item by item) gives the SAME instance.
//   - The effect setup CLAIMS the instance. If an earlier cleanup disposed it (StrictMode, or a
//     tree that React hides and shows again), the setup makes a new one with make() and renders
//     again with it. So after a mount the instance in use is never disposed.
//   - The effect cleanup disposes the instance and notes that it is disposed.
//   - A change of deps makes a new instance in that render; the old one is disposed by the
//     cleanup of the committed effect.
//   - Each instance that make() gave is disposed exactly once, at the latest at unmount.
//   - make() may give null (a view that uses a given presenter, popover_menu.tsx): nothing to dispose.
// (D33b, Jared: "it disposes once and creates twice") make() runs DURING RENDER (the first render
// and a render with new deps). StrictMode renders twice and keeps one result, so a copy that React
// drops can exist: it is never claimed and never disposed. That is safe ONLY because of this rule:
//   A PRESENTER CONSTRUCTOR DOES NO OUTSIDE WORK. No timer (no schedule call), no listener on
//   document or window, no subscription to an object that it did not make, no fetch, no write to a
//   shared object. Its work starts with a command (handleSave, handlePlay, handleToggle ...),
//   which a view calls only after the claim. A subscription to a child that the constructor made
//   (SavePlayerPresenter to its SaveStatusPresenter) is allowed: the two are dropped together.
//   Checked at D33b: SaveOverlayPresenter, DisclosurePresenter, SaveStatusPresenter,
//   SavePlayerPresenter, DatePickerPresenter (reads today(), a read only), TimePickerPresenter.
// So a dropped copy is garbage, and only a claimed instance needs a dispose. A new presenter that
// needs outside work at its start does it in a command, never in its constructor.
// Rejected: a hook that never makes during render (the first paint has no presenter, and every
// view needs a null path).
// Users: save_overlay.tsx, tip_button.tsx, use_disclosure_state.ts, popover_menu.tsx,
// date_input.tsx (deps [min, max, direction]), time_input.tsx (its deps), and the gallery players.
// Rejected: dispose that can start again (each presenter would need a restart path, and a missed
// one is a dead control again); a dispose on a later microtask (a test must wait to see it).
export interface OwnedPresenter {
  dispose(): void;
}

export function useOwnedPresenter<T extends OwnedPresenter | null>(make: () => T, deps: DependencyList = []): T {
  throw new Error("not implemented");
}
