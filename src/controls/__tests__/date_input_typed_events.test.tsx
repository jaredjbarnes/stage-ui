// @vitest-environment happy-dom
import { act, useState } from "react";
import { afterEach, describe, expect, it } from "vitest";
import type { DayTextOutcome } from "../../date/day_text";
import type { IsoDay } from "../../date/iso_day";
import { OverlayContext } from "../../overlay/overlay_context";
import { OverlayStack } from "../../overlay/overlay_stack";
import { click, focusOn, key, mount, one, portal, unmountAll } from "../../testing/dom_mount";
import { drawnFragment, mountRedrawable, typeInto, unmountRedrawable } from "../../testing/dom_redraw";
import { fixedToday } from "../../time/fixed_today";
import { Button } from "../button";
import { DateInput } from "../date_input";
import { FieldRow } from "../field_row";

// (design system 0.3.0) DateInput: the typed day and the year select, with the fixed day
// 2026-12-27. Each onChange and onTyped records into an array. Nothing waits on time. A day cell is
// found by its aria-label (formatDayLong).

afterEach(() => {
  unmountAll();
  unmountRedrawable();
});

const TODAY = fixedToday("2026-12-27");

interface BirthRowProps {
  value: IsoDay | null;
  typed?: boolean;
  disabled?: boolean;
  error?: string;
  autoComplete?: string;
  onChange?: (day: IsoDay | null) => void;
  onTyped?: (outcome: DayTextOutcome) => void;
}

function BirthRow({ value, typed, disabled, error, autoComplete, onChange, onTyped }: BirthRowProps) {
  return (
    <OverlayContext.Provider value={new OverlayStack()}>
      <FieldRow label="Birth date" disabled={disabled} error={error}>
        {(id, describedBy) => (
          <DateInput
            id={id}
            describedBy={describedBy}
            value={value}
            typed={typed}
            autoComplete={autoComplete}
            today={TODAY}
            onChange={onChange ?? (() => {})}
            onTyped={onTyped}
          />
        )}
      </FieldRow>
    </OverlayContext.Provider>
  );
}

// A typed row whose onChange records the day and draws it as the new value, as an app does.
function KeptBirthRow({ changes }: { changes: (IsoDay | null)[] }) {
  const [value, setValue] = useState<IsoDay | null>(null);

  return (
    <BirthRow
      value={value}
      typed
      onChange={(day) => {
        changes.push(day);
        setValue(day);
      }}
    />
  );
}

function calendar(): HTMLElement | null {
  return portal()?.querySelector<HTMLElement>('[role="dialog"][aria-label="Choose a date"]') ?? null;
}

function chooseYear(select: HTMLSelectElement, year: number): void {
  const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value")?.set;

  if (setter == null) throw new Error("no native value setter");
  act(() => {
    setter.call(select, String(year));
    select.dispatchEvent(new Event("change", { bubbles: true }));
  });
}

describe("DateInput: typed day and year select (design system 0.3.0)", () => {
  it("DS-DATE-19: typed field: Enter and blur commit, a keystroke does not", () => {
    const changes: (IsoDay | null)[] = [];
    const outcomes: DayTextOutcome[] = [];
    const container = mount(
      <>
        <BirthRow
          value={null}
          typed
          onChange={(day) => changes.push(day)}
          onTyped={(outcome) => outcomes.push(outcome)}
        />
        <Button label="Save" onClick={() => {}} />
      </>
    );
    const input = one<HTMLInputElement>(container, "input");
    const save = one<HTMLButtonElement>(container, "button:not(.dcal)");

    focusOn(input);
    typeInto(input, "12/27/2026");
    const afterInput = { changes: [...changes], outcomes: [...outcomes] };

    key(input, "Enter");
    const afterEnter = { changes: [...changes], outcomes: [...outcomes] };

    typeInto(input, "02/30/2026");
    focusOn(save);

    expect(afterInput).toEqual({ changes: [], outcomes: [] });
    expect(afterEnter).toEqual({ changes: ["2026-12-27"], outcomes: [{ kind: "day", day: "2026-12-27" }] });
    expect(changes).toEqual(["2026-12-27"]);
    expect(outcomes).toEqual([
      { kind: "day", day: "2026-12-27" },
      { kind: "refused", reason: "no_such_day", text: "02/30/2026" },
    ]);
    expect(input.value).toBe("02/30/2026");
  });

  it("DS-DATE-20: a new value prop replaces the text", () => {
    const { container, redraw } = mountRedrawable(<BirthRow value="2026-12-27" typed />);
    const input = one<HTMLInputElement>(container, "input");
    const before = input.value;

    redraw(<BirthRow value="2001-04-02" typed />);

    expect(before).toBe("12/27/2026");
    expect(input.value).toBe("04/02/2001");
  });

  it("DS-DATE-21: typed markup, and the 0.2.0 markup without typed", () => {
    const typed = drawnFragment(<BirthRow value={null} typed autoComplete="bday" />);
    const off = drawnFragment(<BirthRow value={null} typed autoComplete="bday" disabled />);
    const bad = drawnFragment(<BirthRow value={null} typed autoComplete="bday" error="x" />);
    const plain = drawnFragment(<BirthRow value={null} />);
    const input = one<HTMLInputElement>(typed, "input");
    const label = one<HTMLLabelElement>(typed, "label");
    const calendarButton = one<HTMLButtonElement>(typed, "button.dcal");

    expect(input.id).toBe(label.getAttribute("for"));
    expect(input.getAttribute("type")).toBe("text");
    expect(input.getAttribute("placeholder")).toBe("MM/DD/YYYY");
    expect(input.getAttribute("autocomplete")).toBe("bday");
    expect(input.compareDocumentPosition(calendarButton) & Node.DOCUMENT_POSITION_FOLLOWING).not.toBe(0);
    expect(calendarButton.getAttribute("aria-label")).toBe("Choose a date");
    expect(calendarButton.getAttribute("aria-haspopup")).toBe("dialog");
    expect(one<HTMLInputElement>(off, "input").hasAttribute("disabled")).toBe(true);
    expect(one<HTMLButtonElement>(off, "button.dcal").hasAttribute("disabled")).toBe(true);
    expect(one<HTMLInputElement>(bad, "input").getAttribute("aria-invalid")).toBe("true");
    expect(plain.querySelector("input")).toBeNull();
    expect(one<HTMLButtonElement>(plain, "button.dval").id).toBe(one(plain, "label").getAttribute("for"));
  });

  it("DS-DATE-22: the year select in the open calendar", () => {
    const container = mount(<BirthRow value={null} />);

    click(one<HTMLButtonElement>(container, "button.dval"));
    const box = calendar();

    if (box == null) throw new Error("the calendar did not open");
    const select = one<HTMLSelectElement>(box, "select.cal-year");
    const before = {
      options: select.options.length,
      selected: select.value,
      title: one(box, ".cal-title").textContent,
    };

    focusOn(select);
    chooseYear(select, 2001);

    expect(before).toEqual({ options: 141, selected: "2026", title: "December" });
    expect(one(box, '[role="grid"]').getAttribute("aria-label")).toBe("December 2001");
    expect(select.value).toBe("2001");
    expect(document.activeElement).toBe(select);
  });

  it("DS-DATE-23: a calendar pick in a typed field", () => {
    const changes: (IsoDay | null)[] = [];
    const container = mount(<KeptBirthRow changes={changes} />);
    const calendarButton = one<HTMLButtonElement>(container, "button.dcal");

    click(calendarButton);
    click(one<HTMLButtonElement>(calendar() ?? document, '[role="grid"] button[aria-label="Tuesday, December 15, 2026"]'));

    expect(changes).toEqual(["2026-12-15"]);
    expect(calendar()).toBeNull();
    expect(one<HTMLInputElement>(container, "input").value).toBe("12/15/2026");
    expect(document.activeElement).toBe(calendarButton);
  });
});
