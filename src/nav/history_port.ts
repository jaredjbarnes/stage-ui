// What navigation stores in each history entry: the whole panel stack as
// addresses (Home first), and how deep this session is, so Back knows whether
// an entry of the app lies behind it.
export interface NavEntryState {
  stack: string[];
  depth: number;
  // This entry was pushed by the open of a panel, so the entry behind it shows
  // the parent stack. False for a typed address or a first load.
  pushed?: boolean;
}

// The seam between navigation and the browser history. `BrowserHistory` is the
// real one. Tests use `MemoryHistory`.
export interface HistoryPort {
  // The address and the state of the entry that the browser shows now. The
  // state is null when the entry is not one of this app.
  currentHash(): string;
  currentState(): NavEntryState | null;
  push(state: NavEntryState, hash: string): void;
  replace(state: NavEntryState, hash: string): void;
  back(): void;
  forward(): void;
  // How deep the history goes ahead of here, kept across reloads (browsers do
  // not tell a page whether a forward entry exists). Null when nothing is kept.
  readReach(): number | null;
  writeReach(depth: number): void;
  // Called after the browser moves to another entry (back, forward, a typed
  // address). Returns the unsubscribe function.
  onPop(listener: () => void): () => void;
}
