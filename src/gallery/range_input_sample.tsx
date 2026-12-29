// (D34, TO BUILD) The cycle takes its player as a prop (gallery.rangeCycle): RangeInputSample
// gets { state, gallery }. Remove useOwnedPresenter here.
// (D31, Jared: "make an example of the saving cycle so I can see it on that page") The
// RangeInput sample also shows the save cycle: a FieldRow "Volume" and a BareField sm range that
// take `save` from one SavePlayerPresenter, and the player controls (Play, Succeeds / Fails, Save
// time). Letting go of either slider (onCommit) calls handlePlay, so a drag makes one save. It shows
// the overlay, the lock while saving, and the failed disc with Retry on a range.
import { useSignalValue } from "@j13b/react-state";
import { useState } from "react";
import { BareField, type BareFieldSize } from "../controls/bare_field";
import { FieldRow } from "../controls/field_row";
import { FormGroup } from "../controls/form_group";
import { RangeInput } from "../controls/range_input";
import type { SaveState } from "../controls/save_state";
import type { GalleryState } from "../testing/gallery_catalog";
import { SavePlayerControls } from "./save_player_controls";
import type { GalleryPresenter } from "./gallery_presenter";
import type { SavePlayerPresenter } from "./save_player_presenter";

// (0.4.0, RANGE, D26) The RangeInput sample: in a FieldRow, then as BareField md, sm and xs. The
// state picks busy (the row saves), error and disabled. Each range keeps its own value.
export function RangeInputSample({ state, gallery }: { state: GalleryState; gallery: GalleryPresenter }) {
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
      <RangeSaveCycle player={gallery.rangeCycle} />
    </div>
  );
}

// The save cycle on a range: a FieldRow "Volume" and a bare sm range take the save of one player.
// Letting go of a slider (onCommit) plays one save, so a drag makes one save.
function RangeSaveCycle({ player }: { player: SavePlayerPresenter }) {
  const save = useSignalValue(player.saveBroadcast);
  const [volume, setVolume] = useState(70);

  // (D33, TO BUILD) StrictMode kills this presenter: make it with useOwnedPresenter
  // (use_owned_presenter.ts) and remove this effect and the useState or useMemo.

  return (
    <div className="col" style={{ gap: 12 }}>
      <SavePlayerControls player={player} />
      <FormGroup>
        <FieldRow label="Volume" save={save}>
          {(id, describedBy) => (
            <RangeInput
              id={id}
              describedBy={describedBy}
              value={volume}
              min={0}
              max={100}
              step={1}
              format={percentText}
              onChange={setVolume}
              onCommit={() => player.handlePlay()}
            />
          )}
        </FieldRow>
      </FormGroup>
      <div style={{ width: 260 }}>
        <BareField label="Volume" size="sm" save={save}>
          {(id, describedBy) => (
            <RangeInput
              id={id}
              describedBy={describedBy}
              value={volume}
              min={0}
              max={100}
              step={1}
              format={percentText}
              onChange={setVolume}
              onCommit={() => player.handlePlay()}
            />
          )}
        </BareField>
      </div>
    </div>
  );
}

function percentText(value: number): string {
  return `${value}%`;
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
