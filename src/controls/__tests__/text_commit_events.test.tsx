// @vitest-environment happy-dom
import { act, type ReactElement } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { one } from "../../testing/dom_mount";
import { mountRedrawable, unmountRedrawable } from "../../testing/dom_redraw";
import { FieldRow } from "../field_row";
import type { SaveState } from "../save_state";
import { TextArea } from "../text_area";
import { TextInput } from "../text_input";

// (stage-ui 0.4.1, COMMIT) A text field tells the app when the person is done with the text:
// TextInput on Enter and on blur (onCommit) and on Escape (onCancel); TextAreaInput on blur and on
// Cmd S or Ctrl S. In happy-dom. Each key is a dispatched keydown; each blur is a real focus, then a
// real blur. The callbacks write into one record array, so the test asserts the sequence. Nothing
// waits on time. STAGE-COMMIT-07 is a browser check.
// A negative claim ("no commit while busy") ends with a positive control: the same row, drawn again
// not busy, commits. So the empty record is not empty because the wiring is absent.
// (C-UI041-01, ruled) onEnter has the same gate as onCommit: STAGE-COMMIT-03 records it too.

afterEach(unmountRedrawable);

const none = () => {};
const IDLE: SaveState = { kind: "idle" };
const SAVING: SaveState = { kind: "saving" };

interface KeyInit {
  key: string;
  metaKey?: boolean;
  ctrlKey?: boolean;
  altKey?: boolean;
}

// A keydown on a target; true when a handler called preventDefault.
function keyPrevented(target: Element, init: KeyInit): boolean {
  let prevented = false;

  act(() => {
    prevented = !target.dispatchEvent(new KeyboardEvent("keydown", { ...init, bubbles: true, cancelable: true }));
  });

  return prevented;
}

// The person leaves the field: the field gets the focus, then loses it.
function leave(field: HTMLElement): void {
  act(() => field.focus());
  act(() => field.blur());
}

// The parent of the row records each keydown that reaches it (React bubble order, as a panel or a
// popover handler above the row).
function inParent(keys: string[], row: ReactElement): ReactElement {
  return <div onKeyDown={(event) => keys.push(event.key)}>{row}</div>;
}

interface NameRowProps {
  record: string[];
  keys: string[];
  cancelAnswer?: boolean;
  save?: SaveState;
  readOnly?: boolean;
}

function nameRow({ record, keys, cancelAnswer = true, save = IDLE, readOnly }: NameRowProps): ReactElement {
  return inParent(
    keys,
    <FieldRow label="Name" save={save}>
      {(id, describedBy) => (
        <TextInput
          id={id}
          describedBy={describedBy}
          value="Ada"
          readOnly={readOnly}
          onChange={none}
          onCommit={() => record.push("commit")}
          onEnter={() => record.push("enter")}
          onCancel={() => {
            record.push("cancel");
            return cancelAnswer;
          }}
        />
      )}
    </FieldRow>
  );
}

function notesRow(record: string[], save: SaveState = IDLE): ReactElement {
  return (
    <TextArea label="Notes" value={"Line one\nLine two"} onChange={none} onCommit={() => record.push("commit")} save={save} />
  );
}

describe("The text commit of TextInput (stage-ui 0.4.1, COMMIT)", () => {
  it("STAGE-COMMIT-01: Enter commits then enters, blur commits, an Escape that changed the text is stopped", () => {
    const record: string[] = [];
    const keys: string[] = [];
    const { container } = mountRedrawable(nameRow({ record, keys, cancelAnswer: true }));
    const input = one<HTMLInputElement>(container, "input");

    const enterPrevented = keyPrevented(input, { key: "Enter" });
    const afterEnter = [...record];

    leave(input);
    const afterBlur = [...record];

    const escapePrevented = keyPrevented(input, { key: "Escape" });

    expect(afterEnter).toEqual(["commit", "enter"]);
    expect(enterPrevented).toBe(true);
    expect(afterBlur).toEqual(["commit", "enter", "commit"]);
    expect(record).toEqual(["commit", "enter", "commit", "cancel"]);
    expect(escapePrevented).toBe(true);
    expect(keys).not.toContain("Escape");
  });

  it("STAGE-COMMIT-02: an Escape that changed nothing (onCancel answers false) goes on to the parent", () => {
    const record: string[] = [];
    const keys: string[] = [];
    const { container } = mountRedrawable(nameRow({ record, keys, cancelAnswer: false }));
    const input = one<HTMLInputElement>(container, "input");

    const escapePrevented = keyPrevented(input, { key: "Escape" });

    expect(record).toEqual(["cancel"]);
    expect(escapePrevented).toBe(false);
    expect(keys).toEqual(["Escape"]);
  });

  it("STAGE-COMMIT-03: no commit, no enter and no cancel while the row saves or when readOnly; Escape goes on", () => {
    // The row with save saving.
    const busyRecord: string[] = [];
    const busyKeys: string[] = [];
    const busy = mountRedrawable(nameRow({ record: busyRecord, keys: busyKeys, save: SAVING }));
    const busyInput = one<HTMLInputElement>(busy.container, "input");

    keyPrevented(busyInput, { key: "Enter" });
    leave(busyInput);
    keyPrevented(busyInput, { key: "Escape" });
    const whileBusy = {
      record: [...busyRecord],
      escapeReached: busyKeys.includes("Escape"),
    };

    // Positive control: the same row, not busy, commits and enters on Enter.
    busy.redraw(nameRow({ record: busyRecord, keys: busyKeys, save: IDLE }));
    keyPrevented(busyInput, { key: "Enter" });

    // A TextInput with readOnly true.
    const readRecord: string[] = [];
    const readKeys: string[] = [];
    const read = mountRedrawable(nameRow({ record: readRecord, keys: readKeys, readOnly: true }));
    const readInput = one<HTMLInputElement>(read.container, "input");

    keyPrevented(readInput, { key: "Enter" });
    leave(readInput);
    keyPrevented(readInput, { key: "Escape" });
    const whileReadOnly = {
      record: [...readRecord],
      escapeReached: readKeys.includes("Escape"),
    };

    // Positive control: the same row, not readOnly, commits and enters on Enter.
    read.redraw(nameRow({ record: readRecord, keys: readKeys, readOnly: false }));
    keyPrevented(readInput, { key: "Enter" });

    expect(whileBusy).toEqual({ record: [], escapeReached: true });
    expect(busyRecord).toEqual(["commit", "enter"]);
    expect(whileReadOnly).toEqual({ record: [], escapeReached: true });
    expect(readRecord).toEqual(["commit", "enter"]);
  });

  it("STAGE-COMMIT-06: a TextInput with only onEnter works as in 0.4.0", () => {
    const entered: string[] = [];
    const keys: string[] = [];
    const { container } = mountRedrawable(
      inParent(
        keys,
        <FieldRow label="New name">
          {(id, describedBy) => (
            <TextInput id={id} describedBy={describedBy} value="Ada" onChange={none} onEnter={() => entered.push("enter")} />
          )}
        </FieldRow>
      )
    );
    const input = one<HTMLInputElement>(container, "input");

    keyPrevented(input, { key: "Enter" });
    const escapePrevented = keyPrevented(input, { key: "Escape" });

    expect(entered).toEqual(["enter"]);
    expect(escapePrevented).toBe(false);
    expect(keys).toContain("Escape");
  });
});

describe("The text commit of TextAreaInput (stage-ui 0.4.1, COMMIT)", () => {
  it("STAGE-COMMIT-04: blur, Cmd S and Ctrl S commit; other keys do not", () => {
    const record: string[] = [];
    const { container } = mountRedrawable(notesRow(record));
    const area = one<HTMLTextAreaElement>(container, "textarea");
    const seen: { step: string; count: number; prevented?: boolean }[] = [];

    leave(area);
    seen.push({ step: "blur", count: record.length });

    const cmdS = keyPrevented(area, { key: "s", metaKey: true });
    seen.push({ step: "Cmd S", count: record.length, prevented: cmdS });

    keyPrevented(area, { key: "S", ctrlKey: true });
    seen.push({ step: "Ctrl S", count: record.length });

    const plainS = keyPrevented(area, { key: "s" });
    seen.push({ step: "s", count: record.length, prevented: plainS });

    keyPrevented(area, { key: "s", metaKey: true, altKey: true });
    seen.push({ step: "Alt Cmd S", count: record.length });

    keyPrevented(area, { key: "Enter" });
    seen.push({ step: "Enter", count: record.length });

    keyPrevented(area, { key: "Escape" });
    seen.push({ step: "Escape", count: record.length });

    expect(seen).toEqual([
      { step: "blur", count: 1 },
      { step: "Cmd S", count: 2, prevented: true },
      { step: "Ctrl S", count: 3 },
      { step: "s", count: 3, prevented: false },
      { step: "Alt Cmd S", count: 3 },
      { step: "Enter", count: 3 },
      { step: "Escape", count: 3 },
    ]);
  });

  it("STAGE-COMMIT-05: while the row saves, Cmd S is prevented and nothing commits", () => {
    const record: string[] = [];
    const { container, redraw } = mountRedrawable(notesRow(record, SAVING));
    const area = one<HTMLTextAreaElement>(container, "textarea");

    const cmdS = keyPrevented(area, { key: "s", metaKey: true });
    leave(area);
    const whileBusy = { prevented: cmdS, record: [...record] };

    // Positive control: the same row, not busy, commits on Cmd S.
    redraw(notesRow(record, IDLE));
    keyPrevented(area, { key: "s", metaKey: true });

    expect(whileBusy).toEqual({ prevented: true, record: [] });
    expect(record).toEqual(["commit"]);
  });
});
