import { type ReactNode, useId } from "react";
import { FieldContext } from "./field_context";
import { FieldLabel } from "./field_label";
import { describedByOf } from "./field_note";
import type { SaveState } from "./save_state";
import { RowMarks } from "./row_marks";
import { shownErrorOf } from "./shown_error";
import { useRowBusy } from "./use_row_busy";
import { useFrameClick } from "./use_frame_click";

// (design system 0.2.0) One field of a form: the label on the LEFT, the control on the RIGHT, in a
// row of 50 px min height. This is the ONLY form field layout. Exception: TextArea puts its label
// above (multi-line text needs the width). No other stacked field exists.
//   children(id, describedBy): the control (TextInput, DateInput, or a small custom control of the
//                library). describedBy = describedByOf(id, description, error).
//   description (DS-G, replaces help): the InfoTip after the label (FieldLabel). No line under the
//                row for it.
//   error:       the error circle right of the label (ErrorTip in FieldLabel): a button that opens
//                the words in a popover. NO line under the row: the row keeps its 50 px height and
//                its centered layout. The row gets the class `bad`; the control gets aria-invalid
//                (FieldContext) and aria-describedby (the hidden copy of the error).
//   disabled (DS-G, new): the row gets the class `off` (opacity 0.4 on the whole row: the label,
//                the icons and the control), and FieldContext gives disabled to the control.
// Focus: the ring INSIDE the row (inset 3 px, radius 12): the whole row lights, as `.fr` does now.
// (0.4.0, SELALL) The root div gets onPointerDown={useFrameClick(disabled)}: a press on the row
// outside the control selects all of a TextInput, or focuses a TextArea at the end (frame_click.ts).
export interface FieldRowProps {
  // (0.4.0, SAVE rev 8) The save state: an overlay with no layout space (save_mark.tsx); failed shows
  // in the error place (shown_error.ts).
  // Absent: no overlay.
  save?: SaveState;
  // (0.4.0, SAVEGROUP) In a SaveGroup: the draft differs from the saved value. Draws a 3 px
  // neutral dot left of the label (rev 11, D28; no --ai), with the screen-reader word "Unsaved".
  unsaved?: boolean;
  label: string;
  description?: string;
  error?: string | null;
  disabled?: boolean;
  children: (id: string, describedBy: string | undefined) => ReactNode;
}

export function FieldRow({
  label,
  description,
  error,
  disabled = false,
  unsaved = false,
  save,
  children,
}: FieldRowProps): JSX.Element {
  const id = useId();
  const invalid = error != null && error !== "";
  // The error place: a value error, or a failed save with its Retry.
  const shown = shownErrorOf(error, save);
  const busy = useRowBusy(save);
  const onFramePress = useFrameClick(disabled);

  return (
    <div
      className={`fr ring-in-within${shown != null ? " bad" : ""}${disabled ? " off" : ""}`}
      onPointerDown={onFramePress}
    >
      <FieldLabel rowId={id} label={label} description={description} error={shown?.text} retry={shown?.retry} />
      <FieldContext.Provider value={{ invalid, disabled, busy }}>
        {children(id, describedByOf(id, description, shown?.text))}
      </FieldContext.Provider>
      <RowMarks save={save} unsaved={unsaved} />
    </div>
  );
}
