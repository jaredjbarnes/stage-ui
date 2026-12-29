// @vitest-environment happy-dom
import { act } from "react";
import { afterEach, describe, expect, it, onTestFinished } from "vitest";
import { mountRedrawable, typeInto, unmountRedrawable } from "../../testing/dom_redraw";
import { ManualSchedule } from "../../testing/manual_schedule";
import { SAVE_PLAYER_DEFAULT_DELAY_MS, SavePlayerPresenter } from "../save_player_presenter";
import { SaveIndicators } from "../save_indicators";

// (stage-ui 0.4.1, COMMIT) The text row of part 2 ("Every surface") of Save Indicators saves through
// the player: blur with a changed text plays a save; Escape puts the committed text back. In
// happy-dom. The player runs over a ManualSchedule: each fake write is one recorded step of
// SAVE_PLAYER_DEFAULT_DELAY_MS, and nothing runs until the test calls runAll. The test waits on the
// save state, never on time. STAGE-COMMIT-07 is a browser check.

afterEach(unmountRedrawable);

// The deepest element in `scope` whose own text is exactly `words`, or null.
function capOf(scope: Element, words: string): Element {
  const all = [...scope.querySelectorAll("*")].filter((element) => element.textContent?.trim() === words);
  const found = all.find((element) => ![...element.children].some((child) => child.textContent?.trim() === words));

  if (found == null) throw new Error(`no cap ${words}`);

  return found;
}

// The input of the FieldRow "Title" in part 2: the first row label "Title" after the cap "Every
// surface" and before the cap "Each step, held still".
function titleInputOf(section: Element): HTMLInputElement {
  const start = capOf(section, "Every surface");
  const end = capOf(section, "Each step, held still");
  const label = [...section.querySelectorAll<HTMLLabelElement>(".fr label")].find(
    (element) =>
      element.textContent?.trim() === "Title" &&
      start.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING &&
      end.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_PRECEDING
  );
  const input = label == null ? null : section.querySelector<HTMLInputElement>(`input[id="${label.htmlFor}"]`);

  if (input == null) throw new Error("no Title input in part 2");

  return input;
}

function leave(field: HTMLElement): void {
  act(() => field.focus());
  act(() => field.blur());
}

function key(target: Element, name: string): void {
  act(() => {
    target.dispatchEvent(new KeyboardEvent("keydown", { key: name, bubbles: true, cancelable: true }));
  });
}

const STEPS = ["busy", "done", "bad"];

describe("The text row of Save Indicators (stage-ui 0.4.1, COMMIT)", () => {
  it("STAGE-GAL-07: a changed text saves on blur, an unchanged blur does not, Escape returns the committed text", async () => {
    const schedule = new ManualSchedule();
    const player = new SavePlayerPresenter({ schedule: schedule.schedule });

    onTestFinished(() => player.dispose());
    const { container } = mountRedrawable(<SaveIndicators player={player} />);
    const section = container.querySelector("section") as HTMLElement;
    const input = titleInputOf(section);
    const row = input.closest(".fr") as HTMLElement;
    const writes = () => schedule.steps.filter((step) => step.ms === SAVE_PLAYER_DEFAULT_DELAY_MS).length;
    const markStep = () => {
      const mark = row.querySelector(":scope > span.smark");

      return mark == null ? "none" : (STEPS.find((step) => mark.classList.contains(step)) ?? "idle");
    };

    // Type, then leave: the save plays.
    typeInto(input, "Weekly sync");
    leave(input);
    const afterFirstBlur = { mark: markStep(), writes: writes() };

    // The write answers; the row is not busy any more.
    act(() => schedule.runAll());
    await act(async () => {
      await player.saveBroadcast.waitFor((save) => save.kind !== "saving");
    });

    // Leave again with no change: no new save.
    leave(input);
    const afterSecondBlur = { saving: player.saveBroadcast.get().kind === "saving", writes: writes() };

    // Type, then Escape: the committed text returns.
    typeInto(input, "Weekly plan");
    key(input, "Escape");

    expect(afterFirstBlur).toEqual({ mark: "busy", writes: 1 });
    expect(afterSecondBlur).toEqual({ saving: false, writes: 1 });
    expect(input.value).toBe("Weekly sync");
  });
});
