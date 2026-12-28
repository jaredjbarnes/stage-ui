// (design system 0.2.0) A field that stands alone, outside a form: the 44 px pill of a list search
// with no icon, a hidden label (aria-label), 15 px sans. Kinds text and password. Enter calls onEnter.
// Focus: the ring INSIDE the pill (inset 3 px). Used for an inline "add" box beside its Button.
export function TextField(_props: {
  label: string;
  value: string;
  placeholder?: string;
  kind?: "text" | "password";
  disabled?: boolean;
  invalid?: boolean;
  onChange: (text: string) => void;
  onEnter?: () => void;
}): JSX.Element {
  throw new Error("not implemented");
}
