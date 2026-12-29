// @vitest-environment happy-dom
import { act } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { Switch } from "../../controls/switch";
import { Tick } from "../../controls/tick";
import { mount, one, unmountAll } from "../../testing/dom_mount";
import { trackFocusRing } from "../focus_ring_tracker";

// (stage-ui 0.4.0, fix batch, RING, D17) The sticky focus ring, in happy-dom. The test drives
// keydown, pointerdown, pointerup and focus moves, and records data-focus-ring on the ring hosts.
// Nothing waits on time.

const stops: (() => void)[] = [];

afterEach(() => {
  for (const stop of stops.splice(0)) stop();
  unmountAll();
});

function keyDown(name: string): void {
  act(() => {
    document.body.dispatchEvent(new KeyboardEvent("keydown", { key: name, bubbles: true }));
  });
}

function press(target: Element): void {
  act(() => {
    target.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, button: 0, pointerType: "mouse" }));
    target.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, button: 0, pointerType: "mouse" }));
  });
}

function focusOn(target: HTMLElement): void {
  act(() => target.focus());
}

function rows() {
  const container = mount(
    <div>
      <Switch label="Show retired" on={false} onToggle={() => {}} />
      <Tick label="Mute" checked={false} onToggle={() => {}} />
    </div>
  );

  return {
    switchHost: one(container, "label.fr.switch"),
    switchInput: one<HTMLInputElement>(container, 'input[role="switch"]'),
    tickHost: one(container, "label.fr.tick"),
    tickInput: one<HTMLInputElement>(container, "label.fr.tick input"),
  };
}

const marked = (host: Element) => host.hasAttribute("data-focus-ring");

describe("The sticky focus ring (stage-ui 0.4.0, fix batch)", () => {
  it("STAGE-RING-02: a press inside a ringed control keeps the ring", () => {
    stops.push(trackFocusRing(document));
    const { switchHost, switchInput, tickHost, tickInput } = rows();
    const seen: string[] = [];
    const note = (step: string) => seen.push(`${step}: switch ${marked(switchHost)}, tick ${marked(tickHost)}`);

    keyDown("Tab");
    focusOn(switchInput);
    note("tab");
    press(switchInput);
    note("press");
    act(() => {
      tickInput.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, button: 0, pointerType: "mouse" }));
    });
    focusOn(tickInput);
    note("pointer focus");
    keyDown("Tab");
    focusOn(switchInput);
    note("tab back");

    expect(seen).toEqual([
      "tab: switch true, tick false",
      "press: switch true, tick false",
      "pointer focus: switch false, tick false",
      "tab back: switch true, tick false",
    ]);
  });

  it("STAGE-RING-03: the tracker stops clean", () => {
    const stop = trackFocusRing(document);
    const { switchHost, switchInput, tickInput } = rows();

    keyDown("Tab");
    focusOn(switchInput);
    const before = marked(switchHost);

    stop();
    keyDown("Tab");
    focusOn(tickInput);

    expect(before).toBe(true);
    expect(document.querySelectorAll("[data-focus-ring]").length).toBe(0);
  });
});
