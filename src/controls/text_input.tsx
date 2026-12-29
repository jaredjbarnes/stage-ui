import { useRef, useState } from "react";
import { Button } from "./button";
import { blurLeftFrame } from "./blur_left_frame";
import { isCommitChord } from "./is_commit_chord";
import { isImeKey } from "./is_ime_key";
import { useFieldState } from "./field_context";
import { useMountFocus } from "./use_mount_focus";
import { useTextClick } from "./use_text_click";

// (design system 0.2.0) The input INSIDE a FieldRow. Right-aligned, 14 px mono, --muted at rest and
// --ink when focused (the stage-ui `.fr input` look). Used in a FieldRow or (0.3.1) a BareField,
// where `.bare input` gives it the stand-alone look (left-aligned sans); the control does not change.
//   text | email     plain text.
//   password         masked; `revealable` adds an eye Button (ghost, icon only) after it.
//   number           inputMode numeric; whole numbers; min and max are shown in help, not enforced
//                    by the browser (the domain refuses).
//   money            inputMode decimal; the text goes to the domain as typed.
//   (0.4.0, D30, Jared: "I don't want start adornments yet") money draws NO "$": there is no
//   span.pre and no prefix CSS (STAGE-MONEY-03, STAGE-MONEY-04). The kind
//   stays: it gives inputMode "decimal" (the number pad with a point), and it is the hook for the
//   later work on how a field says what it is (field-meaning.html). The label says the unit
//   ("Daily limit (USD)"). D20 (the "$" hugs the value) is dropped with the prefix.
//   (DS-G) date is removed: use DateInput (the calendar popover). Jared: "Lets build a custom date
//   picker, the popover experience there is not very good."
// readOnly: the value shows, it can be selected and copied, the ring shows on focus, no edit. For a
// value that is never edited, use ValueRow, not a read-only input.
// (DS-G) disabled comes from the row (FieldRow disabled, through FieldContext), not from a prop, so
// the label and the input can never disagree. The reveal Button is disabled with it.
// (design system 0.3.0) Three new optional props. None changes a 0.2.0 call.
//   panelFocus    true: the input has the attribute data-panel-focus="". PanelStack focuses it when
//                 the panel arrives by a push, and when a replace keeps a person who types
//                 (replaceFocusOf). Use it on the first field of a new form. false or absent: no
//                 attribute. (The squad PanelFocusMark goes.)
//   autoFocus     true: the input gets the focus ONE time, when it mounts, with preventScroll. A
//                 later draw never moves the focus again. Use it for a field that appears in a panel
//                 that already shows (a "Change" button that opens a field). For the first field of
//                 a new panel, use panelFocus: the stack then focuses it at the right step of the
//                 motion. (Rev 1b, BUG-05) Both together are safe: PanelStack never takes the focus
//                 from an element inside the arriving panel. Do not use autoFocus in a panel that
//                 can mount covered (the parent panels of a deep link): the cover drops the focus.
//                 (The squad FocusOnMountMark goes.)
//   autoComplete  the autocomplete attribute ("name", "email", "bday", "username",
//                 "current-password", "new-password"). Absent: "off", as in 0.2.0.
export type TextInputKind = "text" | "email" | "password" | "number" | "money";

export interface TextInputProps {
  id: string;
  describedBy?: string;
  kind?: TextInputKind;
  value: string;
  placeholder?: string;
  readOnly?: boolean;
  invalid?: boolean;
  revealable?: boolean;
  onChange: (text: string) => void;
  onEnter?: () => void;
  // (0.4.1, COMMIT, TO BUILD) The person is done with the text: called on Enter and on blur. The
  // input does NOT compare values (the app knows the saved value and skips a commit with no
  // change). Enter calls onCommit first, then onEnter (if given), with one preventDefault.
  // NOT called while the row saves (row.busy, D25), while disabled, or when `readOnly` is true.
  // (C-UI041-01, Jared: "yes, skip onEnter while saving too") onEnter has the same gate: NOT called
  // while the row saves, while disabled, or when `readOnly` is true. Enter then does nothing.
  // An unmount gives no blur: an app that closes a panel commits from its own model (SaveGroup R2).
  // (0.4.1 rev b, TO BUILD; review-ui041 + job 3) Four more rules:
  //   1. IME (BUG-01): a keydown with nativeEvent.isComposing true, or keyCode 229, is ignored
  //      whole: no onCommit, no onEnter, no onCancel, no preventDefault (the IME owns the key).
  //      Pure helper isImeKey({ isComposing, keyCode }) in is_ime_key.ts.
  //   2. Blur inside the frame (BUG-02): no onCommit when the next focus (relatedTarget) is inside
  //      the frame of this input (currentTarget.closest(".fr, div.bare")): the eye button, the
  //      error disc. Use focusLeftGroup(frame, relatedTarget) (no group id). relatedTarget null
  //      still commits (the window lost the focus, or a click on a part that takes no focus).
  //   3. Cmd or Ctrl S (BUG-03): the same chord as TextAreaInput (isCommitChord). While onCommit is
  //      given: preventDefault always (also when closed), onCommit when not closed.
  //   4. Enter and preventDefault (the form suspicion + job 3): preventDefault on Enter EXACTLY when
  //      onEnter is given, open or closed. onEnter owns the submit; while closed it is not called,
  //      but the key is still stopped, so a <form> does not submit natively while the row saves.
  //      onCommit alone does not stop Enter: a form around the input still submits as in 0.4.0.
  onCommit?: () => void;
  // (0.4.1, COMMIT, TO BUILD) Escape: the app puts the saved value back. It answers true when it
  // changed something: then the input calls preventDefault and stopPropagation, so the same key
  // does not also close a panel or a popover. false: the key goes on as before (one Escape on an
  // unchanged field still closes the panel). Not called while busy, disabled or readOnly; then
  // Escape goes on. Rejected: () => void (the input cannot know if the key did anything, and a
  // stopped Escape on an unchanged field would trap the panel).
  onCancel?: () => boolean;
  panelFocus?: boolean;
  autoFocus?: boolean;
  autoComplete?: string;
}

// (0.4.0, SELALL) The input gets the handlers of useTextClick(): the first click past the text
// selects all; a click on the text, a second click and a drag stay native. Tab focus: the browser
// selects all already; no code.
export function TextInput({
  id,
  describedBy,
  kind = "text",
  value,
  placeholder,
  readOnly,
  invalid,
  revealable = false,
  onChange,
  onEnter,
  onCommit,
  onCancel,
  panelFocus = false,
  autoFocus = false,
  autoComplete = "off",
}: TextInputProps): JSX.Element {
  const row = useFieldState();
  const ref = useRef<HTMLInputElement>(null);

  useMountFocus(ref, autoFocus);
  const textClick = useTextClick();
  const [shown, setShown] = useState(false);
  const { type, inputMode } = INPUT_OF[kind];
  // (0.4.1, COMMIT; C-UI041-01) No onCommit, onEnter or onCancel while the row saves, while
  // disabled, or when readOnly.
  const closed = row.busy === true || row.disabled === true || readOnly === true;

  return (
    <>
      <input
        ref={ref}
        id={id}
        className="ti"
        type={kind === "password" && shown ? "text" : type}
        inputMode={inputMode}
        value={value}
        placeholder={placeholder}
        disabled={row.disabled}
        // (D25) While the row saves: readOnly (the focus, the caret and select-all stay).
        readOnly={readOnly === true || row.busy === true}
        aria-busy={row.busy === true ? true : undefined}
        aria-invalid={invalid || row.invalid ? true : undefined}
        aria-describedby={describedBy}
        autoComplete={autoComplete}
        data-panel-focus={panelFocus ? "" : undefined}
        spellCheck={false}
        onPointerDown={textClick.onPointerDown}
        onPointerUp={textClick.onPointerUp}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          // Rule 1: the IME owns a key that it composes.
          if (isImeKey({ isComposing: e.nativeEvent.isComposing, keyCode: e.keyCode })) return;

          if (e.key === "Enter") {
            // Rule 4: onEnter owns the submit, so Enter is stopped also while closed.
            if (onEnter != null) e.preventDefault();
            if (closed) return;

            onCommit?.();
            onEnter?.();
          } else if (isCommitChord(e)) {
            if (onCommit == null) return;

            e.preventDefault();
            if (!closed) onCommit();
          } else if (e.key === "Escape" && !closed && onCancel != null && onCancel()) {
            e.preventDefault();
            e.stopPropagation();
          }
        }}
        onBlur={(e) => {
          if (!closed && blurLeftFrame(e)) onCommit?.();
        }}
      />
      {kind === "password" && revealable ? (
        <Button
          label={shown ? "Hide the password" : "Show the password"}
          kind="ghost"
          size="sm"
          icon="eye"
          iconOnly
          disabled={row.disabled}
          onClick={() => setShown((was) => !was)}
        />
      ) : null}
    </>
  );
}

type InputMode = "numeric" | "decimal" | undefined;

// The native input of each kind. number and money stay type text: the domain refuses a bad value,
// the browser does not.
export const INPUT_OF: Readonly<Record<TextInputKind, { type: string; inputMode: InputMode }>> = {
  text: { type: "text", inputMode: undefined },
  email: { type: "email", inputMode: undefined },
  password: { type: "password", inputMode: undefined },
  number: { type: "text", inputMode: "numeric" },
  money: { type: "text", inputMode: "decimal" },
};
