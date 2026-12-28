// @vitest-environment happy-dom
import { act, type ReactElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it } from "vitest";
import { Button } from "../button";
import { ListRow } from "../list_row";
import { SearchField } from "../search_field";
import { Segmented } from "../segmented";
import { Tick } from "../tick";

// (design system 0.2.0) The press, change and key paths of the controls, in happy-dom. Each control
// is mounted with react-dom/client inside act, and the test sends DOM events to it. Each handler
// records into an array, so the test asserts what happened. Nothing waits on time. The markup
// halves of these scenarios are in design_system_markup.test.tsx.

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const mounted: { root: Root; container: HTMLElement }[] = [];

afterEach(() => {
  for (const { root, container } of mounted.splice(0)) {
    act(() => root.unmount());
    container.remove();
  }
});

function mount(element: ReactElement): HTMLElement {
  const container = document.createElement("div");

  document.body.append(container);
  const root = createRoot(container);

  act(() => root.render(element));
  mounted.push({ root, container });

  return container;
}

function one<T extends Element>(container: HTMLElement, selector: string): T {
  const found = container.querySelector<T>(selector);

  if (found == null) throw new Error(`no element ${selector}`);

  return found;
}

function key(target: Element, name: string): void {
  act(() => {
    target.dispatchEvent(new KeyboardEvent("keydown", { key: name, bubbles: true }));
  });
}

function click(target: HTMLElement): void {
  act(() => target.click());
}


describe("The event paths of the controls (design system 0.2.0)", () => {
  it("DS-BTN-02: busy and disabled stop the press (press)", () => {
    const presses: string[] = [];
    const busy = mount(<Button label="Save" busy onClick={() => presses.push("busy")} />);
    const disabled = mount(
      <Button label="Save" disabled onClick={() => presses.push("disabled")} />
    );
    const plain = mount(<Button label="Save" onClick={() => presses.push("plain")} />);

    click(one(busy, "button"));
    click(one(disabled, "button"));
    // A later point: a plain press records, so the two presses above had their chance.
    click(one(plain, "button"));

    expect(presses).toEqual(["plain"]);
  });

  it("DS-INPUT-03: Escape clears a list search", () => {
    const changes: string[] = [];
    // `size` is the 0.2.0 prop of SearchField (see search_field.tsx).
    const Search = SearchField as (props: Record<string, unknown>) => JSX.Element;
    const container = mount(
      <Search
        size="list"
        value="ad"
        placeholder="Search agents"
        onChange={(text: string) => changes.push(text)}
      />
    );

    key(one(container, "input"), "Escape");

    expect(changes).toEqual([""]);
  });

  it("DS-CHOICE-01: the whole tick row toggles (change)", () => {
    const toggles: string[] = [];
    const container = mount(
      <Tick label="Agents may use the network" checked={false} onToggle={() => toggles.push("t")} />
    );
    const input = one<HTMLInputElement>(container, "input");

    expect(input.closest("label")).not.toBeNull();
    click(input);

    expect(toggles).toEqual(["t"]);
  });

  it("DS-CHOICE-02: only the selected segment is in the Tab order (arrow keys)", () => {
    const changes: string[] = [];
    const container = mount(
      <Segmented
        label="View"
        value="home"
        options={[
          { key: "home", label: "Home" },
          { key: "apps", label: "Apps" },
        ]}
        onChange={(next) => changes.push(next)}
      />
    );
    const [home] = Array.from(container.querySelectorAll<HTMLButtonElement>("button"));

    if (home == null) throw new Error("no segment");
    act(() => home.focus());
    key(home, "ArrowRight");

    expect(changes).toEqual(["apps"]);
  });

  it("DS-LIST-02: an action in a row does not open the row", () => {
    const seen: string[] = [];
    const container = mount(
      <ListRow
        title="ada"
        detail="Writes the code"
        trailing={<Button label="Retire" kind="danger" size="sm" onClick={() => seen.push("click")} />}
        onOpen={() => seen.push("open")}
      />
    );
    const row = one<HTMLElement>(container, ".lrow");
    const action = Array.from(container.querySelectorAll<HTMLButtonElement>("button")).find(
      (button) => button.textContent?.includes("Retire")
    );

    if (action == null) throw new Error("no trailing button");
    click(action);
    // A later point: a press on the row itself opens it.
    click(row);

    expect(seen).toEqual(["click", "open"]);
  });
});
