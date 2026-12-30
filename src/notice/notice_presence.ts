import { type IBroadcast, Signal } from "@j13b/state/core";

// (0.5.2, TOAST-MOTION) The phase of one slot of a NoticeStack.
// - "in": the child is in the children now. It shows (its entry plays one time, at its mount).
// - "out": the child left the children. It stays in the page, inert, until its leave motion ends.
export type NoticeSlotPhase = "in" | "out";

// One slot of the stack, in the order of the page (newest on top).
export interface NoticeSlot {
  // The React key of the child (each child of a NoticeStack must have a key).
  key: string;
  phase: NoticeSlotPhase;
}

// (0.5.2, TOAST-MOTION) Which children of a NoticeStack are in the page, and in which phase. Pure
// state: no DOM, no timer. NoticeStack owns one (D35) and gives it the keys of its children after
// each change; the view ends a leave from the `finished` of its leave motion.
//
// Rules:
// - P-1 handleKeys(keys): each key in `keys` is a slot "in". The slots "in" are in the order of
//   `keys`.
// - P-2 A key that was a slot and is not in `keys` becomes "out". It keeps its place: it stays right
//   after the slot that was above it before (the nearest one above it that is still a slot), or at
//   the top when no slot was above it. So a new toast at the top pushes it down with the others, and
//   the toasts below it do not move until it ends.
// - P-3 A key "out" that is in `keys` again becomes "in" at the place that `keys` gives (no second
//   slot, the same element).
// - P-4 handleExitDone(key): a slot "out" with this key is removed. For a slot "in", or an unknown
//   key, it changes nothing (a late `finished` after P-3, or a second call).
// - P-5 slotsBroadcast changes only when the slots change (the same keys again: no new value).
// - P-6 After dispose, each command changes nothing.
export class NoticePresencePresenter {
  private readonly _slots = new Signal<readonly NoticeSlot[]>([]);

  get slotsBroadcast(): IBroadcast<readonly NoticeSlot[]> {
    return this._slots.broadcast;
  }

  handleKeys(keys: readonly string[]): void {
    void keys;
    throw new Error("NoticePresencePresenter.handleKeys: not implemented");
  }

  handleExitDone(key: string): void {
    void key;
    throw new Error("NoticePresencePresenter.handleExitDone: not implemented");
  }

  dispose(): void {
    throw new Error("NoticePresencePresenter.dispose: not implemented");
  }
}
