// (design system 0.2.0, DS-G) The open overlays, in the order that they opened. Only the top one
// takes Escape, and a click in a higher overlay is not "outside" for a lower one. Without it, an
// info popover in a later Dialog would close the Dialog with the same Escape.
//   push(layer)       adds a layer on top; the returned function removes it (twice does nothing).
//   isTop(layer)      true only for the last layer that is still open.
//   isInside(layer, node)  true when `node` is in the element or the anchor of `layer`, or in the
//                     element of any layer above it (a child overlay).
// A plain class with no DOM listeners of its own: Popover adds the listeners and asks the stack.
export interface OverlayLayer {
  element: () => HTMLElement | null;
  anchor: () => HTMLElement | null;
}

export class OverlayStack {
  push(_layer: OverlayLayer): () => void {
    throw new Error("not implemented");
  }

  isTop(_layer: OverlayLayer): boolean {
    throw new Error("not implemented");
  }

  isInside(_layer: OverlayLayer, _node: Node): boolean {
    throw new Error("not implemented");
  }
}
