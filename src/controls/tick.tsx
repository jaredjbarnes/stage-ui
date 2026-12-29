import { useId } from "react";
import { CheckInput } from "./check_input";
import { FieldContext } from "./field_context";
import { ErrorTip } from "./error_tip";
import { retryAction } from "./field_label";
import { RowMarks } from "./row_marks";
import type { SaveState } from "./save_state";
import { shownErrorOf } from "./shown_error";

// (design system 0.2.0) THE on/off control: a row with the name and an optional detail on the left
// and a round check on the right (22 px, --p when on, a line ring when off). The whole row toggles.
// role="switch" is not used: a check states a fact, as in the agent form today.
// Focus: the row ring. Disabled: opacity 0.4.
// (0.3.1) Tick composes CheckInput (the hidden checkbox and the circle). Its props and markup do
// not change. For a check that stands alone, use BareField + CheckInput.
// TickGroup: a FormGroup of Ticks with an optional title; it is a FormGroup, so it mixes with rows.
export function Tick({
  label,
  detail,
  checked,
  disabled,
  onToggle,
  unsaved = false,
  save,
}: {
  label: string;
  detail?: string;
  checked: boolean;
  disabled?: boolean;
  onToggle: () => void;
  // (0.4.0, SAVE rev 8) The save state: an overlay with no layout space (save_mark.tsx).
  save?: SaveState;
  // (0.4.0, SAVEGROUP) In a SaveGroup: the draft differs from the saved value. Draws a 3 px
  // --ai bar on the left edge (an overlay), with the screen-reader word "Unsaved".
  unsaved?: boolean;
}): JSX.Element {
  const id = useId();
  // A Tick has no value error: its error place shows only a failed save.
  const shown = shownErrorOf(undefined, save);

  return (
    // htmlFor: the label names the checkbox, also when a Retry disc (a button) comes first.
    <label htmlFor={id} className={`fr tick ring-in-within${shown != null ? " bad" : ""}${disabled ? " off" : ""}`}>
      {shown != null ? (
        <ErrorTip rowId={id} label={label} text={shown.text} action={retryAction(shown.retry)} />
      ) : null}
      <span className="tx">
        <span className="l">{label}</span>
        {detail != null ? <span className="d">{detail}</span> : null}
      </span>
      <FieldContext.Provider value={{ invalid: false, disabled: disabled === true }}>
        <CheckInput id={id} checked={checked} onToggle={onToggle} />
      </FieldContext.Provider>
      <RowMarks save={save} unsaved={unsaved} />
    </label>
  );
}
