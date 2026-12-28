/// <reference types="node" />
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";
import { type RawControlHit, type RawControlRule, rawControlsOf } from "../raw_controls_of";

// (design system 0.2.0) The raw-control audit. Pure over the text of one file. The sample source is
// a .txt fixture, so the audit of stage-ui (DS-AUDIT-02, .ts and .tsx files only) never reads it.

const RULE_ORDER: readonly RawControlRule[] = ["raw_control", "inline_style", "library_class"];
const SRC = new URL("../../", import.meta.url).pathname;

function byLineThenRule(hits: readonly RawControlHit[]): string[] {
  return [...hits]
    .sort((a, b) => a.line - b.line || RULE_ORDER.indexOf(a.rule) - RULE_ORDER.indexOf(b.rule))
    .map(({ line, rule }) => `${line} ${rule}`);
}

// Each .ts and .tsx file under `folder`, as a path from src.
function sourceFiles(folder: string): string[] {
  return readdirSync(folder).flatMap((name) => {
    const path = join(folder, name);

    if (statSync(path).isDirectory()) return sourceFiles(path);

    return /\.tsx?$/.test(name) ? [relative(SRC, path)] : [];
  });
}

describe("rawControlsOf (design system 0.2.0)", () => {
  it("DS-AUDIT-01: the audit finds each kind of break", () => {
    const source = readFileSync(new URL("./fixtures/raw_controls_sample.txt", import.meta.url), "utf8");

    const hits = rawControlsOf(source);

    expect(byLineThenRule(hits)).toEqual([
      "3 raw_control",
      "5 raw_control",
      "5 inline_style",
      "7 library_class",
    ]);
    expect(hits.find(({ line }) => line === 3)?.text).toBe(
      "const field = <input value={name} onChange={() => {}} />;"
    );
  });

  it("DS-AUDIT-02: stage-ui keeps raw elements in its controls", () => {
    const files = sourceFiles(SRC).filter((file) => !file.startsWith("controls/"));
    const hits = files.flatMap((file) =>
      rawControlsOf(readFileSync(join(SRC, file), "utf8")).map(
        ({ line, rule }) => `${file}:${line} ${rule}`
      )
    );

    expect(files.length).toBeGreaterThan(10);
    expect(hits).toEqual([]);
  });
});
