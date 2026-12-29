// @vitest-environment happy-dom
import { act } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { OverlayContext } from "../../overlay/overlay_context";
import { OverlayStack } from "../../overlay/overlay_stack";
import { key, mount, one, unmountAll } from "../../testing/dom_mount";
import { FieldRow } from "../field_row";
import { focusLeftGroup } from "../focus_left_group";
import { SaveGroup } from "../save_group";
import type { SaveState } from "../save_state";
import { TextInput } from "../text_input";
import { TimeInput } from "../time_input";
import type { IsoTime } from "../../clock/iso_time";
import { typeInto } from "../../testing/dom_redraw";

// (stage-ui 0.4.0, rev 7, SAVEGROUP) SaveGroup and focusLeftGroup, in happy-dom. focusout events go
// in with their relatedTarget; each onCommit and onRevert records into an array. The group holds no
// values: the test gives changedCount, invalidCount, save, and each member's error and unsaved, as the app
// model does after a failed commit. Nothing waits on time.

// STAGE-SGROUP-03, -07 and -08 are retired (build review, C-UI040-R1 and -R2): a leave always calls
// onCommit (the app model ignores a clean group and refuses an invalid one), and a member popover is
// marked data-focus-scope, not data-sgroup. STAGE-SGROUP-09..12 replace them.
// STAGE-SGROUP-05 is retired (rev 11, D28: unsaved has no colour, the head counts the changes and
// gives Revert). STAGE-SGROUP-13 replaces it (save_group_unsaved_events.test.tsx).

afterEach(unmountAll);

const none = () => {};

interface GroupStage {
  changedCount?: number;
  invalidCount?: number;
  save?: SaveState;
  hostError?: string | null;
  portUnsaved?: boolean;
  seen?: string[];
}

// A group "Server" with two TextInput rows (Host, Port) and a button outside it.
function serverGroup(stage: GroupStage = {}) {
  const seen = stage.seen ?? [];

  return (
    <OverlayContext.Provider value={new OverlayStack()}>
      <div id="parent" onKeyDown={(event) => seen.push(`parent ${event.key}`)}>
        <SaveGroup
          title="Server"
          changedCount={stage.changedCount ?? 1}
          invalidCount={stage.invalidCount ?? 0}
          save={stage.save ?? { kind: "idle" }}
          onCommit={() => seen.push("commit")}
          onRevert={() => seen.push("revert")}
        >
          <FieldRow label="Host" error={stage.hostError ?? null}>
            {(id, describedBy) => <TextInput id={id} describedBy={describedBy} value="a" onChange={none} />}
          </FieldRow>
          <FieldRow label="Port" unsaved={stage.portUnsaved}>
            {(id, describedBy) => <TextInput id={id} describedBy={describedBy} value="1" onChange={none} />}
          </FieldRow>
        </SaveGroup>
      </div>
      <button type="button" id="outside">
        Outside
      </button>
    </OverlayContext.Provider>
  );
}

function focusOut(from: Element, next: Element | null): void {
  act(() => {
    from.dispatchEvent(new FocusEvent("focusout", { bubbles: true, relatedTarget: next }));
  });
}

const inputsOf = (container: HTMLElement) => [...container.querySelectorAll<HTMLInputElement>(".sgroup input")];

describe("SaveGroup (stage-ui 0.4.0)", () => {
  it("STAGE-SGROUP-01: focusLeftGroup", () => {
    const group = document.createElement("div");
    const a = document.createElement("input");
    const b = document.createElement("button");

    group.append(a);
    document.body.append(group, b);

    expect([focusLeftGroup(group, null), focusLeftGroup(group, a), focusLeftGroup(group, b)]).toEqual([
      true,
      false,
      true,
    ]);
    group.remove();
    b.remove();
  });

  it("STAGE-SGROUP-02: a leave commits; a move inside does not", () => {
    const seen: string[] = [];
    const container = mount(serverGroup({ seen }));
    const [first, second] = inputsOf(container);

    if (first == null || second == null) throw new Error("two inputs expected");
    focusOut(first, second);
    const afterMove = [...seen];

    focusOut(first, one(container, "#outside"));
    focusOut(first, null);

    expect(afterMove).toEqual([]);
    expect(seen).toEqual(["commit", "commit"]);
  });

  it("STAGE-SGROUP-04: Escape reverts and stops", () => {
    const seen: string[] = [];
    const container = mount(serverGroup({ seen }));

    key(inputsOf(container)[0] ?? one(container, "input"), "Escape");

    expect(seen).toEqual(["revert"]);
  });

  it("STAGE-SGROUP-09: a member popover is part of the group (focus scope)", () => {
    const group = document.createElement("div");
    const a = document.createElement("input");
    const p = document.createElement("div");
    const q = document.createElement("div");

    group.append(a);
    p.setAttribute("data-focus-scope", "g1");
    q.setAttribute("data-focus-scope", "g2");
    document.body.append(group, p, q);

    const answers = [focusLeftGroup(group, p, "g1"), focusLeftGroup(group, q, "g1"), focusLeftGroup(group, p)];

    group.remove();
    p.remove();
    q.remove();

    expect(answers).toEqual([false, true, true]);
  });

  it("STAGE-SGROUP-10: opening a member list does not commit, and its Escape does not revert", () => {
    const seen: string[] = [];
    const container = mount(
      <OverlayContext.Provider value={new OverlayStack()}>
        <SaveGroup
          title="Shift"
          changedCount={1}
          invalidCount={0}
          save={{ kind: "idle" }}
          onCommit={() => seen.push("commit")}
          onRevert={() => seen.push("revert")}
        >
          <FieldRow label="Note">
            {(id, describedBy) => <TextInput id={id} describedBy={describedBy} value="a" onChange={none} />}
          </FieldRow>
          <FieldRow label="Start">
            {(id, describedBy) => <TimeInput id={id} describedBy={describedBy} value="09:30" onChange={none} />}
          </FieldRow>
        </SaveGroup>
      </OverlayContext.Provider>
    );
    const root = one(container, ".sgroup");
    const groupId = (root.getAttribute("aria-labelledby") ?? "").replace(/-title$/, "");
    const time = one<HTMLInputElement>(root, "input.dval-in");

    key(time, "ArrowDown");
    const list = document.querySelector<HTMLElement>('[role="listbox"]');

    if (list == null) throw new Error("the list did not open");
    const scoped = list.closest("[data-focus-scope]");
    const marks = {
      scope: scoped?.getAttribute("data-focus-scope") ?? null,
      sgroup: list.closest("[data-sgroup]") != null,
    };

    key(list, "Escape");
    const afterEscape = { list: document.querySelector('[role="listbox"]'), seen: [...seen] };

    focusOut(time, null);

    expect(groupId).not.toBe("");
    expect(marks).toEqual({ scope: groupId, sgroup: false });
    expect(afterEscape).toEqual({ list: null, seen: [] });
    expect(seen).toEqual(["commit"]);
  });

  it("STAGE-SGROUP-11: a leave always reports; the app decides", () => {
    const seen: string[] = [];
    const clean = mount(serverGroup({ changedCount: 0, invalidCount: 0, seen }));
    const invalid = mount(serverGroup({ changedCount: 1, invalidCount: 1, hostError: "Write a host.", seen }));

    focusOut(inputsOf(clean)[0] ?? one(clean, "input"), null);
    focusOut(inputsOf(invalid)[0] ?? one(invalid, "input"), null);

    expect(seen).toEqual(["commit", "commit"]);
    expect(one(invalid, ".shead").textContent).toContain("Fix 1 field");
  });

  it("STAGE-SGROUP-12: a typed time then a leave commits the new value", () => {
    // The test model: it holds the draft outside React and records each commit with the draft as it
    // is at that moment, as an app model does.
    const model = { draft: { start: "09:00" as IsoTime | null }, commits: [] as { start: IsoTime | null }[] };
    const container = mount(
      <OverlayContext.Provider value={new OverlayStack()}>
        <SaveGroup
          title="Shift"
          changedCount={0}
          invalidCount={0}
          save={{ kind: "idle" }}
          onCommit={() => model.commits.push({ ...model.draft })}
          onRevert={none}
        >
          <FieldRow label="Start">
            {(id, describedBy) => (
              <TimeInput
                id={id}
                describedBy={describedBy}
                value="09:00"
                onChange={(start) => {
                  model.draft.start = start;
                }}
              />
            )}
          </FieldRow>
        </SaveGroup>
        <button type="button" id="after">
          After
        </button>
      </OverlayContext.Provider>
    );
    const start = one<HTMLInputElement>(container, "input.dval-in");

    act(() => start.focus());
    typeInto(start, "10a");
    focusOut(start, null);
    const first = [...model.commits];

    // (coordinator) The same in one Tab out: a typed change, then the focus goes to the next button.
    typeInto(start, "11a");
    focusOut(start, one(container, "#after"));

    expect(first).toEqual([{ start: "10:00" }]);
    expect(model.commits).toEqual([{ start: "10:00" }, { start: "11:00" }]);
  });
});
