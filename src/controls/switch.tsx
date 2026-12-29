import { UnsavedMark } from "./unsaved_mark";
import { useId } from "react";
import { FieldContext } from "./field_context";
import type { SaveState } from "./save_state";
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

export function Switch({ label, detail, on, disabled, onToggle, unsaved = false }: SwitchProps): JSX.Element {
  const id = useId();

  return (
    <label className={`fr switch ring-in-within${disabled ? " off" : ""}`}>
      <span className="tx">
        <span className="l">{label}</span>
        {detail != null ? <span className="d">{detail}</span> : null}
      </span>
      <FieldContext.Provider value={{ invalid: false, disabled: disabled === true }}>
        <SwitchInput id={id} on={on} onToggle={onToggle} />
      </FieldContext.Provider>
      {unsaved ? <UnsavedMark /> : null}
    </label>
  );
}
