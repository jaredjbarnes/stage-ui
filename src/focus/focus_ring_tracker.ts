// (0.4.0, review batch, RING, Jared: "It is the keyboard focus, but should that animation stay put
// as I click within it, it feels like I'm breaking something when I click and on mouse down the
// animation goes away") Once a control shows its focus ring, a pointer press INSIDE that control
// does not remove it. The ring stays until the focus leaves the control. A plain pointer click on a
// control that has no ring does not ADD one (text fields keep the browser rule: a ring on click).
//
// The browser drops :focus-visible on a pointer press, so CSS alone cannot keep it. One tracker
// for the document keeps a sticky mark:
//   - the last input kind: "keyboard" after a keydown (Tab, arrows, any key), "pointer" after a
//     pointerdown. (Listeners in the capture phase.)
//   - focusin while "keyboard", or on an element that matches :focus-visible: the ring host of the
//     target (ringHostOf) gets data-focus-ring.
//   - pointerdown inside a host that has data-focus-ring: nothing changes (the mark stays).
//   - focusout: when the next focus (relatedTarget) is outside the host, the mark goes.
// CSS (css/tokens.css): each ring selector draws on :focus-visible OR [data-focus-ring]:
//   .ring-in:is(:focus-visible, [data-focus-ring])::after
//   .ring-in-within:is(:has(:focus-visible), [data-focus-ring]):not(:has(:where(.ftip:focus)))::after
//   and the same for .fx and .fr. No ring selector uses :focus-within (that kept a ring after a
//   plain click on a switch).
// Install once at the root of an app (and in the gallery): const stop = trackFocusRing(document).
export interface FocusRingDocument {
  addEventListener(type: string, listener: (event: Event) => void, capture: boolean): void;
  removeEventListener(type: string, listener: (event: Event) => void, capture: boolean): void;
}

// Pure. The element that draws the ring for a focused element: the nearest .ring-in,
// .ring-in-within or .fr around it (itself included), else the element itself.
export interface RingNode {
  closest(selector: string): RingNode | null;
}

export const RING_HOST_SELECTOR = ".ring-in, .ring-in-within, .fr";

export function ringHostOf(element: RingNode): RingNode {
  void element;
  throw new Error("not implemented");
}

// Starts the tracker; the result stops it (removes each listener and each mark it set).
export function trackFocusRing(doc: FocusRingDocument): () => void {
  void doc;
  throw new Error("not implemented");
}
