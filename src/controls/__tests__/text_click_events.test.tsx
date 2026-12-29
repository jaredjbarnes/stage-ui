// @vitest-environment happy-dom
import { act } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { mount, one, unmountAll } from "../../testing/dom_mount";
import type { MeasureTextWidth } from "../measure_text_width";
import type { ReadTextBox, TextBox } from "../text_box";
import { useTextClick } from "../use_text_click";

// (stage-ui 0.4.0, C-UI040-04 ruling, D18) The wiring of useTextClick over its two read seams. A
// probe input uses useTextClick(measure, readBox) with a fake for each seam. happy-dom has no
// layout, so all layout comes from the fake ReadTextBox. Nothing waits on time.
// STAGE-SELALL-10 is retired (wrong seam: the hook read layout itself). STAGE-SELALL-13 replaces it.
// STAGE-SELALL-14 (the production readTextBox in a right-aligned FieldRow) is a browser check.

afterEach(unmountAll);

const none = () => {};

function Probe({ measure, readBox }: { measure: MeasureTextWidth; readBox: ReadTextBox }) {
  const { onPointerDown, onPointerUp } = useTextClick(measure, readBox);

  return (
    <input
      data-testid="probe"
      value="hello"
      onChange={none}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
    />
  );
}

// One primary mouse press (pointerdown, then pointerup) at clientX.
function press(target: Element, clientX: number): void {
  for (const type of ["pointerdown", "pointerup"]) {
    act(() => {
      target.dispatchEvent(
        new PointerEvent(type, { bubbles: true, cancelable: true, button: 0, pointerType: "mouse", clientX })
      );
    });
  }
}

describe("useTextClick over its read seams (stage-ui 0.4.0, C-UI040-04)", () => {
  it("STAGE-SELALL-13: the hook gives the box side and width to the rule", () => {
    const measured: Array<[string, string]> = [];
    const measure: MeasureTextWidth = (text, font) => {
      measured.push([text, font]);
      return 40;
    };
    const box: TextBox = { side: "right", contentLeft: 10, contentWidth: 300, scrollLeft: 0, font: "14px x" };
    const readBox: ReadTextBox = () => box;
    const container = mount(<Probe measure={measure} readBox={readBox} />);
    const input = one(container, '[data-testid="probe"]') as HTMLInputElement;

    expect(input.selectionStart).toBe(input.selectionEnd);

    // clientX 290 - contentLeft 10 = 280: on the text [260, 300] of a right-aligned box.
    press(input, 290);
    expect(input.selectionStart).toBe(input.selectionEnd);

    act(() => input.blur());

    // clientX 30 - contentLeft 10 = 20: the empty left part.
    press(input, 30);
    expect([input.selectionStart, input.selectionEnd]).toEqual([0, 5]);
    expect(measured).toContainEqual(["hello", "14px x"]);
  });
});
