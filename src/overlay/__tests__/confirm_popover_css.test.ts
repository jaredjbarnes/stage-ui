import { describe, expect, it } from "vitest";
import { lastValue, topItems } from "../../testing/css_items";

// (0.5.4, CONFIRM) The rules of the confirm card in css/base.css. Node, no DOM: the test reads the
// CSS that the package ships.

describe("Confirm card CSS (0.5.4, CONFIRM)", () => {
  it("CONFIRM-CSS-01: the card is at most 340 px wide, with 16 px inside and 14 px above the actions", () => {
    const items = topItems();

    expect(lastValue(items, ".pop.confirm-card", "width")).toBe("min(340px, calc(100vw - 2 * var(--s2)))");
    expect(lastValue(items, ".pop.confirm-card", "padding")).toBe("var(--s4)");
    expect(lastValue(items, ".pop.confirm-card .confirm-actions", "margin-top")).toBe(
      "calc(var(--s3) + var(--s1) / 2)"
    );
    expect(lastValue(items, ".pop.confirm-card .confirm-actions", "justify-content")).toBe("flex-end");
  });

  it("CONFIRM-CSS-02: the tone sets the colour of the dot; the body is muted 13 px text", () => {
    const items = topItems();

    expect(lastValue(items, ".pop.confirm-card.tone-warn", "--tone")).toBe("var(--warn)");
    expect(lastValue(items, ".pop.confirm-card.tone-neutral", "--tone")).toBe("var(--faint)");
    expect(lastValue(items, ".pop.confirm-card .confirm-dot::after", "background")).toBe("var(--tone, var(--warn))");
    expect(lastValue(items, ".pop.confirm-card .confirm-title", "font-weight")).toBe("600");
    expect(lastValue(items, ".pop.confirm-card .confirm-body", "color")).toBe("var(--muted)");
    expect(lastValue(items, ".pop.confirm-card .confirm-body", "font-size")).toBe("var(--t-sm)");
  });

  it("CONFIRM-CSS-03: the arrow shows above and below the anchor and follows --pop-anchor-x", () => {
    const items = topItems();
    const left = lastValue(items, '.pop.confirm-card[data-side="bottom"]::before', "left") ?? "";

    expect(left).toContain("var(--pop-anchor-x");
    expect(lastValue(items, '.pop.confirm-card[data-side="top"]::before', "left")).toBe(left);
    expect(lastValue(items, '.pop.confirm-card[data-side="bottom"]::before', "transform")).toBe("rotate(45deg)");
    expect(lastValue(items, '.pop.confirm-card[data-side="top"]::before', "transform")).toBe("rotate(225deg)");
  });
});
