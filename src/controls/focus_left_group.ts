// (0.4.0, SAVEGROUP) Pure. Whether a focusout leaves the group: the element that gets the focus
// next (FocusEvent.relatedTarget) is null (a click on a part that takes no focus, the window loses
// focus, the focused input is hidden by a closing accordion) or is outside the group.
// A move between two inputs of the same group is NOT a leave.
//   focusLeftGroup(group, null)          = true
//   focusLeftGroup(group, inputInGroup)  = false
//   focusLeftGroup(group, buttonOutside) = true
export interface ContainsNode {
  contains(node: unknown): boolean;
}

export function focusLeftGroup(group: ContainsNode, next: unknown): boolean {
  void group;
  void next;
  throw new Error("not implemented");
}
