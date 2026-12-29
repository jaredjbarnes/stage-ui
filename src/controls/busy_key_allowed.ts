// (0.4.0, SAVE-LOCK, Jared: "I think we should disable it while its saving too") Pure. Whether a key
// still works on a control while its row saves. Tab moves the focus and Escape closes or reverts
// (the app model decides), so they pass. Every other key is blocked on a control that would change
// by it (select, check, switch, range, the time and date buttons). A text input is readOnly
// instead, so its keys need no block (arrows and select-all still work, and change nothing).
export function busyKeyAllowed(key: string): boolean {
  return BUSY_KEYS.has(key);
}

const BUSY_KEYS: ReadonlySet<string> = new Set(["Tab", "Escape"]);
