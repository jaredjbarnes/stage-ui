// @vitest-environment happy-dom
import { afterEach, describe, expect, it } from "vitest";
import { click, mount, one, portal, unmountAll } from "../../testing/dom_mount";
import { OverlayContext } from "../../overlay/overlay_context";
import { OverlayStack } from "../../overlay/overlay_stack";
import { fixedToday } from "../../time/fixed_today";
import { DateInput } from "../date_input";
import { FieldRow } from "../field_row";

// (stage-ui 0.4.0, rev 6, YEAR) The year select of the calendar: the header, drawn open in happy-dom.
// (C-UI040-03) The CSS half is in calendar_year_css.test.ts: happy-dom does not read css/*.css.
// Nothing waits on time.

afterEach(unmountAll);

// The d of the path of the "down" icon (Icon down).
const DOWN_PATH = "M6 9l6 6 6-6";

describe("The year select of the calendar (stage-ui 0.4.0)", () => {
  it("STAGE-YEAR-01: the header has the year box with the select and the down icon", () => {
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
    expect(yearbox?.tagName).toBe("SPAN");
    expect(yearbox?.querySelector("select.cal-year")).not.toBeNull();
    expect(yearbox?.querySelector("svg path")?.getAttribute("d")).toBe(DOWN_PATH);
  });
});
