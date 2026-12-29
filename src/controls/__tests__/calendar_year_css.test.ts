import { describe, expect, it } from "vitest";
import { lastValue, topItems } from "../../testing/css_items";

// (stage-ui 0.4.0, rev 6, YEAR) The year select of the calendar gets the xs select spacing, read as
// text from css/base.css. Node, no DOM (C-UI040-03: happy-dom does not read the CSS files). The
// header half is in calendar_year.test.tsx.

describe("The year select of the calendar — CSS (stage-ui 0.4.0)", () => {
  it("STAGE-YEAR-01: the year select has the xs select spacing", () => {
    const top = topItems();
    const svgRule = (name: string) =>
      lastValue(top, ".cal-yearbox svg", name) ?? lastValue(top, ".cal-yearbox > svg", name);

    expect({
      appearance: lastValue(top, ".cal-year", "appearance"),
      height: lastValue(top, ".cal-year", "height"),
      radius: lastValue(top, ".cal-year", "border-radius"),
      padding: lastValue(top, ".cal-year", "padding"),
    }).toEqual({
      appearance: "none",
      height: "var(--h-xs)",
      radius: "var(--ctl-r-xs)",
      padding: "0 calc(20px + var(--ctl-px-xs)) 0 var(--ctl-px-xs)",
    });
    expect({
      position: svgRule("position"),
      right: svgRule("right"),
      events: svgRule("pointer-events"),
    }).toEqual({ position: "absolute", right: "var(--ctl-px-xs)", events: "none" });
  });
});
