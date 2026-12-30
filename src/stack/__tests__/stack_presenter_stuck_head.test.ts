import { afterEach, describe, expect, it } from "vitest";
import { MemoryHistory } from "../../nav/memory_history";
import { DEMO_ROUTES, type DemoRoute } from "../../testing/demo_routes";
import { StackPresenter } from "../stack_presenter";
import type { StuckHeadPresenter } from "../stuck_head_presenter";

// (0.5.1, BUG-HEADER-SHAKE review) The stack owns one StuckHeadPresenter for each entry
// (stuckHeadOf). The tests record each value that stuckBroadcast sends. Nothing waits on time.

const cleanups: (() => void)[] = [];

afterEach(() => {
  for (const cleanup of cleanups.splice(0)) cleanup();
});

function make(): StackPresenter<DemoRoute> {
  const stack = new StackPresenter<DemoRoute>({
    history: new MemoryHistory("#/"),
    codec: DEMO_ROUTES,
    createPanel: () => ({ dispose: () => {} }),
    schedule: () => () => {},
  });

  cleanups.push(() => stack.dispose());

  return stack;
}

// Each value that stuckBroadcast sends from now on.
function sent(presenter: StuckHeadPresenter): boolean[] {
  const values: boolean[] = [];
  const subscription = presenter.stuckBroadcast.subscribe((value) => values.push(value));

  cleanups.unshift(() => subscription.unsubscribe());

  return values;
}

describe("StackPresenter.stuckHeadOf (BUG-HEADER-SHAKE)", () => {
  it("STUCK-STACK-01: the stack owns one stuck rule for each entry", () => {
    const stack = make();
    const homeKey = stack.topKey;

    stack.handleOpen({ kind: "list" });
    const pKey = stack.topKey;
    const first = stack.stuckHeadOf(pKey);
    const values = sent(first);

    first.handleScroll(30);
    stack.saveScroll(pKey, 30);
    const saved = stack.savedScroll(pKey);
    const again = stack.stuckHeadOf(pKey);

    expect(saved).toBe(30);
    expect(again).toBe(first);
    expect(again.stuckBroadcast.get()).toBe(true);

    stack.handleBack();
    stack.handleExitDone(pKey);
    // Armed, stuck and at the top: a live presenter unsticks here (S-8). A disposed one sends nothing.
    first.handleIntent(0);
    first.handleScroll(0);

    expect(values).toEqual([true]);
    expect(stack.stuckHeadOf(homeKey).stuckBroadcast.get()).toBe(false);
  });

  it("STUCK-STACK-02: the stack layout shift disarms the top panel", () => {
    const stack = make();

    stack.handleOpen({ kind: "list" });
    const presenter = stack.stuckHeadOf(stack.topKey);

    presenter.handleIntent(0);
    stack.handleLayoutShift();
    presenter.handleScroll(30);
    presenter.handleScroll(0);

    expect(presenter.stuckBroadcast.get()).toBe(true);
  });
});
