import { describe, expect, it } from "vitest";
import { declarationOf, stageCssRules } from "../../testing/css_rules";
import { markupOf } from "../../testing/markup";
import { BareField } from "../bare_field";
import { TextInput } from "../text_input";

// (stage-ui 0.4.0, Revision 5) The BareField rules of css/base.css, read as text (happy-dom computes
// no layout), and one markup check. Node, no DOM.

// Each selector of the CSS, one item of each comma list, with its rule body.
function selectorItems(): { selector: string; body: string }[] {
  return stageCssRules().flatMap(({ selector, body }) =>
    selector.split(",").map((one) => ({ selector: one.trim().replace(/\s+/g, " "), body }))
  );
}

// The selectors that hold the class bare.
const bareItems = () => selectorItems().filter(({ selector }) => /\.bare(?![\w-])/.test(selector));

// The first compound selector: the part before the first space or ">".
const frameOf = (selector: string) => selector.split(/[\s>]/)[0] ?? "";

describe("The BareField CSS (Revision 5)", () => {
  it("STAGE-BARE-09: hand-written ib bare markup keeps the 0.3.0 look", () => {
    const items = bareItems();
    const other = items.filter(
      ({ selector }) => !selector.startsWith("div.bare") && selector !== ".ib.bare"
    );
    const alias = items.filter(({ selector }) => selector === ".ib.bare");

    expect(other.map(({ selector }) => selector)).toEqual([]);
    expect(alias.map(({ body }) => declarationOf(body, "border"))).toEqual(["0"]);
  });

  it("STAGE-BARE-10: a disabled bare frame has no hover change", () => {
    const live = bareItems().filter(({ selector }) => /:hover|:focus-within/.test(selector));
    const withoutOff = live.filter(({ selector }) => !frameOf(selector).includes(":not(.off)"));
    const offHover = selectorItems().filter(({ selector }) => selector === "div.bare.off:hover");

    expect(live.length).toBeGreaterThan(0);
    expect(withoutOff.map(({ selector }) => selector)).toEqual([]);
    expect(offHover).toEqual([]);
  });

  it("STAGE-BARE-11: the money $ has its style in a bare frame", () => {
    const markup = markupOf(
      <BareField label="Budget">
        {(id, describedBy) => (
          <TextInput id={id} describedBy={describedBy} kind="money" value="" onChange={() => {}} />
        )}
      </BareField>
    );
    const frame = /<div[^>]*class="[^"]*\bbare\b[^"]*"[^>]*>([\s\S]*)<\/div>/.exec(markup)?.[1] ?? "";
    const rule = selectorItems().filter(({ selector }) => selector === "div.bare .pre");
    const body = rule.at(-1)?.body ?? "";

    expect(frame).toMatch(/<span class="pre">\$<\/span>[\s\S]*<input/);
    expect(rule).toHaveLength(1);
    expect(declarationOf(body, "color")).toBe("var(--faint)");
    expect(declarationOf(body, "font") ?? declarationOf(body, "font-family") ?? "").toContain("var(--mono)");
    expect(declarationOf(body, "margin-left")).not.toBe("auto");
  });
});
