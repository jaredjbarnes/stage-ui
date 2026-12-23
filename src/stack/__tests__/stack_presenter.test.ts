import { Signal } from "@j13b/state/core";
import { afterEach, describe, expect, it } from "vitest";
import { MemoryHistory } from "../../nav/memory_history";
import { DEMO_ROUTES, type DemoRoute } from "../../testing/demo_routes";
import type { PanelOptions } from "../panel_options";
import type { PanelPresenter } from "../panel_presenter";
import { StackPresenter } from "../stack_presenter";

// A panel presenter that records what the stack asks of it.
class RecordedPanel implements PanelPresenter {
  constructor(
    readonly name: string,
    private readonly _log: string[],
    readonly options: PanelOptions<DemoRoute>
  ) {}

  handleShown(): void {
    this._log.push(`shown ${this.name}`);
  }

  dispose(): void {
    this._log.push(`dispose ${this.name}`);
  }
}

const made: StackPresenter<DemoRoute>[] = [];

function make(hash = "#/"): {
  stack: StackPresenter<DemoRoute>;
  log: string[];
  history: MemoryHistory;
} {
  const log: string[] = [];
  const history = new MemoryHistory(hash);
  const stack = new StackPresenter<DemoRoute>({
    history,
    codec: DEMO_ROUTES,
    createPanel: (route, options) => {
      const name = DEMO_ROUTES.toAddress(route);

      log.push(`create ${name}`);

      return new RecordedPanel(name, log, options);
    },
    schedule: () => () => {},
  });

  made.push(stack);

  return { stack, log, history };
}

const top = (stack: StackPresenter<DemoRoute>): RecordedPanel =>
  stack.entriesBroadcast
    .get()
    .filter((e) => !e.leaving)
    .at(-1)?.presenter as RecordedPanel;

afterEach(() => {
  for (const s of made.splice(0)) s.dispose();
});

describe("StackPresenter", () => {
  it("UI-STACK-01: a panel that stays in its place keeps its presenter", () => {
    const { stack, log } = make("#/list");
    const list = top(stack);

    stack.handleOpen({ kind: "item", id: "7" });
    stack.handleBack();

    const leaving = stack.entriesBroadcast.get().find((e) => e.leaving);

    stack.handleExitDone(leaving?.key ?? "");

    expect(top(stack)).toBe(list);
    expect(log).toEqual([
      "create #/",
      "create #/list",
      "shown #/list",
      "create #/item/7",
      "shown #/item/7",
      "shown #/list",
      "dispose #/item/7",
    ]);
  });

  it("a panel reports up through its options: open, then back", async () => {
    const { stack } = make("#/");

    top(stack).options.onOpen?.({ kind: "list" });

    expect(stack.nav.stateBroadcast.get().stack).toEqual([{ kind: "home" }, { kind: "list" }]);

    top(stack).options.onBack?.();

    // The header is derived, so it follows on a later microtask: wait for the
    // forward entry to show, then check the whole header.
    await stack.headerBroadcast.waitFor((h) => h.canForward);

    expect(stack.headerBroadcast.get()).toEqual({ atHome: true, canForward: true });
  });

  it("each new top gets one transition, with the motion of the nav", () => {
    const { stack } = make("#/");
    const seen: string[] = [];
    const sub = stack.transitionBroadcast.subscribe((t) => {
      if (t != null) seen.push(t.motion);
    });

    stack.handleOpen({ kind: "list" });
    stack.handleOpen({ kind: "item", id: "7" });
    stack.handleHome();
    sub.unsubscribe();

    expect(seen).toEqual(["push", "push", "pop"]);
  });

  it("Home without a start of its own is always at its start", () => {
    const { stack } = make("#/");

    expect(stack.homeAtStartBroadcast.get()).toBe(true);
  });

  it("the Home panel's own start is used when it has one", () => {
    const atStart = new Signal(false);
    const history = new MemoryHistory("#/");
    const stack = new StackPresenter<DemoRoute>({
      history,
      codec: DEMO_ROUTES,
      createPanel: () => ({ atStart: atStart.broadcast, dispose: () => {} }),
      schedule: () => () => {},
    });

    made.push(stack);

    expect(stack.homeAtStartBroadcast.get()).toBe(false);
  });

  it("UI-STACK-02: a panel that is not on top cannot move the stack", () => {
    const { stack } = make("#/item/7");
    const list = stack.entriesBroadcast.get().find((e) => e.slot.endsWith("#/list"))
      ?.presenter as RecordedPanel;
    const seen: string[] = [];
    const sub = stack.transitionBroadcast.subscribe((t) => {
      if (t != null) seen.push(t.motion);
    });

    list.options.onOpen?.({ kind: "item", id: "8" });
    list.options.onReplace?.({ kind: "item", id: "9" });
    list.options.onBack?.();
    sub.unsubscribe();

    expect(stack.nav.stateBroadcast.get().stack.map((r) => DEMO_ROUTES.toAddress(r))).toEqual([
      "#/",
      "#/list",
      "#/item/7",
    ]);
    expect(seen).toEqual([]);
  });
});

