import { type IBroadcast, Signal } from "@j13b/state/core";

// The header's height: scrolled past this, it may go away.
const HEADER_PX = 72;
// How far one way the reader must scroll before the header follows. Small, so
// it answers at once, but not zero, so a trackpad's jitter does not flicker it.
const INTENT_PX = 6;
// One scroll step bigger than this is the page moving itself (a chat opening at
// its bottom, a restored position), not the reader: it does not count.
const JUMP_PX = 400;

// Whether the main header has scrolled away. It goes when the reader scrolls
// down the panel and comes back the moment they scroll up, at the top, or when
// another panel opens. More of the screen for content, the header one flick away.
export class HeaderAwayPresenter {
  private readonly _away = new Signal<boolean>(false);
  private _last: number | null = null;
  // Distance moved in the current direction (+ down, − up).
  private _run = 0;
  // The page is changing its own layout (a setting added or removed lines),
  // so the scroll moves without the reader. Held until the reader scrolls.
  private _held = false;

  get away(): IBroadcast<boolean> {
    return this._away.broadcast;
  }

  // The top panel scrolled to `top`.
  handleScroll(top: number): void {
    const last = this._last;

    this._last = top;

    // The page moved itself: keep the header where it is.
    if (this._held) return;

    if (top <= HEADER_PX) {
      this._run = 0;
      this._set(false);

      return;
    }

    if (last == null) return;

    const step = top - last;

    if (step === 0 || Math.abs(step) > JUMP_PX) return;

    // A change of direction starts a new run.
    this._run = Math.sign(step) === Math.sign(this._run) ? this._run + step : step;

    if (this._run > INTENT_PX) this._set(true);
    else if (this._run < -INTENT_PX) this._set(false);
  }

  // The page is about to change its own layout: the scroll moves that follow
  // are not the reader's, until the reader scrolls (`handleIntent`).
  handleHold(): void {
    this._held = true;
    this._run = 0;
  }

  // The reader is scrolling (a wheel, a touch, a key, the scroll bar). Ends a
  // hold; the next position starts a new run from where the page is now.
  handleIntent(): void {
    if (!this._held) return;

    this._held = false;
    this._last = null;
    this._run = 0;
  }

  // Another panel came on top: show the header, and forget the old position.
  handleReset(): void {
    this._held = false;
    this._last = null;
    this._run = 0;
    this._set(false);
  }

  private _set(away: boolean): void {
    if (this._away.get() !== away) this._away.set(away);
  }

  dispose(): void {
    this._away.dispose();
  }
}
