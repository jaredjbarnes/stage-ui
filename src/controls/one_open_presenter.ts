import type { IBroadcast } from "@j13b/state/core";

// (0.4.0, ACCORDION) The state of a set of disclosures where at most ONE is open (an accordion in
// the strict sense). Give the same presenter and a key to each DisclosureRow or DisclosureSection
// of the set (`oneOpen={{ presenter, key }}`). The app owns it and disposes it.
//   openKeyBroadcast  the open key, or null (all closed). Starts with `initialKey` (default null).
//   handleToggle(key) key open -> null; else -> key (the other one closes).
//   handleOpen(key)   -> key.    handleClose() -> null.
export class OneOpenPresenter {
  constructor(initialKey: string | null = null) {
    void initialKey;
  }

  get openKeyBroadcast(): IBroadcast<string | null> {
    throw new Error("not implemented");
  }

  handleToggle(key: string): void {
    void key;
    throw new Error("not implemented");
  }

  handleOpen(key: string): void {
    void key;
    throw new Error("not implemented");
  }

  handleClose(): void {
    throw new Error("not implemented");
  }

  dispose(): void {
    throw new Error("not implemented");
  }
}
