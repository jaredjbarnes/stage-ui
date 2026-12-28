/// <reference types="node" />
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import * as stageUi from "../../index";
import { GALLERY_CATALOG } from "../gallery_catalog";

// (design system 0.2.0) Each component that src/index.ts exports has a gallery entry. A component
// export is a function export whose name starts with a capital letter and that is not a class (the
// presenters, MemoryHistory and BrowserHistory are classes). DesignGallery is the gallery itself.

function isComponent(name: string, value: unknown): boolean {
  if (!/^[A-Z]/.test(name) || typeof value !== "function") return false;
  const source = Function.prototype.toString.call(value);

  return !source.startsWith("class") && name !== "DesignGallery";
}

it("DS-GAL-01: each component has a gallery entry", () => {
  const exported = Object.entries(stageUi)
    .filter(([name, value]) => isComponent(name, value))
    .map(([name]) => name);
  const listed = new Set(GALLERY_CATALOG.map(({ component }) => component));
  const index = readFileSync(new URL("../../index.ts", import.meta.url), "utf8");

  // The new 0.2.0 controls are exported, so the check covers them.
  for (const name of ["Button", "TextInput", "TextArea", "Tick", "ListRow"]) {
    expect(index).toContain(name);
  }
  expect(exported.length).toBeGreaterThan(10);
  expect(exported.filter((name) => !listed.has(name))).toEqual([]);
  for (const entry of GALLERY_CATALOG) expect(entry.states.length).toBeGreaterThan(0);
});
