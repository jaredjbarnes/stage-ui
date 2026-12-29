import { declarationOf, stageCssRules } from "./css_rules";

// (0.4.0, rev 6) Each selector of the CSS of stage-ui, one item of each comma list, with its rule
// body and the @media block around it (null at the top level). The selector text is normalized (one
// space between parts, one space around ">"), so the space in the CSS does not count.
export interface CssItem {
  selector: string;
  body: string;
  media: string | null;
}

export function normalSelector(selector: string): string {
  return selector
    .replace(/\s*>\s*/g, " > ")
    .replace(/\s+/g, " ")
    .trim();
}

export function cssItems(): CssItem[] {
  return stageCssRules().flatMap(({ selector, body, media }) =>
    selector.split(",").map((one) => ({ selector: normalSelector(one), body, media }))
  );
}

// The items at the top level (no @media).
export const topItems = (): CssItem[] => cssItems().filter(({ media }) => media == null);

// The items inside a prefers-reduced-motion: reduce block.
export const reducedItems = (): CssItem[] =>
  cssItems().filter(({ media }) => media != null && /prefers-reduced-motion:\s*reduce/.test(media));

// The last value of a declaration in the items of exactly this selector, or null.
export function lastValue(items: readonly CssItem[], selector: string, name: string): string | null {
  const wanted = normalSelector(selector);
  let found: string | null = null;

  for (const item of items) {
    if (item.selector !== wanted) continue;
    found = declarationOf(item.body, name) ?? found;
  }

  return found;
}

export { declarationOf };
