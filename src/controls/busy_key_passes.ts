// (0.4.0, SAVE-LOCK, D25; review part d, D29) Pure. Whether a key passes on a control while its
// row saves. The real guard is lock.change (a change is dropped); this block only stops the native
// behaviour of a key on a control that would change by it (select, check, switch, range, toggle,
// the time and date buttons). A text input is readOnly instead, so its keys need no block.
// It passes: Tab (moves the focus), Escape (closes, or reverts: the app model decides), any key
// with metaKey or ctrlKey (Cmd+C, Ctrl+A, Cmd+W, Cmd+F: a chord is not an edit) and F1..F24.
// It blocks the rest. Alt is not a pass: Alt+ArrowDown opens a select. busy_lock.ts calls it.
// (part d check) RENAME this file to busy_key_passes.ts (one file, named for its function); the
// test import moves with it.
export interface BusyKey {
  key: string;
  metaKey: boolean;
  ctrlKey: boolean;
  altKey: boolean;
}

export function busyKeyPasses(event: BusyKey): boolean {
  return PASS_KEYS.has(event.key) || event.metaKey || event.ctrlKey || FUNCTION_KEY.test(event.key);
}

const PASS_KEYS: ReadonlySet<string> = new Set(["Tab", "Escape"]);

// F1 to F24.
const FUNCTION_KEY = /^F([1-9]|1[0-9]|2[0-4])$/;
