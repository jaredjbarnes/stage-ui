// (design system 0.2.0) Multi-line text in a form. It is a row of a FormGroup with the label ABOVE
// the text (the one stacked field). Rules:
//   - it grows with its text from `minRows` (default 3) to `maxRows` (default 12), then it scrolls
//     inside; no drag handle (resize: none);
//   - `mono`: 14 px mono for code and Markdown files (AGENTS.md); else 15 px sans for prose
//     (a purpose);
//   - help and error as FieldRow; a count "123 / 2000" in --faint at the bottom right when `max`
//     is given (the domain refuses, the count only shows);
//   - focus: the ring INSIDE the row (inset 3 px, radius 12), as FieldRow. The scroll is on the
//     textarea, never on the row, so the ring is never clipped.
export interface TextAreaProps {
  label: string;
  value: string;
  placeholder?: string;
  minRows?: number;
  maxRows?: number;
  mono?: boolean;
  max?: number;
  help?: string;
  error?: string | null;
  disabled?: boolean;
  readOnly?: boolean;
  onChange: (text: string) => void;
}

export const TEXT_AREA_MIN_ROWS = 3;
export const TEXT_AREA_MAX_ROWS = 12;

export function TextArea(_props: TextAreaProps): JSX.Element {
  throw new Error("not implemented");
}
