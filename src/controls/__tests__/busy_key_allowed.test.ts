import { describe, expect, it } from "vitest";
import { busyKeyAllowed } from "../busy_key_allowed";

// (stage-ui 0.4.0, rev 10, SAVE-LOCK, D25) The keys that still work on a control while its row
// saves. Pure. Node, no DOM.

describe("busyKeyAllowed (stage-ui 0.4.0, D25)", () => {
  it("STAGE-SAVE-35: keys that still work while saving", () => {
    expect(["Tab", "Escape", "ArrowDown", " ", "Enter", "a", "Home"].map(busyKeyAllowed)).toEqual([
      true,
      true,
      false,
      false,
      false,
      false,
      false,
    ]);
  });
});
