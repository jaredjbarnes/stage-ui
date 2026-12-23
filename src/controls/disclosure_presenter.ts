import { type IBroadcast, Signal } from "@j13b/state/core";

// Open or closed: a menu, a popover, a folded section. Owned by the
// uncontrolled widget that shows it.
export class DisclosurePresenter {
  private readonly _open = new Signal<boolean>(false);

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
