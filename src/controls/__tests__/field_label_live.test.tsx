// @vitest-environment happy-dom
import { afterEach, describe, expect, it } from "vitest";
import { drawnFragment, mountRedrawable, unmountRedrawable } from "../../testing/dom_redraw";
import { one } from "../../testing/dom_mount";
import { FieldRow } from "../field_row";
import { TextInput } from "../text_input";

// (design system 0.3.0, S-01) FieldLabel: the hidden error copy is a live region that is always
// present, and the label has an id. The markup halves draw to a string; DS-LABEL-02 mounts in
// happy-dom and keeps one DOM node across draws. Nothing waits on time.

afterEach(unmountRedrawable);

const none = () => {};

function row(label: string, error?: string | null) {
  return (
    <FieldRow label={label} error={error}>
      {(id, describedBy) => <TextInput id={id} describedBy={describedBy} value="ada" onChange={none} />}
    </FieldRow>
  );
}

function errorCopyOf(scope: ParentNode, rowId: string): Element | null {
  return scope.querySelector(`[id="${rowId}-error"]`);
}

describe("FieldLabel: live error copy, label id (design system 0.3.0)", () => {
  it("DS-LABEL-01: the live error copy is present with no error", () => {
    const drawn = drawnFragment(row("Name"));
    const input = one<HTMLInputElement>(drawn, "input");
    const copy = errorCopyOf(drawn, input.id);

    expect(input.id).not.toBe("");
    expect(copy).not.toBeNull();
    expect(copy?.getAttribute("aria-live")).toBe("polite");
    expect(copy?.textContent).toBe("");
    expect((input.getAttribute("aria-describedby") ?? "").split(/\s+/)).not.toContain(`${input.id}-error`);
  });

  it("DS-LABEL-02: a new error goes into the same live node", () => {
    const { container, redraw } = mountRedrawable(row("Name", null));
    const input = one<HTMLInputElement>(container, "input");
    const kept = errorCopyOf(container, input.id);
    const seen: { same: boolean; text: string | null; describedBy: string[] }[] = [];

    for (const error of ["Write a name.", "Use 40 letters or fewer."]) {
      redraw(row("Name", error));
      seen.push({
        same: kept != null && errorCopyOf(container, input.id) === kept,
        text: kept?.textContent ?? null,
        describedBy: (input.getAttribute("aria-describedby") ?? "").split(/\s+/),
      });
    }

    expect(kept).not.toBeNull();
    expect(seen).toEqual([
      { same: true, text: "Write a name.", describedBy: expect.arrayContaining([`${input.id}-error`]) },
      { same: true, text: "Use 40 letters or fewer.", describedBy: expect.arrayContaining([`${input.id}-error`]) },
    ]);
  });

  it("DS-LABEL-03: the label has an id", () => {
    const drawn = drawnFragment(row("Color"));
    const input = one<HTMLInputElement>(drawn, "input");
    const label = one<HTMLLabelElement>(drawn, "label");

    expect(label.id).toBe(`${input.id}-label`);
    expect(label.getAttribute("for")).toBe(input.id);
  });
});
