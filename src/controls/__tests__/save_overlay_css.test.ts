import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { cssItems, declarationOf, lastValue, reducedItems, topItems } from "../../testing/css_items";

// (stage-ui 0.4.0, rev 9, SAVE) The save overlay CSS, read as text from css/base.css. Node, no DOM
// (happy-dom does not read the CSS files). The timeline numbers live only in the CSS: this test
// checks the names, not the times.
// STAGE-SAVE-12 is retired (fix batch, BUG-04). STAGE-SAVE-18 replaces it.

const BASE = readFileSync(new URL("../../../css/base.css", import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");

// The body of each @keyframes `name` in the file, joined.
function keyframesOf(name: string): string | null {
  const bodies: string[] = [];

  for (const head of BASE.matchAll(new RegExp(`@keyframes\\s+${name}\\s*\\{`, "g"))) {
    const start = (head.index ?? 0) + head[0].length - 1;
    let depth = 0;

    for (let i = start; i < BASE.length; i++) {
      if (BASE[i] === "{") depth += 1;
      if (BASE[i] === "}") depth -= 1;
      if (depth === 0) {
        bodies.push(BASE.slice(start + 1, i));
        break;
      }
    }
  }

  return bodies.length === 0 ? null : bodies.join("\n");
}

// The keyframes names in an animation value: each word that has a @keyframes in the file.
const namesIn = (animation: string) =>
  [...animation.matchAll(/[a-z][\w-]*/gi)].map(([word]) => word).filter((word) => keyframesOf(word) != null);

describe("The save overlay CSS (stage-ui 0.4.0, rev 9)", () => {
  it("STAGE-SAVE-18: the overlay CSS of rev 9", () => {
    const top = topItems();
    // The rules of the overlay root itself, in each step.
    const rootAnimations = top
      .filter(({ selector }) => /^\.smark(\.(busy|done|bad))*$/.test(selector))
      .map(({ body }) => declarationOf(body, "animation"))
      .filter((value): value is string => value != null);
    const rootOpacityAnimations = rootAnimations.filter((value) =>
      namesIn(value).some((name) => /opacity/.test(keyframesOf(name) ?? ""))
    );
    const veil = lastValue(top, ".smark .sveil", "backdrop-filter") ?? lastValue(top, ".smark .sveil", "-webkit-backdrop-filter");
    const fallback = cssItems().filter(
      ({ selector, media }) => media != null && /@supports\s+not/.test(media) && selector.includes(".sveil")
    );
    const missing = ["sw-enter", "sw-shimmer", "sw-into", "dot-life", "sw-hit", "err-hit"].filter(
      (name) => keyframesOf(name) == null
    );
    const movingReduced = reducedItems()
      .filter(({ selector }) => /\.(sword|sdot|serr)$/.test(selector))
      .map(({ selector, body }) => ({ selector, animation: declarationOf(body, "animation") ?? "" }))
      .filter(({ animation }) => namesIn(animation).some((name) => /transform/.test(keyframesOf(name) ?? "")))
      .map(({ selector }) => selector);

    expect({
      position: lastValue(top, ".smark", "position"),
      inset: lastValue(top, ".smark", "inset"),
      events: lastValue(top, ".smark", "pointer-events"),
    }).toEqual({ position: "absolute", inset: "0", events: "none" });
    expect(rootOpacityAnimations).toEqual([]);
    expect(veil ?? "").toContain("blur");
    expect(fallback.length).toBeGreaterThan(0);
    expect(missing).toEqual([]);
    expect(movingReduced).toEqual([]);
  });
});
