import { renderToString } from "react-dom/server";
import { afterEach, expect, it } from "vitest";
import { MemoryHistory } from "../../nav/memory_history";
import { DEMO_ROUTES, type DemoRoute } from "../../testing/demo_routes";
import { type PanelInfo, usePanel } from "../panel_context";
import type { PanelEntry } from "../panel_entry";
import { PanelStack } from "../panel_stack";
import { StackPresenter } from "../stack_presenter";

// SHARED-CHAT-174 (0.1.2): only the top panel gets the hold of the header.
// Node, no DOM: the stack draws to a string, and a probe in each panel keeps
// the PanelInfo that usePanel gives. The test then drives the stack with
// scroll steps and reads headerAwayBroadcast. Nothing waits on time.

const made: StackPresenter<DemoRoute>[] = [];

afterEach(() => {
  for (const s of made.splice(0)) s.dispose();
});

it("SHARED-CHAT-174: only the top panel gets the hold of the header", () => {
  // Two panels: home (covered) and the list (on top).
  const stack = new StackPresenter<DemoRoute>({
    history: new MemoryHistory("#/list"),
    codec: DEMO_ROUTES,
    createPanel: () => ({ dispose: () => {} }),
    schedule: () => () => {},
  });

  made.push(stack);

  const info = new Map<string, PanelInfo>();
  const Probe = ({ name }: { name: string }) => {
    info.set(name, usePanel());

    return null;
  };

  renderToString(
    <PanelStack
      stack={stack}
      render={(entry: PanelEntry<DemoRoute>) => <Probe name={entry.route.kind} />}
    />
  );

  const top = info.get("list");
  const covered = info.get("home");

  expect(top?.isTop).toBe(true);
  expect(covered?.isTop).toBe(false);

  // The top panel is scrolled past the header height.
  stack.handlePanelScroll(200);

  // The top panel moves its own scroll: three steps of +100 keep the header.
  top?.onLayoutShift();
  for (const at of [300, 400, 500]) stack.handlePanelScroll(at);

  const afterTop = stack.headerAwayBroadcast.get();

  // The covered panel calls it: no hold. The reader scrolls down.
  covered?.onLayoutShift();
  stack.handleScrollIntent();
  for (const at of [600, 700, 800]) stack.handlePanelScroll(at);

  expect(afterTop).toBe(false);
  expect(stack.headerAwayBroadcast.get()).toBe(true);
});
