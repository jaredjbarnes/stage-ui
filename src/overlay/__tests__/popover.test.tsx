// @vitest-environment happy-dom
import { type ReactNode, useRef, useState } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { click, focusOn, key, mount, one, pointerDown, portal, unmountAll } from "../../testing/dom_mount";
import { OverlayContext } from "../overlay_context";
import { OverlayStack } from "../overlay_stack";
import { Popover, type PopoverCloseReason, type PopoverFocus } from "../popover";

// (design system 0.2.0, DS-G) Popover in happy-dom, over its own OverlayStack. Each onClose records
// its reason. The owner keeps the open state, as an app does. Nothing waits on time.

afterEach(unmountAll);

interface HarnessProps {
  label: string;
  closes: PopoverCloseReason[];
  // True: the owner closes on each onClose. False: it only records.
  closeOnClose: boolean;
  focus?: PopoverFocus;
  children?: ReactNode;
}

// An anchor button that toggles one Popover.
function Harness({ label, closes, closeOnClose, focus, children }: HarnessProps) {
  const anchor = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);

  return (
    <>
      <button type="button" ref={anchor} data-anchor={label} onClick={() => setOpen((was) => !was)}>
        {label}
      </button>
      <Popover
        anchor={anchor}
        open={open}
        role="dialog"
        label={label}
        focus={focus}
        onClose={(reason) => {
          closes.push(reason);
          if (closeOnClose) setOpen(false);
        }}
      >
        {children ?? <p>The name of the agent.</p>}
      </Popover>
    </>
  );
}

function mountHarness(props: HarnessProps, stack = new OverlayStack()): HTMLElement {
  return mount(
    <OverlayContext.Provider value={stack}>
      <Harness {...props} />
      <button type="button" data-outside>
        Outside
      </button>
    </OverlayContext.Provider>
  );
}

function anchorOf(container: HTMLElement, label: string): HTMLButtonElement {
  return one<HTMLButtonElement>(container, `[data-anchor="${label}"]`);
}

// The open box with this label, in the portal, or null.
function boxOf(label: string): HTMLElement | null {
  return portal()?.querySelector<HTMLElement>(`.pop[aria-label="${label}"]`) ?? null;
}

describe("Popover (DS-G)", () => {
  it("DS-POP-01: an open popover is drawn in the portal", () => {
    const container = mountHarness({ label: "About Name", closes: [], closeOnClose: true });
    const closedBox = boxOf("About Name");

    click(anchorOf(container, "About Name"));
    const box = boxOf("About Name");

    expect(closedBox).toBeNull();
    expect(box).not.toBeNull();
    expect(box?.parentElement?.classList.contains("sui-portal")).toBe(true);
    expect(portal()?.parentElement).toBe(document.body);
    expect(box?.getAttribute("role")).toBe("dialog");
    expect(box?.getAttribute("data-side") ?? "").not.toBe("");
    expect(box?.getAttribute("data-align") ?? "").not.toBe("");
  });

  it("DS-POP-02: Escape closes it, stops there, and gives the focus back", () => {
    const closes: PopoverCloseReason[] = [];
    const seenByDocument: string[] = [];
    const onDocumentKey = (event: KeyboardEvent) => seenByDocument.push(event.key);
    const container = mountHarness({
      label: "About Name",
      closes,
      closeOnClose: true,
      focus: "first",
      children: <button type="button">Inside</button>,
    });

    document.addEventListener("keydown", onDocumentKey);
    try {
      click(anchorOf(container, "About Name"));
      key(one(boxOf("About Name") ?? document, "button"), "Escape");
    } finally {
      document.removeEventListener("keydown", onDocumentKey);
    }

    expect(closes).toEqual(["escape"]);
    expect(seenByDocument).toEqual([]);
    expect(boxOf("About Name")).toBeNull();
    expect(document.activeElement).toBe(anchorOf(container, "About Name"));
  });

  it("DS-POP-03: a click outside closes it; a click on the anchor does not", () => {
    const closes: PopoverCloseReason[] = [];
    const container = mountHarness({ label: "About Name", closes, closeOnClose: true });

    click(anchorOf(container, "About Name"));
    pointerDown(anchorOf(container, "About Name"));
    pointerDown(boxOf("About Name") ?? document.body);
    pointerDown(document.body);

    expect(closes).toEqual(["outside"]);
  });

  it("DS-POP-04: Escape closes only the top popover", () => {
    const closesA: PopoverCloseReason[] = [];
    const closesB: PopoverCloseReason[] = [];
    const container = mountHarness({
      label: "A",
      closes: closesA,
      closeOnClose: false,
      children: <Harness label="B" closes={closesB} closeOnClose={false} />,
    });

    click(anchorOf(container, "A"));
    // The anchor of B is inside the box of A, in the portal.
    click(anchorOf(boxOf("A") ?? document.body, "B"));
    const boxB = boxOf("B");

    expect(boxB).not.toBeNull();
    key(boxB ?? document.body, "Escape");
    pointerDown(boxB ?? document.body);

    expect(closesB).toEqual(["escape"]);
    expect(closesA).toEqual([]);
  });

  it("DS-POP-05: focus on open, and a Tab out", () => {
    const firstCloses: PopoverCloseReason[] = [];
    const twoButtons = (
      <>
        <button type="button" data-first>
          One
        </button>
        <button type="button">Two</button>
      </>
    );
    const first = mountHarness({
      label: "First",
      closes: firstCloses,
      closeOnClose: true,
      focus: "first",
      children: twoButtons,
    });

    click(anchorOf(first, "First"));
    const focusedFirst = document.activeElement === one(boxOf("First") ?? document, "[data-first]");

    focusOn(one(first, "[data-outside]"));
    const boxCloses: PopoverCloseReason[] = [];
    const box = mountHarness({
      label: "Box",
      closes: boxCloses,
      closeOnClose: true,
      focus: "box",
      children: twoButtons,
    });

    click(anchorOf(box, "Box"));
    const openBox = boxOf("Box");

    expect(focusedFirst).toBe(true);
    expect(firstCloses).toEqual(["focus_out"]);
    expect(document.activeElement).toBe(openBox);
    expect(openBox?.getAttribute("tabindex")).toBe("-1");
    expect(boxCloses).toEqual([]);
  });

  it("DS-POP-07 (0.5.4): focus \"last\" focuses the last enabled button", () => {
    const container = mountHarness({
      label: "Last",
      closes: [],
      closeOnClose: true,
      focus: "last",
      children: (
        <>
          <button type="button">One</button>
          <button type="button" data-last>
            Two
          </button>
          <button type="button" disabled>
            Off
          </button>
        </>
      ),
    });

    click(anchorOf(container, "Last"));

    expect(document.activeElement).toBe(one(boxOf("Last") ?? document, "[data-last]"));
  });

  it("DS-POP-08 (0.5.4): --pop-anchor-x is the center of the anchor from the left edge of the box", () => {
    const container = mountHarness({ label: "Arrow", closes: [], closeOnClose: true });

    click(anchorOf(container, "Arrow"));
    const box = boxOf("Arrow");
    const anchor = anchorOf(container, "Arrow").getBoundingClientRect();
    const left = Number.parseFloat(box?.style.getPropertyValue("--pop-left") ?? "");
    const anchorX = Number.parseFloat(box?.style.getPropertyValue("--pop-anchor-x") ?? "");

    expect(Number.isFinite(left)).toBe(true);
    expect(anchorX).toBe(anchor.left + anchor.width / 2 - left);
  });
});
