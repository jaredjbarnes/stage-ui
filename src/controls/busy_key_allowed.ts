// (0.4.0, SAVE-LOCK, Jared: "I think we should disable it while its saving too") Pure. Whether a key
// still works on a control while its row saves. Tab moves the focus and Escape closes or reverts
// (the app model decides), so they pass. Every other key is blocked on a control that would change
// by it (select, check, switch, range, the time and date buttons). A text input is readOnly
// instead, so its keys need no block (arrows and select-all still work, and change nothing).
// (review part d, BUG-D03, CHANGE) A key chord or a function key is not an edit: Cmd+C, Ctrl+A,
// Cmd+W, Cmd+F, F5 and F12 must work while saving. The real guard is lock.change (a change is
// dropped); the key block only stops the native behaviour. busyKeyPasses REPLACES busyKeyAllowed:
// true for Tab, Escape, any key with metaKey or ctrlKey, and F1..F24; false for the rest (Alt is
// not a pass: Alt+ArrowDown opens a select). busy_lock.ts calls busyKeyPasses(event). REMOVE
// busyKeyAllowed then.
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
