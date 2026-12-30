import { describe, expect, it, onTestFinished } from "vitest";
import { SaveIndicators } from "../../gallery/save_indicators";
import { SavePlayerPresenter } from "../../gallery/save_player_presenter";
import { classesOf, markupOf, tagsOf } from "../../testing/markup";
import { ManualSchedule } from "../../testing/manual_schedule";
import { FieldRow } from "../field_row";
import type { SaveState } from "../save_state";
import { TextArea } from "../text_area";
import { TextInput } from "../text_input";

// (0.5.3, TEXTAREA-UNSAVED) The unsaved mark of a TextArea. Node, no DOM: each row draws to a string.
// TA-UNSAVED-03 (the dot on the label line, also with 12 rows) is a browser check.

const none = () => {};

// The count of span.smark.unsaved tags in the markup.
const unsavedMarksOf = (markup: string) =>
  tagsOf(markup, "span").filter((tag) => {
    const names = classesOf(tag);

    return names.includes("smark") && names.includes("unsaved");
  }).length;

// The RowMarks of a row: its last children, from the first span.smark to the end of the row div.
function rowMarksOf(markup: string): string {
  const start = markup.indexOf('<span class="smark');

  if (start < 0) throw new Error("the row has no span.smark");

  return markup.slice(start, markup.lastIndexOf("</div>"));
}

describe("TextArea unsaved (0.5.3, TEXTAREA-UNSAVED)", () => {
  it('TA-UNSAVED-01: a TextArea "AGENTS.md" with unsaved draws one span.smark.unsaved with the sr word "Unsaved"; without it, none', () => {
    const marked = markupOf(<TextArea label="AGENTS.md" value="x" unsaved onChange={none} />);
    const plain = markupOf(<TextArea label="AGENTS.md" value="x" onChange={none} />);

    expect(unsavedMarksOf(marked)).toBe(1);
    expect(marked).toContain('<span class="smark unsaved"><span class="sr">Unsaved</span></span>');
    expect(unsavedMarksOf(plain)).toBe(0);
  });

  it('TA-UNSAVED-02: with save { kind: "saving" } and unsaved, the marks of a TextArea equal the marks of a FieldRow', () => {
    const save: SaveState = { kind: "saving" };
    const area = markupOf(<TextArea label="AGENTS.md" value="x" save={save} unsaved onChange={none} />);
    const row = markupOf(
      <FieldRow label="AGENTS.md" save={save} unsaved>
        {(id, describedBy) => <TextInput id={id} describedBy={describedBy} value="x" onChange={none} />}
      </FieldRow>
    );

    expect(unsavedMarksOf(row)).toBe(1);
    expect(rowMarksOf(area)).toBe(rowMarksOf(row));
  });

  it('TA-UNSAVED-04: the gallery part "Unsaved" of Save Indicators has a TextArea with the unsaved mark', () => {
    const schedule = new ManualSchedule();
    const player = new SavePlayerPresenter({ schedule: schedule.schedule });

    onTestFinished(() => player.dispose());
    const markup = markupOf(<SaveIndicators player={player} />);
    const part = markup.slice(markup.indexOf('<div class="cap">Unsaved</div>'));
    // Each stacked row (a TextArea) of the part, from its open tag to the next row.
    const stacked = part.split('<div class="fr stack').slice(1);

    expect(part).toContain('<div class="cap">Unsaved</div>');
    expect(stacked.some((rowText) => rowText.includes("<textarea") && unsavedMarksOf(rowText) > 0)).toBe(true);
  });
});
