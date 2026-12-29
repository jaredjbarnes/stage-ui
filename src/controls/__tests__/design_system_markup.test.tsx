import { describe, expect, it } from "vitest";
import { fixedToday } from "../../time/fixed_today";
import { declarationOf, stageCssRules } from "../../testing/css_rules";
import { attrOf, classesOf, markupOf, tagsOf, textOf } from "../../testing/markup";
import { Button } from "../button";
import { Chip } from "../chip";
import { DateInput } from "../date_input";
import { FieldRow } from "../field_row";
import { FormGroup } from "../form_group";
import { Icon } from "../icon";
import { List, ListRow } from "../list_row";
import { SearchField } from "../search_field";
import { Segmented } from "../segmented";
import { SelectRow } from "../select_row";
import { TextArea } from "../text_area";
import { INPUT_OF, TextInput, type TextInputKind } from "../text_input";
import { TextLink } from "../text_link";
import { Tick } from "../tick";
import { ValueRow } from "../value_row";

// (design system 0.2.0) The markup of the controls. Node, no DOM: each control draws to a string,
// and the test reads its tags and attributes. The press, change and key paths need a DOM: they are
// in design_system_events.test.tsx.

const none = () => {};

// A FieldRow "Name" with a TextInput, as an app composes it.
// (DS-G) `help` is gone: `description` replaces it; `disabled` is on the row.
interface NameRowProps {
  error?: string;
  description?: string;
  disabled?: boolean;
}

function nameRow({ error, description, disabled }: NameRowProps = {}) {
  return markupOf(
    <FormGroup>
      <FieldRow label="Name" error={error} description={description} disabled={disabled}>
        {(id, describedBy) => (
          <TextInput id={id} describedBy={describedBy} value="ada" onChange={none} />
        )}
      </FieldRow>
    </FormGroup>
  );
}


// (DS-G) Each open tag of the markup with its place, its name and its attribute text.
interface PlacedTag {
  at: number;
  name: string;
  attrs: string;
}

// The first tag of this name (with this class, when given), or a tag at -1 when there is none.
function firstTag(markup: string, name: string, className?: string): PlacedTag {
  const tags = [...markup.matchAll(/<(\w+)(\s[^>]*)?>/g)].map((m) => ({
    at: m.index ?? -1,
    name: m[1] ?? "",
    attrs: m[2] ?? "",
  }));

  return (
    tags.find(
      (tag) => tag.name === name && (className == null || classesOf(tag.attrs).includes(className))
    ) ?? { at: -1, name, attrs: "" }
  );
}

// The number of times a text shows in the markup.
function countOf(markup: string, text: string): number {
  return markup.split(text).length - 1;
}

// The attribute text of the open tag right before a text ("" when there is none).
function tagBeforeText(markup: string, text: string): string {
  return [...markup.matchAll(/<\w+(\s[^>]*)?>([^<]*)</g)].find((m) => m[2] === text)?.[1] ?? "";
}

// The d of the first path of an icon, to find that icon in a markup.
function iconPathOf(name: "calendar" | "down"): string {
  return attrOf(tagsOf(markupOf(<Icon name={name} />), "path")[0] ?? "", "d") ?? "";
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

  // (DS-G) DS-FORM-02 is retired (by DS-FORM-04 and DS-FORM-05). DS-FORM-04 is retired too (the
  // DS-G answer): DS-FORM-13 replaces it.
  it("DS-FORM-05: a description is behind the info icon, and read with the control", () => {
    const markup = nameRow({ error: "Write a name.", description: "The name of the agent." });
    const input = firstTag(markup, "input");
    const id = attrOf(input.attrs, "id") ?? "";
    const label = firstTag(markup, "label");
    const info = firstTag(markup, "button", "finfo");
    const hidden = tagBeforeText(markup, "The name of the agent.");

    expect(id).not.toBe("");
    expect(info.at).toBeGreaterThan(label.at);
    expect(attrOf(info.attrs, "aria-label")).toBe("About Name");
    expect(attrOf(info.attrs, "aria-expanded")).toBe("false");
    expect(attrOf(info.attrs, "aria-controls") ?? "").not.toBe("");
    expect(classesOf(hidden)).toContain("sr");
    expect(attrOf(hidden, "id")).toBe(`${id}-desc`);
    expect(attrOf(input.attrs, "aria-describedby")).toBe(`${id}-desc ${id}-error`);
    // No popover is drawn, and no line holds the description: its text shows only in the .sr copy.
    expect(markup).not.toContain('role="dialog"');
    expect(firstTag(markup, "div", "pop").at).toBe(-1);
    expect(countOf(markup, "The name of the agent.")).toBe(1);
  });

  // (DS-G3) DS-FORM-13 is retired: DS-FORM-19 replaces it (the error button is before the label).
  it("DS-FORM-19: an error is a circle button before the label, tied to its control, with no line", () => {
    const markup = nameRow({ error: "Write a name." });
    const input = firstTag(markup, "input");
    const id = attrOf(input.attrs, "id") ?? "";
    const label = firstTag(markup, "label");
    const circle = firstTag(markup, "button", "ferr");
    const hidden = tagBeforeText(markup, "Write a name.");

    expect(id).not.toBe("");
    expect(circle.at).toBeGreaterThanOrEqual(0);
    expect(attrOf(circle.attrs, "aria-label")).toBe("Error: Name");
    expect(attrOf(circle.attrs, "aria-expanded")).toBe("false");
    expect(attrOf(circle.attrs, "aria-controls") ?? "").not.toBe("");
    expect(label.at).toBeGreaterThan(circle.at);
    expect(input.at).toBeGreaterThan(label.at);
    expect(classesOf(hidden)).toContain("sr");
    expect(attrOf(hidden, "id")).toBe(`${id}-error`);
    expect(countOf(markup, "Write a name.")).toBe(1);
    expect(attrOf(input.attrs, "aria-invalid")).toBe("true");
    expect(attrOf(input.attrs, "aria-describedby")).toBe(`${id}-error`);
    expect(classesOf(firstTag(markup, "div", "fr").attrs)).toContain("bad");
    expect(firstTag(markup, "div", "fnote").at).toBe(-1);
    expect(markup).not.toContain('role="dialog"');
  });

  it("DS-FORM-22: the error and the info icons differ in fill, color and size", () => {
    const markup = nameRow({ error: "Write a name.", description: "The name of the agent." });
    // The markup of a button, from its open tag to its end tag.
    const buttonOf = (className: string) => {
      const start = firstTag(markup, "button", className).at;

      return start < 0 ? "" : markup.slice(start, markup.indexOf("</button>", start));
    };
    const error = buttonOf("ferr");
    const info = buttonOf("finfo");
    const errorCircle = tagsOf(error, "circle")[0] ?? "";
    const infoCircle = tagsOf(info, "circle")[0] ?? "";
    const errorPaths = tagsOf(error, "path");

    expect(attrOf(tagsOf(error, "svg")[0] ?? "", "width")).toBe("16");
    expect(attrOf(errorCircle, "fill")).toBe("currentColor");
    expect(errorPaths.some((path) => (attrOf(path, "stroke") ?? "").includes("--bg"))).toBe(true);
    expect(classesOf(tagsOf(error, "button")[0] ?? "")).toContain("bad");
    expect(attrOf(tagsOf(info, "svg")[0] ?? "", "width")).toBe("14");
    expect(infoCircle).not.toBe("");
    expect(attrOf(infoCircle, "fill") ?? "none").toBe("none");
  });


  it("DS-FORM-06: a disabled row dims its label too", () => {
    const markup = nameRow({ disabled: true });
    const row = firstTag(markup, "div", "fr");
    const label = firstTag(markup, "label");

    expect(classesOf(row.attrs)).toContain("off");
    expect(attrOf(firstTag(markup, "input").attrs, "disabled")).not.toBeNull();
    expect(label.at).toBeGreaterThan(row.at);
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
  // (DS-G) DS-INPUT-01 is retired: DS-INPUT-05 replaces it.
  // (0.4.0, D30) money draws no "$": DS-INPUT-05 no longer expects it (STAGE-MONEY-03 checks that).
  it("DS-INPUT-05: each kind gives the right input; date is not a kind", () => {
    const inputOf = (kind: TextInputKind) => {
      const markup = markupOf(
        <FieldRow label={`A ${kind}`}>
          {(id, describedBy) => (
            <TextInput id={id} describedBy={describedBy} kind={kind} value="" onChange={none} />
          )}
        </FieldRow>
      );

      return { markup, input: tagsOf(markup, "input")[0] ?? "" };
    };
    const text = inputOf("text");
    const email = inputOf("email");
    const password = inputOf("password");
    const number = inputOf("number");
    const money = inputOf("money");
    // @ts-expect-error (DS-G) date is not a kind of TextInput: DateInput replaces it.
    const dateKind: TextInputKind = "date";

    expect(attrOf(text.input, "type") ?? "text").toBe("text");
    expect(attrOf(email.input, "type")).toBe("email");
    expect(attrOf(password.input, "type")).toBe("password");
    expect(attrOf(number.input, "inputmode")).toBe("numeric");
    expect(attrOf(money.input, "inputmode")).toBe("decimal");
    expect(Object.keys(INPUT_OF)).not.toContain(dateKind);
  });

  it("DS-INPUT-06: the reveal button follows the row", () => {
    const markup = markupOf(
      <FieldRow label="Key" disabled>
        {(id, describedBy) => (
          <TextInput
            id={id}
            describedBy={describedBy}
            kind="password"
            revealable
            value="secret"
            onChange={none}
          />
        )}
      </FieldRow>
    );
    const buttons = tagsOf(markup, "button");

    expect(attrOf(tagsOf(markup, "input")[0] ?? "", "disabled")).not.toBeNull();
    expect(buttons).toHaveLength(1);
    expect(attrOf(buttons[0] ?? "", "disabled")).not.toBeNull();
  });

  it("DS-INPUT-02: the search light runs only on request (breaking change)", () => {
    const quiet = markupOf(<SearchField value="" placeholder="Search agents" onChange={none} />);
    const asked = markupOf(<SearchField value="" placeholder="Search agents" attention onChange={none} />);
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

describe("The label parts of the other rows (DS-G3)", () => {
  // (DS-G3) DS-AREA-05 is retired: DS-AREA-06 replaces it.
  it("DS-AREA-06: the text area uses the same label parts", () => {
    const markup = markupOf(
      <FormGroup>
        <TextArea
          label="Purpose"
          value="Sell shoes."
          description="One or two lines."
          error="Write a purpose."
          onChange={none}
        />
      </FormGroup>
    );
    const area = firstTag(markup, "textarea");
    const id = attrOf(area.attrs, "id") ?? "";
    const label = firstTag(markup, "label");
    const info = firstTag(markup, "button", "finfo");
    const circle = firstTag(markup, "button", "ferr");

    expect(id).not.toBe("");
    expect(circle.at).toBeGreaterThanOrEqual(0);
    expect(attrOf(circle.attrs, "aria-label")).toBe("Error: Purpose");
    expect(label.at).toBeGreaterThan(circle.at);
    expect(info.at).toBeGreaterThan(label.at);
    expect(area.at).toBeGreaterThan(info.at);
    expect(attrOf(area.attrs, "aria-describedby")).toBe(`${id}-desc ${id}-error`);
    expect(attrOf(area.attrs, "aria-invalid")).toBe("true");
    expect(firstTag(markup, "div", "fnote").at).toBe(-1);
  });

  // (DS-G3) DS-SEL-05 is retired: DS-SEL-06 replaces it.
  it("DS-SEL-06: a select row has the label parts in order", () => {
    const markup = markupOf(
      <FormGroup>
        <SelectRow
          label="Week starts on"
          value="sun"
          options={[
            { key: "sun", label: "Sunday" },
            { key: "mon", label: "Monday" },
          ]}
          description="The first day of a week."
          error="Choose a day."
          onChange={none}
        />
      </FormGroup>
    );
    const select = firstTag(markup, "select");
    const id = attrOf(select.attrs, "id") ?? "";
    const label = firstTag(markup, "label");
    const info = firstTag(markup, "button", "finfo");
    const circle = firstTag(markup, "button", "ferr");
    const chevronAt = markup.indexOf(`d="${iconPathOf("down")}"`);

    expect(id).not.toBe("");
    expect(circle.at).toBeGreaterThanOrEqual(0);
    expect(label.at).toBeGreaterThan(circle.at);
    expect(info.at).toBeGreaterThan(label.at);
    expect(select.at).toBeGreaterThan(info.at);
    expect(chevronAt).toBeGreaterThan(select.at);
    expect(attrOf(select.attrs, "aria-describedby")).toBe(`${id}-desc ${id}-error`);
    expect(attrOf(select.attrs, "aria-invalid")).toBe("true");
  });
});

describe("DateInput (DS-G)", () => {
  // A DateInput in a FieldRow "Starts on", with the fixed day 2026-12-27.
  const startsOn = (value: "2026-12-27" | null, disabled?: boolean) =>
    markupOf(
      <FieldRow label="Starts on" disabled={disabled}>
        {(id, describedBy) => (
          <DateInput
            id={id}
            describedBy={describedBy}
            value={value}
            today={fixedToday("2026-12-27")}
            onChange={none}
          />
        )}
      </FieldRow>
    );

  it("DS-DATE-09: the closed field names its day", () => {
    const set = startsOn("2026-12-27");
    const empty = startsOn(null);
    const off = startsOn(null, true);
    const button = firstTag(set, "button");
    const labelFor = attrOf(firstTag(set, "label").attrs, "for");
    const calendarAt = set.indexOf(`d="${iconPathOf("calendar")}"`);

    expect(attrOf(button.attrs, "id")).toBe(labelFor);
    expect(textOf(set)).toContain("Dec 27, 2026");
    expect(attrOf(button.attrs, "aria-haspopup")).toBe("dialog");
    expect(attrOf(button.attrs, "aria-expanded")).toBe("false");
    expect(calendarAt).toBeGreaterThan(button.at);
    expect(textOf(empty)).toContain("Choose a day");
    expect(classesOf(tagBeforeText(empty, "Choose a day"))).toContain("faint");
    expect(attrOf(firstTag(off, "button").attrs, "disabled")).not.toBeNull();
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
    // The DS-AT4 ruling names the class: ellip.
    expect(classesOf(detailTag)).toContain("ellip");
  });
});
