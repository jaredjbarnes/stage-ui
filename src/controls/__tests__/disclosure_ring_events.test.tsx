// @vitest-environment happy-dom
import { afterEach, describe, expect, it } from "vitest";
import { ringHostOf } from "../../focus/focus_ring_tracker";
import { OverlayContext } from "../../overlay/overlay_context";
import { OverlayStack } from "../../overlay/overlay_stack";
import { mount, one, unmountAll } from "../../testing/dom_mount";
import { DisclosureRow } from "../disclosure_row";
import { FieldRow } from "../field_row";
import { FormGroup } from "../form_group";
import { TextInput } from "../text_input";

// (stage-ui 0.4.0, fix batch job 3, ACC-RING2, D21) A DisclosureRow draws one focus ring, on the
// row, like a FieldRow. In happy-dom. Nothing waits on time.
// STAGE-ACC-12 (the accordion rings in use) is a browser check.

afterEach(unmountAll);

const none = () => {};

// The ring classes of an element (each class that starts with "ring-").
const ringClassesOf = (element: Element) => [...element.classList].filter((name) => name.startsWith("ring-")).sort();

describe("The ring of a DisclosureRow (stage-ui 0.4.0, D21)", () => {
  it("STAGE-ACC-11: a DisclosureRow draws one ring, on the row", () => {
    const container = mount(
      <OverlayContext.Provider value={new OverlayStack()}>
        <FormGroup>
          <DisclosureRow label="Advanced" summary="2 settings">
            <span />
          </DisclosureRow>
          <FieldRow label="Name">
            {(id, describedBy) => <TextInput id={id} describedBy={describedBy} value="ada" onChange={none} />}
          </FieldRow>
        </FormGroup>
      </OverlayContext.Provider>
    );
    const row = one(container, "div.fr.disc");
    const button = one(row, "button.disc-btn");
    const nameRow = [...container.querySelectorAll("div.fr")].find((element) => !element.classList.contains("disc"));

    expect(nameRow).toBeDefined();
    expect(ringClassesOf(row)).toContain("ring-in-within");
    expect(ringClassesOf(row)).toEqual(ringClassesOf(nameRow as Element));
    expect(button.classList.contains("ring-in")).toBe(false);
    expect(ringHostOf(button)).toBe(row);
  });
});
