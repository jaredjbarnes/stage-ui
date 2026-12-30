// @vitest-environment happy-dom
import { act, type ReactNode, useState } from "react";
import { flushSync } from "react-dom";
import { afterEach, describe, expect, it } from "vitest";
import { click, focusOn, mount, one, unmountAll } from "../../testing/dom_mount";
import { HeldAnimations } from "../../testing/held_animations";
import { type NoticeMore, NoticeStack } from "../notice_stack";
import { NoticeToast } from "../notice_toast";

// (0.5.2, TOAST-MOTION) The motion of NoticeStack in happy-dom. HeldAnimations holds each leave
// motion until the test releases it (M-5). Each event goes in inside act. The calls of the app go
// into one list, in order. Nothing waits on time.

const animations = new HeldAnimations();
let restoreAnimate: (() => void) | null = null;

afterEach(() => {
  unmountAll();
  animations.uninstall();
  restoreAnimate?.();
  restoreAnimate = null;
});

// For NOTICE-MOTION-03: an engine with no Element.animate (M-4). The test puts the method back.
function removeAnimate(): void {
  const original = Object.getOwnPropertyDescriptor(Element.prototype, "animate");

  Object.defineProperty(Element.prototype, "animate", { configurable: true, writable: true, value: undefined });
  restoreAnimate = () => {
    if (original != null) Object.defineProperty(Element.prototype, "animate", original);
    else delete (Element.prototype as { animate?: unknown }).animate;
  };
}

function toastOf(title: string): ReactNode {
  return (
    <NoticeToast
      key={title}
      icon="alert"
      tone="alert"
      typeLabel="Alert"
      title={title}
      text="The agents spent $5 of $5."
      onOpen={() => {}}
      onClose={() => {}}
    />
  );
}

interface StackProps {
  toasts: ReactNode;
  more?: NoticeMore;
}

// A NoticeStack that the test draws again with new props. `draw` sets them inside act.
function mountLiveStack(calls: string[], first: StackProps) {
  let setNext: (next: StackProps) => void = () => {};

  function Host() {
    const [props, setProps] = useState(first);

    setNext = setProps;

    return (
      <NoticeStack
        label="Notifications"
        announcement={null}
        onHold={() => calls.push("hold")}
        onRelease={() => calls.push("release")}
        more={props.more}
      >
        {props.toasts}
      </NoticeStack>
    );
  }

  const container = mount(<Host />);

  return {
    container,
    draw: (next: StackProps) => act(() => setNext(next)),
    // Each props in its own commit, all in one task: flushSync runs the layout effects of each one
    // before the next, and no microtask runs between them.
    drawEachInOneTask: (nexts: StackProps[]) =>
      act(() => {
        for (const next of nexts) flushSync(() => setNext(next));
      }),
  };
}

const slots = (scope: ParentNode): HTMLElement[] => [...scope.querySelectorAll<HTMLElement>("li.notice-slot")];

// The title of the toast in a slot, at any depth: the slot has inner boxes (.notice-slot-body and
// .notice-slot-gap, review-toastmotion F3) around the toast.
const titleOf = (slot: Element): string => slot.querySelector(".notice .t")?.textContent ?? "";

function slotOf(scope: ParentNode, title: string): HTMLElement {
  const found = slots(scope).find((slot) => titleOf(slot) === title);

  if (found == null) throw new Error(`no slot for ${title}`);

  return found;
}

const moreButtons = (scope: ParentNode): HTMLButtonElement[] =>
  [...scope.querySelectorAll<HTMLButtonElement>("button")].filter((b) => /more/.test(b.textContent ?? ""));

describe("The notice stack motion (stage-ui 0.5.2, TOAST-MOTION)", () => {
  it("NOTICE-MOTION-01: a closed toast stays in the page, inert, until its leave motion ends", async () => {
    animations.install();
    const { container, draw } = mountLiveStack([], { toasts: [toastOf("A"), toastOf("B")] });

    draw({ toasts: [toastOf("B")] });
    const slotA = slotOf(container, "A");

    expect(slotA.hasAttribute("data-leaving")).toBe(true);
    expect(slotA.hasAttribute("inert")).toBe(true);
    expect(slotA.getAttribute("aria-hidden")).toBe("true");
    expect(container.textContent).toContain("A");

    await act(async () => {
      animations.releaseOn(slotA);
    });

    expect(slotA.isConnected).toBe(false);
    expect(slots(container).map(titleOf)).toEqual(["B"]);
  });

  it("NOTICE-MOTION-02: a new toast is the first slot, and the older slots stay in order under it", () => {
    animations.install();
    const { container, draw } = mountLiveStack([], { toasts: [toastOf("A"), toastOf("B")] });

    draw({ toasts: [toastOf("New"), toastOf("A"), toastOf("B")] });

    expect(slots(container).map(titleOf)).toEqual(["New", "A", "B"]);
    expect(slotOf(container, "New").hasAttribute("data-leaving")).toBe(false);
  });

  it("NOTICE-MOTION-03: with no Element.animate, a removed toast leaves in the same render", () => {
    removeAnimate();
    const { container, draw } = mountLiveStack([], { toasts: [toastOf("A"), toastOf("B")] });

    expect(slots(container).map(titleOf)).toEqual(["A", "B"]);

    draw({ toasts: [toastOf("B")] });

    expect(slots(container).map(titleOf)).toEqual(["B"]);
  });

  it("NOTICE-MOTION-04: the focused toast closes, the stack releases at that render, and the slot still leaves", () => {
    animations.install();
    const calls: string[] = [];
    const { container, draw } = mountLiveStack(calls, { toasts: [toastOf("A"), toastOf("B")] });

    focusOn(one(slotOf(container, "A"), 'button[aria-label="Dismiss A"]'));
    const beforeClose = [...calls];

    draw({ toasts: [toastOf("B")] });

    expect(beforeClose).toEqual(["hold"]);
    expect(calls).toEqual(["hold", "release"]);
    expect(slotOf(container, "A").isConnected).toBe(true);
  });

  it("NOTICE-MOTION-05: +N more draws a row, and a click calls onOpen", () => {
    const calls: string[] = [];
    const { container } = mountLiveStack(calls, {
      toasts: [toastOf("A")],
      more: { count: 3, onOpen: () => calls.push("more") },
    });
    const rows = moreButtons(container);

    expect(rows).toHaveLength(1);
    const [row] = rows;

    if (row == null) throw new Error("no more row");
    expect(row.textContent).toBe("+3 more");
    expect(row.getAttribute("aria-label")).toBe("3 more notifications");

    click(row);

    expect(calls).toEqual(["more"]);
  });

  it("NOTICE-MOTION-06: count 0, or no more, draws no row", () => {
    const zero = mountLiveStack([], { toasts: [toastOf("A")], more: { count: 0, onOpen: () => {} } });
    const none = mountLiveStack([], { toasts: [toastOf("A")] });

    expect(moreButtons(zero.container)).toHaveLength(0);
    expect(moreButtons(none.container)).toHaveLength(0);
    expect(zero.container.querySelector(".notice-more")).toBeNull();
    expect(none.container.querySelector(".notice-more")).toBeNull();
  });

  it("NOTICE-MOTION-07: the focus on the +N more row holds the stack", () => {
    const calls: string[] = [];
    const { container } = mountLiveStack(calls, {
      toasts: [toastOf("A")],
      more: { count: 2, onOpen: () => {} },
    });
    const [row] = moreButtons(container);

    if (row == null) throw new Error("no more row");
    focusOn(row);
    const afterFocus = [...calls];

    // A blur with no next target: the focus goes to the body.
    act(() => row.blur());

    expect(afterFocus).toEqual(["hold"]);
    expect(calls).toEqual(["hold", "release"]);
  });

  it("NOTICE-MOTION-09: a cancelled leave does not end the next leave of the same toast", async () => {
    animations.install();
    const { container, drawEachInOneTask } = mountLiveStack([], {
      toasts: [toastOf("A"), toastOf("B")],
    });

    drawEachInOneTask([
      { toasts: [toastOf("B")] },
      { toasts: [toastOf("A"), toastOf("B")] },
      { toasts: [toastOf("B")] },
    ]);
    // The rejection of the first (cancelled) motion arrives now.
    await act(async () => {});
    const slotA = slotOf(container, "A");
    const leaving = slotA.hasAttribute("data-leaving");

    await act(async () => {
      animations.releaseOn(slotA);
    });

    expect(leaving).toBe(true);
    expect(slotA.isConnected).toBe(false);
    expect(slots(container).map(titleOf)).toEqual(["B"]);
  });

  // NOTICE-MOTION-08 (the motion looks right) is browser only: a hand check in the gallery.
});
