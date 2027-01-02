// @vitest-environment happy-dom
import { useRef, useState } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { click, key, mount, one, pointerDown, portal, unmountAll } from "../../testing/dom_mount";
import { ConfirmPopover, type ConfirmTone } from "../confirm_popover";
import { OverlayContext } from "../overlay_context";
import { OverlayStack } from "../overlay_stack";
import type { PopoverCloseReason } from "../popover";

// (0.5.4, CONFIRM) ConfirmPopover in happy-dom, over its own OverlayStack. The owner keeps the open
// state, as an app does. Each handler records its name into one array, so a test checks the
// sequence of calls. Nothing waits on time.

afterEach(unmountAll);

const TITLE = "Architect is working";
const BODY = "Talking pauses their current step. They continue when you leave.";

interface HarnessProps {
  seen: string[];
  tone?: ConfirmTone;
  // Given: the card reports its closes here, not to onCancel.
  closes?: PopoverCloseReason[];
}

// An anchor button that opens the card. Each handler records and closes, as the squad does.
function Harness({ seen, tone, closes }: HarnessProps) {
  const anchor = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);

  return (
    <>
      <button type="button" ref={anchor} data-anchor onClick={() => setOpen(true)}>
        Chat
      </button>
      <ConfirmPopover
        anchor={anchor}
        open={open}
        title={TITLE}
        body={BODY}
        confirmLabel="Talk anyway"
        cancelLabel="Cancel"
        tone={tone}
        onConfirm={() => {
          seen.push("confirm");
          setOpen(false);
        }}
        onCancel={() => {
          seen.push("cancel");
          setOpen(false);
        }}
        onClose={
          closes == null
            ? undefined
            : (reason) => {
                closes.push(reason);
                setOpen(false);
              }
        }
      />
    </>
  );
}

// Mounts the harness and opens the card. It gives the container.
function openCard(props: HarnessProps): HTMLElement {
  const container = mount(
    <OverlayContext.Provider value={new OverlayStack()}>
      <Harness {...props} />
    </OverlayContext.Provider>
  );

  click(one(container, "[data-anchor]"));

  return container;
}

function cardOf(): HTMLElement | null {
  return portal()?.querySelector<HTMLElement>(".pop.confirm-card") ?? null;
}

function buttonsOf(card: HTMLElement): HTMLButtonElement[] {
  return [...card.querySelectorAll<HTMLButtonElement>(".confirm-actions button")];
}

describe("ConfirmPopover (0.5.4, CONFIRM)", () => {
  it("CONFIRM-01: the card has a dot, the title, the body and two actions, Cancel first", () => {
    openCard({ seen: [] });
    const card = one(document.body, ".sui-portal .pop.confirm-card");
    const buttons = buttonsOf(card);

    expect(card.getAttribute("role")).toBe("dialog");
    expect(card.classList.contains("tone-warn")).toBe(true);
    expect(one(card, ".confirm-head .confirm-dot").getAttribute("aria-hidden")).toBe("true");
    expect(one(card, ".confirm-title").textContent).toBe(TITLE);
    expect(one(card, ".confirm-body").textContent).toBe(BODY);
    expect(buttons.map((button) => button.textContent)).toEqual(["Cancel", "Talk anyway"]);
    expect(buttons.map((button) => button.className.split(" ").slice(0, 3))).toEqual([
      ["btn", "secondary", "sm"],
      ["btn", "primary", "sm"],
    ]);
  });

  it("CONFIRM-02: the title is the label of the dialog", () => {
    openCard({ seen: [] });

    expect(cardOf()?.getAttribute("aria-label")).toBe(TITLE);
  });

  it("CONFIRM-03: the focus starts on the confirm button", () => {
    openCard({ seen: [] });
    const buttons = buttonsOf(cardOf() ?? document.body);

    expect(document.activeElement).toBe(buttons[1]);
    expect(buttons[1]?.textContent).toBe("Talk anyway");
  });

  it("CONFIRM-04: Escape and Cancel call onCancel; the confirm button calls onConfirm", () => {
    const seen: string[] = [];
    const container = openCard({ seen });

    key(one(cardOf() ?? document.body, "button"), "Escape");
    const closedByEscape = cardOf() == null;

    click(one(container, "[data-anchor]"));
    click(buttonsOf(cardOf() ?? document.body)[0] as HTMLButtonElement);
    click(one(container, "[data-anchor]"));
    click(buttonsOf(cardOf() ?? document.body)[1] as HTMLButtonElement);

    expect(closedByEscape).toBe(true);
    expect(seen).toEqual(["cancel", "cancel", "confirm"]);
    expect(cardOf()).toBeNull();
  });

  it("CONFIRM-05: a press outside calls onCancel", () => {
    const seen: string[] = [];

    openCard({ seen });
    pointerDown(document.body);

    expect(seen).toEqual(["cancel"]);
  });

  it("CONFIRM-06: a given onClose takes the closes; Cancel still calls onCancel", () => {
    const seen: string[] = [];
    const closes: PopoverCloseReason[] = [];
    const container = openCard({ seen, closes });

    key(one(cardOf() ?? document.body, "button"), "Escape");
    click(one(container, "[data-anchor]"));
    click(buttonsOf(cardOf() ?? document.body)[0] as HTMLButtonElement);

    expect(closes).toEqual(["escape"]);
    expect(seen).toEqual(["cancel"]);
  });

  it("CONFIRM-07: tone neutral gives the class tone-neutral", () => {
    openCard({ seen: [], tone: "neutral" });

    expect(cardOf()?.classList.contains("tone-neutral")).toBe(true);
    expect(cardOf()?.classList.contains("tone-warn")).toBe(false);
  });
});
