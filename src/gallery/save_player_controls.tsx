import { useSignalValue } from "@j13b/react-state";
import { Button } from "../controls/button";
import { FieldRow } from "../controls/field_row";
import { FormGroup } from "../controls/form_group";
import { RangeInput } from "../controls/range_input";
import { ToggleGroup } from "../controls/toggle_group";
import { SAVE_PLAYER_MAX_DELAY_MS, type SavePlayOutcome, type SavePlayerPresenter } from "./save_player_presenter";

// (0.4.0 gallery, D27) The controls of a save player: Play (disabled while a save runs), Succeeds /
// Fails, and "Save time" (0 to 5 s). The SaveMark and RangeInput samples share them.
export function SavePlayerControls({ player }: { player: SavePlayerPresenter }) {
  const running = useSignalValue(player.runningBroadcast);
  const outcome = useSignalValue(player.outcomeBroadcast);
  const delayMs = useSignalValue(player.delayMsBroadcast);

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
    </div>
  );
}

const OUTCOMES = [
  { key: "succeeds", label: "Succeeds" },
  { key: "fails", label: "Fails" },
] as const;
