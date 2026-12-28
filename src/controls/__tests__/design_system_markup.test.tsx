import { describe, expect, it } from "vitest";
import { declarationOf, stageCssRules } from "../../testing/css_rules";
import { attrOf, classesOf, markupOf, tagsOf, textOf } from "../../testing/markup";
import { Button } from "../button";
import { Chip } from "../chip";
import { FieldRow } from "../field_row";
import { FormGroup } from "../form_group";
import { List, ListRow } from "../list_row";
import { SearchField } from "../search_field";
import { Segmented } from "../segmented";
import { TextArea } from "../text_area";
import { TextInput, type TextInputKind } from "../text_input";
import { TextLink } from "../text_link";
import { Tick } from "../tick";
import { ValueRow } from "../value_row";

// (design system 0.2.0) The markup of the controls. Node, no DOM: each control draws to a string,
// and the test reads its tags and attributes. The press, change and key paths need a DOM: they are
// in design_system_events.test.tsx.

const none = () => {};

// A FieldRow "Name" with a TextInput, as an app composes it.
function nameRow(error?: string, help?: string) {
  return markupOf(
    <FormGroup>
      <FieldRow label="Name" error={error} help={help}>
        {(id, describedBy) => (
          <TextInput id={id} describedBy={describedBy} value="ada" onChange={none} />
        )}
      </FieldRow>
    </FormGroup>
  );
}

describe("Button and TextLink (design system 0.2.0)", () => {
  it("DS-BTN-01: a button never submits by chance", () => {
    const [button] = tagsOf(markupOf(<Button label="Save" onClick={none} />), "button");

    expect(attrOf(button ?? "", "type")).toBe("button");
    expect([...classesOf(button ?? "")].sort()).toEqual(["btn", "md", "ring-in", "secondary"]);
  });

  it("DS-BTN-02: busy and disabled stop the press (markup)", () => {
    const [busy] = tagsOf(markupOf(<Button label="Save" busy onClick={none} />), "button");
    const [disabled] = tagsOf(markupOf(<Button label="Save" disabled onClick={none} />), "button");

    expect(attrOf(busy ?? "", "aria-busy")).toBe("true");
    expect(attrOf(disabled ?? "", "disabled")).not.toBeNull();
  });

  it("DS-BTN-03: an icon-only button has a name", () => {
    const markup = markupOf(<Button label="New agent" icon="plus" iconOnly onClick={none} />);
    const [button] = tagsOf(markup, "button");

    expect(attrOf(button ?? "", "aria-label")).toBe("New agent");
    expect(attrOf(button ?? "", "title")).toBe("New agent");
    expect(textOf(markup).trim()).toBe("");
  });

  it("DS-BTN-04: a text link does not look like a button", () => {
    const markup = markupOf(<TextLink label="Open ada" onOpen={none} />);
    const classes = classesOf(tagsOf(markup, "button")[0] ?? tagsOf(markup, "a")[0] ?? "");

    expect(classes).toContain("tlink");
    expect(classes).toContain("ring-in");
    expect(classes).not.toContain("btn");
    expect(textOf(markup)).toContain("Open ada");
  });
});

describe("Form layout (design system 0.2.0)", () => {
  it("DS-FORM-01: the label names the control", () => {
    const markup = nameRow();
    const [label] = tagsOf(markup, "label");
    const [input] = tagsOf(markup, "input");
    const id = attrOf(input ?? "", "id");

    expect(id).toBeTruthy();
    expect(attrOf(label ?? "", "for")).toBe(id);
  });

  it("DS-FORM-02: an error is tied to its control", () => {
    const markup = nameRow("Write a name", "The name of the agent.");
    const [input] = tagsOf(markup, "input");
    const describedBy = attrOf(input ?? "", "aria-describedby") ?? "";
    const errorTag = [...markup.matchAll(/<(\w+)(\s[^>]*)?>Write a name</g)][0]?.[2] ?? "";

    expect(attrOf(input ?? "", "aria-invalid")).toBe("true");
    expect(describedBy).not.toBe("");
    expect(attrOf(errorTag, "id")).toBe(describedBy);
    expect(markup).not.toContain("The name of the agent.");
  });

  it("DS-FORM-03: a read-only fact is not focusable", () => {
    const markup = markupOf(
      <FormGroup>
        <ValueRow
          label="Created"
          value="Dec 26, 2026"
          action={<Button label="Copy" kind="ghost" size="sm" onClick={none} />}
        />
      </FormGroup>
    );
    const focusable = [...markup.matchAll(/<(\w+)(\s[^>]*)?>/g)].filter(
      ([, name, attrs]) =>
        ["button", "a", "input", "select", "textarea"].includes(name ?? "") ||
        attrOf(attrs ?? "", "tabindex") != null
    );

    expect(markup).not.toContain("tabindex");
    expect(focusable).toHaveLength(1);
    expect(focusable[0]?.[1]).toBe("button");
    expect(textOf(markup)).toContain("Copy");
  });
});

describe("Text inputs (design system 0.2.0)", () => {
  it("DS-INPUT-01: each kind gives the right input", () => {
    const inputOf = (kind: TextInputKind) => {
      const markup = markupOf(<TextInput id={`f-${kind}`} kind={kind} value="" onChange={none} />);

      return { markup, input: tagsOf(markup, "input")[0] ?? "" };
    };
    const text = inputOf("text");
    const email = inputOf("email");
    const password = inputOf("password");
    const number = inputOf("number");
    const money = inputOf("money");
    const date = inputOf("date");

    expect(attrOf(text.input, "type") ?? "text").toBe("text");
    expect(attrOf(email.input, "type")).toBe("email");
    expect(attrOf(password.input, "type")).toBe("password");
    expect(attrOf(number.input, "inputmode")).toBe("numeric");
    expect(attrOf(money.input, "inputmode")).toBe("decimal");
    expect(textOf(money.markup)).toContain("$");
    expect(attrOf(date.input, "type")).toBe("date");
  });

  it("DS-INPUT-02: the search light runs only on request (breaking change)", () => {
    // `attention` is the 0.2.0 prop of SearchField (see search_field.tsx).
    const Search = SearchField as (props: Record<string, unknown>) => JSX.Element;
    const quiet = markupOf(<Search value="" placeholder="Search agents" onChange={none} />);
    const asked = markupOf(<Search value="" placeholder="Search agents" attention onChange={none} />);
    const classesIn = (markup: string) => tagsOf(markup, "label").flatMap(classesOf);

    expect(classesIn(quiet)).not.toContain("attn");
    expect(classesIn(asked)).toContain("attn");
  });
});

describe("TextArea (design system 0.2.0)", () => {
  it("DS-AREA-02: mono only for code", () => {
    const mono = markupOf(<TextArea label="AGENTS.md" value="# Notes" mono onChange={none} />);
    const prose = markupOf(<TextArea label="Purpose" value="Sell shoes." onChange={none} />);
    const areaOf = (markup: string) => tagsOf(markup, "textarea")[0] ?? "";

    expect(classesOf(areaOf(mono))).toContain("mono");
    expect(classesOf(areaOf(prose))).not.toContain("mono");
    // resize none: in the style of the textarea, or in a CSS rule of one of its classes.
    const resizeRules = stageCssRules().filter(
      ({ body }) => declarationOf(body, "resize") === "none"
    );
    const hasNoResize = (markup: string) => {
      const tag = areaOf(markup);
      const inline = (attrOf(tag, "style") ?? "").replace(/\s/g, "").includes("resize:none");
      const classes = classesOf(tag);

      return (
        inline ||
        resizeRules.some(({ selector }) =>
          classes.some((name) => new RegExp(`\\.${name}(?![\\w-])`).test(selector))
        )
      );
    };

    expect(hasNoResize(mono)).toBe(true);
    expect(hasNoResize(prose)).toBe(true);
  });
});

describe("Choices (design system 0.2.0)", () => {
  it("DS-CHOICE-01: the whole tick row toggles (markup)", () => {
    const markup = markupOf(
      <Tick label="Agents may use the network" checked onToggle={none} />
    );
    const labelAt = markup.indexOf("<label");
    const inputAt = markup.indexOf("<input");
    const labelEnd = markup.indexOf("</label>");

    expect(labelAt).toBeGreaterThanOrEqual(0);
    expect(inputAt).toBeGreaterThan(labelAt);
    expect(inputAt).toBeLessThan(labelEnd);
    expect(attrOf(tagsOf(markup, "input")[0] ?? "", "checked")).not.toBeNull();
  });

  it("DS-CHOICE-02: only the selected segment is in the Tab order (markup)", () => {
    const markup = markupOf(
      <Segmented
        label="View"
        value="home"
        options={[
          { key: "home", label: "Home" },
          { key: "apps", label: "Apps" },
        ]}
        onChange={none}
      />
    );
    const [home, apps] = tagsOf(markup, "button");

    expect(attrOf(home ?? "", "tabindex")).toBe("0");
    expect(attrOf(apps ?? "", "tabindex")).toBe("-1");
    expect(classesOf(home ?? "")).toContain("ring-in");
  });

  it("DS-CHOICE-03: a chip states its state", () => {
    const markup = markupOf(<Chip label="Mine" pressed count={3} onToggle={none} />);
    const [button] = tagsOf(markup, "button");
    const text = textOf(markup);

    expect(attrOf(button ?? "", "aria-pressed")).toBe("true");
    expect(text).toContain("Mine");
    expect(text.indexOf("3")).toBeGreaterThan(text.indexOf("Mine"));
  });
});

describe("List and ListRow (design system 0.2.0)", () => {
  it("DS-LIST-01: a row is one button with its parts", () => {
    const markup = markupOf(
      <List label="Agents">
        <ListRow
          title="ada"
          detail="Writes the code"
          trailing={<span className="badge-sample">2</span>}
          onOpen={none}
        />
      </List>
    );
    const buttons = tagsOf(markup, "button");
    const titleAt = markup.indexOf(">ada<");
    const detailAt = markup.indexOf("Writes the code");
    const trailingAt = markup.indexOf("badge-sample");
    const detailTag = [...markup.matchAll(/<(\w+)(\s[^>]*)?>Writes the code</g)][0]?.[2] ?? "";

    expect(buttons).toHaveLength(1);
    expect(classesOf(buttons[0] ?? "")).toEqual(expect.arrayContaining(["lrow", "ring-in"]));
    expect(titleAt).toBeGreaterThan(markup.indexOf("<button"));
    expect(detailAt).toBeGreaterThan(titleAt);
    expect(trailingAt).toBeGreaterThan(detailAt);
    // The spec names no class: "ellipsis" or "ell" is accepted.
    expect(classesOf(detailTag).some((name) => name === "ellipsis" || name === "ell")).toBe(true);
  });
});
