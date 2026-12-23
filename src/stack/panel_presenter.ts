import type { IBroadcast } from "@j13b/state/core";

// What every panel presenter offers the stack: a call when its panel comes to
// the top, and disposal when its panel leaves.
export interface PanelPresenter {
  // The panel is on top again (pushed, or uncovered by a pop). A panel that
  // shows one "open" thing of the domain, such as the open chat, sets it again here.
  handleShown?(): void;
  // The person pressed Home, and this panel is Home (the bottom of the stack).
  // Home goes back to where it starts.
  handleHome?(): void;
  // Home only: whether it shows where it starts. On Home, the Home button is
  // on only when it does not.
  readonly atStart?: IBroadcast<boolean>;
  dispose(): void;
}
