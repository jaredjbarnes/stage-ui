import { useId } from "react";
import { FieldContext } from "./field_context";
import { FieldLabel } from "./field_label";
import { describedByOf } from "./field_note";
import { TextAreaInput } from "./text_area_input";
import { RowMarks } from "./row_marks";
import type { SaveState } from "./save_state";
import { shownErrorOf } from "./shown_error";
import { useRowBusy } from "./use_row_busy";
import { useFrameClick } from "./use_frame_click";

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
  // (0.4.0, SAVE rev 8) The save state: an overlay with no layout space (save_mark.tsx); failed shows
  // in the error place (shown_error.ts).
  // Absent: no overlay.
  save?: SaveState;
  // (0.5.3, TEXTAREA-UNSAVED) The draft differs from the saved value: the same mark as FieldRow
  // `unsaved` (RowMarks unsaved, UnsavedMark: a 6 px dot left of the label, and the screen-reader
  // word "Unsaved"). Absent: false. It goes to RowMarks.
  // CSS: in a stacked row (.fr.stack) the dot is centred on the LABEL line, not on the middle of
  // the tall row: `.fr.stack > .smark.unsaved::before` takes the top of the label line (the .fhead
  // line), in place of top 50%.
  unsaved?: boolean;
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
  // (0.4.1, COMMIT, TO BUILD) Passed to its TextAreaInput unchanged.
  onCommit?: () => void;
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

// (0.4.0, SELALL) No select-all in a text area. A press on the row outside it focuses it with the
// caret at the end (FieldRow, frame_click.ts "focus_end").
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
  onCommit,
  panelFocus = false,
  autoFocus = false,
  save,
  unsaved = false,
}: TextAreaProps): JSX.Element {
  const id = useId();
  const invalid = error != null && error !== "";
  const shown = shownErrorOf(error, save);
  const busy = useRowBusy(save);
  const onFramePress = useFrameClick(disabled === true);

  return (
    <div
      className={`fr stack ring-in-within${shown != null ? " bad" : ""}${disabled ? " off" : ""}`}
      onPointerDown={onFramePress}
    >
      <div className="fhead">
        <FieldLabel rowId={id} label={label} description={description} error={shown?.text} retry={shown?.retry} />
      </div>
      <FieldContext.Provider value={{ invalid, disabled: disabled === true, busy }}>
        <TextAreaInput
          id={id}
          describedBy={describedByOf(id, description, shown?.text)}
          value={value}
          placeholder={placeholder}
          minRows={minRows}
          maxRows={maxRows}
          max={max}
          mono={mono}
          readOnly={readOnly}
          onChange={onChange}
          onCommit={onCommit}
          panelFocus={panelFocus}
          autoFocus={autoFocus}
        />
      </FieldContext.Provider>
      <RowMarks save={save} unsaved={unsaved} />
    </div>
  );
}
