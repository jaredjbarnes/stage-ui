import { useSignalValue } from "@j13b/react-state";
import { useState } from "react";
import { BareField, type BareFieldSize } from "../controls/bare_field";
import { FieldRow } from "../controls/field_row";
import { FormGroup } from "../controls/form_group";
import { RangeInput } from "../controls/range_input";
import { SaveGroup } from "../controls/save_group";
import { SAVE_IDLE, type SaveState } from "../controls/save_state";
import { SelectRow } from "../controls/select_row";
import { TextArea } from "../controls/text_area";
import { TextInput } from "../controls/text_input";
import { Tick } from "../controls/tick";
import { BareTogglesOnSave } from "./bare_toggles_on_save";
import { SavePlayerControls } from "./save_player_controls";
import type { SavePlayerPresenter } from "./save_player_presenter";

// (0.4.0 gallery, D33, Jared: "make a section like you did in the mockup that I can use", "Call the
// section Save Indicators") One place for every save surface, laid out like save-states-mock.html.
// DesignGallery renders it FIRST, before the catalog entries, as
// <section className="dg-entry" id="save-indicators" aria-label="Save Indicators"> with
// <h2 className="h2">Save Indicators</h2>, when `release` is absent or "0.4.0".
// Parts, in this order, each with a cap line:
//   1. "Play a save": SavePlayerControls over ONE SavePlayerPresenter, the prop `player` (D34: gallery.saveIndicators, built at the root). Every
//      surface in part 2 takes its `save`.
//   2. "Every surface": a FormGroup with a FieldRow (TextInput), a SelectRow, a TextArea row (the
//      disc on the label line) and a Tick row; a SaveGroup "Limits" with two FieldRows (its quiet
//      overlay and its head); BareField TextInput at md, sm and xs; BareTogglesOnSave (a bare
//      CheckInput and SwitchInput at md, sm and xs); a RangeInput in a FieldRow and a bare range,
//      whose onCommit calls handlePlay.
//   3. "Each step, held still": four FieldRows with a fixed save: idle, saving, saved, failed
//      (with onRetry). They do not take the player.
//   4. "Unsaved": a FieldRow with `unsaved`, a TextArea with `unsaved` (0.5.3) and a SaveGroup with
//      changedCount 2.
// The SaveMark catalog sample keeps its states but drops its player (SavePlayer moves here). The
// RangeInput sample keeps its own save cycle (Jared asked for it there).
export function SaveIndicators({ player }: { player: SavePlayerPresenter }): JSX.Element {
  const save = useSignalValue(player.saveBroadcast);

  return (
    <section className="dg-entry" id="save-indicators" aria-label="Save Indicators">
      <h2 className="h2">Save Indicators</h2>
      <div className="dg-state">
        <div className="cap">Play a save</div>
        <div className="dg-sample">
          <SavePlayerControls player={player} />
        </div>
      </div>
      <div className="dg-state">
        <div className="cap">Every surface</div>
        <div className="dg-sample">
          <EverySurface save={save} onCommit={() => player.handlePlay()} />
        </div>
      </div>
      <div className="dg-state">
        <div className="cap">Each step, held still</div>
        <div className="dg-sample">
          <FormGroup>
            {HELD_STEPS.map(({ label, save: held }) => (
              <NameRow key={label} label={label} save={held} />
            ))}
          </FormGroup>
        </div>
      </div>
      <div className="dg-state">
        <div className="cap">Unsaved</div>
        <div className="dg-sample">
          <UnsavedSurfaces />
        </div>
      </div>
    </section>
  );
}

const none = () => {};

// Part 3: one row for each step, with a fixed save. They do not take the player.
const HELD_STEPS: readonly { label: string; save: SaveState }[] = [
  { label: "Idle", save: SAVE_IDLE },
  { label: "Saving", save: { kind: "saving" } },
  { label: "Saved", save: { kind: "saved" } },
  { label: "Failed", save: { kind: "failed", reason: "Offline", onRetry: none } },
];

const EFFORT_OPTIONS = [
  { key: "low", label: "Low" },
  { key: "high", label: "High" },
] as const;

type Effort = (typeof EFFORT_OPTIONS)[number]["key"];

const BARE_SIZES: readonly BareFieldSize[] = ["md", "sm", "xs"];

// (0.4.1, COMMIT, TO BUILD) The text rows of part 2 save through the player: the TextInput row
// and the TextArea row keep a `committed` text beside the draft. onCommit: when the draft differs
// from committed, committed = draft and player.handlePlay(). onCancel (TextInput): when the draft
// differs, draft = committed and answer true; else false. So Jared sees Tab out -> saving, and
// Escape -> the text returns. The draft and committed texts are plain useState values (not a
// presenter).
// A FieldRow with a TextInput that keeps its own text.
function NameRow({ label, save, unsaved }: { label: string; save?: SaveState; unsaved?: boolean }) {
  const [text, setText] = useState("Weekly review");

  return (
    <FieldRow label={label} save={save} unsaved={unsaved}>
      {(id, describedBy) => <TextInput id={id} describedBy={describedBy} value={text} onChange={setText} />}
    </FieldRow>
  );
}

// (0.4.1, COMMIT) The TextInput row of part 2: a draft and a committed text.
function CommitNameRow({ label, save, onCommit }: { label: string; save: SaveState; onCommit: () => void }) {
  const [draft, setDraft] = useState("Weekly review");
  const [committed, setCommitted] = useState(draft);

  return (
    <FieldRow label={label} save={save}>
      {(id, describedBy) => (
        <TextInput
          id={id}
          describedBy={describedBy}
          value={draft}
          onChange={setDraft}
          onCommit={() => {
            if (draft === committed) return;

            setCommitted(draft);
            onCommit();
          }}
          onCancel={() => {
            if (draft === committed) return false;

            setDraft(committed);
            return true;
          }}
        />
      )}
    </FieldRow>
  );
}

// (0.4.1, COMMIT) The TextArea row of part 2: a draft and a committed text.
function CommitNotesRow({ label, save, onCommit }: { label: string; save: SaveState; onCommit: () => void }) {
  const [draft, setDraft] = useState("Line one\nLine two");
  const [committed, setCommitted] = useState(draft);

  return (
    <TextArea
      label={label}
      value={draft}
      onChange={setDraft}
      onCommit={() => {
        if (draft === committed) return;

        setCommitted(draft);
        onCommit();
      }}
      save={save}
    />
  );
}

// Part 2: every save surface on the one save of the player.
function EverySurface({ save, onCommit }: { save: SaveState; onCommit: () => void }) {
  const [effort, setEffort] = useState<Effort>("low");
  const [mute, setMute] = useState(false);
  const [volume, setVolume] = useState(70);

  return (
    <div className="col" style={{ gap: 12 }}>
      <FormGroup>
        <CommitNameRow label="Title" save={save} onCommit={onCommit} />
        <SelectRow label="Effort" value={effort} options={EFFORT_OPTIONS} onChange={setEffort} save={save} />
        <CommitNotesRow label="Notes" save={save} onCommit={onCommit} />
        <Tick label="Mute" checked={mute} onToggle={() => setMute(!mute)} save={save} />
      </FormGroup>
      <SaveGroup title="Limits" changedCount={0} invalidCount={0} save={save} onCommit={none} onRevert={none}>
        <NameRow label="Daily" />
        <NameRow label="Weekly" />
      </SaveGroup>
      {BARE_SIZES.map((size) => (
        <BareName key={size} size={size} save={save} />
      ))}
      <BareTogglesOnSave save={save} />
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
              onCommit={onCommit}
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
              onCommit={onCommit}
            />
          )}
        </BareField>
      </div>
    </div>
  );
}

function BareName({ size, save }: { size: BareFieldSize; save: SaveState }) {
  const [text, setText] = useState("Weekly review");

  return (
    <BareField label={`Title ${size}`} size={size} save={save}>
      {(id, describedBy) => <TextInput id={id} describedBy={describedBy} value={text} onChange={setText} />}
    </BareField>
  );
}

// Part 4: a changed row, a changed TextArea (0.5.3), and a SaveGroup with two changes.
function UnsavedSurfaces() {
  return (
    <div className="col" style={{ gap: 12 }}>
      <FormGroup>
        <NameRow label="Title" unsaved />
        <TextArea label="AGENTS.md" value={"# Agent\nA changed draft."} mono unsaved onChange={none} />
      </FormGroup>
      <SaveGroup title="Limits" changedCount={2} invalidCount={0} save={SAVE_IDLE} onCommit={none} onRevert={none}>
        <NameRow label="Daily" unsaved />
        <NameRow label="Weekly" unsaved />
      </SaveGroup>
    </div>
  );
}

function percentText(value: number): string {
  return `${value}%`;
}
