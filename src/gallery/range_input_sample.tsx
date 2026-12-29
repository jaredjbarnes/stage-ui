// (TO BUILD, Jared: "make an example of the saving cycle so I can see it on that page") The
// RangeInput sample also shows the save cycle: a FieldRow "Volume" and a BareField sm range that
// take `save` from one SavePlayerPresenter, and the player controls (Play, Succeeds / Fails, Save
// time). Letting go of either slider (onCommit) calls handlePlay, so a drag makes one save. It shows
// the overlay, the lock while saving, and the failed disc with Retry on a range.
import { useState } from "react";
import { BareField, type BareFieldSize } from "../controls/bare_field";
import { FieldRow } from "../controls/field_row";
import { FormGroup } from "../controls/form_group";
import { RangeInput } from "../controls/range_input";
import type { SaveState } from "../controls/save_state";
import type { GalleryState } from "../testing/gallery_catalog";

// (0.4.0, RANGE, D26) The RangeInput sample: in a FieldRow, then as BareField md, sm and xs. The
// state picks busy (the row saves), error and disabled. Each range keeps its own value.
export function RangeInputSample({ state }: { state: GalleryState }) {
  const [seconds, setSeconds] = useState(1);
  const [volume, setVolume] = useState(70);
  const [temperature, setTemperature] = useState(0.7);
  const disabled = state === "disabled";
  const save: SaveState | undefined = state === "busy" ? { kind: "saving" } : undefined;
  const error = state === "error" ? "Pick 3 s or less." : null;

  return (
    <div className="col" style={{ gap: 12 }}>
      <FormGroup>
        <FieldRow label="Save time" disabled={disabled} save={save} error={error}>
          {(id, describedBy) => (
            <RangeInput
              id={id}
              describedBy={describedBy}
              value={seconds}
              min={0}
              max={5}
              step={0.1}
              format={secondsText}
              onChange={setSeconds}
            />
          )}
        </FieldRow>
        <FieldRow label="Volume" disabled={disabled} save={save}>
          {(id, describedBy) => (
            <RangeInput
              id={id}
              describedBy={describedBy}
              value={volume}
              min={0}
              max={100}
              step={1}
              format={(value) => `${value}%`}
              onChange={setVolume}
            />
          )}
        </FieldRow>
        <FieldRow label="Temperature" disabled={disabled} save={save}>
          {(id, describedBy) => (
            <RangeInput
              id={id}
              describedBy={describedBy}
              value={temperature}
              min={0}
              max={2}
              step={0.05}
              onChange={setTemperature}
            />
          )}
        </FieldRow>
      </FormGroup>
      {BARE_SIZES.map((size) => (
        <BareRange key={size} size={size} disabled={disabled} save={save} />
      ))}
    </div>
  );
}

const BARE_SIZES: readonly BareFieldSize[] = ["md", "sm", "xs"];

function BareRange({ size, disabled, save }: { size: BareFieldSize; disabled: boolean; save?: SaveState }) {
  const [value, setValue] = useState(40);

  return (
    <div style={{ width: 260 }}>
      <BareField label={`Size ${size}`} size={size} disabled={disabled} save={save}>
        {(id, describedBy) => (
          <RangeInput
            id={id}
            describedBy={describedBy}
            value={value}
            min={0}
            max={100}
            step={1}
            format={(n) => `${n}%`}
            onChange={setValue}
          />
        )}
      </BareField>
    </div>
  );
}

function secondsText(value: number): string {
  return `${value.toFixed(1)} s`;
}
