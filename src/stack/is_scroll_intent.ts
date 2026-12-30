// (0.5.1, review-headerfix F3) The facts of one DOM event that isScrollIntent reads. A test gives a
// plain object.
export interface IntentEvent {
  type: string;
  // KeyboardEvent.key, for a keydown.
  key?: string;
  // True when the event target is an input, a textarea, a select or inside a contenteditable.
  isInEditable: boolean;
}

// The keys that scroll a panel.
export const SCROLL_KEYS: ReadonlySet<string> = new Set([
  "ArrowUp",
  "ArrowDown",
  "PageUp",
  "PageDown",
  "Home",
  "End",
  " ",
]);

// Pure. True when the event is a reader intent to scroll the panel:
// - wheel, touchstart and pointerdown: true.
// - keydown: true only for a key in SCROLL_KEYS and a target that is not editable. Typing in a
//   composer is not a scroll.
// - each other type: false.
// PanelStack gives each intent that passes to StuckHeadPresenter.handleIntent and to
// StackPresenter.handleScrollIntent (the header), so both rules read the same intents.
export function isScrollIntent(event: IntentEvent): boolean {
  switch (event.type) {
    case "wheel":
    case "touchstart":
    case "pointerdown":
      return true;
    case "keydown":
      return !event.isInEditable && event.key != null && SCROLL_KEYS.has(event.key);
    default:
      return false;
  }
}
