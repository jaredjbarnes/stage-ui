import { act, type ReactElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { renderToString } from "react-dom/server";

// (design system 0.3.0) Helpers for the 0.3.0 tests in happy-dom.
// - `mountRedrawable` mounts an element and gives a `redraw`, so a test can draw the same root
//   again with new props (a new value, a new error). React keeps the DOM nodes that stay.
// - `typeInto` is one input event with a new text, as one keystroke or one paste gives it.
// - `drawnFragment` draws an element to a string (no effects run) and parses the string, so a
//   markup test can query it.
// Each event goes in inside act, so React has drawn the result when the call returns. Nothing
// waits on time. Call `unmountRedrawable` in afterEach.

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

export interface Redrawable {
  container: HTMLElement;
  redraw: (element: ReactElement) => void;
}

const mounted: { root: Root; container: HTMLElement }[] = [];

export function mountRedrawable(element: ReactElement): Redrawable {
  const container = document.createElement("div");

  document.body.append(container);
  const root = createRoot(container);

  act(() => root.render(element));
  mounted.push({ root, container });

  return { container, redraw: (next) => act(() => root.render(next)) };
}

export function unmountRedrawable(): void {
  for (const { root, container } of mounted.splice(0)) {
    act(() => root.unmount());
    container.remove();
  }
}

// One input event with a new text. React tracks the last value that it set, so the text goes in
// through the native setter, and React then sees a change.
export function typeInto(field: HTMLInputElement | HTMLTextAreaElement, text: string): void {
  const proto = field instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, "value")?.set;

  if (setter == null) throw new Error("no native value setter");

  act(() => {
    setter.call(field, text);
    field.dispatchEvent(new Event("input", { bubbles: true }));
  });
}

export function drawnFragment(element: ReactElement): DocumentFragment {
  const template = document.createElement("template");

  template.innerHTML = renderToString(element);

  return template.content;
}
