// @vitest-environment happy-dom
import { afterEach, describe, expect, it } from "vitest";
import { drawnFragment, mountRedrawable, unmountRedrawable } from "../../testing/dom_redraw";
import { focusOn, one } from "../../testing/dom_mount";
import { Button } from "../button";
import { FieldRow } from "../field_row";
import { TextArea } from "../text_area";
import { TextInput, type TextInputProps } from "../text_input";

// (design system 0.3.0) The new focus and autocomplete props of TextInput and TextArea. The markup
// halves draw to a string; the focus halves mount in happy-dom and read document.activeElement.
// Nothing waits on time.

afterEach(unmountRedrawable);

const none = () => {};

type InputExtras = Pick<TextInputProps, "panelFocus" | "autoFocus" | "autoComplete">;

function nameRow(value: string, extras: InputExtras) {
  return (
    <FieldRow label="Name">
      {(id, describedBy) => (
        <TextInput id={id} describedBy={describedBy} value={value} onChange={none} {...extras} />
      )}
    </FieldRow>
  );
}

// A row with an autoFocus input, then a Button after it.
function nameRowThenButton(value: string) {
  return (
    <>
      {nameRow(value, { autoFocus: true })}
      <Button label="Save" onClick={none} />
    </>
  );
}

function bioArea(value: string, extras: { panelFocus?: boolean; autoFocus?: boolean }) {
  return <TextArea label="Bio" value={value} onChange={none} {...extras} />;
}

function bioAreaThenButton(value: string) {
  return (
    <>
      {bioArea(value, { autoFocus: true })}
      <Button label="Save" onClick={none} />
    </>
  );
}

describe("TextInput and TextArea: focus and autocomplete (design system 0.3.0)", () => {
  it("DS-INPUT-07: panelFocus marks the input", () => {
    const marked = one<HTMLInputElement>(drawnFragment(nameRow("ada", { panelFocus: true })), "input");
    const plain = one<HTMLInputElement>(drawnFragment(nameRow("ada", {})), "input");

    expect(marked.getAttribute("data-panel-focus")).toBe("");
    expect(plain.hasAttribute("data-panel-focus")).toBe(false);
  });

  it("DS-INPUT-08: autoFocus focuses one time", () => {
    const { container, redraw } = mountRedrawable(nameRowThenButton("ada"));
    const input = one<HTMLInputElement>(container, "input");
    const button = one<HTMLButtonElement>(container, "button");
    const afterMount = document.activeElement === input;

    focusOn(button);
    redraw(nameRowThenButton("ada lovelace"));

    expect(afterMount).toBe(true);
    expect(input.value).toBe("ada lovelace");
    expect(document.activeElement).toBe(button);
  });

  it("DS-INPUT-09: autoComplete goes to the input", () => {
    const birthday = one<HTMLInputElement>(drawnFragment(nameRow("", { autoComplete: "bday" })), "input");
    const plain = one<HTMLInputElement>(drawnFragment(nameRow("", {})), "input");

    expect(birthday.getAttribute("autocomplete")).toBe("bday");
    expect(plain.getAttribute("autocomplete")).toBe("off");
  });

  it("DS-AREA-07: panelFocus marks the textarea", () => {
    const marked = one<HTMLTextAreaElement>(drawnFragment(bioArea("Sells shoes.", { panelFocus: true })), "textarea");
    const plain = one<HTMLTextAreaElement>(drawnFragment(bioArea("Sells shoes.", {})), "textarea");

    expect(marked.getAttribute("data-panel-focus")).toBe("");
    expect(plain.hasAttribute("data-panel-focus")).toBe(false);
  });

  it("DS-AREA-08: autoFocus focuses the textarea one time", () => {
    const { container, redraw } = mountRedrawable(bioAreaThenButton("Sells shoes."));
    const area = one<HTMLTextAreaElement>(container, "textarea");
    const button = one<HTMLButtonElement>(container, "button");
    const afterMount = document.activeElement === area;

    focusOn(button);
    redraw(bioAreaThenButton("Sells shoes. Answers the mail."));

    expect(afterMount).toBe(true);
    expect(area.value).toBe("Sells shoes. Answers the mail.");
    expect(document.activeElement).toBe(button);
  });
});
