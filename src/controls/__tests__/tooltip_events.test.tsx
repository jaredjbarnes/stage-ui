// @vitest-environment happy-dom
import { act } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { focusOn, key, mount, one, unmountAll } from "../../testing/dom_mount";
import { Button } from "../button";

// (stage-ui 0.4.0, rev 7, S9) Escape hides the tip of a Button (WCAG 1.4.13), in happy-dom. Nothing
// waits on time.

afterEach(unmountAll);

describe("The Button tooltip — Escape (stage-ui 0.4.0)", () => {
  it("STAGE-TIP-03: Escape hides the tip", () => {
    const container = mount(
      <Button label="Search" icon="search" iconOnly tooltip="Search (/)" onClick={() => {}} />
    );
    const button = one<HTMLButtonElement>(container, "button");

    focusOn(button);
    key(button, "Escape");
    const afterEscape = button.hasAttribute("data-tip-hidden");

    act(() => button.blur());

    expect(afterEscape).toBe(true);
    expect(button.hasAttribute("data-tip-hidden")).toBe(false);
  });
});
