import { type ReactNode, useRef, useState } from "react";
import { Badge } from "../controls/badge";
import { BareField, type BareFieldKind, type BareFieldSize } from "../controls/bare_field";
import { Button } from "../controls/button";
import { CheckInput } from "../controls/check_input";
import { Chip } from "../controls/chip";
import { DateInput } from "../controls/date_input";
import { DisclosureRow } from "../controls/disclosure_row";
import { DisclosureSection } from "../controls/disclosure_section";
import { EmptyState } from "../controls/empty_state";
import { FieldRow } from "../controls/field_row";
import { FormGroup } from "../controls/form_group";
import { Icon, type IconName } from "../controls/icon";
import { List, ListRow } from "../controls/list_row";
import { MoreMenu } from "../controls/more_menu";
import { NavRow } from "../controls/nav_row";
import { PopoverMenu } from "../controls/popover_menu";
import { SaveGroup } from "../controls/save_group";
import { SAVE_IDLE, type SaveState } from "../controls/save_state";
import { SearchField } from "../controls/search_field";
import { Segmented } from "../controls/segmented";
import { SelectInput } from "../controls/select_input";
import { SelectRow } from "../controls/select_row";
import { SkeletonRows } from "../controls/skeleton_rows";
import { type SwatchChoice, Swatches } from "../controls/swatches";
import { Switch } from "../controls/switch";
import { SwitchInput } from "../controls/switch_input";
import { TextArea } from "../controls/text_area";
import { TextAreaInput } from "../controls/text_area_input";
import { TextField } from "../controls/text_field";
import { TextInput } from "../controls/text_input";
import { ExternalLink, TextLink } from "../controls/text_link";
import { Tick } from "../controls/tick";
import { TimeInput } from "../controls/time_input";
import type { IsoTime } from "../clock/iso_time";
import { TIME_TEXT_WORDS } from "../clock/time_text";
import { ToggleButton } from "../controls/toggle_button";
import { ToggleGroup } from "../controls/toggle_group";
import { ValueRow } from "../controls/value_row";
import { DAY_TEXT_WORDS } from "../date/day_text";
import type { IsoDay } from "../date/iso_day";
import { NoticeRow } from "../notice/notice_row";
import { NoticeStack } from "../notice/notice_stack";
import { NoticeToast } from "../notice/notice_toast";
import type { NoticeTone } from "../notice/notice_tone";
import { ConfirmPopover, type ConfirmTone } from "../overlay/confirm_popover";
import { Popover } from "../overlay/popover";
import type { GalleryState } from "../testing/gallery_catalog";
import { fixedToday } from "../time/fixed_today";
import type { GalleryPresenter } from "./gallery_presenter";
import { RangeInputSample } from "./range_input_sample";

// (design system 0.2.0) One sample for each component of GALLERY_CATALOG: a function of the state
// that it draws. The handlers do nothing: the gallery shows the looks, not a flow. The focus state
// comes from the gallery (data-ring="on" around the sample), so a sample draws focus as rest.
// (DS-G) An overlay never opens by itself (a new error must not open its popover), so the "open"
// state draws the control with its popover ready: a click, a tap or Enter opens it. The DateInput
// and Popover samples keep their own value, so a pick shows in the field.
// (D34) A sample also gets the gallery root presenter: (state, gallery) => ReactNode.
export type GallerySample = (state: GalleryState, gallery: GalleryPresenter) => ReactNode;

const none = () => {};
const LONG =
  "A long text that runs past the width of its box, so the gallery shows how the control cuts or wraps it";
const ICONS: readonly IconName[] = [
  "search",
  "plus",
  "check",
  "gear",
  "folder",
  "external",
  "eye",
  "info",
  "alert",
  "calendar",
  "bell",
  "message",
  "hand",
];
// (0.5.0, NOTICE) One sample notice for each tone, with the icon and the type label that an app
// gives it.
const NOTICES: readonly { tone: NoticeTone; icon: IconName; typeLabel: string; title: string; text: string }[] = [
  { tone: "info", icon: "info", typeLabel: "Info", title: "T-12 is done", text: "ada moved T-12 to done: Merged PR 41." },
  { tone: "attention", icon: "user", typeLabel: "Needs you", title: "ada asks you", text: "Which branch do I deploy?" },
  { tone: "alert", icon: "alert", typeLabel: "Alert", title: "Spend cap reached", text: "The agents spent $5 of $5." },
  { tone: "reminder", icon: "bell", typeLabel: "Reminder", title: "Dentist", text: "15:00 to 16:00" },
];
// (DS-G) The gallery never reads the clock: the calendar always shows December 2026.
const GALLERY_TODAY = fixedToday("2026-12-27");

function OpenNote({ children }: { children: ReactNode }) {
  return <p className="dg-note">{children}</p>;
}

// A DateInput in a FieldRow that keeps the picked day, so the gallery shows a pick.
function DateSample({ state }: { state: GalleryState }) {
  const [day, setDay] = useState<IsoDay | null>(state === "empty" ? null : "2026-12-27");

  return (
    <FormGroup>
      <FieldRow
        label="Starts on"
        description="The first day of the plan."
        error={state === "error" ? "Choose a day before the end of the year." : null}
        disabled={state === "disabled"}
      >
        {(id, describedBy) => (
          <DateInput
            id={id}
            describedBy={describedBy}
            value={day}
            max={state === "open" ? "2027-01-31" : undefined}
            clearable={state === "open"}
            today={GALLERY_TODAY}
            onChange={setDay}
          />
        )}
      </FieldRow>
    </FormGroup>
  );
}

// (0.3.0) A typed DateInput (a birth date) that keeps its value and shows the words of a refusal.
function TypedDateSample({ state }: { state: GalleryState }) {
  const [day, setDay] = useState<IsoDay | null>(state === "empty" ? null : "1990-04-02");
  const [error, setError] = useState<string | null>(
    state === "error" ? DAY_TEXT_WORDS.no_such_day : null
  );

  return (
    <FormGroup>
      <FieldRow label="Birth date" error={error}>
        {(id, describedBy) => (
          <DateInput
            id={id}
            describedBy={describedBy}
            value={day}
            typed
            autoComplete="bday"
            clearable
            today={GALLERY_TODAY}
            onChange={setDay}
            onTyped={(outcome) =>
              setError(outcome.kind === "refused" ? DAY_TEXT_WORDS[outcome.reason] : null)
            }
          />
        )}
      </FieldRow>
    </FormGroup>
  );
}

type SwatchColor = "rose" | "sky" | "lime" | "amber";

const SWATCH_COLORS: readonly SwatchChoice<SwatchColor>[] = [
  { key: "rose", label: "Rose", color: "#f43f5e" },
  { key: "sky", label: "Sky", color: "#0ea5e9" },
  { key: "lime", label: "Lime", color: "#84cc16" },
  { key: "amber", label: "Amber", color: "#f59e0b" },
];

// (0.3.0) Swatches in a FieldRow that keeps the chosen color.
function SwatchesSample({ state }: { state: GalleryState }) {
  const [color, setColor] = useState<SwatchColor | null>("sky");

  return (
    <FormGroup>
      <FieldRow
        label="Color"
        error={state === "error" ? "Choose a color." : null}
        disabled={state === "disabled"}
      >
        {(id, describedBy) => (
          <Swatches
            id={id}
            describedBy={describedBy}
            choices={SWATCH_COLORS}
            value={color}
            onChange={setColor}
          />
        )}
      </FieldRow>
    </FormGroup>
  );
}

// (0.3.1) The stand-alone controls. Each sample keeps its own value, so a pick or a toggle shows.
type AgentKey = "" | "ada" | "bob";

const AGENT_OPTIONS = [
  { key: "" as AgentKey, label: "All agents" },
  { key: "ada" as AgentKey, label: "Ada" },
  { key: "bob" as AgentKey, label: "Bob (removed)" },
];

function AgentFilter({
  state,
  size = "sm",
  kind = "default",
}: {
  state: GalleryState;
  size?: BareFieldSize;
  kind?: BareFieldKind;
}) {
  const [agent, setAgent] = useState<AgentKey>("");

  return (
    <BareField
      label="Filter by agent"
      size={size}
      kind={kind}
      error={state === "error" ? "Choose an agent." : null}
      disabled={state === "disabled"}
    >
      {(id, describedBy) => (
        <SelectInput id={id} describedBy={describedBy} value={agent} options={AGENT_OPTIONS} onChange={setAgent} />
      )}
    </BareField>
  );
}

// BareField: each control alone, then the size scale and the ghost surface beside Buttons.
function BareSample({ state }: { state: GalleryState }) {
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [due, setDue] = useState<IsoDay | null>(null);
  const [color, setColor] = useState<SwatchColor | null>("sky");
  const [done, setDone] = useState(false);
  const error = (words: string) => (state === "error" ? words : null);
  const disabled = state === "disabled";

  return (
    <div style={{ display: "grid", gap: 12 }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
        <AgentFilter state={state} />
        <BareField label="Due" size="sm" error={error("Choose a day.")} disabled={disabled}>
          {(id, describedBy) => (
            <DateInput id={id} describedBy={describedBy} value={due} today={GALLERY_TODAY} onChange={setDue} />
          )}
        </BareField>
        <BareField label="Color" size="sm" error={error("Choose a color.")} disabled={disabled}>
          {(id, describedBy) => (
            <Swatches id={id} describedBy={describedBy} choices={SWATCH_COLORS} value={color} onChange={setColor} />
          )}
        </BareField>
        <BareField label="Done" size="sm" error={error("Tick it to go on.")} disabled={disabled}>
          {(id, describedBy) => (
            <CheckInput id={id} describedBy={describedBy} checked={done} onToggle={() => setDone(!done)} />
          )}
        </BareField>
      </div>
      <BareField label="New goal title" error={error("Write a title.")} disabled={disabled}>
        {(id, describedBy) => (
          <TextInput id={id} describedBy={describedBy} value={title} placeholder="New goal title" onChange={setTitle} />
        )}
      </BareField>
      <BareField label="Notes" error={error("Write a note.")} disabled={disabled}>
        {(id, describedBy) => (
          <TextAreaInput id={id} describedBy={describedBy} value={notes} placeholder="Notes" onChange={setNotes} />
        )}
      </BareField>
      {(["md", "sm", "xs"] as const).map((size) => (
        <div key={size} style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
          <Button label={`Button ${size}`} size={size} onClick={none} />
          <Button label="Ghost" kind="ghost" size={size} onClick={none} />
          <AgentFilter state={state} size={size} />
          <AgentFilter state={state} size={size} kind="ghost" />
        </div>
      ))}
    </div>
  );
}

function TextAreaInputSample({ state }: { state: GalleryState }) {
  const [notes, setNotes] = useState(state === "empty" ? "" : "Plan the week.\nCall the vet.");

  return (
    <BareField label="Notes" error={state === "error" ? "Write a note." : null}>
      {(id, describedBy) => (
        <TextAreaInput
          id={id}
          describedBy={describedBy}
          value={notes}
          placeholder="Notes"
          max={500}
          onChange={setNotes}
        />
      )}
    </BareField>
  );
}

function CheckInputSample({ state }: { state: GalleryState }) {
  const [done, setDone] = useState(state !== "off");

  return (
    <BareField label="Done" disabled={state === "disabled"}>
      {(id, describedBy) => (
        <CheckInput id={id} describedBy={describedBy} checked={done} onToggle={() => setDone(!done)} />
      )}
    </BareField>
  );
}

const WARN_BODY = "Talking pauses their current step. They continue when you leave.";
const NEUTRAL_BODY = "The draft has edits that are not saved.";
const LONG_BODY_END = " A long body wraps inside the card, and the actions stay at the right.";

// (0.5.4, CONFIRM) A button that opens a confirm card below it. Each action closes the card. The
// long text state shows that the body wraps inside the 340 px card.
function ConfirmPopoverSample({ tone, long }: { tone: ConfirmTone; long: boolean }) {
  const anchor = useRef<HTMLSpanElement>(null);
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <span ref={anchor}>
      <Button label={tone === "warn" ? "Chat" : "Leave"} onClick={() => setOpen((was) => !was)} />
      <ConfirmPopover
        anchor={anchor}
        open={open}
        tone={tone}
        title={tone === "warn" ? "Architect is working" : "Leave the draft?"}
        body={`${tone === "warn" ? WARN_BODY : NEUTRAL_BODY}${long ? LONG_BODY_END : ""}`}
        confirmLabel={tone === "warn" ? "Talk anyway" : "Leave"}
        cancelLabel="Cancel"
        onConfirm={close}
        onCancel={close}
      />
    </span>
  );
}

// (DS-POP-06) A Popover in a box with overflow hidden: the box does not cut it, and near the bottom
// of the window it flips above its anchor.
function PopoverSample() {
  // The anchor is a wrapper of the Button: Popover gives the focus back to the button in it.
  const anchor = useRef<HTMLSpanElement>(null);
  const [open, setOpen] = useState(false);

  return (
    <div className="dg-clip">
      <span ref={anchor}>
        <Button label="Open the popover" onClick={() => setOpen((was) => !was)} />
      </span>
      <Popover
        anchor={anchor}
        open={open}
        onClose={() => setOpen(false)}
        role="dialog"
        label="A popover"
        placement={{ side: "bottom", align: "start" }}
        focus="box"
        className="tip"
      >
        The box is in the portal, so the clipping box does not cut it.
      </Popover>
    </div>
  );
}

// ─── (0.4.0) Samples that keep their own value, so a press shows the change ───

function SwitchSample({ state }: { state: GalleryState }) {
  const [on, setOn] = useState(state !== "off");

  return (
    <FormGroup>
      <Switch
        label="Show retired"
        detail="Show the retired agents in the list"
        on={on}
        disabled={state === "disabled"}
        onToggle={() => setOn(!on)}
      />
    </FormGroup>
  );
}

function SwitchInputSample({ state }: { state: GalleryState }) {
  const [on, setOn] = useState(state !== "off");

  return (
    <BareField label="Mute" size="sm" disabled={state === "disabled"}>
      {(id, describedBy) => (
        <SwitchInput id={id} describedBy={describedBy} on={on} onToggle={() => setOn(!on)} />
      )}
    </BareField>
  );
}

function ToggleButtonSample({ state }: { state: GalleryState }) {
  const [pressed, setPressed] = useState(state === "on");
  const disabled = state === "disabled";

  return (
    <div className="row" style={{ gap: 10 }}>
      <ToggleButton label="Show timing" pressed={pressed} disabled={disabled} onToggle={() => setPressed(!pressed)} />
      <ToggleButton
        label="Bold"
        icon="bold"
        iconOnly
        size="sm"
        pressed={pressed}
        disabled={disabled}
        onToggle={() => setPressed(!pressed)}
      />
    </div>
  );
}

type Density = "comfy" | "compact";
type RunKind = "done" | "failed" | "running";

function ToggleGroupSample({ state }: { state: GalleryState }) {
  const [density, setDensity] = useState<Density>("comfy");
  const [kinds, setKinds] = useState<RunKind[]>(state === "on" ? ["done", "failed"] : []);
  const disabled = state === "disabled";

  return (
    <div className="col" style={{ gap: 12 }}>
      <ToggleGroup
        mode="single"
        label="Density"
        options={[
          { key: "comfy", label: "Comfy" },
          { key: "compact", label: "Compact" },
        ]}
        value={density}
        disabled={disabled}
        onChange={setDensity}
      />
      <ToggleGroup
        mode="multiple"
        label="Show"
        size="sm"
        options={[
          { key: "done", label: "Done" },
          { key: "failed", label: "Failed" },
          { key: "running", label: "Running" },
        ]}
        values={kinds}
        disabled={disabled}
        onChange={setKinds}
      />
    </div>
  );
}

interface ServerValues {
  host: string;
  port: string;
}

// The gallery stands in for the app model: it holds the draft and the saved values, validates,
// and "saves" at once (no network). The state picks the save state to show.
function SaveGroupSample({ state }: { state: GalleryState }) {
  const [saved, setSaved] = useState<ServerValues>({ host: "localhost", port: "8080" });
  const [draft, setDraft] = useState<ServerValues>(
    state === "error" ? { host: "", port: "9090" } : saved
  );
  const [save, setSave] = useState<SaveState>(
    state === "busy" ? { kind: "saving" } : state === "on" ? { kind: "saved" } : SAVE_IDLE
  );
  const hostError = draft.host.trim() === "" ? "Write a host." : null;
  const changedCount = Number(draft.host !== saved.host) + Number(draft.port !== saved.port);

  return (
    <SaveGroup
      title="Server"
      changedCount={changedCount}
      invalidCount={hostError == null ? 0 : 1}
      save={save}
      onCommit={() => {
        setSaved(draft);
        setSave({ kind: "saved" });
      }}
      onRevert={() => {
        setDraft(saved);
        setSave(SAVE_IDLE);
      }}
    >
      <FieldRow label="Host" error={hostError} unsaved={draft.host !== saved.host}>
        {(id, describedBy) => (
          <TextInput
            id={id}
            describedBy={describedBy}
            value={draft.host}
            onChange={(host) => setDraft({ ...draft, host })}
          />
        )}
      </FieldRow>
      <FieldRow label="Port" unsaved={draft.port !== saved.port}>
        {(id, describedBy) => (
          <TextInput
            id={id}
            describedBy={describedBy}
            kind="number"
            value={draft.port}
            onChange={(port) => setDraft({ ...draft, port })}
          />
        )}
      </FieldRow>
    </SaveGroup>
  );
}

// (0.4.0, S12) The sample keeps its own value and shows a refused text as the row error.
function TimeSample({ state }: { state: GalleryState }) {
  const [time, setTime] = useState<IsoTime | null>("09:30");
  const [error, setError] = useState<string | null>(
    state === "error" ? TIME_TEXT_WORDS.not_a_time : null
  );

  return (
    <FormGroup>
      <FieldRow label="Start" error={error} disabled={state === "disabled"}>
        {(id, describedBy) => (
          <TimeInput
            id={id}
            describedBy={describedBy}
            value={time}
            clearable
            onChange={setTime}
            onTyped={(outcome) =>
              setError(outcome.kind === "refused" ? TIME_TEXT_WORDS[outcome.reason] : null)
            }
          />
        )}
      </FieldRow>
      <FieldRow label="End (24 h)">
        {(id, describedBy) => (
          <TimeInput id={id} describedBy={describedBy} value="17:00" hourCycle={24} step={30} onChange={none} />
        )}
      </FieldRow>
    </FormGroup>
  );
}

function HostRows() {
  const [host, setHost] = useState("localhost");

  return (
    <>
      <FieldRow label="Host">
        {(id, describedBy) => <TextInput id={id} describedBy={describedBy} value={host} onChange={setHost} />}
      </FieldRow>
      <Tick label="Use TLS" checked={false} onToggle={none} />
    </>
  );
}

export const GALLERY_SAMPLES: Readonly<Record<string, GallerySample>> = {
  Button: (state) => (
    <>
      {(["primary", "secondary", "ghost", "danger"] as const).map((kind) => (
        <Button
          key={kind}
          label={state === "long_text" ? `Save ${LONG}` : "Save"}
          kind={kind}
          busy={state === "busy"}
          disabled={state === "disabled"}
          onClick={none}
        />
      ))}
      <Button label="New agent" icon="plus" iconOnly size="sm" onClick={none} />
      {/* (0.4.0, S9) A tooltip: hover or Tab to it; Escape hides it. */}
      <Button label="Search" icon="search" iconOnly size="sm" tooltip="Search (/)" onClick={none} />
    </>
  ),
  TextLink: () => <TextLink label="Open ada" onOpen={none} />,
  ExternalLink: () => <ExternalLink label="The docs" href="https://example.com" />,
  FormGroup: () => (
    <FormGroup title="Agent" note="The name never changes.">
      <ValueRow label="Name" value="ada" />
      <Tick label="Agents may use the network" checked onToggle={none} />
    </FormGroup>
  ),
  FieldRow: (state) => (
    <>
      <FormGroup>
        <FieldRow
          label="Name"
          description="The name of the agent. It never changes."
          error={state === "error" || state === "open" ? "Write a name." : null}
          disabled={state === "disabled"}
        >
          {(id, describedBy) => (
            <TextInput id={id} describedBy={describedBy} value="ada" onChange={none} />
          )}
        </FieldRow>
        <FieldRow label="Model" disabled={state === "disabled"}>
          {(id, describedBy) => (
            <TextInput id={id} describedBy={describedBy} value="luna" onChange={none} />
          )}
        </FieldRow>
      </FormGroup>
      {state === "open" ? (
        <OpenNote>Click the info icon or the red circle: the words open in a popover.</OpenNote>
      ) : null}
    </>
  ),
  TextInput: (state) => (
    <FormGroup>
      {(["text", "email", "password", "number", "money"] as const).map((kind) => (
        // (D30) money draws no "$": the label says the unit.
        <FieldRow key={kind} label={kind === "money" ? "Daily limit (USD)" : kind} disabled={state === "disabled"}>
          {(id, describedBy) => (
            <TextInput
              id={id}
              describedBy={describedBy}
              kind={kind}
              value={kind === "money" ? "12.50" : "ada"}
              readOnly={state === "read_only"}
              revealable={kind === "password"}
              onChange={none}
            />
          )}
        </FieldRow>
      ))}
    </FormGroup>
  ),
  TextField: (state) => (
    <TextField
      label="Add a folder"
      placeholder="/Users/ada/code"
      value={state === "empty" ? "" : "/Users/ada/code/shop"}
      invalid={state === "error"}
      disabled={state === "disabled"}
      onChange={none}
    />
  ),
  TextArea: (state) => (
    <FormGroup>
      <TextArea
        label="Purpose"
        placeholder="What the agent does"
        value={
          state === "empty"
            ? ""
            : state === "long_text"
              ? Array.from({ length: 20 }, (_, i) => `Line ${i + 1}. ${LONG}`).join("\n")
              : "Sells shoes.\nAnswers the mail."
        }
        max={2000}
        description="One or two lines."
        error={state === "error" ? "Write a purpose." : null}
        readOnly={state === "read_only"}
        onChange={none}
      />
    </FormGroup>
  ),
  SelectRow: (state) => (
    <FormGroup>
      <SelectRow
        label="Week starts on"
        value="mon"
        options={[
          { key: "mon", label: "Monday" },
          { key: "sun", label: "Sunday" },
        ]}
        description="The first day of a week in the calendar."
        error={state === "error" ? "Choose a day." : null}
        disabled={state === "disabled"}
        onChange={none}
      />
    </FormGroup>
  ),
  DateInput: (state) => (
    <>
      <DateSample state={state} />
      {state === "open" ? (
        <OpenNote>Click the field: the calendar opens. It has Clear, and no day after Jan 31, 2027.</OpenNote>
      ) : null}
    </>
  ),
  Tick: (state) => (
    <FormGroup>
      <Tick
        label="Agents may use the network"
        detail="curl, ssh and the MCP connectors"
        checked={state !== "off"}
        disabled={state === "disabled"}
        onToggle={none}
      />
    </FormGroup>
  ),
  Chip: (state) => (
    <>
      <Chip
        label="Mine"
        pressed={state !== "off"}
        count={3}
        disabled={state === "disabled"}
        onToggle={none}
      />
      <Chip label="Open only" pressed={state !== "off"} small onToggle={none} />
    </>
  ),
  Segmented: () => (
    <Segmented
      label="View"
      value="home"
      options={[
        { key: "home", label: "Home" },
        { key: "apps", label: "Apps", count: 2 },
        { key: "env", label: "Env" },
      ]}
      onChange={none}
    />
  ),
  List: () => (
    <List label="Agents">
      <ListRow title="ada" detail="Writes the code" onOpen={none} />
      <ListRow title="lin" detail="Reviews" onOpen={none} />
    </List>
  ),
  ListRow: (state) => (
    <List label="Agents">
      <ListRow
        title="ada"
        detail={state === "long_text" ? LONG : "Writes the code"}
        leading={<Icon name="bot" />}
        trailing={<Button label="Retire" kind="danger" size="sm" onClick={none} />}
        disabled={state === "disabled"}
        onOpen={none}
      />
    </List>
  ),
  ValueRow: () => (
    <FormGroup>
      <ValueRow
        label="Created"
        value="Dec 26, 2026"
        action={<Button label="Copy" kind="ghost" size="sm" onClick={none} />}
      />
    </FormGroup>
  ),
  SearchField: (state) => (
    <>
      <SearchField
        value={state === "empty" || state === "on" ? "" : "ada"}
        placeholder="Search"
        attention={state === "on"}
        onChange={none}
      />
      <SearchField
        size="list"
        value={state === "empty" || state === "on" ? "" : "ada"}
        placeholder="Search agents"
        attention={state === "on"}
        onChange={none}
      />
    </>
  ),
  Icon: () => (
    <>
      {ICONS.map((name) => (
        <Icon key={name} name={name} />
      ))}
    </>
  ),
  // (DS-MENU-02) The menu of the last row of a scroll box opens above its button, and nothing cuts it.
  MoreMenu: () => (
    <div className="dg-scroll">
      {["ada", "lin", "kai", "mo"].map((name) => (
        <div key={name} className="dg-scroll-row">
          <span>{name}</span>
          <MoreMenu
            label={`More for ${name}`}
            items={[
              { icon: "copy", title: "Copy", detail: "Copies the id", onSelect: none },
              { icon: "stop", title: "Stop", onSelect: none },
            ]}
          />
        </div>
      ))}
    </div>
  ),
  PopoverMenu: () => (
    <PopoverMenu trigger={(_open, onToggle) => <Button label="Open the menu" onClick={onToggle} />}>
      {(close) => <Button label="Close" kind="ghost" onClick={close} />}
    </PopoverMenu>
  ),
  SkeletonRows: () => (
    <List label="Loading">
      <SkeletonRows columns="1fr 80px" widths={[120, 60]} />
    </List>
  ),
  Popover: () => <PopoverSample />,
  Portal: () => (
    <p className="dg-note">
      Portal draws each popover into one fixed div in the body (.sui-portal). The Popover sample uses
      it.
    </p>
  ),
  // ─── 0.3.0 ───
  Swatches: (state) => <SwatchesSample state={state} />,
  BareField: (state) => <BareSample state={state} />,
  SelectInput: (state) => <AgentFilter state={state} size="md" />,
  TextAreaInput: (state) => <TextAreaInputSample state={state} />,
  CheckInput: (state) => <CheckInputSample state={state} />,
  // ─── 0.4.0 ───
  Badge: (state) => (
    <div className="row" style={{ gap: 10 }}>
      <Badge count={state === "long_text" ? 1200 : 3} label="unread" />
      <Badge count={state === "long_text" ? 120 : 12} label="open" tone={state === "on" ? "attention" : "default"} />
    </div>
  ),
  EmptyState: (state) =>
    state === "empty" ? (
      <EmptyState
        text="No direct chat yet. Start one with New message."
        dashed
        action={{ label: "New message", onClick: none }}
      />
    ) : (
      <EmptyState text="No conversation matches this search." />
    ),
  SaveGroup: (state) => <SaveGroupSample state={state} />,
  RangeInput: (state, gallery) => <RangeInputSample state={state} gallery={gallery} />,
  // (0.4.0 player, D27) The sample shows the player (gallery/save_player.tsx) at the top in every
  // state, then the rows; the state picks the save state below.
  // (rev 9) The save overlay over a row and a bare frame. The state picks the save state; a new
  // state plays its step once.
  SaveMark: (state) => {
    const save: SaveState =
      state === "busy"
        ? { kind: "saving" }
        : state === "on"
          ? { kind: "saved" }
          : state === "error"
            ? { kind: "failed", reason: "Offline", onRetry: none }
            : SAVE_IDLE;

    return (
      <>
        <FormGroup>
          <FieldRow label="Title" save={save}>
            {(id, describedBy) => <TextInput id={id} describedBy={describedBy} value="Weekly review" onChange={none} />}
          </FieldRow>
        </FormGroup>
        <BareField label="Agent" size="sm" save={save}>
          {(id, describedBy) => (
            <SelectInput id={id} describedBy={describedBy} value="" options={AGENT_OPTIONS} onChange={none} />
          )}
        </BareField>
      </>
    );
  },
  TimeInput: (state) => (
    <>
      <TimeSample state={state} />
      {state === "open" ? (
        <OpenNote>Press ArrowDown in the field, or click the clock: the list opens at the value.</OpenNote>
      ) : null}
    </>
  ),
  Switch: (state) => <SwitchSample state={state} />,
  SwitchInput: (state) => <SwitchInputSample state={state} />,
  ToggleButton: (state) => <ToggleButtonSample state={state} />,
  ToggleGroup: (state) => <ToggleGroupSample state={state} />,
  NavRow: (state) => (
    <FormGroup>
      <NavRow
        label={state === "long_text" ? LONG : "Instructions"}
        onOpen={none}
        disabled={state === "disabled"}
      />
      <NavRow label="Roles" value="3" onOpen={none} disabled={state === "disabled"} />
    </FormGroup>
  ),
  DisclosureRow: (state) => (
    <FormGroup>
      <FieldRow label="Name">
        {(id, describedBy) => <TextInput id={id} describedBy={describedBy} value="ada" onChange={none} />}
      </FieldRow>
      <DisclosureRow
        label="Advanced"
        summary="2 settings"
        defaultOpen={state === "open"}
        error={state === "error" ? "Fix the host." : null}
      >
        <HostRows />
      </DisclosureRow>
    </FormGroup>
  ),
  DisclosureSection: (state) => (
    <DisclosureSection
      title="Older runs"
      defaultOpen={state === "open"}
      error={state === "error" ? "A run failed." : null}
    >
      <FormGroup>
        <HostRows />
      </FormGroup>
    </DisclosureSection>
  ),
  "DateInput typed": (state) => (
    <>
      <TypedDateSample state={state} />
      {state === "open" ? (
        <OpenNote>Click the calendar button: the calendar has a year select.</OpenNote>
      ) : null}
    </>
  ),
  "List with title": () => (
    <List label="Mon 28 Dec" showLabel>
      <ListRow title="09:00  Stand-up" detail="ada · wakes" onOpen={none} />
      <ListRow title="14:00–15:00  Deploy window" detail="lin" onOpen={none} />
    </List>
  ),
  "FormGroup error": (state) => (
    <FormGroup title="Days" error={state === "error" ? "Tick at least one day." : null}>
      <Tick label="Monday" checked={false} onToggle={none} />
      <Tick label="Tuesday" checked={false} onToggle={none} />
    </FormGroup>
  ),
  // (0.5.0, NOTICE) The stack draws in place in the gallery (the sample box holds it), so the
  // gallery page shows the four tones together. In an app it is fixed at the top right.
  NoticeStack: (state) => (
    <div className="dg-notice-box">
      <NoticeStack
        label="Notifications"
        announcement={state === "empty" ? null : { id: 1, urgency: "polite", text: "Info: T-12 is done" }}
        onHold={none}
        onRelease={none}
      >
        {state === "empty"
          ? null
          : NOTICES.map((notice) => (
              <NoticeToast key={notice.tone} {...notice} onOpen={none} onClose={none} />
            ))}
      </NoticeStack>
    </div>
  ),
  NoticeToast: (state) => (
    <div className="dg-notice-list">
      {NOTICES.map((notice) => (
        <NoticeToast
          key={notice.tone}
          {...notice}
          text={state === "long_text" ? LONG : notice.text}
          onOpen={none}
          onClose={none}
        />
      ))}
    </div>
  ),
  NoticeRow: (state) => (
    <List label="Notifications">
      {NOTICES.map((notice, index) => (
        <NoticeRow
          key={notice.tone}
          {...notice}
          text={state === "long_text" ? LONG : notice.text}
          time={index === 0 ? "09:41" : "Dec 28"}
          unread={state === "on" || (state === "rest" && index < 2)}
          onOpen={none}
          trailing={<Button label="Dismiss" size="sm" onClick={none} />}
        />
      ))}
    </List>
  ),
  // ─── 0.5.4 ───
  ConfirmPopover: (state) => (
    <div className="row">
      <ConfirmPopoverSample tone="warn" long={false} />
      <ConfirmPopoverSample tone="neutral" long={state === "long_text"} />
    </div>
  ),
  PanelStack: () => (
    <p className="dg-note">PanelStack draws the whole stage. The demo app of the package shows it.</p>
  ),
};
