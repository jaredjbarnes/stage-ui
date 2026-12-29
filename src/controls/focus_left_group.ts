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
// Found in the mock (rev 8): without the third rule, opening a member's list committed the group.
export interface ContainsNode {
  contains(node: unknown): boolean;
}

export interface FocusTarget {
  closest(selector: string): unknown;
}

export function focusLeftGroup(group: ContainsNode, next: FocusTarget | null, groupId?: string): boolean {
  void group;
  void next;
  void groupId;
  throw new Error("not implemented");
}
