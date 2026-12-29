import { createContext } from "react";

// (0.4.0, SAVEGROUP rev 8) The id of the SaveGroup around a control, or null. SaveGroup provides
// it; Popover reads it and puts data-sgroup={groupId} on its root, so a focus move into a member's
// popover is not a leave (focus_left_group.ts). Constant data: no logic.
export interface SaveGroupScope {
  groupId: string;
}

export const SaveGroupContext = createContext<SaveGroupScope | null>(null);
