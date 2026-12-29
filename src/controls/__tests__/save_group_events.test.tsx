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

// (stage-ui 0.4.0, rev 7, SAVEGROUP) SaveGroup and focusLeftGroup, in happy-dom. focusout events go
// in with their relatedTarget; each onCommit and onRevert records into an array. The group holds no
// values: the test gives dirty, invalidCount, save, and each member's error and unsaved, as the app
// model does after a failed commit. Nothing waits on time.

afterEach(unmountAll);

const none = () => {};
const LINK_PATH = "M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1";

interface GroupStage {
  dirty?: boolean;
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
          dirty={stage.dirty ?? true}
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

  it("STAGE-SGROUP-03: a clean or invalid group does not commit", () => {
    const seen: string[] = [];
    const clean = mount(serverGroup({ dirty: false, seen }));
    const invalid = mount(serverGroup({ dirty: true, invalidCount: 1, hostError: "Write a host.", seen }));

    focusOut(inputsOf(clean)[0] ?? one(clean, "input"), null);
    focusOut(inputsOf(invalid)[0] ?? one(invalid, "input"), null);

    expect(seen).toEqual([]);
    expect(one(invalid, ".shead").textContent).toContain("Fix 1 field");
    expect(one(invalid, ".sgroup").classList.contains("bad")).toBe(true);
    expect(one(invalid, ".smsg").textContent).toBe("Nothing was sent. Fix the red field.");
  });

  it("STAGE-SGROUP-04: Escape reverts and stops", () => {
    const seen: string[] = [];
    const container = mount(serverGroup({ seen }));

    key(inputsOf(container)[0] ?? one(container, "input"), "Escape");

    expect(seen).toEqual(["revert"]);
  });

  it("STAGE-SGROUP-05: the look of each state", () => {
    const failed: SaveState = { kind: "failed", reason: "Offline", onRetry: none };
    const stages: Record<string, GroupStage> = {
      clean: { dirty: false },
      dirty: { dirty: true },
      saving: { dirty: false, save: { kind: "saving" } },
      saved: { dirty: false, save: { kind: "saved" } },
      failed: { dirty: true, save: failed, hostError: "Write a host.", portUnsaved: true },
    };
    const looks = Object.fromEntries(
      Object.entries(stages).map(([name, stage]) => {
        const container = mount(serverGroup(stage));
        const root = one(container, ".sgroup");
        const head = one(root, ".shead");
        const state = head.querySelector(".state");

        return [
          name,
          {
            role: root.getAttribute("role"),
            dirty: root.classList.contains("dirty"),
            bad: root.classList.contains("bad"),
            link: head.querySelector("svg path")?.getAttribute("d") === LINK_PATH,
            title: head.querySelector(".t")?.textContent ?? null,
            hint: head.querySelector(".hint")?.textContent ?? null,
            state: (state?.textContent ?? "").replace("Retry", "").trim(),
            retry: state?.querySelector("button")?.textContent?.includes("Retry") === true,
          },
        ];
      })
    );
    const base = { role: "group", link: true, title: "Server", hint: "Saves together" };
    const failedBox = mount(serverGroup(stages.failed));
    const [hostRow, portRow] = [...failedBox.querySelectorAll(".scard div.fr")];

    expect(looks.clean).toMatchObject({ ...base, dirty: false, bad: false, state: "" });
    expect(looks.dirty).toMatchObject({ ...base, dirty: true, bad: false, state: "Unsaved" });
    expect(looks.saving).toMatchObject({ ...base, state: "Saving" });
    expect(looks.saved).toMatchObject({ ...base, state: "Saved" });
    expect(looks.failed).toMatchObject({ ...base, bad: true, state: "Not saved", retry: true });
    expect(hostRow?.classList.contains("bad")).toBe(true);
    expect(hostRow?.querySelector("button.ferr")).not.toBeNull();
    expect(portRow?.querySelector("span.smark.unsaved")).not.toBeNull();
    expect(one(failedBox, ".smsg").textContent).toBe(
      "The server did not save the group. Your values are still here."
    );
  });

  it("STAGE-SGROUP-07: a member popover is part of the group", () => {
    const group = document.createElement("div");
    const a = document.createElement("input");
    const p = document.createElement("div");
    const q = document.createElement("div");

    group.append(a);
    p.setAttribute("data-sgroup", "g1");
    q.setAttribute("data-sgroup", "g2");
    document.body.append(group, p, q);

    const answers = [focusLeftGroup(group, p, "g1"), focusLeftGroup(group, q, "g1"), focusLeftGroup(group, p)];

    group.remove();
    p.remove();
    q.remove();

    expect(answers).toEqual([false, true, true]);
  });

  it("STAGE-SGROUP-08: opening a member list does not commit, and its Escape does not revert", () => {
    const seen: string[] = [];
    const container = mount(
      <OverlayContext.Provider value={new OverlayStack()}>
        <SaveGroup
          title="Shift"
          dirty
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
    const marked = list.closest("[data-sgroup]")?.getAttribute("data-sgroup") ?? null;

    key(list, "Escape");
    const afterEscape = { list: document.querySelector('[role="listbox"]'), seen: [...seen] };

    focusOut(time, null);

    expect(groupId).not.toBe("");
    expect(marked).toBe(groupId);
    expect(afterEscape).toEqual({ list: null, seen: [] });
    expect(seen).toEqual(["commit"]);
  });
});
