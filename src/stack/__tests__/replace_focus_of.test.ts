// @vitest-environment happy-dom
import { afterEach, describe, expect, it } from "vitest";
import { replaceFocusOf } from "../replace_focus_of";

// (design system 0.3.0, STAGE-FOCUS) The replace focus rule. It reads the DOM and changes nothing.
// The test builds an outgoing panel element with children, and one element outside it.

afterEach(() => {
  document.body.replaceChildren();
});

function panelWith(html: string): HTMLElement {
  const panel = document.createElement("section");

  panel.innerHTML = html;
  document.body.append(panel);

  return panel;
}

function child(scope: ParentNode, selector: string): Element {
  const found = scope.querySelector(selector);

  if (found == null) throw new Error(`no element ${selector}`);

  return found;
}

describe("replaceFocusOf (design system 0.3.0)", () => {
  it("STAGE-FOCUS-03: the rule table", () => {
    const outgoing = panelWith(`
      <textarea id="area"></textarea>
      <input id="text" type="text">
      <input id="search" type="search">
      <div id="editable" contenteditable="true"></div>
      <button id="marked" type="button" data-panel-focus="">Marked</button>
      <button id="plain" type="button">Plain</button>
      <input id="check" type="checkbox">
    `);
    const outside = document.createElement("textarea");

    document.body.append(outside);
    const actives: (Element | null)[] = [
      child(outgoing, "#area"),
      child(outgoing, "#text"),
      child(outgoing, "#search"),
      child(outgoing, "#editable"),
      child(outgoing, "#marked"),
      child(outgoing, "#plain"),
      child(outgoing, "#check"),
      outside,
      null,
    ];

    expect(actives.map((active) => replaceFocusOf(active, outgoing))).toEqual([
      "field",
      "field",
      "field",
      "field",
      "field",
      "h1",
      "h1",
      "h1",
      "h1",
    ]);
  });
});
