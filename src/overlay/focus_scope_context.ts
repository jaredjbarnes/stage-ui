import { createContext } from "react";

// (0.4.0, review of rev 8, C-UI040-R1) A focus scope: a part of the page that a portaled overlay
// still belongs to. A control that needs it (SaveGroup) provides { scopeId }; Popover reads it and
// puts data-focus-scope={scopeId} on its root. So a focus move into the popover of a member is not
// a leave of the scope (controls/focus_left_group.ts).
// It lives in overlay/ and knows no control: overlay is the lower layer, controls import it. This
// replaces controls/save_group_context.ts (an overlay -> controls import). Constant data only.
export interface FocusScope {
  scopeId: string;
}

export const FocusScopeContext = createContext<FocusScope | null>(null);
