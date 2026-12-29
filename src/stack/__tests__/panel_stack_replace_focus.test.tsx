// @vitest-environment happy-dom
import { act, type ReactNode } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { MemoryHistory } from "../../nav/memory_history";
import { DEMO_ROUTES, type DemoRoute } from "../../testing/demo_routes";
import { focusOn, mount, one, unmountAll } from "../../testing/dom_mount";
import { HeldAnimations } from "../../testing/held_animations";
import { FieldRow } from "../../controls/field_row";
import { TextArea } from "../../controls/text_area";
import { TextInput } from "../../controls/text_input";
import type { PanelEntry } from "../panel_entry";
import type { PanelOptions } from "../panel_options";
import { PanelStack } from "../panel_stack";
import { StackPresenter } from "../stack_presenter";

// (design system 0.3.0, STAGE-FOCUS) A replace keeps a person who types. PanelStack in happy-dom
// over a StackPresenter with a MemoryHistory. Element.animate is a fake whose finished promise the
// test releases, so a motion ends only when the test says so. Each focus records into an array, so
// the test asserts the SEQUENCE. Nothing waits on time.
//
// Panel A is the "list" route on top of Home. Panel B is the "item" route that replaces it.

const animations = new HeldAnimations();
const made: StackPresenter<DemoRoute>[] = [];
const focusRecorders: ((event: FocusEvent) => void)[] = [];

afterEach(() => {
  for (const recorder of focusRecorders.splice(0)) document.removeEventListener("focus", recorder, true);
  unmountAll();
  for (const stack of made.splice(0)) stack.dispose();
  animations.uninstall();
});

interface Stage {
  stack: StackPresenter<DemoRoute>;
  container: HTMLElement;
  replaceAWithB: () => void;
  pushB: () => void;
  record: string[];
}

// B: a plain textarea, or one with data-panel-focus.
function bArea(marked: boolean): ReactNode {
  return <textarea data-who="B-area" data-panel-focus={marked ? "" : undefined} />;
}

// `bBody` is drawn in panel B under its h1.
function stageOf(bBody: ReactNode): Stage {
  const options = new Map<DemoRoute["kind"], PanelOptions<DemoRoute>>();
  const stack = new StackPresenter<DemoRoute>({
    history: new MemoryHistory("#/list"),
    codec: DEMO_ROUTES,
    createPanel: (route, panelOptions) => {
      options.set(route.kind, panelOptions);

      return { dispose: () => {} };
    },
    schedule: () => () => {},
  });

  made.push(stack);
  const render = (entry: PanelEntry<DemoRoute>) => {
    if (entry.route.kind === "list") {
      return (
        <>
          <h1 data-who="A-h1">A</h1>
          <textarea data-who="A-area" defaultValue="Hello" />
          <button type="button" data-who="A-button">
            Start
          </button>
        </>
      );
    }
    if (entry.route.kind === "item") {
      return (
        <>
          <h1 data-who="B-h1">B</h1>
          <div data-who="B-body">{bBody}</div>
        </>
      );
    }

    return <h1 data-who="home-h1">Home</h1>;
  };
  const record: string[] = [];
  const onFocus = (event: FocusEvent): void => {
    const who = event.target instanceof Element ? event.target.getAttribute("data-who") : null;

    if (who === "B-area") record.push("focus:B");
    if (who === "B-h1") record.push("focus:B-h1");
  };

  document.addEventListener("focus", onFocus, true);
  focusRecorders.push(onFocus);
  animations.install();
  const container = mount(<PanelStack stack={stack} render={render} />);

  return {
    stack,
    container,
    record,
    replaceAWithB: () => {
      const replace = options.get("list")?.onReplace;

      if (replace == null) throw new Error("panel A has no onReplace");
      act(() => replace({ kind: "item", id: "b" }));
    },
    pushB: () => {
      const open = options.get("list")?.onOpen;

      if (open == null) throw new Error("panel A has no onOpen");
      act(() => open({ kind: "item", id: "b" }));
    },
  };
}

function who(scope: ParentNode, name: string): HTMLElement {
  return one<HTMLElement>(scope, `[data-who="${name}"]`);
}

// Ends the crossfade: first the motion of the incoming panel (whose end runs the 0.2.0 focus), then
// the motion of the outgoing panel. It returns when the outgoing panel has left the stage, a
// point that comes after the end of the incoming motion.
async function releaseCrossfade(stage: Stage): Promise<void> {
  const incoming = who(stage.container, "B-h1");
  const waiting = animations.waiting;
  const inPanel = waiting.find((element) => element.contains(incoming));
  const outPanel = waiting.find((element) => !element.contains(incoming));

  if (inPanel == null || outPanel == null) throw new Error("the crossfade did not start");
  await act(async () => {
    animations.releaseOn(inPanel);
  });
  await act(async () => {
    animations.releaseOn(outPanel);
  });
  await stage.stack.drawnBroadcast.waitFor((entries) => entries.every((entry) => !entry.leaving));
}

// Ends a push: first the motion of the incoming panel (whose end runs the focus rule), then the
// motion of the covered panel. Each release runs in its own awaited act, so the end of the
// incoming motion has run when this returns.
async function releasePush(stage: Stage): Promise<void> {
  const incoming = who(stage.container, "B-h1");
  const waiting = animations.waiting;
  const inPanel = waiting.find((element) => element.contains(incoming));
  const outPanel = waiting.find((element) => !element.contains(incoming));

  if (inPanel == null || outPanel == null) throw new Error("the push did not start");
  await act(async () => {
    animations.releaseOn(inPanel);
  });
  await act(async () => {
    animations.releaseOn(outPanel);
  });
}

function bField(stage: Stage, selector: string): HTMLElement {
  return one<HTMLElement>(who(stage.container, "B-body"), selector);
}

describe("PanelStack: a replace keeps a person who types (design system 0.3.0)", () => {
  it("STAGE-FOCUS-01: a person in a textarea keeps the cursor through a replace", async () => {
    const stage = stageOf(bArea(true));

    focusOn(who(stage.container, "A-area"));
    stage.replaceAWithB();
    await releaseCrossfade(stage);
    stage.record.push("fade-done");

    expect(stage.record).toEqual(["focus:B", "fade-done"]);
    expect(document.activeElement).toBe(who(stage.container, "B-area"));
  });

  it("STAGE-FOCUS-02: a person on a button gets the h1 after the crossfade", async () => {
    const stage = stageOf(bArea(true));

    focusOn(who(stage.container, "A-button"));
    stage.replaceAWithB();
    const beforeRelease = document.activeElement === who(stage.container, "B-area");

    await releaseCrossfade(stage);

    expect(beforeRelease).toBe(false);
    expect(document.activeElement).toBe(who(stage.container, "B-h1"));
  });

  it("STAGE-FOCUS-04: no marked field in the new panel keeps the 0.2.0 focus", async () => {
    const stage = stageOf(bArea(false));

    focusOn(who(stage.container, "A-area"));
    stage.replaceAWithB();
    const bPanel = animations.waiting.find((element) => element.contains(who(stage.container, "B-h1")));
    const beforeRelease = bPanel != null && bPanel.contains(document.activeElement);

    await releaseCrossfade(stage);

    expect(bPanel).toBeDefined();
    expect(beforeRelease).toBe(false);
    expect(document.activeElement).toBe(who(stage.container, "B-h1"));
  });

  it("STAGE-FOCUS-05: a marked field that cannot take the focus gives the h1, never the body", async () => {
    const stage = stageOf(<textarea data-who="B-area" data-panel-focus="" disabled />);

    focusOn(who(stage.container, "A-area"));
    stage.replaceAWithB();
    await releaseCrossfade(stage);

    expect(document.activeElement).not.toBe(document.body);
    expect(document.activeElement).toBe(who(stage.container, "B-h1"));
  });

  it("STAGE-FOCUS-06: autoFocus and panelFocus together keep the field through a replace", async () => {
    const none = () => {};
    const stage = stageOf(<TextArea label="Notes" value="" panelFocus autoFocus onChange={none} />);

    focusOn(who(stage.container, "A-area"));
    stage.replaceAWithB();
    const area = bField(stage, "textarea");
    const beforeRelease = document.activeElement === area;

    await releaseCrossfade(stage);

    expect(beforeRelease).toBe(true);
    expect(document.activeElement).toBe(area);
  });

  it("STAGE-FOCUS-07: the stack does not take the focus from the arriving panel after a push", async () => {
    const none = () => {};
    const stage = stageOf(
      <FieldRow label="Name">
        {(id, describedBy) => <TextInput id={id} describedBy={describedBy} value="" autoFocus onChange={none} />}
      </FieldRow>
    );

    stage.pushB();
    const input = bField(stage, "input");
    const beforeRelease = document.activeElement === input;

    await releasePush(stage);

    expect(beforeRelease).toBe(true);
    expect(stage.record).not.toContain("focus:B-h1");
    expect(document.activeElement).toBe(input);
  });
});
