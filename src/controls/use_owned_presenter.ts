import { type DependencyList, useLayoutEffect, useState } from "react";

// (0.4.0, D33, StrictMode) The one way a view owns a presenter that it makes. Before D33, each view
// did `useState(() => new P())` (or useMemo) plus `useEffect(() => () => p.dispose(), [p])`. In
// React StrictMode (dev) React runs each effect, then its cleanup, then the effect again, and keeps
// the state. So the cleanup disposed the presenter that the view still used, and the control was
// dead (the gallery SaveMark player: Play did nothing). An app in StrictMode got the same.
//
// The rule (behaviour, not a method):
//   - The first render makes the presenter (make()), so the first paint has it.
//   - Each render with the same deps (Object.is, item by item) gives the SAME instance.
//   - (Jared: "useLayoutEffect for both the initialize and dispose") ONE useLayoutEffect, with the
//     instance in its deps, owns the lifetime. Its SETUP claims the instance. If an earlier cleanup
//     disposed it (StrictMode, or a tree that React hides and shows again), the setup makes a new
//     one with make(), puts it in state, and returns a cleanup that does nothing; the layout
//     re-render comes before the paint, and its setup claims the new one. So after a mount the
//     instance in use is never disposed.
//   - Its CLEANUP disposes the instance that ITS setup claimed, and marks it disposed. A
//     per-instance mark makes a second dispose of one instance impossible.
//   StrictMode, step by step: render (A) -> setup claims A -> cleanup disposes A -> setup sees A
//   disposed, makes B, returns a no-op cleanup -> render (B) -> the no-op cleanup -> setup claims
//   B. At unmount the cleanup disposes B. A and B each get exactly 1 dispose.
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
// (C-UI040-09) The claim and the dispose are one useLayoutEffect, and the hook is called before the view's own
// effects, so the claim runs before any effect of the view that gives the presenter a command
// (save_overlay.tsx handleSave is a layout effect). On the StrictMode re-run, an effect of that
// same pass can still give a command to the copy that the cleanup disposed; the render that
// follows gives the new instance. So A COMMAND AFTER DISPOSE MUST NOT THROW and must change nothing
// outside the presenter. (Today a Signal accepts a set after dispose; SaveStatusPresenter returns.)
// (C-UI040-08) The library controls survive StrictMode today only because Signal.dispose does not
// block a later set. That is a quirk, not a contract: the hook is the fix, and OWN-03 guards it.
// Rejected: a hook that never makes during render (the first paint has no presenter, and every
// view needs a null path).
// (D34, Jared) LIMIT: this hook is ONLY for ATOMS: the small library controls that should have
// been native elements but are not (a date or time picker, a tip, a disclosure, the save overlay).
// They are used everywhere and often, so a prop-driven control is easier to use than a presenter
// that each app must build and pass down. Jared: "What I'm talking about are the atoms, components
// that should have been native but aren't". A part with real state to manage (a gallery, a panel,
// a feature) is not an atom. Anything else builds its presenters at its root, outside React, and passes them down as
// props: the gallery (GalleryPresenter), and every app. Do not use it in src/gallery.
// Users (the six embedded controls): save_overlay.tsx, tip_button.tsx, use_disclosure_state.ts, popover_menu.tsx,
// date_input.tsx (deps [min, max, direction]), time_input.tsx (its deps), and the gallery players.
// Rejected: dispose that can start again (each presenter would need a restart path, and a missed
// one is a dead control again); a dispose on a later microtask (a test must wait to see it).
export interface OwnedPresenter {
  dispose(): void;
}

export function useOwnedPresenter<T extends OwnedPresenter | null>(make: () => T, deps: DependencyList = []): T {
  const [slot, setSlot] = useState<Slot<T>>(() => ({ instance: make(), deps }));
  let current = slot;

  // New deps: a new instance in this render. React renders again at once with the new state.
  if (!sameDeps(slot.deps, deps)) {
    current = { instance: make(), deps };
    setSlot(current);
  }
  const instance = current.instance;

  // The one owner of the lifetime: the setup claims the instance, the cleanup disposes it.
  useLayoutEffect(() => {
    if (instance == null) return undefined;
    if (DISPOSED.has(instance)) {
      // An earlier cleanup disposed it (the StrictMode re-run): use a new one. The render that
      // follows comes before the paint, and its setup claims the new instance.
      setSlot({ instance: make(), deps: current.deps });

      return noop;
    }

    return () => disposeOnce(instance);
    // The instance is the only dep: `make` and `current` are of the render that made it.
  }, [instance]);

  return instance;
}

interface Slot<T> {
  instance: T;
  deps: DependencyList;
}

// The per-instance mark: an instance in this set is disposed and is never disposed again.
const DISPOSED = new WeakSet<OwnedPresenter>();

function disposeOnce(instance: OwnedPresenter): void {
  if (DISPOSED.has(instance)) return;
  DISPOSED.add(instance);
  instance.dispose();
}

function sameDeps(a: DependencyList, b: DependencyList): boolean {
  return a.length === b.length && a.every((item, at) => Object.is(item, b[at]));
}

function noop(): void {}
