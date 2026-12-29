// @vitest-environment happy-dom
import { act, type ReactElement, useState } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { OverlayContext } from "../../overlay/overlay_context";
import { OverlayStack } from "../../overlay/overlay_stack";
import { one } from "../../testing/dom_mount";
import { mountRedrawable, unmountRedrawable } from "../../testing/dom_redraw";
import { FieldRow } from "../field_row";
import type { SaveState } from "../save_state";
import { TextArea } from "../text_area";
import { TextInput } from "../text_input";

// (stage-ui 0.4.1 rev b, BUG-02) No commit on a blur whose next focus is inside the frame of the
// input (the eye button, the error disc). A blur to a place outside the row, or with relatedTarget
// null, commits. In happy-dom. Each blur is a dispatched focusout with its relatedTarget, as a
// browser gives it. The app of the test sets "saving" on a commit, as a real app does, so "the row
// stays failed" is a real claim. Nothing waits on time.

afterEach(unmountRedrawable);

const none = () => {};
const overlays = new OverlayStack();
const FAILED: SaveState = { kind: "failed", reason: "Offline", onRetry: none };
const STEPS = ["busy", "done", "bad"];

function blurTo(from: Element, next: Element | null): void {
  act(() => {
    from.dispatchEvent(new FocusEvent("focusout", { bubbles: true, relatedTarget: next }));
  });
}

// The step of the save mark of a row: the class of its span.smark.
function stepOf(row: Element): string {
  const mark = row.querySelector(":scope > span.smark");

  return mark == null ? "none" : (STEPS.find((step) => mark.classList.contains(step)) ?? "idle");
}

interface AppProps {
  record: string[];
  start: SaveState;
  area?: boolean;
}

// A row and a button outside it. A commit records "commit" and sets the save to "saving".
function App({ record, start, area = false }: AppProps): ReactElement {
  const [save, setSave] = useState<SaveState>(start);
  const commit = () => {
    record.push("commit");
    setSave({ kind: "saving" });
  };

  return (
    <OverlayContext.Provider value={overlays}>
      {area ? (
        <TextArea label="Notes" value="Line one" onChange={none} onCommit={commit} save={save} />
      ) : (
        <FieldRow label="Password" save={save}>
          {(id, describedBy) => (
            <TextInput
              id={id}
              describedBy={describedBy}
              kind="password"
              revealable
              value="secret"
              onChange={none}
              onCommit={commit}
            />
          )}
        </FieldRow>
      )}
      <button type="button" id="outside">
        Outside
      </button>
    </OverlayContext.Provider>
  );
}

describe("The blur commit and the frame (stage-ui 0.4.1 rev b, BUG-02)", () => {
  it("STAGE-COMMIT-09: a blur to the eye button or the error disc does not commit; outside or null commits", () => {
    // A revealable password row: the eye button.
    const eyeRecord: string[] = [];
    const eyeApp = mountRedrawable(<App record={eyeRecord} start={{ kind: "idle" }} />);
    const eyeInput = one<HTMLInputElement>(eyeApp.container, "input");

    blurTo(eyeInput, one(eyeApp.container, ".fr button:not(.ferr)"));
    const afterEye = [...eyeRecord];

    // A failed row: the error disc.
    const discRecord: string[] = [];
    const discApp = mountRedrawable(<App record={discRecord} start={FAILED} />);
    const discInput = one<HTMLInputElement>(discApp.container, "input");
    const discRow = discInput.closest(".fr") as HTMLElement;

    blurTo(discInput, one(discApp.container, "button.ferr"));
    const afterDisc = { record: [...discRecord], step: stepOf(discRow) };

    blurTo(discInput, one(discApp.container, "#outside"));
    const afterOutside = [...discRecord];

    // relatedTarget null: the window lost the focus.
    const nullRecord: string[] = [];
    const nullApp = mountRedrawable(<App record={nullRecord} start={{ kind: "idle" }} />);

    blurTo(one(nullApp.container, "input"), null);

    expect(afterEye).toEqual([]);
    expect(afterDisc).toEqual({ record: [], step: "bad" });
    expect(afterOutside).toEqual(["commit"]);
    expect(nullRecord).toEqual(["commit"]);
  });

  it("STAGE-COMMIT-09: the same frame rule for a TextArea row", () => {
    const discRecord: string[] = [];
    const discApp = mountRedrawable(<App record={discRecord} start={FAILED} area />);
    const area = one<HTMLTextAreaElement>(discApp.container, "textarea");
    const row = area.closest(".fr") as HTMLElement;

    blurTo(area, one(discApp.container, "button.ferr"));
    const afterDisc = { record: [...discRecord], step: stepOf(row) };

    blurTo(area, one(discApp.container, "#outside"));
    const afterOutside = [...discRecord];

    const nullRecord: string[] = [];
    const nullApp = mountRedrawable(<App record={nullRecord} start={{ kind: "idle" }} area />);

    blurTo(one(nullApp.container, "textarea"), null);

    expect(afterDisc).toEqual({ record: [], step: "bad" });
    expect(afterOutside).toEqual(["commit"]);
    expect(nullRecord).toEqual(["commit"]);
  });
});
