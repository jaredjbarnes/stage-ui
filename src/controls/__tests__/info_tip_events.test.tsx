// @vitest-environment happy-dom
import { afterEach, describe, expect, it } from "vitest";
import { OverlayContext } from "../../overlay/overlay_context";
import { OverlayStack } from "../../overlay/overlay_stack";
import { click, focusOn, key, mount, one, pointerDown, portal, unmountAll } from "../../testing/dom_mount";
import { FieldRow } from "../field_row";
import { TextInput } from "../text_input";

// (design system 0.2.0, DS-G) The description of a field behind its info button, in happy-dom.
// (DS-G ruling 2) A browser turns Enter on a button into a click; happy-dom does not, so the test
// clicks the button to stand for Enter. The browser scenarios check the real keys.
// Nothing waits on time.

afterEach(unmountAll);

const none = () => {};

function nameRow(disabled?: boolean): HTMLElement {
  return mount(
    <OverlayContext.Provider value={new OverlayStack()}>
      <FieldRow label="Name" description="The name of the agent." disabled={disabled}>
        {(id, describedBy) => (
          <TextInput id={id} describedBy={describedBy} value="ada" onChange={none} />
        )}
      </FieldRow>
    </OverlayContext.Provider>
  );
}

// The open description box, or null.
function tipBox(): HTMLElement | null {
  return portal()?.querySelector<HTMLElement>('[role="dialog"][aria-label="About Name"]') ?? null;
}

describe("The description of a field (DS-G)", () => {
  it("DS-FORM-08: the description opens and closes from the keyboard", () => {
    const container = nameRow();
    const info = one<HTMLButtonElement>(container, "button.finfo");

    // Enter on the info button (a click stands for it).
    click(info);
    const box = tipBox();
    const opened = {
      text: box?.textContent ?? "",
      expanded: info.getAttribute("aria-expanded"),
      focused: box != null && document.activeElement === box,
    };

    key(box ?? info, "Escape");

    expect(opened).toEqual({ text: "The name of the agent.", expanded: "true", focused: true });
    expect(tipBox()).toBeNull();
    expect(info.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(info);
  });

  it("DS-FORM-09: a click outside or a Tab out closes the description", () => {
    const container = nameRow();
    const info = one<HTMLButtonElement>(container, "button.finfo");

    click(info);
    pointerDown(document.body);
    const closedByPointer = tipBox() == null;
    const focusOnInfo = document.activeElement === info;

    click(info);
    const reopened = tipBox() != null;

    focusOn(one<HTMLInputElement>(container, "input"));

    expect(closedByPointer).toBe(true);
    expect(focusOnInfo).toBe(false);
    expect(reopened).toBe(true);
    expect(tipBox()).toBeNull();
  });

  it("DS-FORM-11: the description works in a disabled row", () => {
    const container = nameRow(true);

    click(one<HTMLButtonElement>(container, "button.finfo"));

    expect(tipBox()?.textContent).toBe("The name of the agent.");
    expect(one<HTMLInputElement>(container, "input").disabled).toBe(true);
  });
});
