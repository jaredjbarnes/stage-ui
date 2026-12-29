import { describe, expect, it } from "vitest";
import { attrOf, classesOf, markupOf, tagsOf, textOf } from "../../testing/markup";
import { Switch } from "../switch";
import { ToggleButton } from "../toggle_button";
import { ToggleGroup } from "../toggle_group";
import { toggledValues } from "../toggled_values";

// (stage-ui 0.4.0, rev 6, TOGGLE) Switch, ToggleButton, ToggleGroup and toggledValues: the markup and
// the pure rule. Node, no DOM.

const none = () => {};

// The tag of a name whose class list holds `className`, or "" when there is none.
function tagWith(markup: string, name: string, className: string): string {
  return tagsOf(markup, name).find((tag) => classesOf(tag).includes(className)) ?? "";
}

// The markup inside the first element whose open tag holds `className` (up to its close tag of the
// same name; enough for elements with no child of the same name).
function innerOf(markup: string, name: string, className: string): string {
  const open = new RegExp(`<${name}\\s[^>]*class="[^"]*\\b${className}\\b[^"]*"[^>]*>`).exec(markup);

  if (open == null) return "";
  const start = open.index + open[0].length;

  return markup.slice(start, markup.indexOf(`</${name}>`, start));
}

describe("Switch (stage-ui 0.4.0)", () => {
  it("STAGE-SWITCH-01: the markup of a Switch row", () => {
    const markup = markupOf(
      <Switch label="Show retired" detail="Show the retired agents" on onToggle={none} />
    );
    const row = tagsOf(markup, "label")[0] ?? "";
    const input = tagsOf(markup, "input")[0] ?? "";
    const track = tagWith(markup, "span", "sw");

    expect(classesOf(row)).toEqual(["fr", "switch", "ring-in-within"]);
    expect(tagWith(markup, "span", "tx")).not.toBe("");
    expect(textOf(innerOf(markup, "span", "l"))).toBe("Show retired");
    expect(textOf(innerOf(markup, "span", "d"))).toBe("Show the retired agents");
    expect(markup.indexOf('class="tx"')).toBeLessThan(markup.indexOf('class="l"'));
    expect(attrOf(input, "type")).toBe("checkbox");
    expect(attrOf(input, "role")).toBe("switch");
    expect(classesOf(input)).toEqual(["sr"]);
    expect(attrOf(input, "checked")).not.toBeNull();
    expect(attrOf(input, "aria-checked")).toBe("true");
    expect(attrOf(track, "aria-hidden")).toBe("true");
    expect(tagWith(markup, "span", "knob")).not.toBe("");
    expect(markup.indexOf('class="knob"')).toBeGreaterThan(markup.indexOf('class="sw"'));
  });

  it("STAGE-SWITCH-02: a disabled Switch", () => {
    const markup = markupOf(
      <Switch label="Show retired" detail="Show the retired agents" on disabled onToggle={none} />
    );

    expect(classesOf(tagsOf(markup, "label")[0] ?? "")).toContain("off");
    expect(attrOf(tagsOf(markup, "input")[0] ?? "", "disabled")).not.toBeNull();
  });
});

describe("ToggleButton (stage-ui 0.4.0)", () => {
  it("STAGE-TOGBTN-01: the markup of a pressed and a not pressed ToggleButton", () => {
    const on = tagsOf(markupOf(<ToggleButton label="Pin" pressed onToggle={none} />), "button")[0] ?? "";
    const offMarkup = markupOf(<ToggleButton label="Pin" pressed={false} onToggle={none} />);
    const off = tagsOf(offMarkup, "button")[0] ?? "";

    expect(classesOf(on)).toEqual(["btn", "secondary", "md", "ring-in", "tog", "on"]);
    expect(classesOf(off)).toEqual(["btn", "secondary", "md", "ring-in", "tog"]);
    expect([attrOf(on, "type"), attrOf(off, "type")]).toEqual(["button", "button"]);
    expect(textOf(offMarkup)).toBe("Pin");
    expect(attrOf(on, "aria-pressed")).toBe("true");
    expect(attrOf(off, "aria-pressed")).toBe("false");
  });

  it("STAGE-TOGBTN-02: an icon-only ToggleButton", () => {
    // C-UI040-01: IconName has no "pin"; the test uses "bold" until the architect rules.
    const markup = markupOf(
      <ToggleButton label="Pin" icon="bold" iconOnly size="sm" pressed={false} onToggle={none} />
    );
    const button = tagsOf(markup, "button")[0] ?? "";

    expect(attrOf(button, "aria-label")).toBe("Pin");
    expect(attrOf(button, "title")).toBe("Pin");
    expect(classesOf(button)).toEqual(expect.arrayContaining(["sm", "icon"]));
    expect(textOf(markup).trim()).toBe("");
  });
});

describe("ToggleGroup and toggledValues (stage-ui 0.4.0)", () => {
  it("STAGE-TOGGRP-01: toggledValues keeps the options order", () => {
    const options = ["a", "b", "c"];

    expect([
      toggledValues(["b"], "a", options),
      toggledValues(["a", "b"], "a", options),
      toggledValues(["x"], "c", options),
    ]).toEqual([["a", "b"], ["b"], ["c"]]);
  });

  it("STAGE-TOGGRP-02: the single markup", () => {
    const markup = markupOf(
      <ToggleGroup
        mode="single"
        label="Density"
        options={[
          { key: "comfy", label: "Comfy" },
          { key: "compact", label: "Compact" },
        ]}
        value="compact"
        onChange={none}
      />
    );
    const group = tagWith(markup, "div", "tgroup");
    const buttons = tagsOf(markup, "button");

    expect(attrOf(group, "role")).toBe("radiogroup");
    expect(attrOf(group, "aria-label")).toBe("Density");
    expect(buttons.map((tag) => attrOf(tag, "role"))).toEqual(["radio", "radio"]);
    expect(buttons.map((tag) => attrOf(tag, "aria-checked"))).toEqual(["false", "true"]);
    expect(buttons.map((tag) => attrOf(tag, "tabindex"))).toEqual(["-1", "0"]);
    expect(buttons.map((tag) => classesOf(tag).includes("on"))).toEqual([false, true]);
    expect(textOf(markup)).toBe("ComfyCompact");
  });

  it("STAGE-TOGGRP-03: the multiple markup", () => {
    const markup = markupOf(
      <ToggleGroup
        mode="multiple"
        label="Show"
        options={[
          { key: "done", label: "Done" },
          { key: "failed", label: "Failed" },
          { key: "running", label: "Running" },
        ]}
        values={["failed"]}
        onChange={none}
      />
    );
    const group = tagWith(markup, "div", "tgroup");
    const buttons = tagsOf(markup, "button");

    expect(attrOf(group, "role")).toBe("group");
    expect(attrOf(group, "aria-label")).toBe("Show");
    expect(buttons.map((tag) => classesOf(tag).includes("tog"))).toEqual([true, true, true]);
    expect(buttons.map((tag) => attrOf(tag, "aria-pressed"))).toEqual(["false", "true", "false"]);
    expect(buttons.filter((tag) => attrOf(tag, "tabindex") === "-1")).toEqual([]);
  });
});
