import { describe, expect, it } from "vitest";
import { type IntentEvent, isScrollIntent } from "../is_scroll_intent";

// (0.5.1, review-headerfix F3) Which DOM events count as a reader intent to scroll a panel. The
// events are plain objects with the facts that isScrollIntent reads.

describe("isScrollIntent", () => {
  it("STUCK-INTENT-01: only scroll intents count", () => {
    const events: IntentEvent[] = [
      { type: "wheel", isInEditable: false },
      { type: "keydown", key: "a", isInEditable: false },
      { type: "keydown", key: "ArrowUp", isInEditable: true },
      { type: "keydown", key: "PageDown", isInEditable: false },
      { type: "focus", isInEditable: false },
    ];

    expect(events.map((event) => isScrollIntent(event))).toEqual([true, false, false, true, false]);
  });
});
