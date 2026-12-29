// @vitest-environment happy-dom
import { useSignalValue } from "@j13b/react-state";
import { act } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { OverlayContext } from "../../overlay/overlay_context";
import { OverlayStack } from "../../overlay/overlay_stack";
import { click, mount, one, portal, unmountAll } from "../../testing/dom_mount";
import { ManualSchedule } from "../../testing/manual_schedule";
import { BareField } from "../bare_field";
import { FieldRow } from "../field_row";
import { QuietSaveMark } from "../quiet_save_mark";
import { SaveGroup } from "../save_group";
import { SaveMark } from "../save_mark";
import type { SaveState } from "../save_state";
import { SaveStatusPresenter } from "../save_status_presenter";
import { SelectInput } from "../select_input";
import { TextInput } from "../text_input";
import { Tick } from "../tick";

// (stage-ui 0.4.0, rev 8, SAVE) The save mark is an overlay, drawn in happy-dom. A failed save stays
// in the error place with Retry. Each write is held on a promise; the settle runs through a
// ManualSchedule. Nothing waits on time.
// STAGE-SAVE-09 is retired (fix batch, BUG-04: the rev 9 markup). STAGE-SAVE-15 replaced it.
// STAGE-SAVE-15 is retired (job 3 review, C-UI040-R4, D19: SaveMark says progress only).
// STAGE-SAVE-20 and STAGE-SAVE-22 replace it.
// SAVE-10, -13 and -14 hold. In happy-dom no CSS animation runs, so the entry of "Saving" has no
// animation and the view ends it at once (save_overlay_presenter.ts); the wait for animationend is
// proven on SaveOverlayPresenter (save_overlay_presenter.test.ts, STAGE-SAVE-17).

afterEach(unmountAll);

const none = () => {};

const nameRow = (save?: SaveState) => (
  <OverlayContext.Provider value={new OverlayStack()}>
    <FieldRow label="Name" save={save}>
      {(id, describedBy) => <TextInput id={id} describedBy={describedBy} value="ada" onChange={none} />}
    </FieldRow>
  </OverlayContext.Provider>
);

// The state class of the mark of a root ("none" when it has no state class), and whether the root
// shows an ErrorTip disc.
function beatOf(root: Element): string {
  const mark = root.querySelector(":scope > span.smark");
  const state = mark == null ? "none" : ([...mark.classList].find((name) => name !== "smark") ?? "none");
  const tip = root.querySelector("button.ferr") != null ? "tip" : "no tip";

  return `${state}, ${tip}`;
}

describe("The save overlay (stage-ui 0.4.0, rev 9)", () => {
  it("STAGE-SAVE-20: one voice for each fact", () => {
    const failed: SaveState = { kind: "failed", reason: "Offline", onRetry: none };
    const partsOf = (mark: Element) => ({
      veil: mark.querySelector(":scope > span.sveil") != null,
      word: mark.querySelector(":scope > span.sword") != null,
      dot: mark.querySelector(":scope > span.sdot") != null,
      err: mark.querySelector(":scope > span.serr") != null,
    });
    const parts = { veil: true, word: true, dot: true, err: true };
    const looks = ([{ kind: "idle" }, { kind: "saving" }, { kind: "saved" }, failed] as SaveState[]).map((save) => {
      const mark = one(mount(<SaveMark save={save} />), "span.smark");

      return { ...partsOf(mark), live: mark.querySelector(':scope > span.sr[aria-live="polite"]')?.textContent ?? null };
    });
    const quiet = one(mount(<QuietSaveMark save={{ kind: "saving" }} />), "span.smark");
    const row = mount(nameRow(failed));
    const failureVoices = [...row.querySelectorAll("[aria-live]")].filter(
      (element) => element.textContent?.trim() === "Not saved: Offline"
    );

    expect(looks).toEqual([
      { ...parts, live: "" },
      { ...parts, live: "Saving" },
      { ...parts, live: "Saved" },
      { ...parts, live: "" },
    ]);
    expect({ ...partsOf(quiet), live: quiet.querySelectorAll("[aria-live]").length }).toEqual({ ...parts, live: 0 });
    expect(failureVoices).toHaveLength(1);
  });

  it("STAGE-SAVE-22: a SaveGroup speaks once", () => {
    const container = mount(
      <OverlayContext.Provider value={new OverlayStack()}>
        <SaveGroup
          title="Hours"
          changedCount={0}
          invalidCount={0}
          save={{ kind: "saving" }}
          onCommit={none}
          onRevert={none}
        >
          <FieldRow label="Open">
            {(id, describedBy) => <TextInput id={id} describedBy={describedBy} value="9" onChange={none} />}
          </FieldRow>
        </SaveGroup>
      </OverlayContext.Provider>
    );
    const body = one(container, ".sbody");
    const mark = body.lastElementChild;
    const voices = [...container.querySelectorAll("[aria-live]")]
      .filter((element) => (element.textContent ?? "").trim() !== "")
      .map((element) => ({ text: element.textContent?.trim(), inHead: element.closest(".shead") != null }));

    expect(mark?.matches("span.smark")).toBe(true);
    expect(mark?.querySelectorAll("[aria-live]").length).toBe(0);
    expect(voices).toEqual([{ text: "Saving", inHead: true }]);
  });

  it("STAGE-SAVE-30: the overlay error mark is the disc icon", () => {
    const failed: SaveState = { kind: "failed", reason: "Offline", onRetry: none };
    const mark = mount(<SaveMark save={failed} />);
    const row = mount(nameRow(failed));
    const markIcon = mark.querySelector("span.smark > span.serr svg");
    const discIcon = row.querySelector("button.ferr svg");

    expect(markIcon?.getAttribute("width")).toBe("16");
    expect(discIcon).not.toBeNull();
    expect(markIcon?.getAttribute("width")).toBe(discIcon?.getAttribute("width"));
  });

  it("STAGE-SAVE-16: rows render the overlay and the failed disc", () => {
    const failed: SaveState = { kind: "failed", reason: "Offline", onRetry: none };
    const container = mount(
      <OverlayContext.Provider value={new OverlayStack()}>
        <div id="saving">
          <FieldRow label="Name" save={{ kind: "saving" }}>
            {(id, describedBy) => <TextInput id={id} describedBy={describedBy} value="ada" onChange={none} />}
          </FieldRow>
        </div>
        <div id="failed">
          <FieldRow label="Name" save={failed}>
            {(id, describedBy) => <TextInput id={id} describedBy={describedBy} value="ada" onChange={none} />}
          </FieldRow>
        </div>
        <div id="tick">
          <Tick label="Mute" checked={false} onToggle={none} save={{ kind: "saved" }} />
        </div>
        <div id="bare">
          <BareField label="Agent" size="sm" save={{ kind: "saving" }}>
            {(id, describedBy) => (
              <SelectInput
                id={id}
                describedBy={describedBy}
                value="a"
                options={[
                  { key: "a", label: "Ada" },
                  { key: "b", label: "Bo" },
                ]}
                onChange={none}
              />
            )}
          </BareField>
        </div>
      </OverlayContext.Provider>
    );
    const lasts = ["saving", "failed", "tick", "bare"].map((holder) => {
      const last = one(container, `#${holder}`).firstElementChild?.lastElementChild;

      return last?.matches("span.smark") === true;
    });
    const failedRow = one(container, "#failed");
    const disc = one<HTMLButtonElement>(failedRow, "button.ferr");

    click(disc);
    const box = portal()?.querySelector<HTMLElement>('[role="dialog"]') ?? null;
    const retry = [...(box?.querySelectorAll("button") ?? [])].some((button) => button.textContent?.trim() === "Retry");

    expect(lasts).toEqual([true, true, true, true]);
    expect(failedRow.querySelector(".from-save")).not.toBeNull();
    expect(box?.textContent ?? "").toContain("Not saved: Offline");
    expect(retry).toBe(true);
  });


  it("STAGE-SAVE-10: a failed save stays in the error place, with Retry", () => {
    const retries: string[] = [];
    const failed: SaveState = { kind: "failed", reason: "Offline", onRetry: () => retries.push("retry") };
    const container = mount(
      <OverlayContext.Provider value={new OverlayStack()}>
        <div id="row">
          <FieldRow label="Name" save={failed}>
            {(id, describedBy) => <TextInput id={id} describedBy={describedBy} value="ada" onChange={none} />}
          </FieldRow>
        </div>
        <div id="bare">
          <BareField label="Agent" size="sm" save={failed}>
            {(id, describedBy) => (
              <SelectInput
                id={id}
                describedBy={describedBy}
                value="a"
                options={[
                  { key: "a", label: "Ada" },
                  { key: "b", label: "Bo" },
                ]}
                onChange={none}
              />
            )}
          </BareField>
        </div>
      </OverlayContext.Provider>
    );
    const looks = ["row", "bare"].map((holder) => {
      const root = one(container, `#${holder}`).firstElementChild;
      const disc = root?.querySelector("button.ferr");
      const control = root?.querySelector("input, select");
      const before =
        disc != null && control != null && (disc.compareDocumentPosition(control) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;
      const last = root?.lastElementChild;

      return {
        bad: root?.classList.contains("bad") === true,
        discBefore: before,
        last: last == null ? null : `${last.tagName.toLowerCase()}.${[...last.classList].join(".")}`,
      };
    });
    const rowDisc = one<HTMLButtonElement>(one(container, "#row"), "button.ferr");

    click(rowDisc);
    const box = portal()?.querySelector<HTMLElement>('[role="dialog"]') ?? null;
    const words = box?.textContent ?? "";
    const retry = [...(box?.querySelectorAll("button") ?? [])].find((button) => button.textContent?.trim() === "Retry");

    if (retry == null) throw new Error("no Retry button in the popover");
    click(retry);

    expect(looks).toEqual([
      { bad: true, discBefore: true, last: "span.smark.bad" },
      { bad: true, discBefore: true, last: "span.smark.bad" },
    ]);
    expect(words).toContain("Not saved: Offline");
    expect(retries).toEqual(["retry"]);
    expect(portal()?.querySelector('[role="dialog"]') ?? null).toBeNull();
  });

  it("STAGE-SAVE-13: the overlay adds nothing to the layout", () => {
    const shapeOf = (save?: SaveState) => {
      const root = mount(nameRow(save)).querySelector("div.fr");

      return [...(root?.children ?? [])].map(
        (child) => `${child.tagName.toLowerCase()}${[...child.classList].map((name) => `.${name}`).join("")}`
      );
    };
    const saving = shapeOf({ kind: "saving" });
    const plain = shapeOf();

    expect(saving.slice(0, -1)).toEqual(plain);
    expect(saving.at(-1)).toBe("span.smark.busy");
  });

  it("STAGE-SAVE-14: the beat sequence of a retry", async () => {
    const schedule = new ManualSchedule();
    const presenter = new SaveStatusPresenter({ schedule: schedule.schedule });
    const outcomes: ((outcome: true | string) => void)[] = [];
    const write = () =>
      new Promise<true | string>((resolve) => {
        outcomes.push(resolve);
      });

    function LiveRow() {
      const save = useSignalValue(presenter.stateBroadcast);

      return nameRow(save);
    }

    const container = mount(<LiveRow />);
    const root = () => one(container, "div.fr");
    const seen = [beatOf(root())];
    const step = async (kind: SaveState["kind"], act_: () => void) => {
      act(act_);
      await act(async () => {
        await presenter.stateBroadcast.waitFor((state) => state.kind === kind);
      });
      seen.push(beatOf(root()));
    };

    await step("saving", () => presenter.track(write));
    await step("failed", () => outcomes[0]?.("Offline"));
    await step("saving", () => {
      const state = presenter.stateBroadcast.get();

      if (state.kind === "failed") state.onRetry();
    });
    await step("saved", () => outcomes[1]?.(true));
    await step("idle", () => schedule.runAll());
    act(() => presenter.dispose());

    expect(seen).toEqual([
      "none, no tip",
      "busy, no tip",
      "bad, tip",
      "busy, no tip",
      "done, no tip",
      "none, no tip",
    ]);
  });
});
