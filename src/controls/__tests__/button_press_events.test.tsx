// @vitest-environment happy-dom
import { act } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { focusOn, key, mount, one, unmountAll } from "../../testing/dom_mount";
import { Button } from "../button";

// (stage-ui 0.4.0, rev 6, PRESS) Enter and Space give data-pressed, in happy-dom. Each event goes in
// inside act. Nothing waits on time.

afterEach(unmountAll);

function keyUp(target: Element, name: string): void {
  act(() => {
    target.dispatchEvent(new KeyboardEvent("keyup", { key: name, bubbles: true, cancelable: true }));
  });
}

const pressedOf = (button: HTMLElement) => button.hasAttribute("data-pressed");

describe("The keyboard press of a Button (stage-ui 0.4.0)", () => {
  it("STAGE-PRESS-06: Enter and Space give data-pressed", () => {
    const container = mount(
      <div>
        <Button label="Save" kind="primary" onClick={() => {}} />
        <Button label="Off" disabled onClick={() => {}} />
        <Button label="Busy" busy onClick={() => {}} />
      </div>
    );
    const [save, off, busy] = [...container.querySelectorAll<HTMLButtonElement>("button")];

    if (save == null || off == null || busy == null) throw new Error("three buttons expected");
    const seen: boolean[] = [];

    focusOn(save);
    key(save, "Enter");
    seen.push(pressedOf(save));
    keyUp(save, "Enter");
    seen.push(pressedOf(save));
    key(save, " ");
    seen.push(pressedOf(save));
    act(() => save.blur());
    seen.push(pressedOf(save));
    key(off, "Enter");
    key(busy, "Enter");

    expect(one(container, "button").textContent).toContain("Save");
    expect(seen).toEqual([true, false, true, false]);
    expect(pressedOf(off)).toBe(false);
    expect(pressedOf(busy)).toBe(false);
  });
});
