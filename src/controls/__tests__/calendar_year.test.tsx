// @vitest-environment happy-dom
import { afterEach, describe, expect, it } from "vitest";
import { lastValue, topItems } from "../../testing/css_items";
import { click, mount, one, portal, unmountAll } from "../../testing/dom_mount";
import { OverlayContext } from "../../overlay/overlay_context";
import { OverlayStack } from "../../overlay/overlay_stack";
import { fixedToday } from "../../time/fixed_today";
import { DateInput } from "../date_input";
import { FieldRow } from "../field_row";

// (stage-ui 0.4.0, rev 6, YEAR) The year select of the calendar gets the xs select spacing. The CSS
// is read as text; the header is drawn open in happy-dom. Nothing waits on time.

afterEach(unmountAll);

// The d of the path of the "down" icon (Icon down).
const DOWN_PATH = "M6 9l6 6 6-6";

describe("The year select of the calendar (stage-ui 0.4.0)", () => {
  it("STAGE-YEAR-01: the year select has the xs select spacing", () => {
    const top = topItems();
    const container = mount(
      <OverlayContext.Provider value={new OverlayStack()}>
        <FieldRow label="Birth date">
          {(id, describedBy) => (
            <DateInput
              id={id}
              describedBy={describedBy}
              value={null}
              today={fixedToday("2026-12-27")}
              onChange={() => {}}
            />
          )}
        </FieldRow>
      </OverlayContext.Provider>
    );

    click(one<HTMLButtonElement>(container, "button.dval"));
    const box = portal();

    if (box == null) throw new Error("the calendar did not open");
    const yearbox = box.querySelector(".cal-yearbox");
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
    expect(yearbox?.tagName).toBe("SPAN");
    expect(yearbox?.querySelector("select.cal-year")).not.toBeNull();
    expect(yearbox?.querySelector("svg path")?.getAttribute("d")).toBe(DOWN_PATH);
  });
});
