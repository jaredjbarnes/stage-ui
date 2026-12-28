// @vitest-environment happy-dom
import { afterEach, describe, expect, it } from "vitest";
import type { IsoDay } from "../../date/iso_day";
import { OverlayContext } from "../../overlay/overlay_context";
import { OverlayStack } from "../../overlay/overlay_stack";
import { click, key, mount, one, portal, unmountAll } from "../../testing/dom_mount";
import { fixedToday } from "../../time/fixed_today";
import { DateInput } from "../date_input";
import { FieldRow } from "../field_row";

// (design system 0.2.0, DS-G) DateInput in happy-dom, with the fixed day 2026-12-27. Each onChange
// records its day. Nothing waits on time. A day cell is found by its aria-label (formatDayLong).

afterEach(unmountAll);

interface StartsOnProps {
  value: IsoDay | null;
  changes: (IsoDay | null)[];
  max?: IsoDay;
  clearable?: boolean;
}

function startsOn({ value, changes, max, clearable }: StartsOnProps): HTMLElement {
  return mount(
    <OverlayContext.Provider value={new OverlayStack()}>
      <FieldRow label="Starts on">
        {(id, describedBy) => (
          <DateInput
            id={id}
            describedBy={describedBy}
            value={value}
            max={max}
            clearable={clearable}
            today={fixedToday("2026-12-27")}
            onChange={(day) => changes.push(day)}
          />
        )}
      </FieldRow>
    </OverlayContext.Provider>
  );
}

function calendar(): HTMLElement | null {
  return portal()?.querySelector<HTMLElement>('[role="dialog"][aria-label="Choose a date"]') ?? null;
}

function dayButton(label: string): HTMLButtonElement {
  return one<HTMLButtonElement>(calendar() ?? document, `[role="grid"] button[aria-label="${label}"]`);
}

// (DS-G ruling 1) An attribute of the gridcell <td> of a day button. The day state (aria-selected,
// aria-current, aria-disabled) is on the gridcell; the roving tabindex and the focus are on the button.
function cellAttr(button: HTMLElement, name: string): string | null {
  const cell = button.closest("td");

  return cell?.getAttribute("role") === "gridcell" ? cell.getAttribute(name) : null;
}

describe("DateInput (DS-G)", () => {
  it("DS-DATE-10: open, pick, and the focus comes back", () => {
    const changes: (IsoDay | null)[] = [];
    const container = startsOn({ value: "2026-12-27", changes });
    const field = one<HTMLButtonElement>(container, "button");

    click(field);
    const box = calendar();
    const days = [...(box?.querySelectorAll<HTMLButtonElement>('[role="grid"] button') ?? [])];
    const today = dayButton("Sunday, December 27, 2026");
    const roving = days.filter((day) => day.getAttribute("tabindex") === "0");
    const opened = {
      days: days.length,
      roving: roving.length === 1 && roving[0] === today,
      focused: document.activeElement === today,
      selected: cellAttr(today, "aria-selected"),
      current: cellAttr(today, "aria-current"),
    };

    click(dayButton("Wednesday, December 30, 2026"));

    expect(box).not.toBeNull();
    expect(opened).toEqual({ days: 42, roving: true, focused: true, selected: "true", current: "date" });
    expect(changes).toEqual(["2026-12-30"]);
    expect(calendar()).toBeNull();
    expect(document.activeElement).toBe(field);
  });

  it("DS-DATE-11: Escape closes with no pick", () => {
    const changes: (IsoDay | null)[] = [];
    const container = startsOn({ value: "2026-12-27", changes });
    const field = one<HTMLButtonElement>(container, "button");

    click(field);
    key(document.activeElement ?? field, "ArrowRight");
    key(document.activeElement ?? field, "Escape");

    expect(changes).toEqual([]);
    expect(calendar()).toBeNull();
    expect(document.activeElement).toBe(field);
  });

  it("DS-DATE-12: a day outside the limits cannot be picked", () => {
    const changes: (IsoDay | null)[] = [];
    const container = startsOn({ value: "2026-12-27", changes, max: "2026-12-31" });

    click(one<HTMLButtonElement>(container, "button"));
    const late = dayButton("Saturday, January 2, 2027");

    click(late);

    expect(cellAttr(late, "aria-disabled")).toBe("true");
    expect(late.hasAttribute("disabled")).toBe(false);
    expect(changes).toEqual([]);
    expect(calendar()).not.toBeNull();
  });

  it("DS-DATE-13: Clear empties the field", () => {
    const changes: (IsoDay | null)[] = [];
    const container = startsOn({ value: "2026-12-27", changes, clearable: true });

    click(one<HTMLButtonElement>(container, "button"));
    const clear = [...(calendar()?.querySelectorAll<HTMLButtonElement>("button") ?? [])].find(
      (button) => button.textContent?.trim() === "Clear"
    );

    if (clear == null) throw new Error("no Clear button");
    click(clear);

    expect(changes).toEqual([null]);
    expect(calendar()).toBeNull();
  });
});
