// @vitest-environment happy-dom
import { act, useState } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { click, key, mount, one, unmountAll, focusOn } from "../../testing/dom_mount";
import { drawnFragment } from "../../testing/dom_redraw";
import { FieldRow } from "../field_row";
import { type SwatchChoice, Swatches } from "../swatches";

// (design system 0.3.0) Swatches: one color among a few, in a FieldRow. DS-SWATCH-01 draws to a
// string; the others mount in happy-dom. Each onChange records its key. Nothing waits on time.

afterEach(unmountAll);

type Color = "rose" | "sky" | "lime";

const COLORS: readonly SwatchChoice<Color>[] = [
  { key: "rose", label: "rose", color: "#f43f5e" },
  { key: "sky", label: "sky", color: "#0ea5e9" },
  { key: "lime", label: "lime", color: "#84cc16" },
];

interface ColorRowProps {
  value: Color | null;
  onChange: (key: Color) => void;
  disabled?: boolean;
  error?: string;
}

function ColorRow({ value, onChange, disabled, error }: ColorRowProps) {
  return (
    <FieldRow label="Color" disabled={disabled} error={error}>
      {(id, describedBy) => (
        <Swatches id={id} describedBy={describedBy} choices={COLORS} value={value} onChange={onChange} />
      )}
    </FieldRow>
  );
}

// A row whose onChange records the key and draws it as the new value, as an app does.
function KeptColorRow({ start, changes }: { start: Color; changes: Color[] }) {
  const [value, setValue] = useState<Color | null>(start);

  return (
    <ColorRow
      value={value}
      onChange={(next) => {
        changes.push(next);
        setValue(next);
      }}
    />
  );
}

function swatch(scope: ParentNode, label: Color): HTMLButtonElement {
  return one<HTMLButtonElement>(scope, `[role="radio"][aria-label="${label}"]`);
}

describe("Swatches (design system 0.3.0)", () => {
  it("DS-SWATCH-01: the swatches are one radio group", () => {
    const drawn = drawnFragment(<ColorRow value="sky" onChange={() => {}} />);
    const group = one(drawn, '[role="radiogroup"]');
    const label = one<HTMLLabelElement>(drawn, "label");
    const radios = [...group.querySelectorAll<HTMLButtonElement>('button[role="radio"]')];

    expect(group.id).not.toBe("");
    expect(label.getAttribute("for")).toBe(group.id);
    expect(group.getAttribute("aria-labelledby")).toBe(label.id);
    expect(label.id).not.toBe("");
    expect(
      radios.map((radio) => ({
        label: radio.getAttribute("aria-label"),
        checked: radio.getAttribute("aria-checked"),
        tabIndex: radio.getAttribute("tabindex"),
        swatch: radio.style.getPropertyValue("--swatch").trim(),
      }))
    ).toEqual([
      { label: "rose", checked: "false", tabIndex: "-1", swatch: "#f43f5e" },
      { label: "sky", checked: "true", tabIndex: "0", swatch: "#0ea5e9" },
      { label: "lime", checked: "false", tabIndex: "-1", swatch: "#84cc16" },
    ]);
  });

  it("DS-SWATCH-02: keys and clicks choose", () => {
    const changes: Color[] = [];
    const container = mount(<KeptColorRow start="sky" changes={changes} />);
    const focusAfterKeys: (string | null)[] = [];

    focusOn(swatch(container, "sky"));
    for (const name of ["ArrowRight", "ArrowRight", "Home"]) {
      key(document.activeElement ?? container, name);
      focusAfterKeys.push(document.activeElement?.getAttribute("aria-label") ?? null);
    }
    click(swatch(container, "lime"));

    expect(changes).toEqual(["lime", "rose", "rose", "lime"]);
    expect(focusAfterKeys).toEqual(["lime", "rose", "rose"]);
  });

  it("DS-SWATCH-03: a disabled row chooses nothing", () => {
    const changes: string[] = [];
    const disabled = mount(<ColorRow value="sky" disabled onChange={(next) => changes.push(`disabled:${next}`)} />);
    const withError = mount(
      <ColorRow value="sky" error="Choose a color." onChange={(next) => changes.push(`error:${next}`)} />
    );
    const disabledButtons = [...disabled.querySelectorAll<HTMLButtonElement>('button[role="radio"]')];

    click(swatch(disabled, "rose"));
    // A later point: a click in the row that is not disabled records, so the click above had its
    // chance.
    click(swatch(withError, "lime"));

    expect(disabledButtons).toHaveLength(3);
    expect(disabledButtons.every((button) => button.disabled)).toBe(true);
    expect(changes).toEqual(["error:lime"]);
    expect(one(withError, '[role="radiogroup"]').getAttribute("aria-invalid")).toBe("true");
  });

  it("DS-SWATCH-05: Space chooses only through the native click", () => {
    const changes: Color[] = [];
    const container = mount(<KeptColorRow start="sky" changes={changes} />);
    const sky = swatch(container, "sky");
    const space = new KeyboardEvent("keydown", { key: " ", bubbles: true, cancelable: true });

    focusOn(sky);
    act(() => {
      sky.dispatchEvent(space);
    });
    const afterKey = { changes: [...changes], prevented: space.defaultPrevented };

    click(swatch(container, "lime"));

    expect(afterKey).toEqual({ changes: [], prevented: false });
    expect(changes).toEqual(["lime"]);
  });
});
