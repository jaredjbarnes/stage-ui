// @vitest-environment happy-dom
import { describe, expect, it } from "vitest";
import { drawnFragment } from "../../testing/dom_redraw";
import { one } from "../../testing/dom_mount";
import { List, ListRow } from "../list_row";

// (design system 0.3.0, N-52) List: the label can show as a visible title. Drawn to a string and
// parsed. No DOM effects run.

const none = () => {};

function dayList(showLabel?: boolean) {
  return (
    <List label="Mon 28 Dec" showLabel={showLabel}>
      <ListRow title="Stand-up" onOpen={none} />
    </List>
  );
}

describe("List: visible title (design system 0.3.0)", () => {
  it("DS-LIST-03: showLabel draws a visible title", () => {
    const titled = drawnFragment(dayList(true));
    const list = one(titled, "div.list");
    const heading = list.previousElementSibling;
    const plain = drawnFragment(dayList());
    const plainList = one(plain, "div.list");

    expect(heading?.tagName).toBe("H2");
    expect(heading?.classList.contains("list-title")).toBe(true);
    expect(heading?.textContent).toBe("Mon 28 Dec");
    expect(heading?.id ?? "").not.toBe("");
    expect(list.getAttribute("aria-labelledby")).toBe(heading?.id);
    expect(list.hasAttribute("aria-label")).toBe(false);
    expect(plain.querySelector("h2")).toBeNull();
    expect(plainList.getAttribute("aria-label")).toBe("Mon 28 Dec");
  });
});
