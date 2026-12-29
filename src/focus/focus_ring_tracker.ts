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
//   - focusin while "keyboard": the ring host of the target (ringHostOf) gets data-focus-ring.
//     (C-UI040-04 heads-up, CHANGE) The tracker never asks matches(":focus-visible"). It reads only
//     its own event record, so the result is the same in every engine (happy-dom included). The
//     CSS :focus-visible branch still draws the browser ring where the tracker sets no mark (a
//     click in a text field, a focus before any input).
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
  // (review part c, S-C05, CHANGE) A browser may send no focusout when the focused node is removed
  // or disabled. At each keydown and pointerdown, the tracker first unmarks each host that is not
  // connected or does not contain activeElement.
  readonly activeElement: Element | null;
}

// Pure. The element that draws the ring for a focused element: the nearest .ring-in,
// .ring-in-within or .fr around it (itself included), else the element itself.
export interface RingNode {
  closest(selector: string): RingNode | null;
}

export const RING_HOST_SELECTOR = ".ring-in, .ring-in-within, .fr";

export function ringHostOf(element: RingNode): RingNode {
  return element.closest(RING_HOST_SELECTOR) ?? element;
}

// Starts the tracker; the result stops it (removes each listener and each mark it set).
export function trackFocusRing(doc: FocusRingDocument): () => void {
  let lastInput: "keyboard" | "pointer" = "pointer";
  const marked = new Set<Element>();

  const unmark = (host: Element) => {
    host.removeAttribute(FOCUS_RING_ATTRIBUTE);
    marked.delete(host);
  };
  // (S-C05) A removed or disabled focus may send no focusout. So each input first drops the marks
  // of hosts that are gone or no longer hold the focus.
  const dropStale = () => {
    const active = doc.activeElement;

    for (const host of [...marked]) {
      if (!host.isConnected || active == null || !host.contains(active)) unmark(host);
    }
  };
  const onKeyDown = () => {
    dropStale();
    lastInput = "keyboard";
  };
  // A press inside a marked host changes nothing: the mark stays until the focus leaves it.
  const onPointerDown = () => {
    dropStale();
    lastInput = "pointer";
  };
  const onFocusIn = (event: Event) => {
    const target = event.target;

    if (lastInput !== "keyboard" || !(target instanceof Element)) return;
    const host = ringHostOf(target) as Element;

    host.setAttribute(FOCUS_RING_ATTRIBUTE, "");
    marked.add(host);
  };
  const onFocusOut = (event: Event) => {
    const next = (event as FocusEvent).relatedTarget;

    for (const host of [...marked]) {
      if (!(next instanceof Node) || !host.contains(next)) unmark(host);
    }
  };
  const listeners: [string, (event: Event) => void][] = [
    ["keydown", onKeyDown],
    ["pointerdown", onPointerDown],
    ["focusin", onFocusIn],
    ["focusout", onFocusOut],
  ];

  for (const [type, listener] of listeners) doc.addEventListener(type, listener, true);

  return () => {
    for (const [type, listener] of listeners) doc.removeEventListener(type, listener, true);
    for (const host of [...marked]) unmark(host);
  };
}

// The sticky mark that the ring selectors of css/tokens.css read.
const FOCUS_RING_ATTRIBUTE = "data-focus-ring";
