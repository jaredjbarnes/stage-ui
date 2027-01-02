import type { OverlayLayer, OverlayStack } from "./overlay_stack";
import { DEFAULT_PLACEMENT, POPOVER_OFFSET, VIEWPORT_MARGIN } from "./placement";
import { placementOf } from "./placement_of";
import type { PopoverCloseReason, PopoverProps } from "./popover";

// (design system 0.2.0, DS-G) The life of one open Popover box: from the attach of its element to
// its detach. It owns the layer in the OverlayStack, the document and window listeners, and the one
// ResizeObserver. Popover gives it a stable callback ref, so the box is placed before its first
// paint and the listeners are added one time (kept from @j13b/ui use_tether).
// It reads the props and the stack through the host on each event, so a new onClose or a new
// placement needs no new listener.
export interface PopoverBoxHost {
  props: () => PopoverProps;
  stack: () => OverlayStack;
}

// The elements that "first" focuses, and that the focus goes back to in an anchor that is not
// focusable itself (a wrapper of the trigger).
const FOCUSABLE = "button, input, select, textarea, a[href], [tabindex]";

export class PopoverBox {
  private _element: HTMLElement | null = null;
  private _removeLayer: (() => void) | null = null;
  private _observer: ResizeObserver | null = null;
  private _reason: PopoverCloseReason | null = null;
  private readonly _layer: OverlayLayer = {
    element: () => this._element,
    anchor: () => this._host.props().anchor.current,
  };

  constructor(private readonly _host: PopoverBoxHost) {}

  // The callback ref of the box element.
  readonly ref = (element: HTMLElement | null): void => {
    if (this._element != null) this._detach();
    if (element != null) this._attach(element);
  };

  // Measures the anchor and the box, and writes the place to the CSS variables and the data
  // attributes of the box. Never through React state: no frame is drawn at an old place.
  place = (): void => {
    const element = this._element;
    const anchor = this._host.props().anchor.current;

    if (element == null || anchor == null) return;
    const props = this._host.props();
    const page = element.ownerDocument.defaultView;
    const box = element.getBoundingClientRect();
    const anchorBox = anchor.getBoundingClientRect();
    const result = placementOf({
      anchor: anchorBox,
      floating: { width: box.width, height: box.height },
      viewport: { width: page?.innerWidth ?? 0, height: page?.innerHeight ?? 0 },
      placement: props.placement ?? DEFAULT_PLACEMENT,
      offset: props.offset ?? POPOVER_OFFSET,
      margin: VIEWPORT_MARGIN,
      direction: page?.getComputedStyle(anchor).direction === "rtl" ? "rtl" : "ltr",
      flip: props.flip ?? true,
    });

    element.style.setProperty("--pop-top", `${result.top}px`);
    element.style.setProperty("--pop-left", `${result.left}px`);
    // (0.5.4) For an arrow: the center of the anchor from the left edge of the box. The CSS keeps
    // the arrow inside the box, so this value is not clamped here.
    element.style.setProperty("--pop-anchor-x", `${anchorBox.left + anchorBox.width / 2 - result.left}px`);
    element.setAttribute("data-side", result.placement.side);
    element.setAttribute("data-align", result.placement.align);
  };

  private _attach(element: HTMLElement): void {
    const page = element.ownerDocument;
    const view = page.defaultView;

    this._element = element;
    this._reason = null;
    this._removeLayer = this._host.stack().push(this._layer);
    page.addEventListener("keydown", this._onKey, true);
    page.addEventListener("pointerdown", this._onPointerDown, true);
    page.addEventListener("focusin", this._onFocusIn, true);
    view?.addEventListener("resize", this.place);
    view?.addEventListener("scroll", this.place, true);
    if (view != null && typeof view.ResizeObserver === "function") {
      this._observer = new view.ResizeObserver(() => this.place());
      this._observer.observe(element);
      const anchor = this._host.props().anchor.current;

      if (anchor != null) this._observer.observe(anchor);
    }
    this.place();
    this._focusOnOpen(element);
  }

  private _detach(): void {
    const element = this._element;

    if (element == null) return;
    const page = element.ownerDocument;
    const view = page.defaultView;

    page.removeEventListener("keydown", this._onKey, true);
    page.removeEventListener("pointerdown", this._onPointerDown, true);
    page.removeEventListener("focusin", this._onFocusIn, true);
    view?.removeEventListener("resize", this.place);
    view?.removeEventListener("scroll", this.place, true);
    this._observer?.disconnect();
    this._observer = null;
    this._removeLayer?.();
    this._removeLayer = null;
    // React calls the ref with null before it takes the element out, so the focus can still be in it.
    const hadFocus = element.contains(page.activeElement);

    this._element = null;
    if (this._reason === "escape" || (this._reason !== "outside" && hadFocus)) this._focusAnchor();
  }

  private _focusOnOpen(element: HTMLElement): void {
    switch (this._host.props().focus ?? "first") {
      case "first": {
        const first = [...element.querySelectorAll<HTMLElement>(FOCUSABLE)].find(isTabbable);

        first?.focus();
        break;
      }
      case "last": {
        const last = [...element.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(isTabbable).at(-1);

        last?.focus();
        break;
      }
      case "box":
        element.focus();
        break;
      case "none":
        break;
    }
  }

  private _focusAnchor(): void {
    const anchor = this._host.props().anchor.current;

    if (anchor == null) return;
    const target = anchor.matches(FOCUSABLE)
      ? anchor
      : ([...anchor.querySelectorAll<HTMLElement>(FOCUSABLE)].find(isTabbable) ?? anchor);

    target.focus();
  }

  private _close(reason: PopoverCloseReason): void {
    this._reason = reason;
    this._host.props().onClose(reason);
  }

  private readonly _onKey = (event: KeyboardEvent): void => {
    if (event.key !== "Escape" || !this._host.stack().isTop(this._layer)) return;
    // The top layer takes this Escape: it must not also go Back or close a lower layer.
    event.stopPropagation();
    event.preventDefault();
    this._close("escape");
  };

  private readonly _onPointerDown = (event: PointerEvent): void => {
    const target = event.target;

    if (target instanceof Node && !this._host.stack().isInside(this._layer, target)) {
      this._close("outside");
    }
  };

  private readonly _onFocusIn = (event: FocusEvent): void => {
    const target = event.target;

    if (target instanceof Node && !this._host.stack().isInside(this._layer, target)) {
      this._close("focus_out");
    }
  };
}

function isTabbable(element: HTMLElement): boolean {
  const disabled = (element as HTMLButtonElement).disabled === true;

  return !disabled && element.getAttribute("tabindex") !== "-1";
}
