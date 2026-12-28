// @vitest-environment happy-dom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it } from "vitest";
import { OverlayContext } from "../../overlay/overlay_context";
import { OverlayStack } from "../../overlay/overlay_stack";
import { click, focusOn, key, mount, one, portal, unmountAll } from "../../testing/dom_mount";
import { FieldRow } from "../field_row";
import { TextInput } from "../text_input";

// (design system 0.2.0, DS-G answer) The error of a field behind its red circle button, in
// happy-dom. (DS-G ruling 2) A browser turns Enter on a button into a click; happy-dom does not, so
// the test clicks the button to stand for Enter. Nothing waits on time.

afterEach(unmountAll);

const none = () => {};
const stack = () => new OverlayStack();

function nameRow(error?: string, description?: string) {
  return (
    <OverlayContext.Provider value={stack()}>
      <FieldRow label="Name" error={error} description={description}>
        {(id, describedBy) => (
          <TextInput id={id} describedBy={describedBy} value="ada" onChange={none} />
        )}
      </FieldRow>
    </OverlayContext.Provider>
  );
}

// The open error box, or null.
function errorBox(): HTMLElement | null {
  return portal()?.querySelector<HTMLElement>('[role="dialog"][aria-label="Error: Name"]') ?? null;
}

describe("The error of a field (DS-G answer)", () => {
  it("DS-FORM-14: the error words open from a click and from the keyboard", () => {
    const container = mount(nameRow("Write a name."));
    const circle = one<HTMLButtonElement>(container, "button.ferr");

    click(circle);
    const first = { text: errorBox()?.textContent ?? null, expanded: circle.getAttribute("aria-expanded") };

    click(circle);
    const afterSecond = errorBox();

    // Enter on the error button (a click stands for it).
    click(circle);
    const box = errorBox();
    const focused = box != null && document.activeElement === box;

    key(box ?? circle, "Escape");

    expect(first).toEqual({ text: "Write a name.", expanded: "true" });
    expect(afterSecond).toBeNull();
    expect(box).not.toBeNull();
    expect(focused).toBe(true);
    expect(errorBox()).toBeNull();
    expect(document.activeElement).toBe(circle);
  });

  // (DS-G3) DS-FORM-15 is retired: DS-FORM-18 replaces it.
  it("DS-FORM-18: Tab goes error, info, then the control", () => {
    const container = mount(nameRow("Write a name.", "The name of the agent."));
    const row = one(container, ".fr");
    const focusable = [
      ...row.querySelectorAll<HTMLElement>("button, a[href], input, select, textarea, [tabindex]"),
    ].filter((element) => element.getAttribute("tabindex") !== "-1");
    const names = focusable.map((element) =>
      element.matches("button.finfo")
        ? "finfo"
        : element.matches("button.ferr")
          ? "ferr"
          : element.tagName.toLowerCase()
    );

    expect(names).toEqual(["ferr", "finfo", "input"]);
  });

  it("DS-FORM-16: a new error does not open by itself", () => {
    const container = document.createElement("div");

    document.body.append(container);
    const root = createRoot(container);

    try {
      act(() => root.render(nameRow()));
      const input = one<HTMLInputElement>(container, "input");

      focusOn(input);
      act(() => root.render(nameRow("Write a name.")));

      expect(container.querySelector("button.ferr")).not.toBeNull();
      expect(portal()?.querySelector(".pop") ?? null).toBeNull();
      expect(document.activeElement).toBe(input);
    } finally {
      act(() => root.unmount());
      container.remove();
    }
  });
});
