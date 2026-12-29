import { useState } from "react";
import { BareField, type BareFieldSize } from "../controls/bare_field";
import { CheckInput } from "../controls/check_input";
import type { SaveState } from "../controls/save_state";
import { SwitchInput } from "../controls/switch_input";

// (D32, BTOG-06) A bare CheckInput and a bare SwitchInput at md, sm and xs, all on one save state,
// so the bare toggle overlay (no word, the disc hand-off) can be checked by hand. Gallery code only.
export function BareTogglesOnSave({ save }: { save: SaveState }) {
  return (
    <div className="col" style={{ gap: 12 }}>
      {SIZES.map((size) => (
        <div key={size} className="row" style={{ gap: 16, alignItems: "center" }}>
          <BareCheck size={size} save={save} />
          <BareSwitch size={size} save={save} />
        </div>
      ))}
    </div>
  );
}

const SIZES: readonly BareFieldSize[] = ["md", "sm", "xs"];

function BareCheck({ size, save }: { size: BareFieldSize; save: SaveState }) {
  const [checked, setChecked] = useState(false);

  return (
    <BareField label={`Mute ${size}`} size={size} save={save}>
      {(id, describedBy) => (
        <CheckInput id={id} describedBy={describedBy} checked={checked} onToggle={() => setChecked(!checked)} />
      )}
    </BareField>
  );
}

function BareSwitch({ size, save }: { size: BareFieldSize; save: SaveState }) {
  const [on, setOn] = useState(false);

  return (
    <BareField label={`Alerts ${size}`} size={size} save={save}>
      {(id, describedBy) => <SwitchInput id={id} describedBy={describedBy} on={on} onToggle={() => setOn(!on)} />}
    </BareField>
  );
}
