import type { ReactNode } from "react";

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
// - `label` is REQUIRED: the accessible name. It must say what the control is for ("Filter by
//   agent", "New goal title"). It is never shown.
// - Error without a row: the error circle (ErrorTip, the same as in a row) sits at the START of the
//   frame, before the control; a click, a tap or the keyboard opens the words. The frame has the
//   class `bad` (the red ring), the control is aria-invalid (FieldContext) and its describedBy
//   reads the error. No line under the frame, so a toolbar keeps its height.
// - No description and no InfoTip: a bare control has no room for help. Use a FieldRow for that.
// - LOOK (Jared: "outside the row, it looks like the buttons and search inputs"): a bare control
//   has its OWN look, the look of Button and SearchField. The row look does not change.
//     md (default): the size of Button md: 48 px high, radius 24 px, padding 0 22 px, 15 px text.
//     sm:           the size of Button sm: 40 px high, radius 20 px, padding 0 16 px, 14 px text
//                   (toolbars and page headers: the calendar filter, beside the week Buttons).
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
export type BareFieldSize = "md" | "sm";

export interface BareFieldProps {
  // The accessible name. Required, because nothing else names the control.
  label: string;
  error?: string | null;
  disabled?: boolean;
  size?: BareFieldSize;
  children: (id: string, describedBy: string | undefined) => ReactNode;
}

export function BareField(props: BareFieldProps): JSX.Element {
  void props;
  throw new Error("not implemented");
}
