/// <reference types="node" />
import { readFileSync } from "node:fs";

// (design system 0.2.0) A small reader of the CSS of stage-ui, for the ring tests. It strips the
// comments and gives each rule with its selector, its body and the @media block around it (null at
// the top level). It reads nested blocks one level deep, which is all that the CSS of stage-ui has.
export interface CssRule {
  selector: string;
  body: string;
  media: string | null;
}

export function cssRulesOf(text: string): CssRule[] {
  const css = text.replace(/\/\*[\s\S]*?\*\//g, "");
  const rules: CssRule[] = [];

  read(css, null, rules);

  return rules;
}

// The rules of css/tokens.css and css/base.css, as the package ships them.
export function stageCssRules(): CssRule[] {
  return ["tokens.css", "base.css"].flatMap((name) =>
    cssRulesOf(readFileSync(new URL(`../../css/${name}`, import.meta.url), "utf8"))
  );
}

function read(css: string, media: string | null, rules: CssRule[]): void {
  let at = 0;

  while (at < css.length) {
    const open = css.indexOf("{", at);

    if (open < 0) return;
    const head = css.slice(at, open).trim();
    const close = matchingBrace(css, open);
    const body = css.slice(open + 1, close);

    if (head.startsWith("@media") || head.startsWith("@supports")) read(body, head, rules);
    else if (!head.startsWith("@")) rules.push({ selector: head, body: body.trim(), media });
    at = close + 1;
  }
}

function matchingBrace(css: string, open: number): number {
  let depth = 0;

  for (let i = open; i < css.length; i++) {
    if (css[i] === "{") depth += 1;
    if (css[i] === "}") depth -= 1;
    if (depth === 0) return i;
  }

  return css.length;
}

// The value of one declaration of a body, or null.
export function declarationOf(body: string, name: string): string | null {
  const found = new RegExp(`(?:^|;|\\s)${name}\\s*:\\s*([^;]+)`).exec(body);

  return found?.[1]?.trim() ?? null;
}
