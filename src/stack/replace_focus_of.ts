// (design system 0.3.0, STAGE-FOCUS) Where the focus goes when a replace motion runs.
//
// A replace swaps the top panel for a new one with a crossfade (New chat → the chat). In 0.2.0 the
// h1 of the new panel got the focus AFTER the crossfade, so a person who typed lost the cursor and
// the keys of the crossfade time.
// The rule, read at the START of the replace (before the crossfade):
//   "field"  the focused element is inside the outgoing panel AND it is a text field or has
//            [data-panel-focus]. PanelStack then focuses the [data-panel-focus] element of the
//            incoming panel right after uncover(incoming) and BEFORE the crossfade plays. If the
//            incoming panel has no [data-panel-focus], the rule falls back to "h1".
//   "h1"     any other case. The h1 of the incoming panel gets the focus after the crossfade, as
//            in 0.2.0.
// A text field: a <textarea>, an element with isContentEditable, or an <input> with a type of
// TEXT_FIELD_TYPES. A checkbox, a radio, a button or a select is not a text field.
// Push, pop and reset do not use this rule: their focus does not change from 0.2.0.
export type ReplaceFocus = "field" | "h1";

export const TEXT_FIELD_TYPES: ReadonlySet<string> = new Set([
  "text",
  "search",
  "email",
  "password",
  "url",
  "tel",
  "number",
]);

// Pure over the DOM (it reads, it changes nothing). `active` is document.activeElement at the start
// of the replace; `outgoing` is the element of the outgoing panel.
export function replaceFocusOf(active: Element | null, outgoing: HTMLElement): ReplaceFocus {
  if (active == null || !outgoing.contains(active)) return "h1";
  if (active.hasAttribute("data-panel-focus")) return "field";

  return isTextField(active) ? "field" : "h1";
}

// A textarea, an editable element, or an input of a text type.
function isTextField(element: Element): boolean {
  if (element instanceof HTMLTextAreaElement) return true;
  if (element instanceof HTMLInputElement) return TEXT_FIELD_TYPES.has(element.type);
  if (element instanceof HTMLElement && element.isContentEditable) return true;
  // Some DOMs (happy-dom) do not give isContentEditable: the attribute says the same.
  const editable = element.getAttribute("contenteditable");

  return editable === "" || editable === "true" || editable === "plaintext-only";
}

