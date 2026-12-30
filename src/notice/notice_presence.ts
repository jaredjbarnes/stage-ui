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
//   (review-toastmotion F1) "At the top" was wrong: it put a new toast
//   UNDER the leaving top slot. P-2 is now:
//   - A slot was above it: right after that slot (as before).
//   - No slot was above it: right BEFORE the nearest slot below it that is in the new list now
//     (in, or out and placed already); no such slot: at the end.
//   So [A, B], A leaves, then N comes: N:in, A:out, B:in (NOTICE-PRES-08).
// - P-3 A key "out" that is in `keys` again becomes "in" at the place that `keys` gives (no second
//   slot, the same element).
// - P-4 handleExitDone(key): a slot "out" with this key is removed. For a slot "in", or an unknown
//   key, it changes nothing (a late `finished` after P-3, or a second call).
// - P-5 slotsBroadcast changes only when the slots change (the same keys again: no new value).
// - P-6 After dispose, each command changes nothing.
export class NoticePresencePresenter {
  private readonly _slots = new Signal<readonly NoticeSlot[]>([]);
  // P-6. A Signal accepts a set after dispose, so the commands check this.
  private _isDisposed = false;

  get slotsBroadcast(): IBroadcast<readonly NoticeSlot[]> {
    return this._slots.broadcast;
  }

  handleKeys(keys: readonly string[]): void {
    if (this._isDisposed) return;
    this._setSlots(slotsAfter(this._slots.get(), keys));
  }

  handleExitDone(key: string): void {
    if (this._isDisposed) return;
    const slots = this._slots.get();

    if (!slots.some((slot) => slot.key === key && slot.phase === "out")) return;
    this._slots.set(slots.filter((slot) => slot.key !== key));
  }

  dispose(): void {
    this._isDisposed = true;
    this._slots.dispose();
  }

  // P-5.
  private _setSlots(next: readonly NoticeSlot[]): void {
    const now = this._slots.get();
    const isSame =
      next.length === now.length &&
      next.every((slot, i) => slot.key === now[i]?.key && slot.phase === now[i]?.phase);

    if (!isSame) this._slots.set(next);
  }
}

// Pure. P-1 to P-3: the slots after the children changed to `keys`.
function slotsAfter(previous: readonly NoticeSlot[], keys: readonly string[]): NoticeSlot[] {
  const live = new Set(keys);
  const next: NoticeSlot[] = keys.map((key) => ({ key, phase: "in" }));

  // In page order, so a run of leaving slots stays in its order. A slot with a slot above it goes
  // right after that slot, which is already in `next` (in or out). A slot at the top goes right
  // before the nearest slot below it that is in `next` now, else at the end (P-2, F1).
  previous.forEach((slot, i) => {
    if (live.has(slot.key)) return;
    const above = previous[i - 1];
    const at = above == null ? indexBelow(previous.slice(i + 1), next) : indexOf(next, above.key) + 1;

    next.splice(at, 0, { key: slot.key, phase: "out" });
  });

  return next;
}

function indexOf(slots: readonly NoticeSlot[], key: string): number {
  return slots.findIndex((slot) => slot.key === key);
}

// The place of the first slot of `below` that is in `next`, or the end of `next`.
function indexBelow(below: readonly NoticeSlot[], next: readonly NoticeSlot[]): number {
  for (const slot of below) {
    const at = indexOf(next, slot.key);

    if (at >= 0) return at;
  }

  return next.length;
}
