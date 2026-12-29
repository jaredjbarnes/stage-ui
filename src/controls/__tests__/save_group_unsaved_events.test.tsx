// @vitest-environment happy-dom
import { useState } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { OverlayContext } from "../../overlay/overlay_context";
import { OverlayStack } from "../../overlay/overlay_stack";
import { click, focusOn, mount, one, unmountAll } from "../../testing/dom_mount";
import { DisclosureRow } from "../disclosure_row";
import { FieldRow } from "../field_row";
import { firstMemberControlOf } from "../first_member_control";
import { SaveGroup } from "../save_group";
import type { SaveState } from "../save_state";
import { TextInput } from "../text_input";

// (stage-ui 0.4.0, rev 11, SAVEGROUP, D28) Unsaved with no colour: the head counts the changes and
// gives a Revert button; there is no "Saves together" hint. In happy-dom. Each onCommit and onRevert
// records into an array. Nothing waits on time. STAGE-SGROUP-17 (unsaved in use) is a browser check.

afterEach(unmountAll);

const none = () => {};
const overlays = new OverlayStack();

interface Stage {
  changedCount?: number;
  save?: SaveState;
  whenError?: string | null;
  endUnsaved?: boolean;
}

// A group "When" with two TextInput rows (Date, End).
const whenGroup = ({ changedCount = 0, save = { kind: "idle" }, whenError = null, endUnsaved }: Stage = {}) => (
  <OverlayContext.Provider value={overlays}>
    <SaveGroup title="When" changedCount={changedCount} invalidCount={0} save={save} onCommit={none} onRevert={none}>
      <FieldRow label="Date" error={whenError}>
        {(id, describedBy) => <TextInput id={id} describedBy={describedBy} value="a" onChange={none} />}
      </FieldRow>
      <FieldRow label="End" unsaved={endUnsaved}>
        {(id, describedBy) => <TextInput id={id} describedBy={describedBy} value="b" onChange={none} />}
      </FieldRow>
    </SaveGroup>
  </OverlayContext.Provider>
);

const words = (element: Element | null) => (element?.textContent ?? "").replace(/\s+/g, " ").trim();
const buttonsOf = (head: Element) => [...head.querySelectorAll("button")].map((button) => words(button));

describe("Unsaved with no colour (stage-ui 0.4.0, D28)", () => {
  it("STAGE-SGROUP-13: the look of each state, with no colour for unsaved", () => {
    const failed: SaveState = { kind: "failed", reason: "Offline", onRetry: none };
    const stages: Record<string, Stage> = {
      clean: { changedCount: 0 },
      changed: { changedCount: 2 },
      saving: { save: { kind: "saving" } },
      saved: { save: { kind: "saved" } },
      failed: { changedCount: 1, save: failed, whenError: "Pick a date.", endUnsaved: true },
    };
    const looks = Object.fromEntries(
      Object.entries(stages).map(([name, stage]) => {
        const root = one(mount(whenGroup(stage)), ".sgroup");
        const head = one(root, ".shead");
        const state = head.querySelector(".state");

        return [
          name,
          {
            hint: head.querySelector("span.hint") != null || words(head).includes("Saves together"),
            state: words(state).replace("Retry", "").trim(),
            revert: buttonsOf(head).includes("Revert"),
            retry: buttonsOf(head).includes("Retry"),
            dirty: root.classList.contains("dirty"),
          },
        ];
      })
    );
    const failedBox = mount(whenGroup(stages.failed));
    const [dateRow, endRow] = [...failedBox.querySelectorAll(".sbody div.fr")];

    expect(looks).toEqual({
      clean: { hint: false, state: "", revert: false, retry: false, dirty: false },
      changed: { hint: false, state: "Unsaved · 2 changes", revert: true, retry: false, dirty: true },
      saving: { hint: false, state: "Saving", revert: false, retry: false, dirty: false },
      saved: { hint: false, state: "Saved", revert: false, retry: false, dirty: false },
      failed: { hint: false, state: "Not saved", revert: false, retry: true, dirty: false },
    });
    expect(dateRow?.matches("div.fr.bad")).toBe(true);
    expect(dateRow?.querySelector("button.ferr")).not.toBeNull();
    expect(endRow?.querySelector("span.smark.unsaved")).not.toBeNull();
  });

  it("STAGE-SGROUP-14: Revert undoes and keeps the focus in the group", () => {
    const seen: string[] = [];

    // The test model: it sets changedCount 0 on revert.
    function Model() {
      const [changedCount, setChangedCount] = useState(2);

      return (
        <OverlayContext.Provider value={overlays}>
          <SaveGroup
            title="When"
            changedCount={changedCount}
            invalidCount={0}
            save={{ kind: "idle" }}
            onCommit={() => seen.push("commit")}
            onRevert={() => {
              seen.push("revert");
              setChangedCount(0);
            }}
          >
            <FieldRow label="Date">
              {(id, describedBy) => <TextInput id={id} describedBy={describedBy} value="a" onChange={none} />}
            </FieldRow>
            <FieldRow label="End">
              {(id, describedBy) => <TextInput id={id} describedBy={describedBy} value="b" onChange={none} />}
            </FieldRow>
          </SaveGroup>
        </OverlayContext.Provider>
      );
    }

    const container = mount(<Model />);
    const first = one<HTMLInputElement>(container, ".sbody input");
    const revert = [...one(container, ".shead").querySelectorAll<HTMLButtonElement>("button")].find(
      (button) => words(button) === "Revert"
    );

    expect(revert).toBeDefined();
    focusOn(revert as HTMLButtonElement);
    click(revert as HTMLButtonElement);

    expect(seen).toEqual(["revert"]);
    expect(document.activeElement).toBe(first);
  });

  it("STAGE-SGROUP-15: one change is singular", () => {
    const head = one(mount(whenGroup({ changedCount: 1 })), ".shead");

    expect(words(head.querySelector(".state"))).toBe("Unsaved · 1 change");
  });

  it("STAGE-SGROUP-18: Revert skips the hidden rows of a closed accordion", () => {
    const container = mount(
      <OverlayContext.Provider value={overlays}>
        <SaveGroup title="When" changedCount={0} invalidCount={0} save={{ kind: "idle" }} onCommit={none} onRevert={none}>
          <DisclosureRow label="Advanced">
            <FieldRow label="Host">
              {(id, describedBy) => <TextInput id={id} describedBy={describedBy} value="h" onChange={none} />}
            </FieldRow>
            <FieldRow label="Port">
              {(id, describedBy) => <TextInput id={id} describedBy={describedBy} value="1" onChange={none} />}
            </FieldRow>
          </DisclosureRow>
          <FieldRow label="Name">
            {(id, describedBy) => <TextInput id={id} describedBy={describedBy} value="ada" onChange={none} />}
          </FieldRow>
        </SaveGroup>
      </OverlayContext.Provider>
    );
    const body = one(container, ".sbody");
    const inputs = [...body.querySelectorAll<HTMLInputElement>("input")];
    const name = inputs.find((input) => input.value === "ada");
    const hiddenInputs = inputs.filter((input) => input.closest("[hidden]") != null);

    expect(hiddenInputs.map((input) => input.value)).toEqual(["h", "1"]);
    expect(firstMemberControlOf(body)).toBe(name);
  });

  it("STAGE-SGROUP-19: the head Retry keeps the focus in the group", () => {
    const seen: string[] = [];

    // The test model: it sets saving on retry.
    function Model() {
      const [save, setSave] = useState<SaveState>({
        kind: "failed",
        reason: "Offline",
        onRetry: () => {
          seen.push("retry");
          setSave({ kind: "saving" });
        },
      });

      return (
        <OverlayContext.Provider value={overlays}>
          <SaveGroup
            title="When"
            changedCount={1}
            invalidCount={0}
            save={save}
            onCommit={() => seen.push("commit")}
            onRevert={none}
          >
            <FieldRow label="Date">
              {(id, describedBy) => <TextInput id={id} describedBy={describedBy} value="a" onChange={none} />}
            </FieldRow>
          </SaveGroup>
        </OverlayContext.Provider>
      );
    }

    const container = mount(<Model />);
    const input = one<HTMLInputElement>(container, ".sbody input");
    const retry = [...one(container, ".shead").querySelectorAll<HTMLButtonElement>("button")].find(
      (button) => words(button) === "Retry"
    );

    expect(retry).toBeDefined();
    focusOn(retry as HTMLButtonElement);
    click(retry as HTMLButtonElement);

    expect(seen).toEqual(["retry"]);
    expect(document.activeElement).toBe(input);
  });
});
