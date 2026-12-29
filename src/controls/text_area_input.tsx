import { useRef } from "react";
import { useFieldState } from "./field_context";
import { blurLeftFrame } from "./blur_left_frame";
import { isCommitChord } from "./is_commit_chord";
import { isImeKey } from "./is_ime_key";
import { rowsFor, TEXT_AREA_MAX_ROWS, TEXT_AREA_MIN_ROWS } from "./text_area";
import { useMountFocus } from "./use_mount_focus";

// (0.3.1) The <textarea> of TextArea, as a control. TextArea (the stacked row) now composes it; a
// BareField can hold it. One implementation of the growth (rowsFor), the count and the focus props.
// Draw (a fragment):
//   <textarea id={id} className={`tarea${mono ? " mono" : ""}`} rows={rowsFor(lines, minRows,
//     maxRows)} value placeholder readOnly disabled={field.disabled}
//     aria-invalid={field.invalid || undefined} aria-describedby={describedBy}
//     data-panel-focus={panelFocus ? "" : undefined} onChange=… />
//   {max != null ? <span className="count">{value.length} / {max}</span> : null}
// autoFocus: one time on mount with preventScroll (as TextInput). field = useFieldState().
// TextArea 0.3.1 keeps its props and markup: <div class="fr stack …"><div class="fhead"><FieldLabel/>
// </div><FieldContext.Provider …><TextAreaInput …/></FieldContext.Provider></div>.
export interface TextAreaInputProps {
  id: string;
  describedBy?: string;
  value: string;
  placeholder?: string;
  minRows?: number;
  maxRows?: number;
  max?: number;
  mono?: boolean;
  readOnly?: boolean;
  onChange: (text: string) => void;
  // (0.4.1, COMMIT, TO BUILD) The person is done with the text: called on blur and on Cmd S (Mac)
  // or Ctrl S (other systems): key "s" or "S" with metaKey or ctrlKey, no altKey. That key always
  // gets preventDefault while onCommit is given (no browser save dialog), also while busy. Enter
  // stays a new line. The input does not compare values. NOT called while the row saves (D25),
  // while disabled or when readOnly. Escape does nothing here (a long text keeps its words).
  // (0.4.1 rev b, TO BUILD) As TextInput rules 1 and 2: a composing key (isImeKey) is ignored
  // whole, also the chord; no onCommit on a blur whose next focus is inside the frame.
  onCommit?: () => void;
  panelFocus?: boolean;
  autoFocus?: boolean;
}

export function TextAreaInput({
  id,
  describedBy,
  value,
  placeholder,
  minRows = TEXT_AREA_MIN_ROWS,
  maxRows = TEXT_AREA_MAX_ROWS,
  max,
  mono = false,
  readOnly,
  onChange,
  onCommit,
  panelFocus = false,
  autoFocus = false,
}: TextAreaInputProps): JSX.Element {
  const field = useFieldState();
  const ref = useRef<HTMLTextAreaElement>(null);

  useMountFocus(ref, autoFocus);
  // (0.4.1, COMMIT) No onCommit while the row saves, while disabled, or when readOnly.
  const closed = field.busy === true || field.disabled === true || readOnly === true;

  return (
    <>
      <textarea
        ref={ref}
        id={id}
        data-panel-focus={panelFocus ? "" : undefined}
        className={`tarea${mono ? " mono" : ""}`}
        rows={rowsFor(value.split("\n").length, minRows, maxRows)}
        value={value}
        placeholder={placeholder}
        disabled={field.disabled}
        // (D25) While the row saves: readOnly (the focus and the selection stay).
        readOnly={readOnly === true || field.busy === true}
        aria-busy={field.busy === true ? true : undefined}
        aria-invalid={field.invalid ? true : undefined}
        aria-describedby={describedBy}
        spellCheck={!mono}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          // The chord always gets preventDefault while onCommit is given: no browser save dialog.
          if (onCommit == null || !isCommitChord(e)) return;
          // The IME owns a key that it composes, also the chord.
          if (isImeKey({ isComposing: e.nativeEvent.isComposing, keyCode: e.keyCode })) return;

          e.preventDefault();
          if (!closed) onCommit();
        }}
        onBlur={(e) => {
          if (!closed && blurLeftFrame(e)) onCommit?.();
        }}
      />
      {max != null ? (
        <span className="count">
          {value.length} / {max}
        </span>
      ) : null}
    </>
  );
}
