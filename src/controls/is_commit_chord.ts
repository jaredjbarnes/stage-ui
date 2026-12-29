// (0.4.1, COMMIT) Pure. Whether a key is the text area commit chord: Cmd S (Mac) or Ctrl S (other
// systems). The key is "s" or "S" with metaKey or ctrlKey. Alt is not a commit. text_area_input.tsx
// calls it.
export interface ChordKey {
  key: string;
  metaKey: boolean;
  ctrlKey: boolean;
  altKey: boolean;
}

export function isCommitChord(event: ChordKey): boolean {
  return (event.key === "s" || event.key === "S") && (event.metaKey || event.ctrlKey) && !event.altKey;
}
