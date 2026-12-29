import type { KeyboardEvent, PointerEvent } from "react";
import { busyKeyAllowed } from "./busy_key_allowed";

// (0.4.0, SAVE-LOCK, D25) The lock of a control while its row saves (field_context.ts). A control
// asks busyLockOf(field.busy === true) one time for each render and uses what it gives. FREE
// changes nothing. LOCKED marks the control busy, blocks a key that busyKeyAllowed refuses, blocks
// a pointerdown (then focuses the control by script, so the focus and the ring stay) and drops a
// change. It never sets `disabled`: the focus and the Tab order stay.
// The text controls (TextInput, TextAreaInput) do not use it: they are readOnly instead.
export interface BusyLock {
  // The attributes of the control: none, or aria-busy and aria-disabled.
  readonly marks: BusyMarks;
  // The keydown handler of the control, around its own handler (if it has one).
  key<T extends Element>(own?: (event: KeyboardEvent<T>) => void): (event: KeyboardEvent<T>) => void;
  // The pointerdown handler of the control, around its own handler (if it has one).
  pointer<T extends HTMLElement>(own?: (event: PointerEvent<T>) => void): (event: PointerEvent<T>) => void;
  // A change callback: as given, or one that does nothing.
  change<A extends unknown[]>(own: (...args: A) => void): (...args: A) => void;
}

export interface BusyMarks {
  "aria-busy"?: true;
  "aria-disabled"?: true;
}

export function busyLockOf(busy: boolean): BusyLock {
  return busy ? LOCKED : FREE;
}

const noop = () => {};

const FREE: BusyLock = {
  marks: {},
  key: (own) => own ?? noop,
  pointer: (own) => own ?? noop,
  change: (own) => own,
};

const LOCKED: BusyLock = {
  marks: { "aria-busy": true, "aria-disabled": true },
  key: (own) => (event) => {
    if (!busyKeyAllowed(event.key)) {
      event.preventDefault();

      return;
    }
    own?.(event);
  },
  pointer: () => (event) => {
    event.preventDefault();
    event.currentTarget.focus();
  },
  change: () => noop,
};
