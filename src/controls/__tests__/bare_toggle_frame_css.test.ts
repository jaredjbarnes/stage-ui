import { describe, expect, it } from "vitest";
import { cssItems, declarationOf, lastValue, normalSelector, topItems } from "../../testing/css_items";

// (stage-ui 0.4.0, D31, HALO, Jared: the ring needs room) The frame and the ring of a bare tick and a
// bare switch, read as text from css/base.css. Node, no DOM (happy-dom does not read the CSS files).

describe("The bare toggle frame (stage-ui 0.4.0, D31)", () => {
  it("STAGE-BTOG-04: a bare toggle has room inside its ring", () => {
    const top = topItems();
    const looks = ["tk", "sw"].map((control) => {
      const frame = `div.bare:has(> .${control})`;
      const rings = cssItems().filter(
        ({ selector }) => selector.startsWith(normalSelector(frame)) && selector.includes("::after")
      );
      const last = (name: string) => {
        let found: string | null = null;

        for (const { body } of rings) found = declarationOf(body, name) ?? found;

        return found;
      };

      return {
        padding: lastValue(top, frame, "padding"),
        height: lastValue(top, frame, "height"),
        border: `${lastValue(top, frame, "border") ?? ""} ${lastValue(top, frame, "border-color") ?? ""}`.includes(
          "transparent"
        ),
        background: `${lastValue(top, frame, "background") ?? ""} ${lastValue(top, frame, "background-color") ?? ""}`.includes(
          "transparent"
        ),
        inset: last("inset"),
        radius: last("border-radius"),
        outset: rings.some(({ body }) => declarationOf(body, "inset") === "-4px"),
      };
    });
    const frame = { padding: "7px", height: "auto", border: true, background: true, inset: "0", outset: false };

    expect(looks).toEqual([
      { ...frame, radius: "18px" },
      { ...frame, radius: "19px" },
    ]);
  });
});
