import type { ReactNode } from "react";

// (design system 0.2.0, DS-G) Draws its children into the overlay platform: one
// <div class="sui-portal"> in document.body, made the first time it is needed and then shared. The
// platform is position: fixed, inset 0, pointer-events none (its children set pointer-events auto),
// z-index var(--z-pop). So a child at position absolute uses viewport pixels, a scroll box never
// clips it, and placementOf gives the numbers directly.
// Kept from @j13b/ui Portal: the shared fixed platform, and the mount in a layout effect (an effect
// after paint lets the popover flash at 0,0 for one frame). With no document (a markup test), it
// draws nothing.
//   container: a different target (a test can give its own element).
export interface PortalProps {
  children: ReactNode;
  container?: HTMLElement | null;
}

export const PORTAL_CLASS = "sui-portal";

export function Portal(_props: PortalProps): JSX.Element | null {
  throw new Error("not implemented");
}
