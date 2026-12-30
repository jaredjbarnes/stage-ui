// @vitest-environment happy-dom
import { act, type ReactNode, useState } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, onTestFinished } from "vitest";
import { Icon } from "../../controls/icon";
import { GALLERY_SAMPLES } from "../../gallery/gallery_samples";
import { GalleryPresenter } from "../../gallery/gallery_presenter";
import { ManualSchedule } from "../../testing/manual_schedule";
import { click, focusOn, mount, one, unmountAll } from "../../testing/dom_mount";
import { HeldAnimations } from "../../testing/held_animations";
import { NoticeRow } from "../notice_row";
import { NoticeStack } from "../notice_stack";
import { NoticeToast } from "../notice_toast";

// (0.5.0, NOTICE) The notice parts in happy-dom. Each event goes in inside act, so React has drawn
// the result when the call returns. The calls of the app go into one list, in order. Nothing waits
// on time. (0.5.2, M-5) A test that removes a toast holds its leave motion with HeldAnimations.

const animations = new HeldAnimations();

afterEach(() => {
  unmountAll();
  animations.uninstall();
});

// React makes onPointerEnter and onPointerLeave from pointerover and pointerout with a related
// target outside the element, so the test gives those events, as a browser does.
function pointer(target: Element, move: "enter" | "leave"): void {
  act(() => {
    target.dispatchEvent(
      new PointerEvent(move === "enter" ? "pointerover" : "pointerout", {
        bubbles: true,
        cancelable: true,
        relatedTarget: document.body,
      })
    );
  });
}

function toastOf(title: string, calls: string[]) {
  return (
    <NoticeToast
      key={title}
      icon="alert"
      tone="alert"
      typeLabel="Alert"
      title={title}
      text="The agents spent $5 of $5."
      onOpen={() => calls.push(`open ${title}`)}
      onClose={() => calls.push(`close ${title}`)}
    />
  );
}

// A NoticeStack with two toasts, and a button outside the stack. The hold calls go into `calls`.
function mountStack() {
  const calls: string[] = [];
  const ignored: string[] = [];
  const container = mount(
    <div>
      <NoticeStack
        label="Notifications"
        announcement={null}
        onHold={() => calls.push("hold")}
        onRelease={() => calls.push("release")}
      >
        {toastOf("One", ignored)}
        {toastOf("Two", ignored)}
      </NoticeStack>
      <button type="button" className="outside">
        Outside
      </button>
    </div>
  );
  const stack = one(container, "section.notice-stack");
  const [first, second] = [...stack.querySelectorAll<HTMLButtonElement>("button.notice-open")];
  const outside = one(container, "button.outside") as HTMLButtonElement;

  if (first == null || second == null) throw new Error("two toasts expected");

  return { calls, stack, first, second, outside };
}

// A NoticeStack that the test draws again with new toasts or a new announcement. `draw` sets the
// next props inside act, so React has drawn them when the call returns.
function mountLiveStack(calls: string[], first: { toasts: ReactNode; announcement: Announcement }) {
  let setNext: (next: { toasts: ReactNode; announcement: Announcement }) => void = () => {};

  function Host() {
    const [props, setProps] = useState(first);

    setNext = setProps;

    return (
      <NoticeStack
        label="Notifications"
        announcement={props.announcement}
        onHold={() => calls.push("hold")}
        onRelease={() => calls.push("release")}
      >
        {props.toasts}
      </NoticeStack>
    );
  }

  const container = mount(<Host />);

  return {
    container,
    draw: (next: { toasts: ReactNode; announcement: Announcement }) => act(() => setNext(next)),
  };
}

type Announcement = { id: number; urgency: "polite" | "assertive"; text: string } | null;

describe("The notice parts (stage-ui 0.5.0, NOTICE)", () => {
  it("NOTIFY-UI-01: an assertive announcement is only in the assertive region, and the list is not live", () => {
    const container = mount(
      <NoticeStack
        label="Notifications"
        announcement={{ id: 1, urgency: "assertive", text: "Alert: Spend cap reached." }}
        onHold={() => {}}
        onRelease={() => {}}
      >
        {null}
      </NoticeStack>
    );

    expect(one(container, '[aria-live="assertive"]').textContent).toBe("Alert: Spend cap reached.");
    expect(one(container, '[aria-live="polite"]').textContent).toBe("");
    expect(one(container, "ol").hasAttribute("aria-live")).toBe(false);
    expect(container.querySelectorAll("[aria-live]")).toHaveLength(2);
  });

  it("NOTIFY-UI-02: a toast has an open button and a named close button", () => {
    const calls: string[] = [];
    const container = mount(<ol>{toastOf("Spend cap reached", calls)}</ol>);
    const open = one(container, "button.notice-open");
    const close = one(container, 'button[aria-label="Dismiss Spend cap reached"]');
    const words = open.textContent ?? "";

    click(open);
    click(close);

    expect(calls).toEqual(["open Spend cap reached", "close Spend cap reached"]);
    expect(words.indexOf("Alert:")).toBeGreaterThanOrEqual(0);
    expect(words.indexOf("Alert:")).toBeLessThan(words.indexOf("Spend cap reached"));
    expect(open.contains(close)).toBe(false);
  });

  it("NOTIFY-UI-03: an unread row has the class, the dot and the word unread; Dismiss is a sibling and does not open", () => {
    const calls: string[] = [];
    const container = mount(
      <div role="list">
        <NoticeRow
          icon="info"
          tone="info"
          typeLabel="Info"
          title="T-12 is done"
          text="Merged PR 41"
          time="09:41"
          unread
          onOpen={() => calls.push("open")}
          trailing={
            <button type="button" onClick={() => calls.push("dismiss")}>
              Dismiss
            </button>
          }
        />
      </div>
    );
    const row = one(container, '[role="listitem"]');
    const open = one(row, "button.nrow-open");
    const dismiss = [...row.querySelectorAll("button")].find((b) => b.textContent === "Dismiss");

    if (dismiss == null) throw new Error("no Dismiss button");
    click(dismiss);

    expect(row.classList.contains("unread")).toBe(true);
    expect(open.querySelector(".dot")).not.toBeNull();
    expect(one(open, ".sr").textContent ?? "").toContain("unread");
    expect(open.contains(dismiss)).toBe(false);
    expect(dismiss.parentElement).toBe(row);
    expect(calls).toEqual(["dismiss"]);
  });

  // NOTIFY-UI-04 is retired (rev d, C-NOTIFY-01). NOTIFY-UI-06 and NOTIFY-UI-07 replace it.

  it("NOTIFY-UI-06: the stack holds while the pointer or the focus is in it, and calls alternate", () => {
    const { calls, stack, first, second, outside } = mountStack();

    pointer(stack, "enter");
    focusOn(first);
    focusOn(second);
    pointer(stack, "leave");
    const afterLeave = [...calls];

    focusOn(outside);

    expect(afterLeave).toEqual(["hold"]);
    expect(calls).toEqual(["hold", "release"]);
  });

  it("NOTIFY-UI-07: the focus alone holds the stack, and a pointer pass does not release it", () => {
    const { calls, stack, first, outside } = mountStack();

    focusOn(first);
    pointer(stack, "enter");
    pointer(stack, "leave");
    focusOn(outside);
    pointer(stack, "enter");
    pointer(stack, "leave");

    expect(calls).toEqual(["hold", "release", "hold", "release"]);
  });

  it("NOTIFY-UI-05: the bell icon draws its paths, and the gallery Icon sample shows it", () => {
    const bell = renderToStaticMarkup(<Icon name="bell" />);
    const iconSample = GALLERY_SAMPLES.Icon;
    const gallery = new GalleryPresenter({ schedule: new ManualSchedule().schedule });

    onTestFinished(() => gallery.dispose());
    if (iconSample == null) throw new Error("no Icon sample");
    const sample = renderToStaticMarkup(<>{iconSample("rest", gallery)}</>);

    expect(bell).toMatch(/<svg\b/);
    expect(bell.match(/<path\b/g)?.length ?? 0).toBeGreaterThanOrEqual(1);
    expect(sample).toContain(bell);
  });

  it("NOTIFY-UI-09: the stack releases when the focused toast leaves", () => {
    animations.install();
    const calls: string[] = [];
    const ignored: string[] = [];
    const { container, draw } = mountLiveStack(calls, {
      toasts: [toastOf("One", ignored), toastOf("Two", ignored)],
      announcement: null,
    });
    const close = one(container, 'button[aria-label="Dismiss One"]') as HTMLButtonElement;

    focusOn(close);
    draw({ toasts: [toastOf("Two", ignored)], announcement: null });

    expect(calls).toEqual(["hold", "release"]);
  });

  it("NOTIFY-UI-10: a new announcement id says the same words again", () => {
    const words = "Info: T-12 is done.";
    const { container, draw } = mountLiveStack([], {
      toasts: null,
      announcement: { id: 1, urgency: "polite", text: words },
    });
    const region = one(container, '[aria-live="polite"]');
    const first = region.firstChild;

    draw({ toasts: null, announcement: { id: 2, urgency: "polite", text: words } });
    const second = region.firstChild;

    // A new node makes a screen reader say the words again; the same node with the same text does not.
    expect(region.textContent).toBe(words);
    expect(second).not.toBeNull();
    expect(second).not.toBe(first);
  });
});
