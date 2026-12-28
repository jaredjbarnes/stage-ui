// (design system 0.2.0) The audit that keeps an app on the library. Pure: it reads the text of one
// source file. The squad and stage-ui both run it in a test over their own files, and each test
// prints every hit as "file:line rule".
//   raw_control      <input, <textarea, <select or <button written in the file.
//   inline_style     style={...} on one of those elements, or on a library control.
//   library_class    className with a library control class written by hand: btn, chip, fr, field,
//                    seg, lrow, list, group, tick (an app composes components, it never copies their
//                    markup).
// The caller decides where the rules apply (stage-ui: files outside src/controls; the squad: every
// file under src/window) and passes an allow-list of { file, reason } (the hits of a listed file
// are not reported). A JSX comment or a string that contains "<button" is not a hit.
// (DS-G ruling 3) The repository audits (stage-ui DS-AUDIT-04, squad DS-AUDIT-05) do not read test
// files (a path with /__tests__/ or a name with .test.). A test mounts a raw <button> as an anchor
// or a fixture; it ships to no person. rawControlsOf itself stays pure: the caller picks the files.
export type RawControlRule = "raw_control" | "inline_style" | "library_class";

export interface RawControlHit {
  line: number;
  rule: RawControlRule;
  // The text of the line, trimmed, for the message.
  text: string;
}

export interface AllowedRawControl {
  file: string;
  reason: string;
}

const RAW_ELEMENTS = new Set(["input", "textarea", "select", "button"]);
const LIBRARY_CLASSES = new Set([
  "btn",
  "chip",
  "fr",
  "field",
  "seg",
  "lrow",
  "list",
  "group",
  "tick",
]);
// The library controls that take no style (an app composes them, it never restyles them).
const LIBRARY_CONTROLS = new Set([
  "Button",
  "Chip",
  "FieldRow",
  "FormGroup",
  "List",
  "ListRow",
  "SearchField",
  "Segmented",
  "SelectRow",
  "TextArea",
  "TextField",
  "TextInput",
  "TextLink",
  "ExternalLink",
  "Tick",
  "ValueRow",
]);

export function rawControlsOf(source: string): RawControlHit[] {
  const { code, strings } = codeOf(source);
  const lines = source.split("\n");
  const starts = lineStarts(source);
  const hits = new Map<string, RawControlHit>();
  const add = (at: number, rule: RawControlRule) => {
    const line = lineAt(starts, at);
    const key = `${line} ${rule}`;

    if (!hits.has(key)) hits.set(key, { line, rule, text: (lines[line - 1] ?? "").trim() });
  };

  for (const tag of code.matchAll(/<([A-Za-z][\w.]*)(?=[\s>/])/g)) {
    const name = tag[1] ?? "";
    const at = tag.index ?? 0;
    const attributes = code.slice(at, tagEnd(code, at));
    const isRaw = RAW_ELEMENTS.has(name);

    if (isRaw) add(at, "raw_control");
    if ((isRaw || LIBRARY_CONTROLS.has(name)) && /\sstyle\s*=/.test(attributes)) {
      add(at + attributes.search(/\sstyle\s*=/) + 1, "inline_style");
    }
  }
  for (const found of code.matchAll(/\bclassName\s*=/g)) {
    const at = (found.index ?? 0) + found[0].length;
    const text = classTextAfter(code, strings, at);

    if (text.split(/\s+/).some((name) => LIBRARY_CLASSES.has(name))) add(at, "library_class");
  }

  return [...hits.values()];
}

interface StringLiteral {
  start: number;
  end: number;
  text: string;
}

// The source with each comment and each string blanked (the line breaks stay, so the offsets and
// the line numbers do not move), and the string literals with their offsets. A quoted string ends at
// a line break: a JSX text with an apostrophe ("don't") then blanks at most the rest of its line.
function codeOf(source: string): { code: string; strings: StringLiteral[] } {
  const out = source.split("");
  const strings: StringLiteral[] = [];
  const blank = (from: number, to: number) => {
    for (let i = from; i < to; i++) if (out[i] !== "\n") out[i] = " ";
  };
  let i = 0;

  while (i < source.length) {
    const c = source[i];
    const next = source[i + 1];

    if (c === "/" && next === "/") {
      const end = source.indexOf("\n", i);
      const stop = end < 0 ? source.length : end;

      blank(i, stop);
      i = stop;
    } else if (c === "/" && next === "*") {
      const end = source.indexOf("*/", i + 2);
      const stop = end < 0 ? source.length : end + 2;

      blank(i, stop);
      i = stop;
    } else if (c === '"' || c === "'" || c === "`") {
      const stop = stringEnd(source, i);

      strings.push({ start: i, end: stop, text: source.slice(i + 1, stop - 1) });
      blank(i, stop);
      i = stop;
    } else {
      i += 1;
    }
  }

  return { code: out.join(""), strings };
}

function stringEnd(source: string, open: number): number {
  const quote = source[open];

  for (let i = open + 1; i < source.length; i++) {
    const c = source[i];

    if (c === "\\") i += 1;
    else if (c === quote) return i + 1;
    else if (c === "\n" && quote !== "`") return i;
  }

  return source.length;
}

// The end of an open tag: the first ">" outside braces.
function tagEnd(code: string, open: number): number {
  let depth = 0;

  for (let i = open + 1; i < code.length; i++) {
    const c = code[i];

    if (c === "{") depth += 1;
    else if (c === "}") depth -= 1;
    else if (c === ">" && depth === 0) return i + 1;
  }

  return code.length;
}

// The text of the strings after className=: one string (className="a b"), or each string of the
// braced expression (className={`a ${b}`}, className={on ? "a" : "b"}).
function classTextAfter(code: string, strings: readonly StringLiteral[], at: number): string {
  const starts = new Set(strings.map(({ start }) => start));
  let open = at;

  // A blanked string is spaces in `code`, so stop at the start of a string too.
  while (open < code.length && /\s/.test(code[open] ?? "") && !starts.has(open)) open += 1;
  const end = code[open] === "{" ? braceEnd(code, open) : open + 1;

  return strings
    .filter(({ start }) => start >= open && start < end)
    .map(({ text }) => text)
    .join(" ");
}

// The offset after the brace that closes the one at `open`.
function braceEnd(code: string, open: number): number {
  let depth = 0;

  for (let i = open; i < code.length; i++) {
    if (code[i] === "{") depth += 1;
    else if (code[i] === "}") depth -= 1;
    if (depth === 0) return i + 1;
  }

  return code.length;
}

function lineStarts(source: string): number[] {
  const starts = [0];

  for (let i = 0; i < source.length; i++) if (source[i] === "\n") starts.push(i + 1);

  return starts;
}

function lineAt(starts: readonly number[], at: number): number {
  let low = 0;
  let high = starts.length - 1;

  while (low < high) {
    const mid = Math.ceil((low + high) / 2);

    if ((starts[mid] ?? 0) <= at) low = mid;
    else high = mid - 1;
  }

  return low + 1;
}
