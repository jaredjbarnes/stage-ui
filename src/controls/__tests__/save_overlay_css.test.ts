import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { declarationOf, lastValue, reducedItems, topItems } from "../../testing/css_items";

// (stage-ui 0.4.0, rev 8, SAVE) The save mark is an overlay: read as text from css/base.css. Node, no
// DOM (happy-dom does not read the CSS files). The lifecycle numbers live only in the CSS: this test
// checks the names of the animations, not their times.
// HELD (coordinator, 2026-12-29): STAGE-SAVE-12 is not finished and not locked; it is skipped until
// Jared rules on the look of the save states.

const BASE = readFileSync(new URL("../../../css/base.css", import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");

// The body of @keyframes `name` (the last one in the file), or null.
function keyframesOf(name: string): string | null {
  const heads = [...BASE.matchAll(new RegExp(`@keyframes\\s+${name}\\s*\\{`, "g"))];
  const head = heads.at(-1);

  if (head == null) return null;
  let depth = 0;
  const start = (head.index ?? 0) + head[0].length - 1;

  for (let i = start; i < BASE.length; i++) {
    if (BASE[i] === "{") depth += 1;
    if (BASE[i] === "}") depth -= 1;
    if (depth === 0) return BASE.slice(start + 1, i);
  }

  return null;
}

// The body of the last step of a keyframes body ("to" or "100%").
function lastStepOf(body: string): string {
  const steps = [...body.matchAll(/(from|to|[\d.]+%(?:\s*,\s*[\d.]+%)*)\s*\{([^}]*)\}/g)];
  const last = steps.filter(([, at]) => at === "to" || /(^|,\s*)100%/.test(at ?? "")).at(-1);

  return last?.[2] ?? "";
}

// The names of keyframes that an animation value uses.
const namesIn = (animation: string) => [...animation.matchAll(/smark-[\w-]+/g)].map(([name]) => name);

// A reduced-motion animation is still: none, or only keyframes with no transform.
function still(animation: string | null): boolean {
  if (animation == null) return false;
  if (/^none(\s*!important)?$/.test(animation)) return true;

  return namesIn(animation).every((name) => !/transform/.test(keyframesOf(name) ?? "transform"));
}

describe.skip("The save overlay CSS (stage-ui 0.4.0, rev 8) — HELD", () => {
  it("STAGE-SAVE-12: the overlay CSS: no space, no pointer, and a fade away", () => {
    const top = topItems();
    const reduced = reducedItems();
    const anim = (selector: string) => lastValue(top, selector, "animation") ?? "";
    const reducedSbar = reduced
      .filter(({ selector }) => /\.sbar$/.test(selector))
      .map(({ body }) => declarationOf(body, "animation"));

    expect({
      position: lastValue(top, ".smark", "position"),
      inset: lastValue(top, ".smark", "inset"),
      events: lastValue(top, ".smark", "pointer-events"),
      width: lastValue(top, ".smark", "width"),
      minWidth: lastValue(top, ".smark", "min-width"),
    }).toEqual({ position: "absolute", inset: "0", events: "none", width: null, minWidth: null });
    expect(anim(".smark.busy")).toContain("smark-in");
    expect(anim(".smark.busy .sbar")).toContain("smark-sweep");
    for (const selector of [".smark.done", ".smark.bad"]) {
      expect(anim(selector), selector).toContain("smark-out");
      expect(anim(selector), selector).toContain("forwards");
    }
    expect(declarationOf(lastStepOf(keyframesOf("smark-out") ?? ""), "opacity")).toBe("0");
    expect(anim(".smark.done .sicon")).toContain("smark-pop");
    expect(anim(".smark.bad .sicon")).toContain("smark-nudge");
    expect(reducedSbar.length).toBeGreaterThan(0);
    expect(reducedSbar.every((value) => still(value ?? null))).toBe(true);
    expect(still(lastValue(reduced, ".smark.done .sicon", "animation"))).toBe(true);
    expect(still(lastValue(reduced, ".smark.bad .sicon", "animation"))).toBe(true);
  });
});
