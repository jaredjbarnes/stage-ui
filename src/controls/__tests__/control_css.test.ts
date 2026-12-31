import { describe, expect, it } from "vitest";
import { declarationOf, stageCssRules } from "../../testing/css_rules";

// (design system 0.2.0, DS-G) Rules of css/base.css that the gallery feedback changed. Node, no DOM:
// the test reads the CSS that the package ships.

// The value of a declaration in the top-level rules whose selector list holds `selector` exactly.
// A later rule wins, as in the browser. null when no such rule sets it.
function valueOf(selector: string, name: string): string | null {
  const values = stageCssRules()
    .filter(
      ({ selector: list, media }) =>
        media == null && list.split(",").some((one) => one.trim() === selector)
    )
    .map(({ body }) => declarationOf(body, name))
    .filter((value): value is string => value != null);

  return values.at(-1) ?? null;
}

// The right padding of a selector: padding-right, else the right part of the padding shorthand.
function rightPaddingOf(selector: string): string | null {
  const right = valueOf(selector, "padding-right");

  if (right != null) return right;
  const parts = (valueOf(selector, "padding") ?? "").split(/\s+/).filter((part) => part !== "");

  return parts.length === 0 ? null : (parts[1] ?? parts[0] ?? null);
}

// The ring rules (::after) whose selector names `.tlink`.
function tlinkRingBodies(): string[] {
  return stageCssRules()
    .filter(({ selector }) => selector.includes(".tlink") && selector.includes("::after"))
    .map(({ body }) => body);
}

describe("Control CSS (DS-G)", () => {
  // (DS-G ruling 4) DS-LINK-01 is retired: DS-LINK-03 replaces it. --r is on .tlink itself.
  it("DS-LINK-03: the link ring has room, and the layout gives the room back", () => {
    expect(valueOf(".tlink", "padding")).toBe("6px 8px");
    expect(valueOf(".tlink", "margin")).toBe("-6px -8px");
    expect(valueOf(".tlink", "--r")).toBe("10px");
    expect(tlinkRingBodies().map((body) => declarationOf(body, "inset"))).toContain("0");
  });

  it("DS-SEL-01: the chevron sits on the value side", () => {
    expect(valueOf(".fr.pick > svg", "margin-left")).toBe("auto");
    expect(rightPaddingOf(".fr.pick select")).toBe("44px");
  });

  it("DS-SKEL-01: a skeleton line is between rows only", () => {
    expect(valueOf(".skelrow", "border-top")).toBeNull();
    expect(valueOf(".skelrow:not(:first-child)", "border-top")).toBe("1px solid var(--line)");
  });

  it("DS-FORM-21: the tip buttons are small, with a larger tap target", () => {
    const rules = stageCssRules().filter(({ media }) => media == null);
    // The value of a declaration in the rules with a selector item that matches `item`. Later wins.
    const ofItem = (item: RegExp, name: string) =>
      rules
        .filter(({ selector }) => selector.split(",").some((one) => item.test(one.trim())))
        .map(({ body }) => declarationOf(body, name))
        .filter((value): value is string => value != null)
        .at(-1) ?? null;
    const tip = /(^|\s)\.ftip$/;
    const before = /\.ftip::before$/;
    const rings = stageCssRules()
      .filter(({ selector }) => selector.includes(".ftip") && selector.includes("::after"))
      .map(({ body }) => declarationOf(body, "inset"));

    expect(ofItem(tip, "width")).toBe("22px");
    expect(ofItem(tip, "height")).toBe("22px");
    expect(ofItem(tip, "padding")).toBe("0");
    expect(["none", "transparent"]).toContain(ofItem(tip, "background"));
    expect(ofItem(tip, "--r")).toBe("11px");
    expect(rings).toContain("0");
    expect(ofItem(before, "content")).toBe('""');
    expect(ofItem(before, "inset")).toBe("-11px -5px");
  });

  // (0.5.3, LIST-HIT) The events half is in list_row_events.test.tsx.
  it("LIST-HIT-04: the row button and the trailing part fill the height of the row", () => {
    expect(valueOf(".litem", "align-items")).toBe("stretch");
  });
});
