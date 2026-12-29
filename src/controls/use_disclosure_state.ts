import { useSignalValue } from "@j13b/react-state";
import { derive, type IBroadcast } from "@j13b/state/core";
import { useEffect, useState } from "react";
import { DisclosurePresenter } from "./disclosure_presenter";
import type { DisclosureSource } from "./disclosure_source";

// (0.4.0, ACCORDION) The open state of a DisclosureRow or a DisclosureSection. The source is read
// ONCE, when the component is built, and gives one handle; later renders only read the handle. So
// the choice is made at composition, not asked again on each render.
export interface DisclosureState {
  open: boolean;
  toggle: () => void;
}

export function useDisclosureState(
  source: DisclosureSource | undefined,
  defaultOpen: boolean
): DisclosureState {
  const [handle] = useState(() => handleOf(source, defaultOpen));
  const open = useSignalValue(handle.open);

  // Only what the component made is the component's to dispose.
  // (D33, TO BUILD) StrictMode kills this presenter: make it with useOwnedPresenter
  // (use_owned_presenter.ts) and remove this effect and the useState or useMemo.
  useEffect(() => () => handle.dispose(), [handle]);

  return { open, toggle: handle.toggle };
}

interface DisclosureHandle {
  open: IBroadcast<boolean>;
  toggle: () => void;
  dispose: () => void;
}

function handleOf(source: DisclosureSource | undefined, defaultOpen: boolean): DisclosureHandle {
  if (source == null) {
    const own = new DisclosurePresenter(defaultOpen);

    return { open: own.open, toggle: () => own.handleToggle(), dispose: () => own.dispose() };
  }
  if ("disclosure" in source) {
    const given = source.disclosure;

    return { open: given.open, toggle: () => given.handleToggle(), dispose: () => {} };
  }

  const { presenter, key } = source.oneOpen;
  const isOpen = derive(presenter.openKeyBroadcast, (openKey) => openKey === key);

  return {
    open: isOpen.broadcast,
    toggle: () => presenter.handleToggle(key),
    dispose: () => isOpen.dispose(),
  };
}
