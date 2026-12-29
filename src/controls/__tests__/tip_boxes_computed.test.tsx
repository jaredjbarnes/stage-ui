// @vitest-environment happy-dom
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";

// (stage-ui 0.4.0, fix batch, BUG-01) The InfoTip and ErrorTip boxes show again: the committed
// tokens.css and base.css go into the happy-dom document as a style element, and the test reads the
// computed style of the two boxes. Nothing waits on time.

const CSS = ["tokens.css", "base.css"]
  .map((name) => readFileSync(join(process.cwd(), "css", name), "utf8"))
  .join("\n");

afterEach(() => {
  document.head.innerHTML = "";
  document.body.innerHTML = "";
});

describe("The tip boxes (stage-ui 0.4.0, fix batch)", () => {
  it("STAGE-TIP-07: InfoTip and ErrorTip boxes show again", () => {
    const style = document.createElement("style");

    style.textContent = CSS;
    document.head.append(style);
    const boxes = ["pop tip info", "pop tip bad"].map((classes) => {
      const box = document.createElement("div");

      box.className = classes;
      box.textContent = "Write a name.";
      document.body.append(box);
      const computed = getComputedStyle(box);

      return {
        classes,
        opacity: computed.opacity,
        events: computed.pointerEvents,
        wrap: computed.whiteSpace,
      };
    });

    expect(boxes.filter(({ opacity }) => opacity === "0")).toEqual([]);
    expect(boxes.filter(({ events }) => events === "none")).toEqual([]);
    expect(boxes.filter(({ wrap }) => wrap === "nowrap")).toEqual([]);
  });
});
