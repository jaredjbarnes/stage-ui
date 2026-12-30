import { type IBroadcast, Signal } from "@j13b/state/core";

// Scrolled past this, the panel's head is "stuck" (it shrinks).
export const STUCK_ON_PX = 24;
// Back above this, after a reader intent, the head is not stuck.
export const STUCK_OFF_PX = 4;

// (0.5.1, BUG-HEADER-SHAKE) Whether the sticky head of ONE panel is "stuck" (the class `stuck` on the
// panel element; the head and its title shrink, so more content shows).
//
// Why a class: the shrink changes the height of the content. Near the edge, where the content is only
// a little taller than the panel, the old rule (on at top > 24, off at top < 4) made a loop with no
// end:
//   1. A list that keeps the reader at the bottom (chat-ui ScrollKeeper) writes the bottom: top 30.
//   2. top > 24: stuck. The head shrinks, the content is shorter, and the browser clamps top to 0.
//   3. top < 4: not stuck. The head grows, the keeper sees the content grow, and writes the bottom.
// The page shook until the reader scrolled by hand (an intent lets go of the bottom).
//
// (review-headerfix, CHANGE) The rules S-2, S-3 and S-5 below are replaced. The rules now:
// - S-1 Not stuck, and top > STUCK_ON_PX: stuck. This does NOT clear the arm.
// - S-6 An intent ARMS the unstick: handleIntent(top). The arm stays until the next page move.
// - S-7 handlePageMove (the page writes its own scroll: StackPresenter.handleLayoutShift, which the
//   chat list calls before each own write) DISARMS. This is what breaks the loop: each keeper write
//   comes between the intent of the reader and the clamp.
// - S-8 Stuck, armed, and top < STUCK_OFF_PX: not stuck. handleScroll checks it, and handleIntent
//   checks it too with the top that it gets, because a wheel or a touch at an unchanged top sends no
//   scroll event (F1). So one touch drag 0 -> 60 -> 0 unsticks at the end (F2).
// - S-4 Between STUCK_OFF_PX and STUCK_ON_PX nothing changes (the dead band stays).
// - A new entry gets a new presenter (StackPresenter.stuckHeadOf); there is no reset (F5 holds).
// The old rules, for the record:
// - S-1 Not stuck, and top > STUCK_ON_PX: stuck.
// - S-2 Stuck, and top < STUCK_OFF_PX: not stuck ONLY when a reader intent (wheel, touch, key,
//   pointer down on the panel) came since the head became stuck. A move to the top with no intent
//   since then is the page (a clamp after the shrink, an own write): the head stays stuck.
// - S-3 An intent before the head became stuck does not count (the click that opened an output).
// - S-4 Between STUCK_OFF_PX and STUCK_ON_PX nothing changes (the dead band stays).
// - S-5 handleReset (the panel shows again from the top, or a new panel): not stuck, no intent.
// Pure state, no DOM: PanelStack makes one for each panel element and sets the class from
// stuckBroadcast. No timer.
export class StuckHeadPresenter {
  private readonly _stuck = new Signal(false);
  // A reader intent came since the head became stuck (S-2). Only an intent while stuck sets it (S-3).
  private _hasIntent = false;

  get stuckBroadcast(): IBroadcast<boolean> {
    return this._stuck.broadcast;
  }

  // The panel scrolled to `top` (scrollTop).
  handleScroll(top: number): void {
    if (!this._stuck.get()) {
      // S-1. A new stuck starts with no intent.
      if (top > STUCK_ON_PX) this._set(true);

      return;
    }
    // S-2: only a reader can bring the head back. S-4: the dead band changes nothing.
    if (top < STUCK_OFF_PX && this._hasIntent) this._set(false);
  }

  // A reader intent on this panel (isScrollIntent gives true), with the scrollTop of the panel at that
  // moment. (review-headerfix) CHANGE, for the developer: S-6 and S-8.
  handleIntent(top: number): void {
    void top;
    // S-3: an intent before the stuck does not count.
    if (this._stuck.get()) this._hasIntent = true;
  }

  // S-5. (review) REMOVE, for the developer: nothing calls it. A new entry gets a new presenter
  // (StackPresenter.stuckHeadOf). STUCK-RULE-04 is retired; STUCK-RULE-05 replaces it.
  handleReset(): void {
    this._set(false);
  }

  // (review-headerfix) S-7: the page moves its own scroll. CHANGE, for the developer.
  handlePageMove(): void {
    throw new Error("StuckHeadPresenter.handlePageMove: not implemented");
  }

  // A command after dispose changes nothing outside (a Signal accepts a set after dispose).
  dispose(): void {
    this._stuck.dispose();
  }

  private _set(stuck: boolean): void {
    this._hasIntent = false;
    if (this._stuck.get() !== stuck) this._stuck.set(stuck);
  }
}
