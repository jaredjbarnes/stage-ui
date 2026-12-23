import type { HistoryPort, NavEntryState } from "./history_port";

// The state that `BrowserHistory` writes: the entry, and the name of the app,
// so two apps in one browser never read the stack of the other.
interface StampedEntryState extends NavEntryState {
  app: string;
}

// `HistoryPort` over `window.history`, for the app named `app`. A typed address
// or an old bookmark fires `hashchange` with no state of the app, so both events
// are heard. The reach is kept per tab, as the history it describes.
export class BrowserHistory implements HistoryPort {
  private readonly _reachKey: string;

  constructor(private readonly _app: string) {
    this._reachKey = `${_app}.nav.reach`;
  }

  currentHash(): string {
    return location.hash;
  }

  currentState(): NavEntryState | null {
    const v: unknown = history.state;

    if (!isStamped(v) || v.app !== this._app) return null;

    const { app: _app, ...entry } = v;

    return entry;
  }

  push(state: NavEntryState, hash: string): void {
    history.pushState(this._stamp(state), "", hash);
  }

  replace(state: NavEntryState, hash: string): void {
    history.replaceState(this._stamp(state), "", hash);
  }

  back(): void {
    history.back();
  }

  forward(): void {
    history.forward();
  }

  readReach(): number | null {
    const raw = sessionStorage.getItem(this._reachKey);
    const v = Number(raw);

    return raw != null && Number.isInteger(v) ? v : null;
  }

  writeReach(depth: number): void {
    sessionStorage.setItem(this._reachKey, String(depth));
  }

  onPop(listener: () => void): () => void {
    // A back or forward fires popstate and, when the hash differs, hashchange
    // too. The presenter reads the current entry and ignores an entry that it
    // already shows, so one handler for both is correct.
    window.addEventListener("popstate", listener);
    window.addEventListener("hashchange", listener);

    return () => {
      window.removeEventListener("popstate", listener);
      window.removeEventListener("hashchange", listener);
    };
  }

  private _stamp(state: NavEntryState): StampedEntryState {
    return { ...state, app: this._app };
  }
}

function isStamped(v: unknown): v is StampedEntryState {
  return (
    typeof v === "object" &&
    v != null &&
    typeof (v as { app?: unknown }).app === "string" &&
    Array.isArray((v as { stack?: unknown }).stack)
  );
}
