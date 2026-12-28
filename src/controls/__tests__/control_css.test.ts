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
  it("DS-LINK-01: the link ring has room, and the layout gives the room back", () => {
    const rings = tlinkRingBodies();
    const radius =
      valueOf(".tlink", "--r") ??
      rings.map((body) => declarationOf(body, "--r")).find((value) => value != null) ??
      null;

    expect(valueOf(".tlink", "padding")).toBe("6px 8px");
    expect(valueOf(".tlink", "margin")).toBe("-6px -8px");
    expect(rings.map((body) => declarationOf(body, "inset"))).toContain("0");
    expect(radius).toBe("10px");
  });

  it("DS-SEL-01: the chevron sits on the value side", () => {
    expect(valueOf(".fr.pick > svg", "margin-left")).toBe("auto");
    expect(rightPaddingOf(".fr.pick select")).toBe("44px");
  });

  it("DS-SKEL-01: a skeleton line is between rows only", () => {
    expect(valueOf(".skelrow", "border-top")).toBeNull();
    expect(valueOf(".skelrow:not(:first-child)", "border-top")).toBe("1px solid var(--line)");
  });
});
