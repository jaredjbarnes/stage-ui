// @vitest-environment happy-dom
import { act, useState } from "react";
import { afterEach, describe, expect, it } from "vitest";
import type { IsoTime } from "../../clock/iso_time";
import type { TimeTextOutcome } from "../../clock/time_text";
import { OverlayContext } from "../../overlay/overlay_context";
import { OverlayStack } from "../../overlay/overlay_stack";
import { click, key, mount, one, unmountAll } from "../../testing/dom_mount";
import { typeInto } from "../../testing/dom_redraw";
import { BareField } from "../bare_field";
import { FieldRow } from "../field_row";
import { TimeInput } from "../time_input";

// (stage-ui 0.4.0, rev 8b, TIME) TimeInput in happy-dom: the markup, a typed commit, the list by
// keyboard and the 24-hour cycle. Each onChange and onTyped records into an array. TimeInput reads
// no clock. Nothing waits on time. The list keys go to the element that has the focus.

// STAGE-TIME-10 is retired (build review, C-UI040-R3): the popup is a dialog, so the clock button has
// aria-haspopup "dialog". STAGE-TIME-15 replaces it.

afterEach(unmountAll);

const none = () => {};

interface StartRowProps {
  value: IsoTime | null;
  step?: number;
  hourCycle?: 12 | 24;
  changes?: (IsoTime | null)[];
  typed?: TimeTextOutcome[];
}

// A row "Start" whose onChange records the time and draws it as the new value, as an app does.
function StartRow({ value, step, hourCycle, changes, typed }: StartRowProps) {
  const [time, setTime] = useState(value);

  return (
    <OverlayContext.Provider value={new OverlayStack()}>
      <FieldRow label="Start">
        {(id, describedBy) => (
          <TimeInput
            id={id}
            describedBy={describedBy}
            value={time}
            step={step}
            hourCycle={hourCycle}
            onChange={(next) => {
              changes?.push(next);
              setTime(next);
            }}
            onTyped={(outcome) => typed?.push(outcome)}
          />
        )}
      </FieldRow>
    </OverlayContext.Provider>
  );
}

const listbox = () => document.querySelector<HTMLElement>('[role="listbox"]');

// The text of the option that aria-activedescendant names, and its aria-selected.
function activeOf(list: HTMLElement | null) {
  const id = list?.getAttribute("aria-activedescendant") ?? null;
  const option = id == null ? null : document.getElementById(id);

  return { text: option?.textContent ?? null, selected: option?.getAttribute("aria-selected") ?? null };
}

describe("TimeInput (stage-ui 0.4.0)", () => {

  it("STAGE-TIME-11: typing commits one time", () => {
    const changes: (IsoTime | null)[] = [];
    const typed: TimeTextOutcome[] = [];
    const container = mount(<StartRow value="09:30" changes={changes} typed={typed} />);
    const input = one<HTMLInputElement>(container, "input.dval-in");

    act(() => input.focus());
    typeInto(input, "930p");
    key(input, "Enter");
    // Tab: the focus leaves the text box after a commit, with no new keystroke.
    key(input, "Tab");
    act(() => input.blur());

    expect(typed).toEqual([{ kind: "time", time: "21:30" }]);
    expect(changes).toEqual(["21:30"]);
    expect(input.value).toBe("9:30 PM");
  });

  it("STAGE-TIME-12: the list by keyboard", () => {
    const changes: (IsoTime | null)[] = [];
    const container = mount(<StartRow value="09:30" step={30} changes={changes} />);
    const input = one<HTMLInputElement>(container, "input.dval-in");

    act(() => input.focus());
    key(input, "ArrowDown");
    const opened = activeOf(listbox());

    key(document.activeElement ?? input, "ArrowDown");
    const moved = activeOf(listbox());

    key(document.activeElement ?? input, "Enter");

    expect(opened).toEqual({ text: "9:30 AM", selected: "true" });
    expect(moved.text).toBe("10:00 AM");
    expect(changes).toEqual(["10:00"]);
    expect(listbox()).toBeNull();
    expect(document.activeElement).toBe(input);
  });

  it("STAGE-TIME-13: the 24-hour cycle", () => {
    const container = mount(<StartRow value="21:30" hourCycle={24} />);
    const input = one<HTMLInputElement>(container, "input.dval-in");

    click(one<HTMLButtonElement>(container, "button.dcal"));
    const options = [...(listbox()?.querySelectorAll('[role="option"]') ?? [])].map((option) => option.textContent);

    expect(input.value).toBe("21:30");
    expect(input.getAttribute("placeholder")).toBe("HH:MM");
    expect([options[0], options.at(-1)]).toEqual(["00:00", "23:45"]);
  });

  it("STAGE-TIME-15: the markup in a row and alone (popup is a dialog)", () => {
    const container = mount(
      <OverlayContext.Provider value={new OverlayStack()}>
        <div id="row">
          <FieldRow label="Start">
            {(id, describedBy) => <TimeInput id={id} describedBy={describedBy} value="09:30" onChange={none} />}
          </FieldRow>
        </div>
        <div id="bare">
          <BareField label="Start" size="sm">
            {(id, describedBy) => <TimeInput id={id} describedBy={describedBy} value={null} onChange={none} />}
          </BareField>
        </div>
      </OverlayContext.Provider>
    );
    const partsOf = (holder: string) => {
      const scope = one(container, `#${holder}`);
      const input = scope.querySelector<HTMLInputElement>("input.dval-in");
      const button = scope.querySelector("button.dcal");

      return {
        type: input?.getAttribute("type") ?? null,
        value: input?.value ?? null,
        placeholder: input?.getAttribute("placeholder") ?? null,
        label: button?.getAttribute("aria-label") ?? null,
        popup: button?.getAttribute("aria-haspopup") ?? null,
      };
    };
    const row = partsOf("row");
    const bare = partsOf("bare");

    click(one<HTMLButtonElement>(one(container, "#row"), "button.dcal"));
    const list = listbox();
    const dialog = list?.closest('[role="dialog"]') ?? null;

    expect(row).toMatchObject({ type: "text", value: "9:30 AM", label: "Choose a time", popup: "dialog" });
    expect(bare).toEqual({
      type: "text",
      value: "",
      placeholder: "h:mm AM",
      label: "Choose a time",
      popup: "dialog",
    });
    expect(container.querySelector('input[type="time"]')).toBeNull();
    expect(dialog).not.toBeNull();
    expect(dialog?.getAttribute("aria-label")).toBe("Choose a time");
  });
});
