// @vitest-environment happy-dom
import { afterEach, describe, expect, it } from "vitest";
import { OverlayContext } from "../../overlay/overlay_context";
import { OverlayStack } from "../../overlay/overlay_stack";
import { click, mount, one, portal, unmountAll } from "../../testing/dom_mount";
import { DisclosureRow } from "../disclosure_row";
import { FieldRow } from "../field_row";
import { FormGroup } from "../form_group";
import { TextInput } from "../text_input";

// (stage-ui 0.4.0, rev 6, ACCORDION) An error in a closed DisclosureRow shows on its head, in
// happy-dom: the ErrorTip words show only when the tip opens. Nothing waits on time.

afterEach(unmountAll);

describe("The error of a closed DisclosureRow (stage-ui 0.4.0)", () => {
  it("STAGE-ACC-03: an error in a closed row shows on the head", () => {
    const container = mount(
      <OverlayContext.Provider value={new OverlayStack()}>
        <FormGroup>
          <DisclosureRow label="Advanced" error="Fix the port">
            <FieldRow label="Port">
              {(id, describedBy) => (
                <TextInput id={id} describedBy={describedBy} value="" onChange={() => {}} />
              )}
            </FieldRow>
          </DisclosureRow>
        </FormGroup>
      </OverlayContext.Provider>
    );
    const head = one(container, "div.fr.disc");
    const rows = one(container, "div.fsub");

    click(one<HTMLButtonElement>(head, "button.ftip"));
    const words = portal()?.querySelector('[role="dialog"]')?.textContent ?? null;

    expect(head.classList.contains("bad")).toBe(true);
    expect(words).toBe("Fix the port");
    expect(rows.hidden).toBe(true);
  });
});
