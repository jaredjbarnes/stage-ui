import { useId } from "react";
import { FieldContext } from "./field_context";
import { ErrorTip } from "./error_tip";
import { describedByOf } from "./field_note";
import { retryAction } from "./field_label";
import { RowMarks } from "./row_marks";
import type { SaveState } from "./save_state";
import { shownErrorOf } from "./shown_error";
import { useRowBusy } from "./use_row_busy";
import { SwitchInput } from "./switch_input";

// (0.4.0, TOGGLE, Jared 2026-12-29: "We also need a toggle buttons") THE on/off SETTING that works
// at once: "Show retired", "Mute", "Notifications". A Tick is a choice that a form saves later; a
// Switch changes the setting when the person presses it. Use a Switch only when the change takes
// effect at once.
// A row like Tick: the label and an optional detail at the left, the switch at the right; the whole
// row toggles. Markup:
//   <label class="fr switch ring-in-within[ off]">
//     <span class="tx"><span class="l">{label}</span>[<span class="d">{detail}</span>]</span>
//     <SwitchInput …/>
//   </label>
// Disabled: the row gets `off` (opacity 0.4), the input is disabled. Focus: the row ring.
// (review part c, BUG-C01 + BUG-C02, CHANGE) The label root stays (the whole row toggles), but the
// input takes its name from the label words ONLY, and the row gets the failed-save voice:
//   - span.l gets id `${id}-label`; the input gets aria-labelledby `${id}-label`. So the name is
//     exactly {label} ("Alerts"), whatever the ErrorTip, SaveMark or UnsavedMark inside the label say.
//   - an always-present <span id={`${id}-error`} class="sr" aria-live="polite">{shown?.text ?? ""}</span>
//     inside the row (as FieldLabel and BareField have), so "Not saved: Offline" is said once.
//   - the input gets describedBy = describedByOf(id, undefined, shown?.text), so the failure is in
//     its description too.
// SwitchInput and CheckInput get a new optional `labelledBy?: string` prop. It goes on the input
// as aria-labelledby.
export interface SwitchProps {
  // (0.4.0, SAVE rev 8) The save state: an overlay with no layout space (save_mark.tsx).
  save?: SaveState;
  // (0.4.0, SAVEGROUP) In a SaveGroup: the draft differs from the saved value (the unsaved dot).
  unsaved?: boolean;
  label: string;
  detail?: string;
  on: boolean;
  disabled?: boolean;
  onToggle: () => void;
}

export function Switch({ label, detail, on, disabled, onToggle, unsaved = false, save }: SwitchProps): JSX.Element {
  const id = useId();
  // A Switch has no value error: its error place shows only a failed save.
  const shown = shownErrorOf(undefined, save);
  const busy = useRowBusy(save);

  return (
    // htmlFor: the label names the switch, also when a Retry disc (a button) comes first.
    <label htmlFor={id} className={`fr switch ring-in-within${shown != null ? " bad" : ""}${disabled ? " off" : ""}`}>
      {shown != null ? (
        <ErrorTip rowId={id} label={label} text={shown.text} action={retryAction(shown.retry)} />
      ) : null}
      <span className="tx">
        <span className="l" id={`${id}-label`}>
          {label}
        </span>
        {detail != null ? <span className="d">{detail}</span> : null}
      </span>
      <FieldContext.Provider value={{ invalid: false, disabled: disabled === true, busy }}>
        <SwitchInput id={id} labelledBy={`${id}-label`} describedBy={describedByOf(id, undefined, shown?.text)} on={on} onToggle={onToggle} />
      </FieldContext.Provider>
      {/* (D23) The failed-save voice of the row: always present, so a change is said once. */}
      <span id={`${id}-error`} className="sr" aria-live="polite">
        {shown?.text ?? ""}
      </span>
      <RowMarks save={save} unsaved={unsaved} />
    </label>
  );
}
