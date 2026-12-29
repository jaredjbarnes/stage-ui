import { useContext } from "react";
import { SaveGroupBusyContext } from "./save_group_busy_context";
import type { SaveState } from "./save_state";

// (0.4.0, SAVE-LOCK, D25) Whether a row saves: its own save is "saving", or the SaveGroup around it
// saves. The row puts the answer in FieldState.busy, so the control inside takes no change.
export function useRowBusy(save: SaveState | undefined): boolean {
  const groupBusy = useContext(SaveGroupBusyContext);

  return save?.kind === "saving" || groupBusy;
}
