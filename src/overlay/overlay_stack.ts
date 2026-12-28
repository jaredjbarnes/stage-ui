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
  private readonly _layers: OverlayLayer[] = [];

  push(layer: OverlayLayer): () => void {
    this._layers.push(layer);

    return () => {
      const at = this._layers.lastIndexOf(layer);

      if (at >= 0) this._layers.splice(at, 1);
    };
  }

  isTop(layer: OverlayLayer): boolean {
    return this._layers.length > 0 && this._layers[this._layers.length - 1] === layer;
  }

  isInside(layer: OverlayLayer, node: Node): boolean {
    if (holds(layer.element(), node) || holds(layer.anchor(), node)) return true;
    const at = this._layers.indexOf(layer);

    if (at < 0) return false;

    return this._layers.slice(at + 1).some((above) => holds(above.element(), node));
  }
}

function holds(element: HTMLElement | null, node: Node): boolean {
  return element != null && element.contains(node);
}
