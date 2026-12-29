import { describe, expect, it } from "vitest";
import { type CssItem, declarationOf, normalSelector, topItems } from "../../testing/css_items";

// (stage-ui 0.4.0, D32, BUG-E02) The save overlay of a bare Tick or Switch fits its 7 px frame (D31):
// the disc place is 7 px in, and there is no room for the word. Read as text from css/base.css. Node,
// no DOM (happy-dom does not read the CSS files). STAGE-BTOG-06 (the bare toggle save in use) is a
// browser check.
// (C-UI040-07) The rules are div.bare:has(> .tk) span.smark and div.bare:has(> .sw) span.smark:
// weight (0,3,2), more than div.bare.sm .smark and div.bare.xs .smark (0,3,1).

// The specificity of one selector: [ids, classes + attributes + pseudo-classes, types +
// pseudo-elements]. :is, :not and :has count as their most specific argument; :where counts 0.
function specificityOf(selector: string): [number, number, number] {
  let ids = 0;
  let classes = 0;
  let types = 0;
  let rest = selector;

  for (;;) {
    const found = /:(is|not|has|where)\(/.exec(rest);

    if (found == null) break;
    const open = found.index + found[0].length - 1;
    let depth = 0;
    let close = open;

    for (let i = open; i < rest.length; i++) {
      if (rest[i] === "(") depth += 1;
      if (rest[i] === ")") depth -= 1;
      if (depth === 0) {
        close = i;
        break;
      }
    }
    if (found[1] !== "where") {
      const inner = rest
        .slice(open + 1, close)
        .split(",")
        .map((part) => specificityOf(part.replace(/^\s*[>+~]\s*/, "")))
        .sort((a, b) => b[0] - a[0] || b[1] - a[1] || b[2] - a[2])[0] ?? [0, 0, 0];

      ids += inner[0];
      classes += inner[1];
      types += inner[2];
    }
    rest = `${rest.slice(0, found.index)} ${rest.slice(close + 1)}`;
  }
  ids += (rest.match(/#[\w-]+/g) ?? []).length;
  classes += (rest.match(/\.[\w-]+|\[[^\]]*\]|(?<!:):[\w-]+/g) ?? []).length;
  types += (rest.match(/(?:^|[\s>+~])[a-z][\w-]*/gi) ?? []).length + (rest.match(/::[\w-]+/g) ?? []).length;

  return [ids, classes, types];
}

const heavier = (a: [number, number, number], b: [number, number, number]) =>
  a[0] !== b[0] ? a[0] > b[0] : a[1] !== b[1] ? a[1] > b[1] : a[2] > b[2];

// The top items of a frame whose last part holds `last`, in file order.
const itemsOf = (items: readonly CssItem[], frame: string, last: RegExp) =>
  items.filter(({ selector }) => selector.startsWith(normalSelector(frame)) && last.test(selector.split(" ").at(-1) ?? ""));

// The last value of a declaration over these items, or null.
function valueIn(items: readonly CssItem[], name: string): string | null {
  let found: string | null = null;

  for (const { body } of items) found = declarationOf(body, name) ?? found;

  return found;
}

describe("The overlay of a bare toggle (stage-ui 0.4.0, D32)", () => {
  it("STAGE-BTOG-05: the overlay of a bare toggle fits its 7 px frame", () => {
    const top = topItems();
    const sizes = ["div.bare.sm .smark", "div.bare.xs .smark"].map(specificityOf);
    const looks = ["tk", "sw"].map((control) => {
      const frame = `div.bare:has(> .${control})`;
      const marks = itemsOf(top, frame, /^span\.smark(?![\w.:-])/).filter(({ body }) => declarationOf(body, "--lx") != null);
      const words = itemsOf(top, frame, /\.sword(?![\w-])/).filter(({ selector }) => /\bspan\.smark\b/.test(selector));

      return {
        lx: valueIn(marks, "--lx"),
        dx: valueIn(marks, "--dx"),
        word: valueIn(words, "display"),
        heavier:
          marks.length > 0 &&
          marks.every(({ selector }) => sizes.every((size) => heavier(specificityOf(selector), size))),
      };
    });

    expect(looks).toEqual([
      { lx: "7px", dx: "7px", word: "none", heavier: true },
      { lx: "7px", dx: "7px", word: "none", heavier: true },
    ]);
  });
});
