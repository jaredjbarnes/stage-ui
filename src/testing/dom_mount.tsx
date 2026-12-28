import { act, type ReactElement } from "react";
import { createRoot, type Root } from "react-dom/client";

// (design system 0.2.0, DS-G) Mount helpers for the happy-dom tests of the overlays. Each element is
// mounted with react-dom/client inside act; each event goes in inside act, so React has drawn the
// result when the call returns. Nothing waits on time. Call `unmountAll` in afterEach.

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const mounted: { root: Root; container: HTMLElement }[] = [];

export function mount(element: ReactElement): HTMLElement {
  const container = document.createElement("div");

  document.body.append(container);
  const root = createRoot(container);

  act(() => root.render(element));
  mounted.push({ root, container });

  return container;
}

export function unmountAll(): void {
  for (const { root, container } of mounted.splice(0)) {
    act(() => root.unmount());
    container.remove();
  }
}

// The one element of a selector in `scope`. It throws when there is none, so a test says why.
export function one<T extends Element = HTMLElement>(scope: ParentNode, selector: string): T {
  const found = scope.querySelector<T>(selector);

  if (found == null) throw new Error(`no element ${selector}`);

  return found;
}

export function key(target: Element, name: string): void {
  act(() => {
    target.dispatchEvent(new KeyboardEvent("keydown", { key: name, bubbles: true, cancelable: true }));
  });
}

// A press of a native button. (A browser turns Enter and Space on a button into a click; happy-dom
// does not, so a test of "press Enter on a button" clicks.)
export function click(target: HTMLElement): void {
  act(() => target.click());
}

export function pointerDown(target: Element): void {
  act(() => {
    target.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, cancelable: true }));
  });
}

export function focusOn(target: HTMLElement): void {
  act(() => target.focus());
}

// The overlay platform of the page (the Portal target), or null before the first overlay.
export function portal(): HTMLElement | null {
  return document.body.querySelector<HTMLElement>(":scope > .sui-portal");
}
