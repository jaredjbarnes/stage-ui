import { createContext, useContext } from "react";
import { OverlayStack } from "./overlay_stack";

// (design system 0.2.0, DS-G) The stack that the overlays of one document share. The default is one
// stack for the page, as the portal platform is one for the page. A test gives its own stack with
// <OverlayContext.Provider value={new OverlayStack()}>.
export const OverlayContext = createContext<OverlayStack>(new OverlayStack());

export function useOverlayStack(): OverlayStack {
  return useContext(OverlayContext);
}
