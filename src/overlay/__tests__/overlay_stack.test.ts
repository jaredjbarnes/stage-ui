// @vitest-environment happy-dom
import { describe, expect, it } from "vitest";
import { type OverlayLayer, OverlayStack } from "../overlay_stack";

// (design system 0.2.0, DS-G) The open overlays of one document. The layers are plain objects over
// elements that the test makes; nothing is mounted.

function layerOf(element: HTMLElement | null, anchor: HTMLElement | null = null): OverlayLayer {
  return { element: () => element, anchor: () => anchor };
}

describe("OverlayStack (DS-G)", () => {
  it("DS-STACK-01: only the top layer is the top", () => {
    const stack = new OverlayStack();
    const a = layerOf(document.createElement("div"));
    const b = layerOf(document.createElement("div"));

    stack.push(a);
    const removeB = stack.push(b);
    const afterPushB = { a: stack.isTop(a), b: stack.isTop(b) };

    removeB();
    const afterRemove = { a: stack.isTop(a), b: stack.isTop(b) };

    removeB();

    expect(afterPushB).toEqual({ a: false, b: true });
    expect(afterRemove).toEqual({ a: true, b: false });
    expect({ a: stack.isTop(a), b: stack.isTop(b) }).toEqual(afterRemove);
  });

  it("DS-STACK-02: a child overlay is inside its parent", () => {
    const stack = new OverlayStack();
    const elementA = document.createElement("div");
    const elementB = document.createElement("div");
    const anchorX = document.createElement("button");
    const inA = document.createElement("span");
    const inB = document.createElement("span");

    elementA.append(inA);
    elementB.append(inB);
    document.body.append(elementA, elementB, anchorX);
    const a = layerOf(elementA, anchorX);
    const b = layerOf(elementB);

    stack.push(a);
    stack.push(b);

    expect([
      stack.isInside(a, inB),
      stack.isInside(b, inA),
      stack.isInside(a, anchorX),
      stack.isInside(a, document.body),
    ]).toEqual([true, false, true, false]);
    elementA.remove();
    elementB.remove();
    anchorX.remove();
  });
});
