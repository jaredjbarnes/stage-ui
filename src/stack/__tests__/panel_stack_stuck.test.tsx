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
});
