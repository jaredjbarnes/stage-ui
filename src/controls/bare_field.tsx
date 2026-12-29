import { type ReactNode, useId } from "react";
import { ErrorTip } from "./error_tip";
import { FieldContext } from "./field_context";
import { describedByOf } from "./field_note";
import { retryAction } from "./field_label";
import { RowMarks } from "./row_marks";
import type { SaveState } from "./save_state";
import { shownErrorOf } from "./shown_error";
import { useRowBusy } from "./use_row_busy";
import { useFrameClick } from "./use_frame_click";

// (0.3.1, Jared 2026-12-29: "we need to make inputs that can be placed alone, well not within a
// field for every type") The frame of ONE control that stands alone: no visible label, no row. It
// is FieldRow with the label hidden, so every control that works in a FieldRow works here with no
// change, and there is one implementation of each control:
//   <BareField label="Filter by agent" size="sm">{(id, describedBy) =>
//     <SelectInput id={id} describedBy={describedBy} value={v} options={o} onChange={set} />}
//   </BareField>
// The controls: TextInput, SelectInput, TextAreaInput, DateInput, Swatches, CheckInput.
// (SearchField, TextField, Segmented and Chip already stand alone; they do not change.)
//
// Draw:
//   <div className={`bare${size === "sm" ? " sm" : ""} ring-in-within${invalid ? " bad" : ""}
//                    ${disabled ? " off" : ""}`}>
//     {invalid ? <ErrorTip rowId={id} label={label} text={error} /> : null}
//     <label id={`${id}-label`} htmlFor={id} className="sr">{label}</label>
//     <span id={`${id}-error`} className="sr" aria-live="polite">{invalid ? error : ""}</span>
//     <FieldContext.Provider value={{ invalid, disabled }}>{children(id, describedBy)}</FieldContext.Provider>
//   </div>
//   id = useId(); invalid = error is a non-empty string; describedBy = describedByOf(id, undefined,
//   error). The hidden label names the control (label for, or aria-labelledby `${id}-label` for
//   Swatches). The live error copy is always present (as FieldLabel 0.3.0), so a new error is read.
//   (Revision 5) The frame is always a div: each BareField rule selects div.bare, so hand-written
//   "ib bare" markup (a button) keeps the 0.3.0 look.
// - `label` is REQUIRED: the accessible name. It must say what the control is for ("Filter by
//   agent", "New goal title"). It is never shown.
// - Error without a row: the error circle (ErrorTip, the same as in a row) sits at the START of the
//   frame, before the control; a click, a tap or the keyboard opens the words. The frame has the
//   class `bad` (the red ring), the control is aria-invalid (FieldContext) and its describedBy
//   reads the error. No line under the frame, so a toolbar keeps its height.
// - No description and no InfoTip: a bare control has no room for help. Use a FieldRow for that.
// - LOOK (Jared: "outside the row, it looks like the buttons and search inputs"): a bare control
//   has its OWN look, the look of Button and SearchField. The row look does not change.
//     md (default), sm, xs: the control scale (see BareFieldSize below), the same as Button.
//                   sm for toolbars and page headers (the calendar filter, beside the week Buttons).
//     border 1 px var(--line2) (as .btn and .field); text var(--ink), left-aligned, sans.
//     A CHOOSER (SelectInput, DateInput, CheckInput, Swatches) has the Button surface:
//       background transparent, var(--raise) on hover. `.bare select` covers the frame, so a
//       click anywhere opens it; `.bare > svg` (the chevron, 16 px in sm) has pointer-events none.
//     A TEXT control (TextInput, TextAreaInput) has the SearchField surface: background
//       var(--raise), no hover change. A text area grows: height auto, min-height of its size,
//       radius 22 px (as .field.list), padding 12 px 18 px.
//     error: border-color var(--bad) (as .field.bad). disabled: the opacity of .btn:disabled.
//     focus: ring-in-within (the ring inside, as SearchField).
//   Tokens only: no new color and no new token.
// - Width: a select, a date, a check and swatches take the width of their content; a text input
//   and a text area fill the width of their container.
// - HOW the two looks split (one element, two skins by the frame): each control draws ONE markup,
//   in a row or alone. The frame decides the look by its CSS scope: `.fr …` rules (unchanged) give
//   the row look, and ONE new block of `.bare …` rules (css/base.css, the developer) gives the
//   stand-alone look. No control has a variant prop and no control branches on where it is: the
//   choice is made where the frame is written (composition time). The `.bare` block resets what a
//   control's base rules set for the row look; no `.fr` rule changes, so the row cannot change.
//   Rejected: a headless core with two skinned components for each control (two markups to keep in
//   step, twice the exports); a context or prop variant read by each control (a branch in every
//   control for a choice that the frame already makes).
// (0.3.1, SIZE) The sizes are the ONE control scale, the same as Button: md 44 px, sm 36 px, xs
// 32 px (css/tokens.css --h-*, --ctl-r-*, --ctl-px-*, --ctl-t-*). So a bare control and a Button
// of one size always line up. This replaces the "Button md 48 / sm 40" values above.
// (HALO, CHANGE) A bare toggle gets room inside its ring: div.bare:has(> .tk) and
// div.bare:has(> .sw) take padding 7px (height auto, no border, no fill), and the ring sits at
// inset 0 as a pill: border-radius 18px for the tick (a 36 px box) and 19px for the switch (a 54 x
// 38 px box). So the control has 4 px of clear space inside the 3 px ring. REMOVE the ::after
// inset -4px rules.
// (review part c, BUG-C04, CHANGE) The ghost rules must not reach a bare toggle: add
// :not(:has(> .tk)):not(:has(> .sw)) to div.bare.ghost.bad and to
// div.bare.ghost:not(.off):focus-within, as the ghost hover rule already has.
// (review batch, BARE-TOGGLE, Jared: "On the toggle check box thing, it doesn't need a border like
// the others It can just hang out with its own height, we still want the focus animation") CHANGE:
// a BareField that holds a CheckInput (> .tk) or a SwitchInput (> .sw) draws NO box:
//   div.bare:has(> .tk), div.bare:has(> .sw) { height: auto; padding: 0; border-color: transparent;
//     background: transparent; } and no hover fill.
//   The control keeps its own size (the tick box and the 40 x 24 track) on every size step; `size`
//   changes nothing for these two.
//   The focus ring stays: ring-in-within draws OUTSIDE the control here (::after inset -4px, the
//   radius of the control + 4px), because inside a box-less frame an inset ring would cover it.
//   The error state keeps the red disc at the start (ErrorTip) and has no red border (no box).
//   The label stays hidden (a BareField never shows its label); a toggle that needs visible words
//   is a Tick or a Switch row. Text, select, date and time keep their frame.
export type BareFieldSize = "md" | "sm" | "xs";

// (0.3.1, QUIET) The surface, a separate axis from size, with the vocabulary of Button kinds:
//   "default" the surfaces above (chooser = Button secondary, text = SearchField);
//   "ghost"   the surface of Button ghost: no border, transparent, var(--muted) text; var(--raise)
//             and var(--ink) on hover and on focus. The error border still shows (var(--bad)).
// Class `ghost` on the frame. No new token.
export type BareFieldKind = "default" | "ghost";

export interface BareFieldProps {
  // (0.4.0, SAVE rev 8) The save state: an overlay with no layout space (save_mark.tsx); failed shows
  // in the error place (shown_error.ts).
  // Absent: no overlay.
  save?: SaveState;
  // The accessible name. Required, because nothing else names the control.
  label: string;
  error?: string | null;
  disabled?: boolean;
  size?: BareFieldSize;
  kind?: BareFieldKind;
  children: (id: string, describedBy: string | undefined) => ReactNode;
}

// (0.4.0, SELALL) The root div gets onPointerDown={useFrameClick(disabled)}, as FieldRow.
export function BareField({
  label,
  error,
  disabled = false,
  size = "md",
  kind = "default",
  save,
  children,
}: BareFieldProps): JSX.Element {
  const id = useId();
  const invalid = error != null && error !== "";
  // The error place: a value error, or a failed save with its Retry.
  const shown = shownErrorOf(error, save);
  const busy = useRowBusy(save);
  const classes = [
    "bare",
    size === "md" ? null : size,
    kind === "ghost" ? "ghost" : null,
    "ring-in-within",
    shown != null ? "bad" : null,
    disabled ? "off" : null,
  ].filter((name): name is string => name != null);
  const onFramePress = useFrameClick(disabled);

  return (
    <div className={classes.join(" ")} onPointerDown={onFramePress}>
      {shown != null ? (
        <ErrorTip rowId={id} label={label} text={shown.text} action={retryAction(shown.retry)} />
      ) : null}
      <label id={`${id}-label`} htmlFor={id} className="sr">
        {label}
      </label>
      {/* Always present, so a screen reader reads a new or changed error. */}
      <span id={`${id}-error`} className="sr" aria-live="polite">
        {shown?.text ?? ""}
      </span>
      <FieldContext.Provider value={{ invalid, disabled, busy }}>
        {children(id, describedByOf(id, undefined, shown?.text))}
      </FieldContext.Provider>
      <RowMarks save={save} />
    </div>
  );
}
