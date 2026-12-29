import { describe, expect, it } from "vitest";
import { cssItems, declarationOf } from "../../testing/css_items";

// (stage-ui 0.4.0, rev 10b, Jared: "Sometimes the checkbox doesn't show up") No rule hides the check
// of the save overlay or its error mark, in any frame (a row, div.bare, .sgroup .sbody) and in any
// @media block. Read as text from css/tokens.css and css/base.css. Node, no DOM (happy-dom does not
// read the CSS files). STAGE-SAVE-37 (the check in each sample) is a browser check.

describe("The save marks stay visible (stage-ui 0.4.0, rev 10b)", () => {
  it("STAGE-SAVE-36: no rule hides the check or the error mark", () => {
    const marks = cssItems().filter(({ selector }) => /\.(sdot|serr) svg\b/.test(selector));
    const hiding = marks
      .filter(
        ({ body }) =>
          /^none\b/.test(declarationOf(body, "display") ?? "") || /^hidden\b/.test(declarationOf(body, "visibility") ?? "")
      )
      .map(({ selector }) => selector);

    expect(marks.length).toBeGreaterThan(0);
    expect(hiding).toEqual([]);
  });
});
