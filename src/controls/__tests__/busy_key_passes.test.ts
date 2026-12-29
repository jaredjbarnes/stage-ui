import { describe, expect, it } from "vitest";
import { type BusyKey, busyKeyPasses } from "../busy_key_allowed";

// (stage-ui 0.4.0, review part d, BUG-D03, D29) The keys that pass the busy block of a control while
// its row saves. Pure. Node, no DOM.
// STAGE-SAVE-35 is retired (BUG-D03: a chord or a function key passes; the rule takes the key
// event). STAGE-SAVE-41 replaces it.

const press = (key: string, mods: Partial<Omit<BusyKey, "key">> = {}): BusyKey => ({
  key,
  metaKey: false,
  ctrlKey: false,
  altKey: false,
  ...mods,
});

describe("busyKeyPasses (stage-ui 0.4.0, D29)", () => {
  it("STAGE-SAVE-41: keys that pass while saving", () => {
    const keys = [
      press("Tab"),
      press("Escape"),
      press("c", { metaKey: true }),
      press("a", { ctrlKey: true }),
      press("F5"),
      press("ArrowDown"),
      press(" "),
      press("Enter"),
      press("a"),
      press("ArrowDown", { altKey: true }),
    ];

    expect(keys.map(busyKeyPasses)).toEqual([true, true, true, true, true, false, false, false, false, false]);
  });
});
