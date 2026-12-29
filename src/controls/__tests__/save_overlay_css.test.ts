import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { lastValue, topItems } from "../../testing/css_items";

// (stage-ui 0.4.0, rev 9, SAVE) The save overlay CSS, read as text from css/base.css. Node, no DOM
// (happy-dom does not read the CSS files). The timeline numbers live only in the CSS: this test
// checks the names, not the times.
// STAGE-SAVE-12 is retired (fix batch, BUG-04). STAGE-SAVE-18 replaced it.
// STAGE-SAVE-18 is retired (rev 10, D24: the failed keyframes are new). STAGE-SAVE-29 replaces it.
// STAGE-SAVE-19 is retired (rev 10: the failed story with the hand-off). STAGE-SAVE-31 (browser)
// replaces it.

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

// The last block (100% or "to") of a keyframes body.
function lastFrameOf(body: string): string {
  const frames = [...body.matchAll(/([\w%,\s.]+)\{([^}]*)\}/g)];
  const last = frames.find(([, at]) => /(^|[\s,])(100%|to)\s*$/.test(at ?? ""));

  return last?.[2] ?? "";
}

describe("The save overlay CSS (stage-ui 0.4.0, rev 10)", () => {
  it("STAGE-SAVE-29: the failed step mirrors the saved step", () => {
    const top = topItems();
    const animation = (selector: string) => lastValue(top, selector, "animation") ?? "";
    const present = ["sw-enter", "sw-shimmer", "sw-into", "dot-life", "sw-back", "err-life", "bang-draw", "tip-hand"];
    const tips = [".fr > .ftip.from-save", "div.bare > .ftip.from-save"].map((selector) => ({
      selector,
      handOff: /tip-hand\b[^,]*\b860ms/.test(animation(selector)),
    }));

    expect(present.filter((name) => keyframesOf(name) == null)).toEqual([]);
    expect(["sw-hit", "err-hit"].filter((name) => keyframesOf(name) != null)).toEqual([]);
    expect(lastValue(top, ".smark .serr", "left")).toBe("var(--lx)");
    expect(animation(".smark.bad .sword")).toMatch(/\bsw-back 560ms\b/);
    expect(animation(".smark.bad .serr")).toMatch(/\berr-life 860ms\b/);
    expect(animation(".smark.bad .serr")).toMatch(/\bsm-out 240ms\b[^,]*\b860ms\b/);
    expect(tips).toEqual(tips.map(({ selector }) => ({ selector, handOff: true })));
    expect(lastFrameOf(keyframesOf("err-life") ?? "")).toMatch(/scale\(1\)/);
  });
});
