// @vitest-environment happy-dom
import { act } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { MemoryHistory } from "../../nav/memory_history";
import { DEMO_ROUTES, type DemoRoute } from "../../testing/demo_routes";
import { mount, one, unmountAll } from "../../testing/dom_mount";
import type { PanelEntry } from "../panel_entry";
import { PanelStack } from "../panel_stack";
import { StackPresenter } from "../stack_presenter";

// (0.5.1, BUG-HEADER-SHAKE) PanelStack sets the class "stuck" from StuckHeadPresenter. PanelStack runs
// in happy-dom (the DOM of this repo; the scenario says jsdom) over a StackPresenter with one panel.
// The test sets scrollTop and sends the events inside act. Nothing waits on time.

const made: StackPresenter<DemoRoute>[] = [];

afterEach(() => {
  unmountAll();
  for (const stack of made.splice(0)) stack.dispose();
});

function send(el: HTMLElement, event: Event): void {
  act(() => {
    el.dispatchEvent(event);
  });
}

function scrollTo(el: HTMLElement, top: number): void {
  el.scrollTop = top;
  send(el, new Event("scroll"));
}

function makeStack(): StackPresenter<DemoRoute> {
  const stack = new StackPresenter<DemoRoute>({
    history: new MemoryHistory("#/"),
    codec: DEMO_ROUTES,
    createPanel: () => ({ dispose: () => {} }),
    schedule: () => () => {},
  });

  made.push(stack);

  return stack;
}

// Mounts a PanelStack with one tall panel that holds a text field. Gives the panel element.
function mountPanel(stack: StackPresenter<DemoRoute>): HTMLElement {
  const container = mount(
    <PanelStack
      stack={stack}
      render={(entry: PanelEntry<DemoRoute>) => (
        <div style={{ height: "2000px" }}>
          {entry.route.kind}
          <textarea />
        </div>
      )}
    />
  );

  return one(container, "section.panel");
}

// The panel is stuck at scrollTop 0 after a clamp: a keeper write to 30, then the clamp to 0, with
// no reader intent.
function stuckAfterClamp(panel: HTMLElement): void {
  scrollTo(panel, 30);
  scrollTo(panel, 0);
  expect(panel.classList.contains("stuck")).toBe(true);
}

describe("PanelStack and the stuck head (BUG-HEADER-SHAKE)", () => {
  it("STUCK-UI-01: PanelStack sets the class from the rule", () => {
    const stack = new StackPresenter<DemoRoute>({
      history: new MemoryHistory("#/"),
      codec: DEMO_ROUTES,
      createPanel: () => ({ dispose: () => {} }),
      schedule: () => () => {},
    });

    made.push(stack);
    const container = mount(
      <PanelStack
        stack={stack}
        render={(entry: PanelEntry<DemoRoute>) => (
          <div style={{ height: "2000px" }}>{entry.route.kind}</div>
        )}
      />
    );
    const panel = one(container, "section.panel");
    const seen: boolean[] = [];

    scrollTo(panel, 30);
    seen.push(panel.classList.contains("stuck"));
    // A move to the top with no reader intent is the page (a clamp): the head stays stuck.
    scrollTo(panel, 0);
    seen.push(panel.classList.contains("stuck"));
    send(panel, new WheelEvent("wheel", { bubbles: true, deltaY: -30 }));
    scrollTo(panel, 0);
    seen.push(panel.classList.contains("stuck"));

    expect(seen).toEqual([true, true, false]);
  });
  it("STUCK-UI-03: a wheel at top 0 removes the class with no scroll event", () => {
    const panel = mountPanel(makeStack());

    stuckAfterClamp(panel);
    send(panel, new WheelEvent("wheel", { bubbles: true, deltaY: -30 }));

    expect(panel.classList.contains("stuck")).toBe(false);
  });

  it("STUCK-UI-04: typing in a text field of the panel does not arm the unstick", () => {
    const panel = mountPanel(makeStack());

    stuckAfterClamp(panel);
    send(one(panel, "textarea"), new KeyboardEvent("keydown", { bubbles: true, key: "a" }));
    scrollTo(panel, 0);

    expect(panel.classList.contains("stuck")).toBe(true);
  });

  it("STUCK-UI-05: a panel that starts at top 300 shows a stuck head with no scroll event", () => {
    const stack = makeStack();

    // The stack restores this scrollTop when it draws the panel.
    stack.saveScroll(stack.topKey, 300);
    const panel = mountPanel(stack);

    expect(panel.scrollTop).toBe(300);
    expect(panel.classList.contains("stuck")).toBe(true);
  });
});
