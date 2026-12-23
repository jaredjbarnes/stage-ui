import type { PanelPresenter } from "./panel_presenter";

// One panel on the stage: its route, its presenter (made when the panel enters
// the stack, disposed when it has left), and whether it is on its way out
// (still drawn for its exit motion).
export interface PanelEntry<R> {
  // Unique to this entry for its whole life: the React key and the key of its
  // motion. A new panel for the same place gets a new key, so it is never taken
  // for one that is still on its way out.
  key: string;
  // Its place in the stack (depth and address). A panel that stays in its place
  // across a stack change keeps its entry, and so its presenter.
  slot: string;
  route: R;
  presenter: PanelPresenter;
  leaving: boolean;
}
