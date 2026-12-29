import { useId, useRef } from "react";
import { FieldLabel } from "./field_label";
import { describedByOf } from "./field_note";
import { useMountFocus } from "./use_mount_focus";

// (design system 0.2.0) Multi-line text in a form. It is a row of a FormGroup with the label ABOVE
// the text (the one stacked field). Rules:
//   - it grows with its text from `minRows` (default 3) to `maxRows` (default 12), then it scrolls
//     inside; no drag handle (resize: none);
//   - (DS-AT4) the <textarea> has the class `tarea`. `resize: none` is a CSS rule of that class in
//     css/base.css (`.tarea { resize: none; }`), not an inline style;
//   - (DS-AT1) its rows attribute is rowsFor(line count of the value, minRows, maxRows);
//   - `mono`: 14 px mono for code and Markdown files (AGENTS.md); else 15 px sans for prose
//     (a purpose);
//   - (DS-G) the label row is FieldLabel above the text: the label, the InfoTip of `description`
//     (replaces help) and the ErrorTip of `error`; no error line, as FieldRow; a count "123 / 2000" in --faint at the bottom right when `max`
//     is given (the domain refuses, the count only shows);
//   - focus: the ring INSIDE the row (inset 3 px, radius 12), as FieldRow. The scroll is on the
//     textarea, never on the row, so the ring is never clipped.
// (0.3.1) TextArea composes TextAreaInput (the textarea and the count). Its props and markup do not
// change. For a text area that stands alone, use BareField + TextAreaInput.
// (design system 0.3.0) Two new optional props, with the same rules as TextInput:
//   panelFocus  true: the textarea has data-panel-focus="" (PanelStack focuses it on a push, and on
//               a replace that keeps a person who types).
//   autoFocus   true: the textarea gets the focus one time, when it mounts, with preventScroll.
//               (Rev 1b) The same use rules as TextInput autoFocus.
export interface TextAreaProps {
  label: string;
  value: string;
  placeholder?: string;
  minRows?: number;
  maxRows?: number;
  mono?: boolean;
  max?: number;
  description?: string;
  error?: string | null;
  disabled?: boolean;
  readOnly?: boolean;
  onChange: (text: string) => void;
  panelFocus?: boolean;
  autoFocus?: boolean;
}

export const TEXT_AREA_MIN_ROWS = 3;
export const TEXT_AREA_MAX_ROWS = 12;

// (DS-AT1) Pure. The rows of the textarea for a text of `lineCount` lines: lineCount held between
// minRows and maxRows (both included). A lineCount under 1 counts as 1. The scroll starts above maxRows.
export function rowsFor(lineCount: number, minRows: number, maxRows: number): number {
  return Math.min(Math.max(Math.max(lineCount, 1), minRows), maxRows);
}

export function TextArea({
  label,
  value,
  placeholder,
  minRows = TEXT_AREA_MIN_ROWS,
  maxRows = TEXT_AREA_MAX_ROWS,
  mono = false,
  max,
  description,
  error,
  disabled,
  readOnly,
  onChange,
  panelFocus = false,
  autoFocus = false,
}: TextAreaProps): JSX.Element {
  const id = useId();
  const ref = useRef<HTMLTextAreaElement>(null);

  useMountFocus(ref, autoFocus);
  const invalid = error != null && error !== "";

  return (
    <div className={`fr stack ring-in-within${invalid ? " bad" : ""}${disabled ? " off" : ""}`}>
      <div className="fhead">
        <FieldLabel rowId={id} label={label} description={description} error={error} />
      </div>
      <textarea
        ref={ref}
        id={id}
        data-panel-focus={panelFocus ? "" : undefined}
        className={`tarea${mono ? " mono" : ""}`}
        rows={rowsFor(value.split("\n").length, minRows, maxRows)}
        value={value}
        placeholder={placeholder}
        disabled={disabled}
        readOnly={readOnly}
        aria-invalid={invalid ? true : undefined}
        aria-describedby={describedByOf(id, description, error)}
        spellCheck={!mono}
        onChange={(e) => onChange(e.target.value)}
      />
      {max != null ? (
        <span className="count">
          {value.length} / {max}
        </span>
      ) : null}
    </div>
  );
}
