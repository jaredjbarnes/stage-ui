import { createContext, useContext } from "react";

// What a panel knows about its place in the stack: whether it is the one on
// top (shown and interactive), and its own scroll element — the panel scrolls,
// not the page.
export interface PanelInfo {
  isTop: boolean;
  scrollEl: HTMLElement | null;
  // (0.1.2) The page is about to move the scroll of this panel itself (an
  // own write, not the reader). On the top panel it goes to
  // StackPresenter.handleLayoutShift (the header stays until the reader
  // scrolls). On a covered panel it does nothing.
  onLayoutShift: () => void;
}

export const PanelContext = createContext<PanelInfo>({
  isTop: true,
  scrollEl: null,
  onLayoutShift: () => {},
});

export function usePanel(): PanelInfo {
  return useContext(PanelContext);
}
