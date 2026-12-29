import { describe, expect, it } from "vitest";
import { declarationOf, lastValue, reducedItems, topItems } from "../../testing/css_items";

// (stage-ui 0.4.0, rev 6, TOGGLE) The look of Switch and ToggleGroup, read as text from
// css/base.css. Node, no DOM.

// A selector of the on state: the checked input before the track.
const isOn = (selector: string) => selector.includes(":checked") || selector.includes('[aria-checked="true"]');
const isRtl = (selector: string) => selector.includes("rtl") || selector.includes(":dir(");

// The last value of a declaration in the top-level items that `pick` keeps, in file order.
function valueWhere(pick: (selector: string) => boolean, name: string): string | null {
  let found: string | null = null;

  for (const { selector, body } of topItems()) {
    if (pick(selector)) found = declarationOf(body, name) ?? found;
  }

  return found;
}

const endsWith = (selector: string, part: string) => new RegExp(`${part.replace(/\./g, "\\.")}$`).test(selector);

// The last value of a declaration of the knob rule (".knob" or ".sw .knob").
const knob = (name: string) => lastValue(topItems(), ".knob", name) ?? lastValue(topItems(), ".sw .knob", name);

describe("The look of the toggles (stage-ui 0.4.0)", () => {
  it("STAGE-SWITCH-03: the look and the motion", () => {
    const top = topItems();
    const onTrack = (s: string) => isOn(s) && !isRtl(s) && endsWith(s, ".sw");
    const onKnob = (s: string) => isOn(s) && !isRtl(s) && endsWith(s, ".knob");
    const reducedKnob = reducedItems().filter(({ selector }) => endsWith(selector, ".knob"));

    expect({
      width: lastValue(top, ".sw", "width"),
      height: lastValue(top, ".sw", "height"),
      radius: lastValue(top, ".sw", "border-radius"),
      fill: lastValue(top, ".sw", "background"),
      border: lastValue(top, ".sw", "border"),
      onFill: valueWhere(onTrack, "background"),
    }).toEqual({
      width: "40px",
      height: "24px",
      radius: "12px",
      fill: "var(--raise2)",
      border: "1px solid var(--line2)",
      onFill: "var(--p)",
    });
    expect({
      width: knob("width"),
      height: knob("height"),
      fill: knob("background"),
      onFill: valueWhere(onKnob, "background"),
      onMove: valueWhere(onKnob, "transform"),
    }).toEqual({
      width: "18px",
      height: "18px",
      fill: "var(--muted)",
      onFill: "var(--onp)",
      onMove: "translateX(16px)",
    });
    expect(knob("transition") ?? "").toMatch(/transform 0\.16s/);
    expect(reducedKnob.map(({ body }) => declarationOf(body, "transition"))).toContain("none");
  });

  it("STAGE-TOGGRP-04: not a Segmented track", () => {
    const top = topItems();

    expect({
      display: lastValue(top, ".tgroup", "display"),
      gap: lastValue(top, ".tgroup", "gap"),
      background: lastValue(top, ".tgroup", "background"),
      border: lastValue(top, ".tgroup", "border"),
    }).toEqual({ display: "inline-flex", gap: "6px", background: null, border: null });
  });
});
