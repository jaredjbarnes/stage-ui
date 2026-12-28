import type { ReactElement } from "react";
import { describe, expect, it } from "vitest";
import { type CssRule, declarationOf, stageCssRules } from "../../testing/css_rules";
import { classesOf, markupOf } from "../../testing/markup";
import { Button } from "../button";
import { fixedToday } from "../../time/fixed_today";
import { Chip } from "../chip";
import { DateInput } from "../date_input";
import { FieldRow } from "../field_row";
import { ListRow } from "../list_row";
import { SearchField } from "../search_field";
import { Segmented } from "../segmented";
import { SelectRow } from "../select_row";
import { TextArea } from "../text_area";
import { TextField } from "../text_field";
import { TextInput } from "../text_input";
import { ExternalLink, TextLink } from "../text_link";
import { Tick } from "../tick";

// (design system 0.2.0) One ring, INSIDE the box (tokens.css "focus ring"). The test reads the CSS
// that the package ships and the markup of each control. Node, no DOM.

const none = () => {};

// The classes of the controls, as their comments name them.
const CONTROL_CLASSES = ["btn", "tlink", "chip", "seg", "lrow", "fr", "field", "tick"];

// Each focusable control of 0.2.0, drawn with its props.
const CONTROLS: Readonly<Record<string, ReactElement>> = {
  Button: <Button label="Save" onClick={none} />,
  TextLink: <TextLink label="Open ada" onOpen={none} />,
  ExternalLink: <ExternalLink label="Docs" href="https://example.com" />,
  FieldRow: (
    <FieldRow label="Name">
      {(id, describedBy) => (
        <TextInput id={id} describedBy={describedBy} value="" onChange={none} />
      )}
    </FieldRow>
  ),
  // (DS-G) A described row draws the info button too.
  DescribedFieldRow: (
    <FieldRow label="Name" description="The name of the agent.">
      {(id, describedBy) => (
        <TextInput id={id} describedBy={describedBy} value="" onChange={none} />
      )}
    </FieldRow>
  ),
  DateInput: (
    <FieldRow label="Starts on">
      {(id, describedBy) => (
        <DateInput
          id={id}
          describedBy={describedBy}
          value="2026-12-27"
          today={fixedToday("2026-12-27")}
          onChange={none}
        />
      )}
    </FieldRow>
  ),
  TextField: <TextField label="Add a folder" value="" onChange={none} />,
  SearchField: <SearchField value="" placeholder="Search" onChange={none} />,
  TextArea: <TextArea label="Purpose" value="" onChange={none} />,
  SelectRow: (
    <SelectRow
      label="Week starts on"
      value="mon"
      options={[
        { key: "mon", label: "Monday" },
        { key: "sun", label: "Sunday" },
      ]}
      onChange={none}
    />
  ),
  Tick: <Tick label="Network" checked={false} onToggle={none} />,
  Segmented: (
    <Segmented
      label="View"
      value="a"
      options={[
        { key: "a", label: "A" },
        { key: "b", label: "B" },
      ]}
      onChange={none}
    />
  ),
  Chip: <Chip label="Mine" pressed={false} onToggle={none} />,
  ListRow: <ListRow title="ada" onOpen={none} />,
};

// Each length of an inset value, in px. "3px" gives [3]; "-7px" gives [-7]; "0" gives [0].
function insetLengths(value: string): number[] {
  return value.split(/\s+/).map((part) => Number.parseFloat(part));
}

function isRingRule({ selector }: CssRule): boolean {
  return (
    /\.ring-in(?![\w-])|\.ring-in-within|\[data-ring="on"\]/.test(selector) &&
    selector.includes("::after")
  );
}

describe("The ring (design system 0.2.0)", () => {
  // (DS-G) DS-RING-01 is retired (it asked for an inset of 3px or more): DS-RING-04 replaces it.
  it("DS-RING-04: each control class has an inside ring; none is drawn outside the box", () => {
    const ringRules = stageCssRules().filter(isRingRule);
    const insets = ringRules.flatMap(({ selector, body }) => {
      const inset = declarationOf(body, "inset");

      return inset == null ? [] : [{ selector, lengths: insetLengths(inset) }];
    });
    const insetOf = (test: (selector: string) => boolean) =>
      insets.filter(({ selector }) => test(selector)).map(({ lengths }) => lengths);
    const withoutRing = Object.entries(CONTROLS).flatMap(([name, element]) => {
      const classes = [...markupOf(element).matchAll(/class="([^"]*)"/g)].flatMap((m) =>
        classesOf(`class="${m[1]}"`)
      );

      return classes.includes("ring-in") || classes.includes("ring-in-within") ? [] : [name];
    });

    expect(ringRules.some(({ selector }) => selector.includes(".ring-in-within"))).toBe(true);
    expect(
      insets.filter(({ lengths }) => lengths.some((n) => !(n >= 0))).map(({ selector }) => selector)
    ).toEqual([]);
    // The default ring: the plain .ring-in rule, at 3px.
    expect(
      insetOf((selector) => selector.startsWith(".ring-in:focus-visible::after"))
    ).toContainEqual([3]);
    // The link ring: a .tlink ring rule, at 0.
    expect(insetOf((selector) => selector.includes(".tlink"))).toContainEqual([0]);
    expect(withoutRing).toEqual([]);
  });

  it("DS-RING-02: no control turns the ring off", () => {
    const off = stageCssRules().filter(({ selector, body, media }) => {
      const isControlAfter =
        selector.includes("::after") &&
        CONTROL_CLASSES.some((name) => new RegExp(`\\.${name}(?![\\w-])`).test(selector));
      const turnsOff =
        declarationOf(body, "content") === "none" ||
        declarationOf(body, "display") === "none" ||
        /(^|;|\s)outline\s*:/.test(body);
      const keepsStill = media?.includes("prefers-reduced-motion") ?? false;

      return isControlAfter && turnsOff && !keepsStill;
    });

    expect(off.map(({ selector }) => selector)).toEqual([]);
  });
});
