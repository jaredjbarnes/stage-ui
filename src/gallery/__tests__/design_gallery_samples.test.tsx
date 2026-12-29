// @vitest-environment happy-dom
import { describe, expect, it, onTestFinished } from "vitest";
import { drawnFragment } from "../../testing/dom_redraw";
import { GALLERY_CATALOG } from "../../testing/gallery_catalog";
import { ManualSchedule } from "../../testing/manual_schedule";
import { DesignGallery } from "../design_gallery";
import { GalleryPresenter } from "../gallery_presenter";

// (design system 0.3.0) Each 0.3.0 gallery entry draws its own sample. The gallery draws to a
// string (no effects run) and is parsed, so the test reads its sections.

describe("DesignGallery samples (design system 0.3.0)", () => {
  it("DS-GAL-03: each 0.3.0 entry has its own sample", () => {
    const entries = GALLERY_CATALOG.filter((entry) => entry.release === "0.3.0");
    const keys = entries.map((entry) => entry.sample ?? entry.component);
    // (D34) The host builds the gallery root presenter; a ManualSchedule runs nothing.
    const gallery = new GalleryPresenter({ schedule: new ManualSchedule().schedule });

    onTestFinished(() => gallery.dispose());
    const drawn = drawnFragment(<DesignGallery release="0.3.0" gallery={gallery} />);
    const sections = [...drawn.querySelectorAll("section.dg-entry")];
    const headings = sections.map((section) => section.querySelector("h2")?.textContent ?? "");

    expect(entries.length).toBeGreaterThan(0);
    expect(sections).toHaveLength(entries.length);
    expect(
      sections
        .map((section) => section.textContent ?? "")
        .filter((text) => text.includes("No sample for"))
        .map((text) => text.slice(text.indexOf("No sample for")))
    ).toEqual([]);
    // The React key of a section is `sample ?? component`: no two are the same.
    expect(new Set(keys).size).toBe(keys.length);
    // Each section is the one of its own key: the heading names it.
    expect(headings.map((heading, index) => heading.includes(keys[index] ?? "\u0000"))).toEqual(
      keys.map(() => true)
    );
  });
});
