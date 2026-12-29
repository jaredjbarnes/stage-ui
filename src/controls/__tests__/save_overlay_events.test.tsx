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
import { SaveMark } from "../save_mark";
import type { SaveState } from "../save_state";
import { SaveStatusPresenter } from "../save_status_presenter";
import { SelectInput } from "../select_input";
import { TextInput } from "../text_input";

// (stage-ui 0.4.0, rev 8, SAVE) The save mark is an overlay, drawn in happy-dom. A failed save stays
// in the error place with Retry. Each write is held on a promise; the settle runs through a
// ManualSchedule. Nothing waits on time.
// HELD (coordinator, 2026-12-29): Jared will decide the look of the save states again. These tests of
// STAGE-SAVE-09, -10, -13 and -14 are not finished and not locked; they are skipped until a ruling.

afterEach(unmountAll);

const none = () => {};
const CHECK_PATH = "M5 12l5 5 9-10";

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

describe.skip("The save overlay (stage-ui 0.4.0, rev 8) — HELD", () => {
  it("STAGE-SAVE-09: the overlay of each state", () => {
    const failed: SaveState = { kind: "failed", reason: "Offline", onRetry: none };
    const looks = ([{ kind: "idle" }, { kind: "saving" }, { kind: "saved" }, failed] as SaveState[]).map((save) => {
      const container = mount(<SaveMark save={save} />);
      const marks = container.querySelectorAll("span.smark");
      const mark = one(container, "span.smark");
      const icon = mark.querySelector(":scope > span.sicon");

      return {
        marks: marks.length,
        parts: ["sbar", "sfill", "sicon"].every((part) => mark.querySelector(`:scope > span.${part}`) != null),
        classes: [...mark.classList],
        live: mark.querySelector(':scope > span.sr[aria-live="polite"]')?.textContent ?? null,
        icon: icon?.querySelector("svg path")?.getAttribute("d") ?? null,
        buttons: mark.querySelectorAll("button").length,
      };
    });
    const [idle, saving, saved, bad] = looks;

    expect(looks.map(({ marks, parts, buttons }) => ({ marks, parts, buttons }))).toEqual(
      looks.map(() => ({ marks: 1, parts: true, buttons: 0 }))
    );
    expect(idle).toMatchObject({ classes: ["smark"], live: "" });
    expect(saving).toMatchObject({ classes: ["smark", "busy"], live: "Saving" });
    expect(saved).toMatchObject({ classes: ["smark", "done"], live: "Saved", icon: CHECK_PATH });
    expect(bad).toMatchObject({ classes: ["smark", "bad"], live: "Not saved: Offline" });
    expect(bad?.icon).not.toBeNull();
    expect(bad?.icon).not.toBe(CHECK_PATH);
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
