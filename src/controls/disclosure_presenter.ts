import { type IBroadcast, Signal } from "@j13b/state/core";

// Open or closed: a menu, a popover, a folded section. Owned by the
// uncontrolled widget that shows it.
export class DisclosurePresenter {
  // (0.4.0, ACCORDION) CHANGE, additive: `initialOpen` (default false), for DisclosureRow and
  // DisclosureSection `defaultOpen`. Each existing caller passes nothing and does not change.
  private readonly _open: Signal<boolean>;

  // (The field set only: TipButton and PopoverMenu build this class today, so a throwing stub would
  // break them.)
  constructor(initialOpen = false) {
    this._open = new Signal<boolean>(initialOpen);
  }

  get open(): IBroadcast<boolean> {
    return this._open.broadcast;
  }

  handleToggle(): void {
    this._open.set(!this._open.get());
  }

  handleOpen(): void {
    this._open.set(true);
  }

  handleClose(): void {
    this._open.set(false);
  }

  dispose(): void {
    this._open.dispose();
  }
}
