import { describe, expect, it, onTestFinished } from "vitest";
import { attrOf, classesOf, markupOf, tagsOf, textOf } from "../../testing/markup";
import { DisclosurePresenter } from "../disclosure_presenter";
import { DisclosureRow } from "../disclosure_row";
import { DisclosureSection } from "../disclosure_section";
import { FieldRow } from "../field_row";
import { FormGroup } from "../form_group";
import { Icon } from "../icon";
import { NavRow } from "../nav_row";
import { OneOpenPresenter } from "../one_open_presenter";
import { TextInput } from "../text_input";

// (stage-ui 0.4.0, rev 6, ACCORDION) NavRow, DisclosureRow, DisclosureSection and OneOpenPresenter:
// the markup and the state. Node, no DOM.

const none = () => {};

// The tag of a name whose class list holds each of `classNames`, or "".
function tagWith(markup: string, name: string, ...classNames: string[]): string {
  return (
    tagsOf(markup, name).find((tag) => classNames.every((one) => classesOf(tag).includes(one))) ?? ""
  );
}

// The tag of a name with this id, or "".
const tagById = (markup: string, name: string, id: string | null) =>
  tagsOf(markup, name).find((tag) => id != null && attrOf(tag, "id") === id) ?? "";

function TwoRows() {
  return (
    <>
      <FieldRow label="Host">
        {(id, describedBy) => <TextInput id={id} describedBy={describedBy} value="" onChange={none} />}
      </FieldRow>
      <FieldRow label="Port">
        {(id, describedBy) => <TextInput id={id} describedBy={describedBy} value="" onChange={none} />}
      </FieldRow>
    </>
  );
}

// The parts of a DisclosureRow "Advanced" with two FieldRows, in a FormGroup.
function rowParts(markup: string) {
  const head = tagWith(markup, "div", "fr", "disc");
  const button = tagWith(markup, "button", "disc-btn");
  const rows = tagById(markup, "div", attrOf(button, "aria-controls"));

  return { head, button, rows };
}

describe("NavRow (stage-ui 0.4.0)", () => {
  it("STAGE-NAVROW-01: the markup of a NavRow", () => {
    const markup = markupOf(<NavRow label="Roles" value="3" onOpen={none} />);
    const button = tagsOf(markup, "button")[0] ?? "";
    const chev = markupOf(<Icon name="chev" size={16} />);

    expect(classesOf(button)).toEqual(["fr", "nav", "ring-in"]);
    expect(attrOf(button, "type")).toBe("button");
    expect(markup).toContain('<span class="l">Roles</span>');
    expect(markup).toContain('<span class="v">3</span>');
    expect(markup.endsWith(`${chev}</button>`)).toBe(true);
  });
});

describe("DisclosureRow, DisclosureSection, OneOpenPresenter (stage-ui 0.4.0)", () => {
  it("STAGE-ACC-01: a closed DisclosureRow", () => {
    const markup = markupOf(
      <FormGroup>
        <DisclosureRow label="Advanced">
          <TwoRows />
        </DisclosureRow>
      </FormGroup>
    );
    const { head, button, rows } = rowParts(markup);

    expect(head).not.toBe("");
    expect(markup.indexOf(button)).toBeGreaterThan(markup.indexOf(head));
    expect(attrOf(button, "aria-expanded")).toBe("false");
    expect(classesOf(rows)).toContain("fsub");
    expect(attrOf(rows, "role")).toBe("region");
    expect(attrOf(rows, "aria-labelledby")).toBe(attrOf(button, "id"));
    expect(attrOf(rows, "hidden")).not.toBeNull();
    expect(markup.indexOf(">Host<")).toBeGreaterThan(markup.indexOf(rows));
    expect(markup.indexOf(">Port<")).toBeGreaterThan(markup.indexOf(rows));
  });

  it("STAGE-ACC-02: defaultOpen and DisclosurePresenter(initialOpen)", () => {
    const markup = markupOf(
      <FormGroup>
        <DisclosureRow label="Advanced" defaultOpen>
          <TwoRows />
        </DisclosureRow>
      </FormGroup>
    );
    const { head, button, rows } = rowParts(markup);
    const opened = new DisclosurePresenter(true);
    const closed = new DisclosurePresenter();

    onTestFinished(() => {
      opened.dispose();
      closed.dispose();
    });

    expect(attrOf(button, "aria-expanded")).toBe("true");
    expect(classesOf(head)).toContain("open");
    expect(classesOf(rows)).toContain("fsub");
    expect(attrOf(rows, "hidden")).toBeNull();
    expect([opened.open.get(), closed.open.get()]).toEqual([true, false]);
  });

  it("STAGE-ACC-04: one open at a time", () => {
    const set = new OneOpenPresenter();
    const seen: (string | null)[] = [set.openKeyBroadcast.get()];
    const subscription = set.openKeyBroadcast.subscribe((key) => {
      seen.push(key);
    });

    onTestFinished(() => {
      subscription.unsubscribe();
      set.dispose();
    });
    set.handleToggle("a");
    set.handleToggle("b");
    set.handleToggle("b");
    set.handleOpen("a");
    set.handleClose();

    expect(seen).toEqual([null, "a", "b", null, "a", null]);
  });

  it("STAGE-ACC-05: the app opens a row", () => {
    const presenter = new DisclosurePresenter();

    onTestFinished(() => presenter.dispose());
    presenter.handleOpen();
    const markup = markupOf(
      <FormGroup>
        <DisclosureRow label="Advanced" source={{ disclosure: presenter }}>
          <TwoRows />
        </DisclosureRow>
      </FormGroup>
    );
    const { button, rows } = rowParts(markup);

    expect(attrOf(button, "aria-expanded")).toBe("true");
    expect(classesOf(rows)).toContain("fsub");
    expect(attrOf(rows, "hidden")).toBeNull();
  });

  it("STAGE-ACC-06: the markup of a DisclosureSection", () => {
    const markup = markupOf(
      <DisclosureSection title="Older runs">
        <FormGroup>
          <TwoRows />
        </FormGroup>
      </DisclosureSection>
    );
    const section = tagWith(markup, "section", "dsec");
    const caption = tagWith(markup, "h2", "cap", "gcap");
    const button = tagWith(markup, "button", "dsec-btn");
    const body = tagById(markup, "div", attrOf(button, "aria-controls"));
    // (C-UI040-02) tagsOf gives the attribute text only, so the caption starts at its "<h2".
    const captionStart = markup.lastIndexOf("<h2", markup.indexOf(caption));
    const captionEnd = markup.indexOf("</h2>", captionStart);

    expect(section).not.toBe("");
    expect(caption).not.toBe("");
    expect(markup.indexOf(button)).toBeGreaterThan(captionStart);
    expect(markup.indexOf(button)).toBeLessThan(captionEnd);
    expect(textOf(markup.slice(captionStart, captionEnd))).toBe("Older runs");
    expect(attrOf(button, "aria-expanded")).toBe("false");
    expect(body).not.toBe("");
    expect(attrOf(body, "role")).toBe("region");
    expect(attrOf(body, "hidden")).not.toBeNull();
  });
});
