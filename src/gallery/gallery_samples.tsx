import type { ReactNode } from "react";
import { Button } from "../controls/button";
import { Chip } from "../controls/chip";
import { FieldRow } from "../controls/field_row";
import { FormGroup } from "../controls/form_group";
import { Icon, type IconName } from "../controls/icon";
import { List, ListRow } from "../controls/list_row";
import { MoreMenu } from "../controls/more_menu";
import { PopoverMenu } from "../controls/popover_menu";
import { SearchField } from "../controls/search_field";
import { Segmented } from "../controls/segmented";
import { SelectRow } from "../controls/select_row";
import { SkeletonRows } from "../controls/skeleton_rows";
import { TextArea } from "../controls/text_area";
import { TextField } from "../controls/text_field";
import { TextInput } from "../controls/text_input";
import { ExternalLink, TextLink } from "../controls/text_link";
import { Tick } from "../controls/tick";
import { ValueRow } from "../controls/value_row";
import type { GalleryState } from "../testing/gallery_catalog";

// (design system 0.2.0) One sample for each component of GALLERY_CATALOG: a function of the state
// that it draws. The handlers do nothing: the gallery shows the looks, not a flow. The focus state
// comes from the gallery (data-ring="on" around the sample), so a sample draws focus as rest.
export type GallerySample = (state: GalleryState) => ReactNode;

const none = () => {};
const LONG =
  "A long text that runs past the width of its box, so the gallery shows how the control cuts or wraps it";
const ICONS: readonly IconName[] = ["search", "plus", "check", "gear", "folder", "external", "eye"];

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
    <FormGroup>
      <FieldRow
        label="Name"
        help="The name of the agent."
        error={state === "error" ? "Write a name." : null}
      >
        {(id, describedBy) => (
          <TextInput id={id} describedBy={describedBy} value="ada" onChange={none} />
        )}
      </FieldRow>
    </FormGroup>
  ),
  TextInput: (state) => (
    <FormGroup>
      {(["text", "email", "password", "number", "money", "date"] as const).map((kind) => (
        <FieldRow key={kind} label={kind}>
          {(id, describedBy) => (
            <TextInput
              id={id}
              describedBy={describedBy}
              kind={kind}
              value={kind === "date" ? "2026-12-27" : kind === "money" ? "12.50" : "ada"}
              readOnly={state === "read_only"}
              disabled={state === "disabled"}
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
        help="One or two lines."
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
        error={state === "error" ? "Choose a day." : null}
        disabled={state === "disabled"}
        onChange={none}
      />
    </FormGroup>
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
  MoreMenu: () => (
    <MoreMenu
      label="More"
      items={[
        { icon: "copy", title: "Copy", detail: "Copies the id", onSelect: none },
        { icon: "stop", title: "Stop", onSelect: none },
      ]}
    />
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
  PanelStack: () => (
    <p className="dg-note">PanelStack draws the whole stage. The demo app of the package shows it.</p>
  ),
};
