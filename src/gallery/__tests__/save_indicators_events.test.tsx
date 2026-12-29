// @vitest-environment happy-dom
import { StrictMode } from "react";
import { afterEach, describe, expect, it, onTestFinished } from "vitest";
import { click, one } from "../../testing/dom_mount";
import { mountRedrawable, unmountRedrawable } from "../../testing/dom_redraw";
import { ManualSchedule } from "../../testing/manual_schedule";
import { DesignGallery } from "../design_gallery";
import { GalleryPresenter } from "../gallery_presenter";

// (stage-ui 0.4.0 gallery, D33) The gallery starts with the Save Indicators section. In happy-dom, in
// StrictMode. A part is the content between its cap line and the next cap line, in document order.
// Press Play is a click; the test reads the step class of each span.smark at once after it (the
// player sets "saving" in the click). Nothing waits on time. STAGE-GAL-02 is a browser check.
// (D34) The gallery gets its root presenter from the host: a GalleryPresenter over a ManualSchedule
// (it records each call and runs nothing).

afterEach(unmountRedrawable);

const CAPS = ["Play a save", "Every surface", "Each step, held still", "Unsaved"];
const STEPS = ["busy", "done", "bad"];

// The deepest element in `scope` whose own text is exactly `words`, or null.
function capOf(scope: Element, words: string): Element | null {
  const all = [...scope.querySelectorAll("*")].filter((element) => element.textContent?.trim() === words);

  return all.find((element) => ![...element.children].some((child) => child.textContent?.trim() === words)) ?? null;
}

// The index of the part of a node: the last cap before it in document order, or -1.
function partOf(node: Node, caps: readonly (Element | null)[]): number {
  let part = -1;

  caps.forEach((cap, index) => {
    if (cap != null && cap.compareDocumentPosition(node) & Node.DOCUMENT_POSITION_FOLLOWING) part = index;
  });

  return part;
}

const stepOf = (mark: Element) => STEPS.find((step) => mark.classList.contains(step)) ?? "idle";

describe("The Save Indicators section (stage-ui 0.4.0, D33)", () => {
  it("STAGE-GAL-01: the gallery starts with the Save Indicators section", () => {
    const gallery = new GalleryPresenter({ schedule: new ManualSchedule().schedule });

    onTestFinished(() => gallery.dispose());
    const { container } = mountRedrawable(
      <StrictMode>
        <DesignGallery gallery={gallery} />
      </StrictMode>
    );
    const section = one(container, "section");
    const caps = CAPS.map((words) => capOf(section, words));
    const marks = [...section.querySelectorAll("span.smark")];
    const inPart = (index: number) => marks.filter((mark) => partOf(mark, caps) === index);
    // Every surface of part 2 has its overlay: each row or bare frame outside a SaveGroup, and each
    // SaveGroup body.
    const surfaces = [...section.querySelectorAll(".fr, div.bare, .sgroup .sbody")].filter(
      (element) =>
        partOf(element, caps) === 1 &&
        (element.matches(".sbody") || element.closest(".sgroup") == null) &&
        element.closest(".fr, div.bare") === element &&
        element.parentElement?.closest(".fr, div.bare") == null
    );
    const bare = surfaces.filter((surface) => surface.querySelector(":scope > span.smark") == null);
    const play = [...section.querySelectorAll<HTMLButtonElement>("button")].find(
      (button) => button.textContent?.trim() === "Play"
    );
    const heldBefore = inPart(2).map(stepOf);

    expect(section.getAttribute("id")).toBe("save-indicators");
    expect(section.querySelector("h2")?.textContent?.trim()).toBe("Save Indicators");
    expect(caps.map((cap) => cap != null)).toEqual([true, true, true, true]);
    expect(play).toBeDefined();
    expect(surfaces.length).toBeGreaterThan(0);
    expect(bare.map((surface) => surface.className)).toEqual([]);
    click(play as HTMLButtonElement);

    expect(inPart(1).length).toBeGreaterThan(0);
    expect(inPart(1).map(stepOf)).toEqual(inPart(1).map(() => "busy"));
    expect(heldBefore).toEqual(["idle", "busy", "done", "bad"]);
    expect(inPart(2).map(stepOf)).toEqual(heldBefore);
  });
});
