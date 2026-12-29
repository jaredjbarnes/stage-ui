import { createContext, useContext } from "react";

// (design system 0.2.0) What a form row tells the control inside it. FieldRow gives it, so a
// TextInput in a row with an error is aria-invalid with no prop from the app.
// (DS-G) `disabled` moved to the row: FieldRow disabled dims the WHOLE row (the label too, Jared:
// "the disabled one should have the label contrast as well"), and the control inside reads it here.
// TextInput and DateInput have no disabled prop of their own.
// (0.4.0, SAVE-LOCK, Jared: "I think we should disable it while its saving too") `busy`: the row
// saves (its save is "saving", or SaveGroupBusyContext is true). The control then takes NO change,
// but it is NOT disabled: the focus, the Tab order and the ring (D17) stay. Per control:
//   TextInput, TextAreaInput: readOnly, aria-busy="true".
//   SelectInput, CheckInput, SwitchInput, RangeInput, TimeInput, DateInput, Swatches:
//     aria-busy="true" and aria-disabled="true"; onChange or onToggle is not called; keydown with a
//     key that busyKeyAllowed refuses -> preventDefault; a pointerdown that would open or change
//     -> preventDefault (and focus the control by script). A controlled checkbox reverts itself.
// The overlay keeps pointer-events none: the block lives on the control. On failed or saved the
// row is not busy, so the field is editable at once (Retry and edits work).
// Rows: FieldRow, BareField, SelectRow, TextArea, Tick and Switch set busy. A leave of a SaveGroup
// while it saves still calls onCommit (R2): the app model ignores it. Select-all on a press still
// works in a readOnly text input: a selection is not an edit.
export interface FieldState {
  invalid: boolean;
  disabled: boolean;
  busy?: boolean;
}

export const FieldContext = createContext<FieldState>({ invalid: false, disabled: false });

export function useFieldState(): FieldState {
  return useContext(FieldContext);
}
