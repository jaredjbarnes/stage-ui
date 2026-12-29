// @vitest-environment happy-dom
import { afterEach, describe, expect, it } from "vitest";
import { markupOf } from "../../testing/markup";
import { drawnFragment, mountRedrawable, unmountRedrawable } from "../../testing/dom_redraw";
import { focusOn, one } from "../../testing/dom_mount";
import { TextInput } from "../text_input";
import { FieldRow } from "../field_row";
import { FormGroup } from "../form_group";
import { Tick } from "../tick";
import { ValueRow } from "../value_row";

// (design system 0.3.0, N-54) FormGroup: the error of a whole group. The markup halves draw to a
// string; DS-FORM-24 mounts in happy-dom and keeps the live node across draws. Nothing waits on
// time.

afterEach(unmountRedrawable);

const none = () => {};

function daysGroup(error: string | null) {
  return (
    <FormGroup title="Days" error={error}>
      <Tick label="Monday" checked={false} onToggle={none} />
      <Tick label="Tuesday" checked={false} onToggle={none} />
    </FormGroup>
  );
}

// The element that an id reference names, in a scope.
function named(scope: ParentNode, id: string | null): Element | null {
  return id == null || id === "" ? null : scope.querySelector(`[id="${id}"]`);
}

// A Days group with a name field in it. `error` absent: the app gives no error prop at all.
function daysGroupWithField(error?: string) {
  const field = (
    <FieldRow label="Name">
      {(id, describedBy) => <TextInput id={id} describedBy={describedBy} value="ada" onChange={none} />}
    </FieldRow>
  );

  return error === undefined ? (
    <FormGroup title="Days">{field}</FormGroup>
  ) : (
    <FormGroup title="Days" error={error}>
      {field}
    </FormGroup>
  );
}

describe("FormGroup: error state (design system 0.3.0)", () => {
  it("DS-FORM-23: a group error is a disc left of the caption", () => {
    const drawn = drawnFragment(daysGroup("Tick at least one day."));
    const group = one(drawn, ".fgroup");
    const caption = one(group, ".cap");
    const disc = one<HTMLButtonElement>(caption, "button.ferr");
    const title = named(drawn, group.getAttribute("aria-labelledby"));
    const described = named(drawn, group.getAttribute("aria-describedby"));

    expect(disc.getAttribute("aria-label")).toBe("Error: Days");
    // The disc comes before the title text in the caption.
    expect(title != null && (disc.compareDocumentPosition(title) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0).toBe(true);
    expect(group.classList.contains("bad")).toBe(true);
    expect(group.getAttribute("role")).toBe("group");
    expect(title?.textContent).toBe("Days");
    expect(title != null && caption.contains(title)).toBe(true);
    expect(described?.getAttribute("aria-live")).toBe("polite");
    expect(described?.textContent).toBe("Tick at least one day.");
  });

  it("DS-FORM-24: a group error appears in the same live node", () => {
    const { container, redraw } = mountRedrawable(daysGroup(null));
    const group = one(container, ".fgroup");
    const titleId = group.getAttribute("aria-labelledby") ?? "";
    const groupId = titleId.replace(/-title$/, "");
    const kept = named(container, `${groupId}-error`);
    const before = {
      disc: container.querySelector("button.ferr") != null,
      bad: group.classList.contains("bad"),
      text: kept?.textContent ?? null,
    };

    redraw(daysGroup("Tick at least one day."));

    expect(titleId).toMatch(/-title$/);
    expect(kept).not.toBeNull();
    expect(before).toEqual({ disc: false, bad: false, text: "" });
    expect(named(container, `${groupId}-error`)).toBe(kept);
    expect(kept?.textContent).toBe("Tick at least one day.");
    expect(container.querySelector("button.ferr")).not.toBeNull();
  });

  it("DS-FORM-26: a change of the error prop keeps the rows and the focus", () => {
    const { container, redraw } = mountRedrawable(daysGroupWithField());
    const input = one<HTMLInputElement>(container, "input");

    focusOn(input);
    const seen: { same: boolean; focused: boolean }[] = [];

    for (const error of ["Tick at least one day.", undefined]) {
      redraw(daysGroupWithField(error));
      seen.push({
        same: input.isConnected && container.querySelector("input") === input,
        focused: document.activeElement === input,
      });
    }

    expect(seen).toEqual([
      { same: true, focused: true },
      { same: true, focused: true },
    ]);
  });

  it("DS-FORM-25: no error prop keeps the 0.2.0 markup", () => {
    const markup = markupOf(
      <FormGroup title="Agent" note="The name never changes.">
        <ValueRow label="Name" value="ada" />
      </FormGroup>
    );

    // The markup of this group at the 0.2.0 release (57826cc).
    expect(markup).toBe(
      '<div class="fgroup"><div class="cap gcap">Agent</div><div class="group"><div class="fr value"><span class="l">Name</span><span class="v">ada</span></div></div><div class="foot">The name never changes.</div></div>'
    );
  });

  it("DS-FORM-25: the type refuses an error with no title", () => {
    // @ts-expect-error An error needs a title: the error is drawn as the caption of the group.
    const refused = <FormGroup error="x">{null}</FormGroup>;

    expect(refused).not.toBeNull();
  });
});
