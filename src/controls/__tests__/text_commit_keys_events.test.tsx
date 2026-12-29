// @vitest-environment happy-dom
import { act, type ReactElement } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { one } from "../../testing/dom_mount";
import { mountRedrawable, unmountRedrawable } from "../../testing/dom_redraw";
import { FieldRow } from "../field_row";
import type { SaveState } from "../save_state";
import { TextArea } from "../text_area";
import { TextInput } from "../text_input";

// (stage-ui 0.4.1 rev b, COMMIT) The keys of the text commit: an IME key is ignored whole (BUG-01),
// TextInput takes Cmd or Ctrl S (BUG-03), and Enter is stopped exactly when onEnter is given
// (rule 4). In happy-dom. Each key is a dispatched cancelable keydown; the callbacks write into one
// record array. Nothing waits on time.

afterEach(unmountRedrawable);

const none = () => {};
const IDLE: SaveState = { kind: "idle" };
const SAVING: SaveState = { kind: "saving" };

interface KeyInit {
  key: string;
  metaKey?: boolean;
  isComposing?: boolean;
  keyCode?: number;
}

// A keydown on a target; true when a handler called preventDefault.
function keyPrevented(target: Element, init: KeyInit): boolean {
  let prevented = false;

  act(() => {
    prevented = !target.dispatchEvent(new KeyboardEvent("keydown", { ...init, bubbles: true, cancelable: true }));
  });

  return prevented;
}

interface RowProps {
  record: string[];
  save?: SaveState;
  commit?: boolean;
  enter?: boolean;
  cancel?: boolean;
}

// A FieldRow "Name" with a TextInput. Each callback that the props ask for records its name.
function nameRow({ record, save = IDLE, commit = true, enter = true, cancel = true }: RowProps): ReactElement {
  return (
    <FieldRow label="Name" save={save}>
      {(id, describedBy) => (
        <TextInput
          id={id}
          describedBy={describedBy}
          value="Ada"
          onChange={none}
          onCommit={commit ? () => record.push("commit") : undefined}
          onEnter={enter ? () => record.push("enter") : undefined}
          onCancel={
            cancel
              ? () => {
                  record.push("cancel");
                  return true;
                }
              : undefined
          }
        />
      )}
    </FieldRow>
  );
}

const COMPOSING_KEYS: readonly KeyInit[] = [
  { key: "Enter" },
  { key: "Escape" },
  { key: "s", metaKey: true },
];

describe("The keys of the text commit (stage-ui 0.4.1 rev b)", () => {
  it("STAGE-COMMIT-08: a key of an IME (isComposing, or keyCode 229) is ignored whole in both inputs", () => {
    const record: string[] = [];
    const { container } = mountRedrawable(
      <>
        {nameRow({ record })}
        <TextArea label="Notes" value="Line one" onChange={none} onCommit={() => record.push("area commit")} />
      </>
    );
    const input = one<HTMLInputElement>(container, "input");
    const area = one<HTMLTextAreaElement>(container, "textarea");
    const prevented: boolean[] = [];

    for (const ime of [{ isComposing: true }, { isComposing: false, keyCode: 229 }]) {
      for (const init of COMPOSING_KEYS) prevented.push(keyPrevented(input, { ...init, ...ime }));
      prevented.push(keyPrevented(area, { key: "s", metaKey: true, ...ime }));
    }
    const whileComposing = [...record];

    // Positive control: the same keys with no IME.
    keyPrevented(input, { key: "Enter" });
    keyPrevented(area, { key: "s", metaKey: true });

    expect(whileComposing).toEqual([]);
    expect(prevented).toEqual(prevented.map(() => false));
    expect(record).toEqual(["commit", "enter", "area commit"]);
  });

  it("STAGE-COMMIT-10: TextInput Cmd S commits and is prevented; while saving it is prevented only; with no onCommit it is native", () => {
    const record: string[] = [];
    const open = mountRedrawable(nameRow({ record, enter: false, cancel: false }));
    const openInput = one<HTMLInputElement>(open.container, "input");
    const openPrevented = keyPrevented(openInput, { key: "s", metaKey: true });
    const afterOpen = [...record];

    open.redraw(nameRow({ record, save: SAVING, enter: false, cancel: false }));
    const savingPrevented = keyPrevented(openInput, { key: "s", metaKey: true });
    const afterSaving = [...record];

    const bare = mountRedrawable(nameRow({ record, commit: false, enter: false, cancel: false }));
    const barePrevented = keyPrevented(one(bare.container, "input"), { key: "s", metaKey: true });

    expect({ prevented: openPrevented, record: afterOpen }).toEqual({ prevented: true, record: ["commit"] });
    expect({ prevented: savingPrevented, record: afterSaving }).toEqual({ prevented: true, record: ["commit"] });
    expect(barePrevented).toBe(false);
  });

  it("STAGE-COMMIT-11: Enter with onCommit and no onEnter commits and stays native; with onEnter while saving it is stopped", () => {
    const commitRecord: string[] = [];
    const commitOnly = mountRedrawable(nameRow({ record: commitRecord, enter: false, cancel: false }));
    const commitPrevented = keyPrevented(one(commitOnly.container, "input"), { key: "Enter" });

    const enterRecord: string[] = [];
    const saving = mountRedrawable(nameRow({ record: enterRecord, save: SAVING, commit: false, cancel: false }));
    const savingPrevented = keyPrevented(one(saving.container, "input"), { key: "Enter" });

    expect({ prevented: commitPrevented, record: commitRecord }).toEqual({ prevented: false, record: ["commit"] });
    expect({ prevented: savingPrevented, record: enterRecord }).toEqual({ prevented: true, record: [] });
  });
});
