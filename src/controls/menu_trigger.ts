import type { ReactNode } from "react";

// The trigger of a popover menu: it shows `open` and calls `onToggle`.
export type MenuTrigger = (open: boolean, onToggle: () => void) => ReactNode;
