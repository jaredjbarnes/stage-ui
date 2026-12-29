// @vitest-environment happy-dom
import { act, type ReactElement } from "react";
import { afterEach, describe, expect, it } from "vitest";
import type { IsoTime } from "../../clock/iso_time";
import type { IsoDay } from "../../date/iso_day";
import { OverlayContext } from "../../overlay/overlay_context";
import { OverlayStack } from "../../overlay/overlay_stack";
import { click, key, mount, one, portal, unmountAll } from "../../testing/dom_mount";
import { mountRedrawable, unmountRedrawable } from "../../testing/dom_redraw";
import { fixedToday } from "../../time/fixed_today";
import { DateInput } from "../date_input";
import { FieldRow } from "../field_row";
import type { SaveState } from "../save_state";
import { Segmented } from "../segmented";
import { TimeInput } from "../time_input";
import { ToggleGroup } from "../toggle_group";

// (stage-ui 0.4.0, review part d, BUG-D01 and BUG-D02, D29) The save lock (D25) also covers the
// open time list, the calendar, ToggleGroup and Segmented. Each onChange records into an array. In
// happy-dom, with the fixed day 2026-12-27. Nothing waits on time.

afterEach(() => {
  unmountAll();
  unmountRedrawable();
});

const overlays = new OverlayStack();
const SAVING: SaveState = { kind: "saving" };
const IDLE: SaveState = { kind: "idle" };
const inOverlay = (element: ReactElement) => <OverlayContext.Provider value={overlays}>{element}</OverlayContext.Provider>;

const listbox = () => document.querySelector<HTMLElement>('[role="listbox"]');
const calendar = () => portal()?.querySelector<HTMLElement>('[role="dialog"][aria-label="Choose a date"]') ?? null;

describe("The save lock of pickers and toggles (stage-ui 0.4.0, D29)", () => {
  it("STAGE-SAVE-38: the open time list takes no pick while saving", () => {
    const changes: (IsoTime | null)[] = [];
    const startRow = (save: SaveState) =>
      inOverlay(
        <FieldRow label="Start" save={save}>
          {(id, describedBy) => (
            <TimeInput id={id} describedBy={describedBy} value="09:00" onChange={(time) => changes.push(time)} />
          )}
        </FieldRow>
      );
    const { container, redraw } = mountRedrawable(startRow(IDLE));
    const input = one<HTMLInputElement>(container, "input.dval-in");

    act(() => input.focus());
    key(input, "ArrowDown");
    redraw(startRow(SAVING));
    const list = listbox();
    const ten = [...(list?.querySelectorAll<HTMLElement>('[role="option"]') ?? [])].find((option) =>
      option.textContent?.startsWith("10:00")
    );

    expect(list).not.toBeNull();
    expect(ten).toBeDefined();
    click(ten as HTMLElement);
    key(list as HTMLElement, "ArrowDown");
    key(list as HTMLElement, "Enter");
    key(listbox() ?? (list as HTMLElement), "Escape");

    expect(changes).toEqual([]);
    expect(listbox()).toBeNull();
  });

  it("STAGE-SAVE-39: the calendar takes no pick while saving", () => {
    const changes: (IsoDay | null)[] = [];
    const dueRow = (save: SaveState) =>
      inOverlay(
        <FieldRow label="Due" save={save}>
          {(id, describedBy) => (
            <DateInput
              id={id}
              describedBy={describedBy}
              value="2026-12-27"
              clearable
              today={fixedToday("2026-12-27")}
              onChange={(day) => changes.push(day)}
            />
          )}
        </FieldRow>
      );
    const { container, redraw } = mountRedrawable(dueRow(IDLE));

    click(one<HTMLButtonElement>(container, "button"));
    redraw(dueRow(SAVING));
    const box = calendar();
    const day = box?.querySelector<HTMLButtonElement>('[role="grid"] button[aria-label="Wednesday, December 30, 2026"]');

    expect(box).not.toBeNull();
    expect(day).not.toBeNull();
    click(day as HTMLButtonElement);
    const clear = [...(calendar()?.querySelectorAll<HTMLButtonElement>("button") ?? [])].find(
      (button) => button.textContent?.trim() === "Clear"
    );

    if (clear != null) click(clear);

    expect(changes).toEqual([]);
    expect(clear).toBeDefined();
  });

  it("STAGE-SAVE-40: a ToggleGroup and a Segmented in a saving row take no change", () => {
    const changes: string[] = [];
    const container = mount(
      inOverlay(
        <>
          <div id="toggle">
            <FieldRow label="Size" save={SAVING}>
              {() => (
                <ToggleGroup
                  mode="single"
                  label="Size"
                  value="a"
                  options={[
                    { key: "a", label: "A" },
                    { key: "b", label: "B" },
                  ]}
                  onChange={(value) => changes.push(`toggle ${value}`)}
                />
              )}
            </FieldRow>
          </div>
          <div id="seg">
            <FieldRow label="View" save={SAVING}>
              {() => (
                <Segmented
                  label="View"
                  value="x"
                  options={[
                    { key: "x", label: "X" },
                    { key: "y", label: "Y" },
                  ]}
                  onChange={(value) => changes.push(`seg ${value}`)}
                />
              )}
            </FieldRow>
          </div>
        </>
      )
    );
    const items = (holder: string, role: string) => [
      ...one(container, `#${holder}`).querySelectorAll<HTMLButtonElement>(`[role="${role}"]`),
    ];
    const [a, b] = items("toggle", "radio");
    const [x, y] = items("seg", "tab");

    click(b as HTMLButtonElement);
    key(a as HTMLButtonElement, "ArrowRight");
    click(y as HTMLButtonElement);
    key(x as HTMLButtonElement, "ArrowRight");

    expect(changes).toEqual([]);
    expect([a, b, x, y].map((item) => ({ ariaDisabled: item?.getAttribute("aria-disabled"), disabled: item?.disabled }))).toEqual(
      [a, b, x, y].map(() => ({ ariaDisabled: "true", disabled: false }))
    );
  });
});
