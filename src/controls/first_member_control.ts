// (0.4.0, rev 11, D28) Pure. The first control of the members of a SaveGroup body, in document
// order, that can take the focus: an input, a select, a textarea, a date button or the tab stop of
// a swatch group. Disabled controls do not count. An ErrorTip or InfoTip disc is not a control.
export function firstMemberControlOf(body: ParentNode | null): HTMLElement | null {
  return body?.querySelector<HTMLElement>(MEMBER_CONTROL_SELECTOR) ?? null;
}

const MEMBER_CONTROL_SELECTOR = [
  'input:not([type="hidden"]):not(:disabled)',
  "select:not(:disabled)",
  "textarea:not(:disabled)",
  "button.dval:not(:disabled)",
  '[role="radio"][tabindex="0"]:not(:disabled)',
].join(", ");
