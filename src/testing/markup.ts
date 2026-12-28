import type { ReactElement } from "react";
import { renderToString } from "react-dom/server";

// (design system 0.2.0) The markup of one element, for the control tests. Node, no DOM.
export function markupOf(element: ReactElement): string {
  return renderToString(element);
}

// The open tags of an element name in the markup, each as its attribute text.
export function tagsOf(markup: string, name: string): string[] {
  return [...markup.matchAll(new RegExp(`<${name}(\\s[^>]*)?>`, "g"))].map((m) => m[1] ?? "");
}

// The value of one attribute in the attribute text of a tag, or null when it is absent. HTML
// attribute names have no case, so the read has none (React writes inputMode, for example).
export function attrOf(tag: string, name: string): string | null {
  const found = new RegExp(`(?:^|\\s)${name}(?:="([^"]*)")?(?=\\s|$|/)`, "i").exec(tag);

  if (found == null) return null;

  return found[1] ?? "";
}

// The class names of a tag.
export function classesOf(tag: string): string[] {
  return (attrOf(tag, "class") ?? "").split(/\s+/).filter((name) => name !== "");
}

// The markup with the tags removed: the text that shows.
export function textOf(markup: string): string {
  return markup
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'");
}
