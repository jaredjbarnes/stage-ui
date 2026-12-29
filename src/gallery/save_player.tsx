// (D34, TO DELETE) Unused since the Save Indicators section: delete this file.
import { useSignalValue } from "@j13b/react-state";
import { useState } from "react";
import { BareField } from "../controls/bare_field";
import { FieldRow } from "../controls/field_row";
import { FormGroup } from "../controls/form_group";
import { SaveGroup } from "../controls/save_group";
import { TextInput } from "../controls/text_input";
import { Tick } from "../controls/tick";
import { BareTogglesOnSave } from "./bare_toggles_on_save";
import { SavePlayerControls } from "./save_player_controls";
import { SavePlayerPresenter } from "./save_player_presenter";
import { useOwnedPresenter } from "../controls/use_owned_presenter";

// (TO BUILD, D32, BTOG-06) The player also shows a BareField with a CheckInput and a BareField
// with a SwitchInput, each at md, sm and xs, on the same save state, so Jared can hand-check that
// the bare toggle overlay has no word and no jump. Gallery code only.
// (0.4.0 gallery, D27) The save player of the SaveMark sample: Play runs one save again and again;
// Succeeds / Fails picks the answer; "Save time" sets the wait (0 to 5 s). A FieldRow, a BareField,
// a Tick and a SaveGroup all show the one save state of the player. Gallery code only.
export function SavePlayer() {
  const player = useOwnedPresenter(() => new SavePlayerPresenter());
  const save = useSignalValue(player.saveBroadcast);
  const [title, setTitle] = useState("Weekly review");
  const [mute, setMute] = useState(false);

  // (D33, TO BUILD) StrictMode kills this presenter: make it with useOwnedPresenter
  // (use_owned_presenter.ts) and remove this effect and the useState or useMemo.

  return (
    <div className="col" style={{ gap: 12 }}>
      <SavePlayerControls player={player} />
      <FormGroup>
        <FieldRow label="Title" save={save}>
          {(id, describedBy) => <TextInput id={id} describedBy={describedBy} value={title} onChange={setTitle} />}
        </FieldRow>
        <Tick label="Mute" checked={mute} onToggle={() => setMute(!mute)} save={save} />
      </FormGroup>
      <BareField label="Title" size="sm" save={save}>
        {(id, describedBy) => <TextInput id={id} describedBy={describedBy} value={title} onChange={setTitle} />}
      </BareField>
      <BareTogglesOnSave save={save} />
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
