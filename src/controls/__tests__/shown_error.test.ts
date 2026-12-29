import { describe, expect, it } from "vitest";
import type { SaveState } from "../save_state";
import { shownErrorOf } from "../shown_error";

// (stage-ui 0.4.0, rev 8, SAVE) What the error place of a field shows. Pure. Node, no DOM.

describe("shownErrorOf (stage-ui 0.4.0, rev 8)", () => {
  it("STAGE-SAVE-11: a value error wins over a failed save", () => {
    const onRetry = () => {};
    const failed: SaveState = { kind: "failed", reason: "Offline", onRetry };
    const valueError = shownErrorOf("Too long", failed);

    expect(valueError).toEqual({ text: "Too long" });
    expect(valueError?.retry).toBeUndefined();
    expect(shownErrorOf(null, failed)).toEqual({ text: "Not saved: Offline", retry: onRetry });
    expect(shownErrorOf(null, { kind: "saving" })).toBeNull();
    expect(shownErrorOf(null, undefined)).toBeNull();
  });
});
