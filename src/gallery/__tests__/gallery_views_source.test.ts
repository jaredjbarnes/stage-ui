/// <reference types="node" />
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// (stage-ui 0.4.0 gallery, D34, Jared: "build the gallery players at the root, always build that
// way") No gallery view makes a presenter. Reads the files of src/gallery as text, not the tests.
// Node, no DOM.

const GALLERY = new URL("../", import.meta.url);

// The source files of src/gallery (and its folders), without the __tests__ folders.
function sourcesOf(folder: URL): { name: string; text: string }[] {
  return readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    if (entry.isDirectory()) return entry.name === "__tests__" ? [] : sourcesOf(new URL(`${entry.name}/`, folder));
    if (!/\.tsx?$/.test(entry.name)) return [];
    const url = new URL(entry.name, folder);

    return [{ name: url.pathname.slice(GALLERY.pathname.length), text: readFileSync(url, "utf8") }];
  });
}

describe("The gallery views (stage-ui 0.4.0, D34)", () => {
  it("STAGE-GAL-04: no gallery view makes a presenter", () => {
    const sources = sourcesOf(GALLERY);

    expect(sources.length).toBeGreaterThan(0);
    expect(sources.filter(({ text }) => text.includes("useOwnedPresenter")).map(({ name }) => name)).toEqual([]);
    expect(sources.filter(({ text }) => /new\s+SavePlayerPresenter\b/.test(text)).map(({ name }) => name)).toEqual([
      "gallery_presenter.ts",
    ]);
    expect(existsSync(new URL("save_player.tsx", GALLERY))).toBe(false);
  });
});
