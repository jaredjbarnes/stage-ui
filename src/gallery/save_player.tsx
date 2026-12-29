import { useSignalValue } from "@j13b/react-state";
import { useEffect, useState } from "react";
import { BareField } from "../controls/bare_field";
import { Button } from "../controls/button";
import { FieldRow } from "../controls/field_row";
import { FormGroup } from "../controls/form_group";
import { RangeInput } from "../controls/range_input";
import { SaveGroup } from "../controls/save_group";
import { TextInput } from "../controls/text_input";
import { Tick } from "../controls/tick";
import { ToggleGroup } from "../controls/toggle_group";
import { SAVE_PLAYER_MAX_DELAY_MS, type SavePlayOutcome, SavePlayerPresenter } from "./save_player_presenter";

// (0.4.0 gallery, D27) The save player of the SaveMark sample: Play runs one save again and again;
// Succeeds / Fails picks the answer; "Save time" sets the wait (0 to 5 s). A FieldRow, a BareField,
// a Tick and a SaveGroup all show the one save state of the player. Gallery code only.
export function SavePlayer() {
  const [player] = useState(() => new SavePlayerPresenter());
  const save = useSignalValue(player.saveBroadcast);
  const running = useSignalValue(player.runningBroadcast);
  const outcome = useSignalValue(player.outcomeBroadcast);
  const delayMs = useSignalValue(player.delayMsBroadcast);
  const [title, setTitle] = useState("Weekly review");
  const [mute, setMute] = useState(false);

  useEffect(() => () => player.dispose(), [player]);

  return (
    <div className="col" style={{ gap: 12 }}>
      <div className="row" style={{ gap: 12, alignItems: "center" }}>
        <Button label="Play" icon="play" disabled={running} onClick={() => player.handlePlay()} />
        <ToggleGroup<SavePlayOutcome>
          mode="single"
          label="Outcome"
          size="sm"
          options={OUTCOMES}
          value={outcome}
          onChange={(next) => player.handleOutcome(next)}
        />
      </div>
      <FormGroup>
        <FieldRow label="Save time">
          {(id, describedBy) => (
            <RangeInput
              id={id}
              describedBy={describedBy}
              value={delayMs / 1000}
              min={0}
              max={SAVE_PLAYER_MAX_DELAY_MS / 1000}
              step={0.1}
              format={(seconds) => `${seconds.toFixed(1)} s`}
              onChange={(seconds) => player.handleDelay(Math.round(seconds * 1000))}
            />
          )}
        </FieldRow>
      </FormGroup>
      <FormGroup>
        <FieldRow label="Title" save={save}>
          {(id, describedBy) => <TextInput id={id} describedBy={describedBy} value={title} onChange={setTitle} />}
        </FieldRow>
        <Tick label="Mute" checked={mute} onToggle={() => setMute(!mute)} save={save} />
      </FormGroup>
      <BareField label="Title" size="sm" save={save}>
        {(id, describedBy) => <TextInput id={id} describedBy={describedBy} value={title} onChange={setTitle} />}
      </BareField>
      <SaveGroup
        title="Server"
        changedCount={0}
        invalidCount={0}
        save={save}
        onCommit={none}
        onRevert={none}
      >
        <FieldRow label="Host">
          {(id, describedBy) => <TextInput id={id} describedBy={describedBy} value="localhost" onChange={none} />}
        </FieldRow>
      </SaveGroup>
    </div>
  );
}

const none = () => {};

const OUTCOMES = [
  { key: "succeeds", label: "Succeeds" },
  { key: "fails", label: "Fails" },
] as const;
