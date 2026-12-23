import { describe, expect, it } from "vitest";
import { HeaderAwayPresenter } from "../header_away_presenter";

const scroll = (h: HeaderAwayPresenter, ...tops: number[]): boolean => {
  for (const t of tops) h.handleScroll(t);

  return h.away.get();
};

describe("HeaderAwayPresenter", () => {
  it("goes away when the reader scrolls down past the header", () => {
    expect(scroll(new HeaderAwayPresenter(), 0, 40, 80, 120, 160)).toBe(true);
  });

  it("stays while the reader is still over the header", () => {
    expect(scroll(new HeaderAwayPresenter(), 0, 20, 50, 70)).toBe(false);
  });

  it("comes back as soon as the reader scrolls up", () => {
    const h = new HeaderAwayPresenter();

    scroll(h, 100, 200, 300);
    expect(scroll(h, 290, 280)).toBe(false);
  });

  it("ignores jitter smaller than the intent distance", () => {
    const h = new HeaderAwayPresenter();

    scroll(h, 100, 200, 300);
    expect(scroll(h, 298, 300, 297)).toBe(true);
  });

  it("comes back at the top of the page", () => {
    const h = new HeaderAwayPresenter();

    scroll(h, 100, 200, 300);
    expect(scroll(h, 0)).toBe(false);
  });

  it("does not count a jump the page made itself", () => {
    // A chat opens at its bottom: one step of thousands of pixels.
    expect(scroll(new HeaderAwayPresenter(), 0, 6000)).toBe(false);
  });

  it("comes back when another panel opens", () => {
    const h = new HeaderAwayPresenter();

    scroll(h, 100, 200, 300);
    h.handleReset();
    expect(h.away.get()).toBe(false);
    // The next panel's first position is not a step from the old one.
    expect(scroll(h, 900)).toBe(false);
  });

  it("HEADER-HOLD-01: stays put while the page moves itself after a layout change", () => {
    const h = new HeaderAwayPresenter();

    scroll(h, 100, 200, 300);
    h.handleHold();

    // The timing lines went away: the page moved up under the reader.
    expect(scroll(h, 250, 180, 120)).toBe(true);
  });

  it("HEADER-HOLD-02: follows the reader again once they scroll", () => {
    const h = new HeaderAwayPresenter();

    scroll(h, 100, 200, 300);
    h.handleHold();
    scroll(h, 250, 180);
    h.handleIntent();

    // The first position after the intent only sets where the run starts.
    expect(scroll(h, 175)).toBe(true);
    expect(scroll(h, 165)).toBe(false);
  });

  it("HEADER-HOLD-03: an intent with no hold changes nothing", () => {
    const h = new HeaderAwayPresenter();

    scroll(h, 100, 200, 300);
    h.handleIntent();

    expect(scroll(h, 310)).toBe(true);
  });
});
