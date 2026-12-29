// @vitest-environment happy-dom
import { afterEach, describe, expect, it } from "vitest";
import { focusOn, key, mount, unmountAll } from "../../testing/dom_mount";
import { mountRedrawable, unmountRedrawable } from "../../testing/dom_redraw";
import { Button } from "../button";

// (stage-ui 0.4.0, fix batch) The Button tip (btip) and the press mark of a disabled Button, in
// happy-dom. Nothing waits on time.

afterEach(() => {
  unmountAll();
  unmountRedrawable();
});

const none = () => {};

// The accessible name of a button from its content: the text with each aria-hidden part left out.
function nameOf(button: Element): string {
  const copy = button.cloneNode(true) as Element;

  for (const hidden of copy.querySelectorAll('[aria-hidden="true"]')) hidden.remove();

  return button.getAttribute("aria-label") ?? (copy.textContent ?? "").trim();
}

describe("The Button tip and press mark (stage-ui 0.4.0, fix batch)", () => {
  it("STAGE-TIP-05: the Button tip has its own class and is not in the name", () => {
    const container = mount(
      <div>
        <Button label="Search" tooltip="Search (/)" onClick={none} />
        <Button label="Search" icon="search" iconOnly tooltip="Search (/)" onClick={none} />
      </div>
    );
    const looks = [...container.querySelectorAll("button")].map((button) => {
      const tip = button.querySelector("span.btip");

      return {
        role: tip?.getAttribute("role") ?? null,
        hidden: tip?.getAttribute("aria-hidden") ?? null,
        oldTip: button.querySelector("span.tip") != null,
        described: tip != null && button.getAttribute("aria-describedby") === tip.id && tip.id !== "",
      };
    });
    const textButton = container.querySelector("button");

    expect(looks).toEqual([
      { role: "tooltip", hidden: "true", oldTip: false, described: true },
      { role: "tooltip", hidden: "true", oldTip: false, described: true },
    ]);
    expect(textButton == null ? null : nameOf(textButton)).toBe("Search");
  });

  it("STAGE-PRESS-10: a disabled button loses its press mark", () => {
    const { container, redraw } = mountRedrawable(<Button label="Send" onClick={none} />);
    const button = () => container.querySelector("button") as HTMLButtonElement;
    const seen: boolean[] = [];

    focusOn(button());
    key(button(), "Enter");
    seen.push(button().hasAttribute("data-pressed"));
    redraw(<Button label="Send" disabled onClick={none} />);
    seen.push(button().hasAttribute("data-pressed"));
    redraw(<Button label="Send" onClick={none} />);
    seen.push(button().hasAttribute("data-pressed"));

    expect(seen).toEqual([true, false, false]);
  });
});
