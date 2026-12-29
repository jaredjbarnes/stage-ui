// (0.4.0, rev 11, D28) Pure. The first control of the members of a SaveGroup body, in document
// order, that can take the focus: an input, a select, a textarea, a date button or the tab stop of
// a swatch group. Disabled controls do not count. An ErrorTip or InfoTip disc is not a control.
// (rev 11 check, CHANGE) A control inside a [hidden] ancestor does not count: the rows of a closed
// DisclosureRow stay in the DOM with `hidden`, and focus() on them does nothing, so the focus would
// drop to body. Take the first match whose closest("[hidden]") is null.
export function firstMemberControlOf(body: ParentNode | null): HTMLElement | null {
  if (body == null) return null;

  return [...body.querySelectorAll<HTMLElement>(MEMBER_CONTROL_SELECTOR)].find((control) => control.closest("[hidden]") == null) ?? null;
}

const MEMBER_CONTROL_SELECTOR = [
  'input:not([type="hidden"]):not(:disabled)',
  "select:not(:disabled)",
  "textarea:not(:disabled)",
  "button.dval:not(:disabled)",
  '[role="radio"][tabindex="0"]:not(:disabled)',
].join(", ");
