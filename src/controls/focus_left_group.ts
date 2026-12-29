// (0.4.0, SAVEGROUP rev 8) Pure. Whether a focusout leaves the group. The next focus is
// FocusEvent.relatedTarget.
//   null                         -> true  (a click on a part that takes no focus, the window
//                                          lost the focus, a closing accordion hid the input)
//   inside the group             -> false (a move between two members)
//   inside an element marked data-sgroup={groupId} -> false: the Popover of a member (the list of
//                                          a TimeInput, the calendar of a DateInput, a SelectRow
//                                          menu) is portaled out of the group, but it is part of it.
//                                          Popover sets data-sgroup from SaveGroupContext.
//                                          (Only when groupId is given; SaveGroup always gives it.)
//   anything else                -> true
// (review C-UI040-R1) The mark is data-focus-scope={scopeId} (overlay/focus_scope_context.ts), not
// data-sgroup: the overlay layer must not know the word of a control.
// Found in the mock (rev 8): without the third rule, opening a member's list committed the group.
export interface ContainsNode {
  contains(node: unknown): boolean;
}

export interface FocusTarget {
  closest(selector: string): unknown;
}

export function focusLeftGroup(group: ContainsNode, next: FocusTarget | null, groupId?: string): boolean {
  if (next == null) return true;
  if (group.contains(next)) return false;
  if (groupId == null) return true;

  return next.closest(`[data-focus-scope="${cssString(groupId)}"]`) == null;
}

// The id inside a quoted attribute selector. A React useId (":r1:") has colons, which are safe in
// quotes; a quote or a backslash is escaped.
function cssString(value: string): string {
  return value.replace(/["\\]/g, "\\$&");
}
