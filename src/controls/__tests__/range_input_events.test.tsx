// @vitest-environment happy-dom
import { act, type ReactElement, useState } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { OverlayContext } from "../../overlay/overlay_context";
import { OverlayStack } from "../../overlay/overlay_stack";
import { mount, one, unmountAll } from "../../testing/dom_mount";
import { BareField } from "../bare_field";
import { FieldRow } from "../field_row";
import { RangeInput } from "../range_input";
import type { SaveState } from "../save_state";

// (stage-ui 0.4.0, rev 10, RANGE, D26) RangeInput in a FieldRow and in a BareField. In happy-dom. Each
// event goes in inside act. Nothing waits on time.
// STAGE-RANGE-13 is retired (D32, BUG-E01: a commit needs a move that started on the range and
// changed the value). STAGE-RANGE-15 replaces it.
// (0.5.3, STAGE-RANGE-AT, CHANGE) A move commits also when the value did not change, and a change
// with no open move (assistive technology) commits. STAGE-RANGE-15 now expects the commits of cases
// 7 and 8. STAGE-RANGE-AT-01 and STAGE-RANGE-AT-02 are the new scenarios.

afterEach(unmountAll);

const overlays = new OverlayStack();
const seconds = (value: number) => `${value.toFixed(1)} s`;

interface Stage {
  seen?: number[];
  disabled?: boolean;
  save?: SaveState;
}

const timeRow = ({ seen = [], disabled, save }: Stage = {}): ReactElement => (
  <OverlayContext.Provider value={overlays}>
    <FieldRow label="Save time" disabled={disabled} save={save}>
      {(id, describedBy) => (
        <RangeInput
          id={id}
          describedBy={describedBy}
          value={1}
          min={0}
          max={5}
          step={0.1}
          format={seconds}
          onChange={(value) => seen.push(value)}
        />
      )}
    </FieldRow>
  </OverlayContext.Provider>
);

// A keydown on a target; true when a handler called preventDefault.
function keyPrevented(target: Element, name: string): boolean {
  let prevented = false;

  act(() => {
    prevented = !target.dispatchEvent(new KeyboardEvent("keydown", { key: name, bubbles: true, cancelable: true }));
  });

  return prevented;
}

// One input event with a new value, as a drag gives it (through the native setter, so React sees it).
function dragTo(input: HTMLInputElement, value: string): void {
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;

  act(() => {
    setter?.call(input, value);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
}

// (0.5.3, STAGE-RANGE-AT) A host that keeps the value. Each onChange and onCommit records into
// one array as "<name> change <value>" or "<name> commit <value>", so a test asserts the order.
function VolumeHost({ seen, name, start, save }: { seen: string[]; name: string; start: number; save?: SaveState }) {
  const [value, setValue] = useState(start);

  return (
    <OverlayContext.Provider value={overlays}>
      <FieldRow label="Volume" save={save}>
        {(id, describedBy) => (
          <RangeInput
            id={id}
            describedBy={describedBy}
            value={value}
            min={0}
            max={5}
            step={0.1}
            onChange={(next) => {
              seen.push(`${name} change ${next}`);
              setValue(next);
            }}
            onCommit={(next) => seen.push(`${name} commit ${next}`)}
          />
        )}
      </FieldRow>
    </OverlayContext.Provider>
  );
}

const volumeRow = (seen: string[], name: string, start: number, save?: SaveState): ReactElement => (
  <VolumeHost seen={seen} name={name} start={start} save={save} />
);

function pointer(target: Element, type: string, button = 0): void {
  act(() => {
    target.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, button, pointerId: 1, pointerType: "mouse" }));
  });
}

function key(target: Element, type: "keydown" | "keyup", name: string): void {
  act(() => {
    target.dispatchEvent(new KeyboardEvent(type, { key: name, bubbles: true, cancelable: true }));
  });
}

describe("RangeInput (stage-ui 0.4.0, D26)", () => {
  it("STAGE-RANGE-04: a RangeInput in a FieldRow", () => {
    const container = mount(timeRow());
    const row = one(container, "div.fr");
    const label = one(row, "label");
    const range = one(row, "span.rng");
    const input = one<HTMLInputElement>(range, 'input[type="range"]');
    const output = one(range, "output.rv");

    expect({
      id: input.id === label.getAttribute("for") && input.id !== "",
      min: input.getAttribute("min"),
      max: input.getAttribute("max"),
      step: input.getAttribute("step"),
      value: input.value,
      valueText: input.getAttribute("aria-valuetext"),
      pct: input.style.getPropertyValue("--pct"),
    }).toEqual({ id: true, min: "0", max: "5", step: "0.1", value: "1", valueText: "1.0 s", pct: "20%" });
    expect({ hidden: output.getAttribute("aria-hidden"), text: output.textContent }).toEqual({
      hidden: "true",
      text: "1.0 s",
    });
    expect([...range.classList].filter((name) => name.startsWith("ring-"))).toEqual([]);
    expect(row.classList.contains("ring-in-within")).toBe(true);
    expect(range.style.getPropertyValue("--rv-ch")).toBe("5ch");
  });

  it("STAGE-RANGE-05: keys and drag change the value", () => {
    const seen: number[] = [];
    const input = one<HTMLInputElement>(mount(timeRow({ seen })), 'input[type="range"]');
    const pageUp = keyPrevented(input, "PageUp");
    const end = keyPrevented(input, "End");
    const tab = keyPrevented(input, "Tab");

    dragTo(input, "2.3");

    expect(seen).toEqual([1.5, 5, 2.3]);
    expect({ pageUp, end, tab }).toEqual({ pageUp: true, end: true, tab: false });
  });

  it("STAGE-RANGE-06: a disabled or saving range takes no change", () => {
    const seen: number[] = [];
    const container = mount(
      <>
        <div id="off">{timeRow({ seen, disabled: true })}</div>
        <div id="saving">{timeRow({ seen, save: { kind: "saving" } })}</div>
      </>
    );
    const off = one<HTMLInputElement>(container, '#off input[type="range"]');
    const saving = one<HTMLInputElement>(container, '#saving input[type="range"]');

    for (const input of [off, saving]) {
      keyPrevented(input, "ArrowRight");
      dragTo(input, "2");
    }

    expect(seen).toEqual([]);
    expect(off.disabled).toBe(true);
    expect({
      disabled: saving.disabled,
      busy: saving.getAttribute("aria-busy"),
      ariaDisabled: saving.getAttribute("aria-disabled"),
    }).toEqual({ disabled: false, busy: "true", ariaDisabled: "true" });
  });

  it("STAGE-RANGE-08: a RangeInput in a BareField", () => {
    const container = mount(
      <OverlayContext.Provider value={overlays}>
        <BareField label="Save time" size="sm" save={{ kind: "saved" }}>
          {(id, describedBy) => (
            <RangeInput id={id} describedBy={describedBy} value={1} min={0} max={5} step={0.1} format={seconds} onChange={() => {}} />
          )}
        </BareField>
      </OverlayContext.Provider>
    );
    const root = one(container, "div.bare");
    const label = one(root, "label.sr");
    const input = one<HTMLInputElement>(root, 'input[type="range"]');

    expect(label.textContent).toBe("Save time");
    expect(input.id).toBe(label.getAttribute("for"));
    expect(input.id).not.toBe("");
    expect(root.lastElementChild?.matches("span.smark")).toBe(true);
  });

  it("STAGE-RANGE-15: a commit comes once, at the end of each move", () => {
    const commits: number[] = [];

    // A host that keeps the value: onChange sets it; each onCommit records into one array.
    function VolumeRow({ start, save }: { start: number; save?: SaveState }) {
      const [value, setValue] = useState(start);

      return (
        <OverlayContext.Provider value={overlays}>
          <FieldRow label="Volume" save={save}>
            {(id, describedBy) => (
              <RangeInput
                id={id}
                describedBy={describedBy}
                value={value}
                min={0}
                max={5}
                step={0.1}
                onChange={setValue}
                onCommit={(next) => commits.push(next)}
              />
            )}
          </FieldRow>
        </OverlayContext.Provider>
      );
    }

    const container = mount(
      <>
        <div id="one">
          <VolumeRow start={1} />
        </div>
        <div id="max">
          <VolumeRow start={5} />
        </div>
        <div id="saving">
          <VolumeRow start={1} save={{ kind: "saving" }} />
        </div>
      </>
    );
    const rangeIn = (holder: string) => one<HTMLInputElement>(container, `#${holder} input[type="range"]`);
    const input = rangeIn("one");
    const fire = (target: Element, event: Event) =>
      act(() => {
        target.dispatchEvent(event);
      });
    const keyDown = (target: Element) =>
      fire(target, new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true, cancelable: true }));
    const keyUp = (target: Element) =>
      fire(target, new KeyboardEvent("keyup", { key: "ArrowRight", bubbles: true, cancelable: true }));
    const pointer = (target: Element, type: string, button = 0) =>
      fire(target, new PointerEvent(type, { bubbles: true, cancelable: true, button, pointerId: 1, pointerType: "mouse" }));

    // 1: two key steps and one let-go.
    keyDown(input);
    keyDown(input);
    keyUp(input);
    // 2: a drag and a pointerup.
    pointer(input, "pointerdown");
    dragTo(input, "2.3");
    pointer(input, "pointerup");
    // 3: a drag that the browser cancels.
    pointer(input, "pointerdown");
    dragTo(input, "2.8");
    pointer(input, "pointercancel");
    // 4: a drag that ends with a blur.
    act(() => input.focus());
    pointer(input, "pointerdown");
    dragTo(input, "3.1");
    act(() => input.blur());
    const afterMoves = [...commits];

    // 5: a stray pointerup. 6: a right-click. 7: a press with no change (0.5.3: it commits 3.1).
    pointer(input, "pointerup");
    pointer(input, "pointerdown", 2);
    pointer(input, "pointerup", 2);
    pointer(input, "pointerdown");
    pointer(input, "pointerup");
    // 8: ArrowRight at the max (0.5.3: it commits 5).
    keyDown(rangeIn("max"));
    keyUp(rangeIn("max"));
    // 9: the row saves.
    keyDown(rangeIn("saving"));
    keyUp(rangeIn("saving"));
    pointer(rangeIn("saving"), "pointerdown");
    pointer(rangeIn("saving"), "pointerup");

    expect(afterMoves).toEqual([1.2, 2.3, 2.8, 3.1]);
    expect(commits).toEqual([1.2, 2.3, 2.8, 3.1, 3.1, 5]);
  });

  it("STAGE-RANGE-AT-01: a pointer or key move that ends on its start value commits that value", () => {
    const seen: string[] = [];
    const container = mount(
      <>
        <div id="press">{volumeRow(seen, "press", 1)}</div>
        <div id="back">{volumeRow(seen, "back", 1)}</div>
        <div id="min">{volumeRow(seen, "min", 0)}</div>
      </>
    );
    const rangeIn = (holder: string) => one<HTMLInputElement>(container, `#${holder} input[type="range"]`);

    // A press and a let-go with no drag.
    pointer(rangeIn("press"), "pointerdown");
    pointer(rangeIn("press"), "pointerup");
    // One key move that goes up one step and back.
    key(rangeIn("back"), "keydown", "ArrowRight");
    key(rangeIn("back"), "keydown", "ArrowLeft");
    key(rangeIn("back"), "keyup", "ArrowLeft");
    // Home at the min.
    key(rangeIn("min"), "keydown", "Home");
    key(rangeIn("min"), "keyup", "Home");

    expect(seen).toEqual(["press commit 1", "back change 1.1", "back change 1", "back commit 1", "min commit 0"]);
  });

  it("STAGE-RANGE-AT-02: a change with no open move calls onChange, then onCommit with the snapped value", () => {
    const seen: string[] = [];
    const container = mount(
      <>
        <div id="at">{volumeRow(seen, "at", 1)}</div>
        <div id="drag">{volumeRow(seen, "drag", 1)}</div>
        <div id="saving">{volumeRow(seen, "saving", 1, { kind: "saving" })}</div>
      </>
    );
    const rangeIn = (holder: string) => one<HTMLInputElement>(container, `#${holder} input[type="range"]`);

    // Assistive technology sets the value: no pointer, no key.
    dragTo(rangeIn("at"), "2.34");
    // A drag inside an open move: the commit waits for the let-go.
    pointer(rangeIn("drag"), "pointerdown");
    dragTo(rangeIn("drag"), "2.5");
    seen.push("let go");
    pointer(rangeIn("drag"), "pointerup");
    // The row saves: the lock drops the change and the commit.
    dragTo(rangeIn("saving"), "3");
    // A later point: a second change with no open move records, so the change above had its chance.
    dragTo(rangeIn("at"), "4");

    expect(seen).toEqual([
      "at change 2.3",
      "at commit 2.3",
      "drag change 2.5",
      "let go",
      "drag commit 2.5",
      "at change 4",
      "at commit 4",
    ]);
  });
});
