import { createContext, useContext } from "react";

// What a panel knows about its place in the stack: whether it is the one on
// top (shown and interactive), and its own scroll element — the panel scrolls,
// not the page.
export interface PanelInfo {
  isTop: boolean;
  scrollEl: HTMLElement | null;
}

export const PanelContext = createContext<PanelInfo>({ isTop: true, scrollEl: null });

export function usePanel(): PanelInfo {
  return useContext(PanelContext);
}
