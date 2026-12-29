import { useRef, useState } from "react";
import { Button } from "./button";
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
//   money            inputMode decimal, a "$" prefix in --faint; the text goes to the domain as typed.
//   (fix batch, MONEY, Jared: "the dollar sign is far away from the actual value") In a FieldRow
//   (text right-aligned) the "$" hugs the value: the input is only as wide as its text, so "$" and
//   "12.50" sit together at the value side, 4 px apart. css/base.css:
//     .fr .pre { margin-left: auto; margin-right: 4px }
//     .fr .pre + input.ti { flex: 0 1 auto; field-sizing: content; min-width: 2ch }
//   (field-sizing content: an empty input is as wide as its placeholder; a long value shrinks
//   with the row and scrolls.) The empty part of the row is then frame: a press there focuses the
//   input by the frame rule (frameClickAction), so select-all still works. Rejected: one inline
//   flex group for "$" + input (new markup, and the group would still need the input to fit its
//   text). A BareField does not change: "$" stays at the start and div.bare > .ti keeps flex 1.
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

  return (
    <>
      {kind === "money" ? <span className="pre">$</span> : null}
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
          if (e.key === "Enter" && onEnter != null) {
            e.preventDefault();
            onEnter();
          }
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
