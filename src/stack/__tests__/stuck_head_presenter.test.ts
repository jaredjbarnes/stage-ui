import { afterEach, describe, expect, it } from "vitest";
import { StuckHeadPresenter } from "../stuck_head_presenter";

// (0.5.1, BUG-HEADER-SHAKE) The stuck rule with no DOM. STUCK-RULE-01 replays the loop with a page
// model (the clamp) and a keeper model (it writes the bottom). STUCK-RULE-02 and 05 to 08 record each value
// that stuckBroadcast sends, in order. Nothing waits on time.

// The cleanups of a test: each presenter and each subscription.
const cleanups: (() => void)[] = [];

afterEach(() => {
  for (const cleanup of cleanups.splice(0)) cleanup();
});

function open(): StuckHeadPresenter {
  const presenter = new StuckHeadPresenter();

  cleanups.push(() => presenter.dispose());

  return presenter;
}

// Each value that stuckBroadcast sends from now on.
function sent(presenter: StuckHeadPresenter): boolean[] {
  const values: boolean[] = [];
  const subscription = presenter.stuckBroadcast.subscribe((value) => values.push(value));

  cleanups.unshift(() => subscription.unsubscribe());

  return values;
}

describe("StuckHeadPresenter (BUG-HEADER-SHAKE)", () => {
  it("STUCK-RULE-01: the loop at the edge settles", () => {
    const presenter = open();
    // The page model: the maximum top is 30 with the head not stuck, and 0 with the head stuck.
    const maxTop = (stuck: boolean) => (stuck ? 0 : 30);
    const rounds: boolean[] = [];
    // The keeper model writes the bottom first: top 30.
    let top = maxTop(false);

    for (let round = 0; round < 8; round++) {
      presenter.handleScroll(top);
      // The head changed (or not); the browser clamps, and the keeper writes the maximum again.
      top = maxTop(presenter.stuckBroadcast.get());
      rounds.push(presenter.stuckBroadcast.get());
    }

    expect(rounds).toEqual([true, true, true, true, true, true, true, true]);
  });

  it("STUCK-RULE-02: a reader intent after the stuck lets a scroll to the top unstick the head", () => {
    const presenter = open();
    const values = sent(presenter);

    presenter.handleScroll(30);
    presenter.handleIntent(30);
    presenter.handleScroll(10);
    presenter.handleScroll(2);

    expect(values).toEqual([true, false]);
  });

  // STUCK-RULE-03 is retired (review-headerfix F2): an intent before the stuck now counts until a page
  // move. STUCK-RULE-08 takes its old meaning. STUCK-RULE-04 is retired (job 3): handleReset goes.

  it("STUCK-RULE-05: the dead band changes nothing", () => {
    const presenter = open();
    const values = sent(presenter);

    presenter.handleScroll(10);
    presenter.handleScroll(30);
    presenter.handleIntent(30);
    presenter.handleScroll(10);

    expect(values).toEqual([true]);
  });

  it("STUCK-RULE-06: an intent at the top unsticks the head with no scroll event", () => {
    const presenter = open();
    const values = sent(presenter);

    presenter.handleScroll(30);
    presenter.handleScroll(0);
    presenter.handleIntent(0);

    expect(values).toEqual([true, false]);
  });

  it("STUCK-RULE-07: one drag down and back up unsticks at the top", () => {
    const presenter = open();
    const values = sent(presenter);

    presenter.handleIntent(0);
    presenter.handleScroll(60);
    presenter.handleScroll(0);

    expect(values).toEqual([true, false]);
  });

  it("STUCK-RULE-08: a page move disarms an earlier intent", () => {
    const presenter = open();
    const values = sent(presenter);

    presenter.handleIntent(0);
    presenter.handlePageMove();
    presenter.handleScroll(30);
    presenter.handleScroll(0);

    expect(values).toEqual([true]);
  });
});
