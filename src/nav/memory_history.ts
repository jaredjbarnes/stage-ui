import type { HistoryPort, NavEntryState } from "./history_port";

interface Entry {
  hash: string;
  state: NavEntryState | null;
}

// An in-memory browser history for tests: a list of entries and a cursor, with
// the browser's rules — a push drops every entry after the cursor, back and
// forward move the cursor and fire the pop listeners, and `typeHash` is a user
// editing the address bar (a new entry with no state of ours).
export class MemoryHistory implements HistoryPort {
  private _entries: Entry[];
  private _i = 0;
  private readonly _listeners = new Set<() => void>();
  private _reach: number | null = null;

  constructor(initialHash = "#/") {
    this._entries = [{ hash: initialHash, state: null }];
  }

  get length(): number {
    return this._entries.length;
  }

  currentHash(): string {
    return this._entries[this._i].hash;
  }

  currentState(): NavEntryState | null {
    return this._entries[this._i].state;
  }

  push(state: NavEntryState, hash: string): void {
    this._entries = [...this._entries.slice(0, this._i + 1), { hash, state }];
    this._i = this._entries.length - 1;
  }

  replace(state: NavEntryState, hash: string): void {
    this._entries[this._i] = { hash, state };
  }

  back(): void {
    if (this._i === 0) return;

    this._i--;
    this._fire();
  }

  forward(): void {
    if (this._i === this._entries.length - 1) return;

    this._i++;
    this._fire();
  }

  readReach(): number | null {
    return this._reach;
  }

  writeReach(depth: number): void {
    this._reach = depth;
  }

  typeHash(hash: string): void {
    this._entries = [...this._entries.slice(0, this._i + 1), { hash, state: null }];
    this._i = this._entries.length - 1;
    this._fire();
  }

  onPop(listener: () => void): () => void {
    this._listeners.add(listener);

    return () => this._listeners.delete(listener);
  }

  private _fire(): void {
    for (const l of this._listeners) l();
  }
}
