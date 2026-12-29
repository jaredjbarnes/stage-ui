import { describe, expect, it } from "vitest";
import { attrOf, classesOf, markupOf, tagsOf, textOf } from "../../testing/markup";
import { Badge } from "../badge";
import { badgeTextOf } from "../badge_text";
import { Button } from "../button";
import { EmptyState } from "../empty_state";

// (stage-ui 0.4.0, rev 7, S9) Badge, the Button tooltip and EmptyState: the pure rule and the markup.
// Node, no DOM.
// STAGE-TIP-01 is retired (review part b, BUG-01: the tip class is btip). STAGE-TIP-05 replaces it,
// in button_btip_events.test.tsx.

const none = () => {};

describe("Badge (stage-ui 0.4.0)", () => {
  it("STAGE-BADGE-01: the badge text", () => {
    expect([0, -1, 3, 99, 100].map(badgeTextOf)).toEqual([null, null, "3", "99", "99+"]);
  });

  it("STAGE-BADGE-03: the badge is an image with a name", () => {
    const tag = tagsOf(markupOf(<Badge count={3} label="unread" />), "span")[0] ?? "";

    expect(classesOf(tag)).toContain("badge");
    expect(attrOf(tag, "role")).toBe("img");
    expect(attrOf(tag, "aria-label")).toBe("3 unread");
  });

  it("STAGE-BADGE-02: the badge markup", () => {
    const three = markupOf(<Badge count={3} label="unread" />);
    const many = markupOf(<Badge count={120} label="open" tone="attention" />);
    const zero = markupOf(<Badge count={0} label="unread" />);
    const threeTag = tagsOf(three, "span")[0] ?? "";
    const manyTag = tagsOf(many, "span")[0] ?? "";

    expect(classesOf(threeTag)).toEqual(["badge"]);
    expect(attrOf(threeTag, "aria-label")).toBe("3 unread");
    expect(textOf(three)).toBe("3");
    expect(classesOf(manyTag)).toEqual(["badge", "attn"]);
    expect(attrOf(manyTag, "aria-label")).toBe("120 open");
    expect(textOf(many)).toBe("99+");
    expect(zero).toBe("");
  });
});

describe("EmptyState (stage-ui 0.4.0)", () => {
  it("STAGE-EMPTY-01: the empty state markup", () => {
    const dashed = markupOf(
      <EmptyState text="No direct chat yet." dashed action={{ label: "New message", onClick: none }} />
    );
    const plain = markupOf(<EmptyState text="No match." />);
    const action = markupOf(<Button label="New message" kind="ghost" size="sm" onClick={none} />);

    expect(dashed).toBe(`<div class="empty dashed"><p>No direct chat yet.</p>${action}</div>`);
    expect(plain).toBe('<div class="empty"><p>No match.</p></div>');
  });
});
