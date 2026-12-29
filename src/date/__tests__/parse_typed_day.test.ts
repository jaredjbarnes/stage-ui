import { describe, expect, it } from "vitest";
import type { ParsedDayText } from "../day_text";
import { formatDayNumeric } from "../format_day_numeric";
import type { IsoDay } from "../iso_day";
import { parseTypedDay } from "../parse_typed_day";

// (design system 0.3.0) parseTypedDay and formatDayNumeric. Pure: no DOM, no clock.

const day = (iso: IsoDay): ParsedDayText => ({ kind: "day", day: iso });
const empty: ParsedDayText = { kind: "empty" };
const notADate: ParsedDayText = { kind: "refused", reason: "not_a_date" };
const noSuchDay: ParsedDayText = { kind: "refused", reason: "no_such_day" };

describe("The typed day (design system 0.3.0)", () => {
  it("DS-DAY-05: the typed forms parse", () => {
    const texts = [
      "12/27/2026",
      "1/5/2026",
      "01-05-2026",
      "2026-12-27",
      "Dec 27, 2026",
      "december 27 2026",
      " 12/27/2026 ",
      "",
      " ",
      "12/27/26",
      "hello",
      "02/30/2026",
      "13/01/2026",
      "2026-02-30",
    ];

    expect(texts.map((text) => parseTypedDay(text))).toEqual([
      day("2026-12-27"),
      day("2026-01-05"),
      day("2026-01-05"),
      day("2026-12-27"),
      day("2026-12-27"),
      day("2026-12-27"),
      day("2026-12-27"),
      empty,
      empty,
      notADate,
      notADate,
      noSuchDay,
      noSuchDay,
      noSuchDay,
    ]);
  });

  it("DS-DAY-06: the numeric form is the typed form", () => {
    const shown = (["2026-01-05", "2026-12-27"] as const).map((iso) => formatDayNumeric(iso));

    expect(shown).toEqual(["01/05/2026", "12/27/2026"]);
    expect(shown.map((text) => parseTypedDay(text))).toEqual([day("2026-01-05"), day("2026-12-27")]);
  });

  it("DS-DAY-08: the parse edges of revision 1b", () => {
    const texts = ["05/01/0019", "01/01/0999", "01/01/1000", "Dec 27,2026", "12/27-2026", "12-27/2026"];

    expect(texts.map((text) => parseTypedDay(text))).toEqual([
      noSuchDay,
      noSuchDay,
      day("1000-01-01"),
      day("2026-12-27"),
      notADate,
      notADate,
    ]);
  });
});
