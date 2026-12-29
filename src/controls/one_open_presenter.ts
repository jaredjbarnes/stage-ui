import { type IBroadcast, Signal } from "@j13b/state/core";

// (0.4.0, ACCORDION) The state of a set of disclosures where at most ONE is open (an accordion in
// the strict sense). Give the same presenter and a key to each DisclosureRow or DisclosureSection
// of the set (`oneOpen={{ presenter, key }}`). The app owns it and disposes it.
//   openKeyBroadcast  the open key, or null (all closed). Starts with `initialKey` (default null).
//   handleToggle(key) key open -> null; else -> key (the other one closes).
//   handleOpen(key)   -> key.    handleClose() -> null.
export class OneOpenPresenter {
  private readonly _openKey: Signal<string | null>;

  constructor(initialKey: string | null = null) {
    this._openKey = new Signal<string | null>(initialKey);
  }

  get openKeyBroadcast(): IBroadcast<string | null> {
    return this._openKey.broadcast;
  }

  handleToggle(key: string): void {
    this._openKey.set(this._openKey.get() === key ? null : key);
  }

  handleOpen(key: string): void {
    this._openKey.set(key);
  }

  handleClose(): void {
    this._openKey.set(null);
  }

  dispose(): void {
    this._openKey.dispose();
  }
}
