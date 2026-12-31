import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { GalleryPresenter } from "../../gallery/gallery_presenter";
import { GALLERY_SAMPLES } from "../../gallery/gallery_samples";
import { ManualSchedule } from "../../testing/manual_schedule";
import { Icon, type IconName } from "../icon";

// (0.5.3) Each Icon name draws a shape. Node, no DOM: the test reads the static markup.

// Each IconName, one time. The Record type makes this list complete: a new name that is not here,
// or a name that is not an IconName, is a type error.
const EACH_NAME: Record<IconName, true> = {
  back: true,
  forward: true,
  chev: true,
  down: true,
  clock: true,
  bot: true,
  gear: true,
  grid: true,
  search: true,
  branch: true,
  check: true,
  x: true,
  up: true,
  dots: true,
  doc: true,
  folder: true,
  file: true,
  term: true,
  plus: true,
  minus: true,
  full: true,
  spark: true,
  copy: true,
  db: true,
  hex: true,
  home: true,
  stop: true,
  bug: true,
  user: true,
  mute: true,
  sound: true,
  flask: true,
  play: true,
  refresh: true,
  logout: true,
  skill: true,
  tool: true,
  bold: true,
  italic: true,
  code: true,
  link: true,
  list: true,
  "list-ordered": true,
  quote: true,
  external: true,
  eye: true,
  info: true,
  alert: true,
  calendar: true,
  bell: true,
  message: true,
  hand: true,
};
const NAMES = Object.keys(EACH_NAME) as IconName[];

// The shape elements in one svg. "stop" is only a rect, so a path is not the only shape.
const SHAPE = /<(path|rect|circle|ellipse)\b[^>]*>/g;

describe("Icon (0.5.3)", () => {
  it("ICON-01: each IconName draws an svg with at least one shape", () => {
    const empty = NAMES.filter((name) => {
      const markup = renderToStaticMarkup(<Icon name={name} />);

      return !/^<svg\b/.test(markup) || (markup.match(SHAPE)?.length ?? 0) === 0;
    });

    expect(empty).toEqual([]);
  });

  it("ICON-02: message and hand draw paths, and the gallery Icon sample shows them", () => {
    const gallery = new GalleryPresenter({ schedule: new ManualSchedule().schedule });
    const iconSample = GALLERY_SAMPLES.Icon;

    try {
      if (iconSample == null) throw new Error("no Icon sample");
      const sample = renderToStaticMarkup(<>{iconSample("rest", gallery)}</>);

      for (const name of ["message", "hand"] as const) {
        const markup = renderToStaticMarkup(<Icon name={name} />);

        expect(markup.match(/<path\b/g)?.length ?? 0).toBeGreaterThanOrEqual(1);
        expect(sample).toContain(markup);
      }
    } finally {
      gallery.dispose();
    }
  });
});
