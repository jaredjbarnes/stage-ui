import type { IBroadcast } from "@j13b/state/core";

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
// Rules:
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
  get stuckBroadcast(): IBroadcast<boolean> {
    throw new Error("StuckHeadPresenter: not implemented");
  }

  // The panel scrolled to `top` (scrollTop).
  handleScroll(top: number): void {
    void top;
    throw new Error("StuckHeadPresenter: not implemented");
  }

  // A reader intent on this panel: wheel, touchstart, keydown or pointerdown.
  handleIntent(): void {
    throw new Error("StuckHeadPresenter: not implemented");
  }

  handleReset(): void {
    throw new Error("StuckHeadPresenter: not implemented");
  }

  dispose(): void {
    throw new Error("StuckHeadPresenter: not implemented");
  }
}
