// @vitest-environment happy-dom
import { act } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { click, focusOn, key, mount, one, unmountAll } from "../../testing/dom_mount";
import { drawnFragment, mountRedrawable, typeInto, unmountRedrawable } from "../../testing/dom_redraw";
import { classesOf, markupOf, tagsOf } from "../../testing/markup";
import { BareField } from "../bare_field";
import { Button } from "../button";
import { CheckInput } from "../check_input";
import { DateInput } from "../date_input";
import { MoreMenu } from "../more_menu";
import { SelectInput } from "../select_input";
import { SelectRow } from "../select_row";
import { type SwatchChoice, Swatches } from "../swatches";
import { TextArea } from "../text_area";
import { TextAreaInput } from "../text_area_input";
import { TextInput } from "../text_input";
import { Tick } from "../tick";

// (stage-ui 0.3.1) BareField: one control that stands alone, with a hidden label and no row. The
// markup tests draw to a string; the event tests mount in happy-dom. Each handler records what it
// got. Nothing waits on time.

afterEach(() => {
  unmountAll();
  unmountRedrawable();
});

type Agent = "" | "ada";

const AGENTS = [
  { key: "" as Agent, label: "All agents" },
  { key: "ada" as Agent, label: "Ada" },
];

type Color = "rose" | "sky" | "lime";

const COLORS: readonly SwatchChoice<Color>[] = [
  { key: "rose", label: "rose", color: "#f43f5e" },
  { key: "sky", label: "sky", color: "#0ea5e9" },
  { key: "lime", label: "lime", color: "#84cc16" },
];

function agentFilter(onChange: (key: Agent) => void = () => {}, extra: { disabled?: boolean } = {}) {
  return (
    <BareField label="Filter by agent" size="sm" {...extra}>
      {(id, describedBy) => (
        <SelectInput id={id} describedBy={describedBy} value={"" as Agent} options={AGENTS} onChange={onChange} />
      )}
    </BareField>
  );
}

// The text of the elements that an aria-describedby names, joined.
function describedText(scope: ParentNode, element: Element): string {
  return (element.getAttribute("aria-describedby") ?? "")
    .split(/\s+/)
    .filter((id) => id !== "")
    .map((id) => scope.querySelector(`[id="${id}"]`)?.textContent ?? "")
    .join(" ")
    .trim();
}

// The text of the label that names a control by its id.
function labelTextOf(scope: ParentNode, id: string): string | null {
  return scope.querySelector(`label[for="${id}"]`)?.textContent ?? null;
}

describe("BareField (stage-ui 0.3.1)", () => {
  it("STAGE-BARE-01: the hidden label names the control", () => {
    const container = mount(agentFilter());
    const select = one<HTMLSelectElement>(container, "select");
    const label = one<HTMLLabelElement>(container, `label[for="${select.id}"]`);
    const frame = container.firstElementChild as HTMLElement;

    expect(select.id).not.toBe("");
    expect(label.textContent).toBe("Filter by agent");
    expect(label.classList.contains("sr")).toBe(true);
    expect(frame.classList.contains("bare")).toBe(true);
    expect(frame.classList.contains("sm")).toBe(true);
    expect(select.selectedOptions[0]?.textContent).toBe("All agents");
  });

  it("STAGE-BARE-02: an error shows without a row", () => {
    const due = (error: string | null) => (
      <BareField label="Due" error={error}>
        {(id, describedBy) => (
          <DateInput id={id} describedBy={describedBy} value={null} onChange={() => {}} />
        )}
      </BareField>
    );
    const { container, redraw } = mountRedrawable(due("Choose a day."));
    const frame = () => container.firstElementChild as HTMLElement;
    const dateButton = one<HTMLButtonElement>(container, "button.dval");
    const tip = one<HTMLButtonElement>(container, "button.ftip");

    expect(frame().classList.contains("bad")).toBe(true);
    expect(tip.compareDocumentPosition(dateButton) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(dateButton.getAttribute("aria-invalid")).toBe("true");
    expect(describedText(container, dateButton)).toBe("Choose a day.");

    redraw(due(null));

    const errorCopy = container.querySelector(`[id="${dateButton.id}-error"]`);

    expect(container.querySelector("button.ftip")).toBeNull();
    expect(frame().classList.contains("bad")).toBe(false);
    expect(errorCopy).not.toBeNull();
    expect(errorCopy?.textContent).toBe("");
  });

  it("STAGE-BARE-03: disabled", () => {
    const container = mount(agentFilter(() => {}, { disabled: true }));
    const frame = container.firstElementChild as HTMLElement;

    expect(frame.classList.contains("off")).toBe(true);
    expect(one<HTMLSelectElement>(container, "select").disabled).toBe(true);
  });

  it("STAGE-BARE-04: each control works alone", () => {
    const record: string[] = [];
    const container = mount(
      <div>
        <BareField label="New goal title">
          {(id, describedBy) => (
            <TextInput id={id} describedBy={describedBy} value="" onChange={(t) => record.push(`text ${t}`)} />
          )}
        </BareField>
        <BareField label="Notes">
          {(id, describedBy) => (
            <TextAreaInput id={id} describedBy={describedBy} value="" onChange={(t) => record.push(`area ${t}`)} />
          )}
        </BareField>
        <BareField label="Color">
          {(id, describedBy) => (
            <Swatches
              id={id}
              describedBy={describedBy}
              choices={COLORS}
              value="rose"
              onChange={(k) => record.push(`color ${k}`)}
            />
          )}
        </BareField>
        <BareField label="Done">
          {(id, describedBy) => (
            <CheckInput id={id} describedBy={describedBy} checked={false} onToggle={() => record.push("toggle")} />
          )}
        </BareField>
      </div>
    );
    const input = one<HTMLInputElement>(container, "input:not([type='checkbox'])");
    const area = one<HTMLTextAreaElement>(container, "textarea");
    const group = one(container, '[role="radiogroup"]');
    const check = one<HTMLInputElement>(container, "input[type='checkbox']");

    typeInto(input, "a");
    typeInto(area, "a");
    focusOn(one<HTMLButtonElement>(container, '[role="radio"][aria-label="rose"]'));
    key(document.activeElement ?? group, "ArrowRight");
    click(check);

    expect(record).toEqual(["text a", "area a", "color sky", "toggle"]);
    expect(labelTextOf(container, input.id)).toBe("New goal title");
    expect(labelTextOf(container, area.id)).toBe("Notes");
    expect(
      container.querySelector(`[id="${group.getAttribute("aria-labelledby") ?? ""}"]`)?.textContent
    ).toBe("Color");
    expect(labelTextOf(container, check.id)).toBe("Done");
  });

  it("STAGE-BARE-05: the row look does not change", () => {
    const select = markupOf(
      <SelectRow
        label="Week starts on"
        value="mon"
        options={[
          { key: "mon", label: "Monday" },
          { key: "sun", label: "Sunday" },
        ]}
        onChange={() => {}}
      />
    );
    const area = markupOf(<TextArea label="Purpose" value="Plan the week." onChange={() => {}} />);
    const tick = markupOf(<Tick label="Open only" checked={false} onToggle={() => {}} />);
    const classesOfTags = (markup: string, name: string) => tagsOf(markup, name).map(classesOf);

    expect(classesOfTags(select, "div")[0]).toEqual(expect.arrayContaining(["fr", "pick"]));
    expect(tagsOf(select, "label")).toHaveLength(1);
    expect(tagsOf(select, "select")).toHaveLength(1);
    expect(tagsOf(select, "svg").length).toBeGreaterThan(0);

    expect(classesOfTags(area, "div")[0]).toEqual(expect.arrayContaining(["fr", "stack"]));
    expect(classesOfTags(area, "div").some((c) => c.includes("fhead"))).toBe(true);
    expect(classesOfTags(area, "textarea")[0]).toContain("tarea");

    expect(classesOfTags(tick, "label")[0]).toEqual(expect.arrayContaining(["fr", "tick"]));
    expect(classesOfTags(tick, "span").some((c) => c.includes("tx"))).toBe(true);
    expect(classesOfTags(tick, "input")[0]).toContain("sr");
    expect(classesOfTags(tick, "span").some((c) => c.includes("tk"))).toBe(true);

    for (const markup of [select, area, tick]) {
      expect(markup).not.toMatch(/class="[^"]*\bbare\b/);
    }
  });

  it("STAGE-BARE-06: a row control and a bare control are the same element", () => {
    const row = drawnFragment(<SelectRow label="Agent" value={"ada" as Agent} options={AGENTS} onChange={() => {}} />);
    const bare = drawnFragment(
      <BareField label="Agent">
        {(id, describedBy) => (
          <SelectInput id={id} describedBy={describedBy} value={"ada" as Agent} options={AGENTS} onChange={() => {}} />
        )}
      </BareField>
    );
    const optionsOf = (scope: DocumentFragment) =>
      [...scope.querySelectorAll("select option")].map((o) => ({
        value: o.getAttribute("value"),
        text: o.textContent,
        selected: o.hasAttribute("selected"),
      }));
    const rowFrame = row.firstElementChild as HTMLElement;
    const bareFrame = bare.firstElementChild as HTMLElement;

    expect(optionsOf(bare)).toEqual(optionsOf(row));
    expect(optionsOf(row).filter((o) => o.selected).map((o) => o.text)).toEqual(["Ada"]);
    expect(rowFrame.tagName).toBe("DIV");
    expect(rowFrame.classList.contains("fr")).toBe(true);
    expect(rowFrame.classList.contains("pick")).toBe(true);
    expect(bareFrame.tagName).toBe("DIV");
    expect(bareFrame.classList.contains("bare")).toBe(true);
  });

  it("STAGE-SELIN-01: a pick gives a known key only", () => {
    const picks: Agent[] = [];
    const container = mount(agentFilter((k) => picks.push(k)));
    const select = one<HTMLSelectElement>(container, "select");
    // The change event as a browser gives it, with the value that the test chooses. "zz" is no
    // option, so a native select cannot hold it; the getter stands in for a tampered event.
    const fire = (value: string) => {
      Object.defineProperty(select, "value", { configurable: true, get: () => value });
      act(() => {
        select.dispatchEvent(new Event("change", { bubbles: true }));
      });
      delete (select as { value?: string }).value;
    };

    fire("ada");
    fire("zz");

    expect(picks).toEqual(["ada"]);
  });

  it("STAGE-CHECK-01: one click toggles one time, in a row and alone", () => {
    const tickToggles: number[] = [];
    const bareToggles: number[] = [];
    const container = mount(
      <div>
        <Tick label="Open only" checked={false} onToggle={() => tickToggles.push(1)} />
        <BareField label="Done">
          {(id, describedBy) => (
            <CheckInput id={id} describedBy={describedBy} checked={false} onToggle={() => bareToggles.push(1)} />
          )}
        </BareField>
      </div>
    );
    const tickRow = one<HTMLLabelElement>(container, "label.fr.tick");
    const tickBox = one<HTMLInputElement>(tickRow, "input[type='checkbox']");
    const bareFrame = one(container, ".bare");
    const bareBox = one<HTMLInputElement>(bareFrame, "input[type='checkbox']");

    click(tickRow);
    // In a browser, the BareField checkbox covers the frame and the circle lets the click through
    // (`.bare .tk` pointer-events none), so a click on the circle reaches the checkbox.
    click(bareBox);
    // Space on a focused checkbox: a browser turns it into one click; happy-dom does not, so the
    // test clicks the focused box.
    for (const box of [tickBox, bareBox]) {
      focusOn(box);
      click(box);
    }

    expect(tickToggles).toHaveLength(2);
    expect(bareToggles).toHaveLength(2);
  });

  it("STAGE-SIZE-01: the new xs size reaches the markup", () => {
    const button = drawnFragment(<Button label="Copy" size="xs" icon="copy" />);
    const frame = drawnFragment(
      <BareField label="Filter" size="xs">
        {(id, describedBy) => (
          <SelectInput id={id} describedBy={describedBy} value={"" as Agent} options={AGENTS} onChange={() => {}} />
        )}
      </BareField>
    );
    const btn = one(button, "button");
    const icon = one(btn, "svg");
    const bare = frame.firstElementChild as HTMLElement;

    expect([...btn.classList]).toEqual(expect.arrayContaining(["btn", "secondary", "xs"]));
    expect(icon.getAttribute("width")).toBe("16");
    expect(bare.classList.contains("bare")).toBe(true);
    expect(bare.classList.contains("xs")).toBe(true);
  });

  it("STAGE-QUIET-01: the ghost surface reaches the markup", () => {
    const ghost = drawnFragment(
      <BareField label="Filter by agent" kind="ghost">
        {(id, describedBy) => (
          <SelectInput id={id} describedBy={describedBy} value={"" as Agent} options={AGENTS} onChange={() => {}} />
        )}
      </BareField>
    );
    const plain = drawnFragment(agentFilter());

    expect((ghost.firstElementChild as HTMLElement).classList.contains("ghost")).toBe(true);
    expect((plain.firstElementChild as HTMLElement).classList.contains("ghost")).toBe(false);
  });

  it("STAGE-BARE-08: a bare MoreMenu has the class ib flat, not bare", () => {
    const markup = markupOf(<MoreMenu label="More" bare items={[{ icon: "doc", title: "Open", onSelect: () => {} }]} />);
    const [trigger] = tagsOf(markup, "button");

    expect(classesOf(trigger ?? "")).toEqual(["ib", "flat"]);
    expect(classesOf(trigger ?? "")).not.toContain("bare");
  });
});
