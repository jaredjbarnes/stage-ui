// @vitest-environment happy-dom
import { afterEach, describe, expect, it } from "vitest";
import { OverlayContext } from "../../overlay/overlay_context";
import { OverlayStack } from "../../overlay/overlay_stack";
import { click, key, mount, one, portal, unmountAll } from "../../testing/dom_mount";
import { PopoverMenu } from "../popover_menu";

// (design system 0.2.0, DS-G) PopoverMenu on the Popover, in happy-dom. Nothing waits on time.

afterEach(unmountAll);

describe("PopoverMenu (DS-G)", () => {
  it("DS-MENU-01: PopoverMenu uses the Popover", () => {
    const container = mount(
      <OverlayContext.Provider value={new OverlayStack()}>
        <PopoverMenu
          trigger={(open, onToggle) => (
            <button type="button" data-trigger aria-expanded={open} onClick={onToggle}>
              More
            </button>
          )}
        >
          {(close) => (
            <>
              <button type="button" data-item="rename" onClick={close}>
                Rename
              </button>
              <button type="button" data-item="remove" onClick={close}>
                Remove
              </button>
            </>
          )}
        </PopoverMenu>
      </OverlayContext.Provider>
    );
    const trigger = one<HTMLButtonElement>(container, "[data-trigger]");

    click(trigger);
    const menu = portal()?.querySelector<HTMLElement>('[role="menu"]') ?? null;
    const firstFocused = menu != null && document.activeElement === one(menu, '[data-item="rename"]');

    key(document.activeElement ?? trigger, "Escape");

    expect(menu).not.toBeNull();
    expect(firstFocused).toBe(true);
    expect(portal()?.querySelector('[role="menu"]') ?? null).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });
});
