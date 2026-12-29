import { describe, expect, it } from "vitest";
import { formatTime } from "../format_time";
import type { IsoTime } from "../iso_time";
import { isoTimeOf, minutesOf } from "../minutes_of";
import { parseTypedTime } from "../parse_typed_time";
import { timeChoicesOf } from "../time_choices_of";
import type { ParsedTimeText } from "../time_text";

// (stage-ui 0.4.0, rev 8b, TIME) The pure clock helpers. No Date and no clock: all time is "HH:MM"
// or minutes since midnight. Node, no DOM.

// A parse, written short: the time, "empty", or the refusal reason.
const shortOf = (parsed: ParsedTimeText) =>
  parsed.kind === "time" ? parsed.time : parsed.kind === "empty" ? "empty" : parsed.reason;

describe("The clock helpers (stage-ui 0.4.0)", () => {
  it("STAGE-TIME-01: minutes and HH:MM", () => {
    expect((["00:00", "09:30", "23:59"] as IsoTime[]).map(minutesOf)).toEqual([0, 570, 1439]);
    expect([isoTimeOf(570), isoTimeOf(0)]).toEqual(["09:30", "00:00"]);
    expect(() => isoTimeOf(1440)).toThrow();
  });

  it("STAGE-TIME-02: the text of a time", () => {
    expect([
      formatTime("09:05", 12),
      formatTime("00:00", 12),
      formatTime("12:30", 12),
      formatTime("21:30", 24),
      formatTime("09:05", 24),
    ]).toEqual(["9:05 AM", "12:00 AM", "12:30 PM", "21:30", "09:05"]);
  });

  it("STAGE-TIME-03: the parser takes the forms a person types", () => {
    const typed = ["9:30 AM", "930a", "9.30 am", "9p", "12 am", "12:15 pm", "2130", "0930", "9", "3", ""];

    expect(typed.map((text) => shortOf(parseTypedTime(text, 12)))).toEqual([
      "09:30",
      "09:30",
      "09:30",
      "21:00",
      "00:00",
      "12:15",
      "21:30",
      "09:30",
      "09:00",
      "15:00",
      "empty",
    ]);
  });

  it("STAGE-TIME-04: the parser refuses with a reason", () => {
    const refused = ["13:00 pm", "9:75", "25:00", "0 am", "noon-ish", "9:3:0"];

    expect(refused.map((text) => shortOf(parseTypedTime(text, 12)))).toEqual([
      "no_such_time",
      "no_such_time",
      "no_such_time",
      "no_such_time",
      "not_a_time",
      "not_a_time",
    ]);
    expect(["9", "3"].map((text) => shortOf(parseTypedTime(text, 24)))).toEqual(["09:00", "03:00"]);
  });

  it("STAGE-TIME-05: the choices of the list", () => {
    const halfHours = timeChoicesOf({ step: 30 });

    expect(halfHours).toHaveLength(48);
    expect([halfHours[0], halfHours.at(-1)]).toEqual(["00:00", "23:30"]);
    expect(timeChoicesOf({ step: 15, min: "09:00", max: "10:00" })).toEqual([
      "09:00",
      "09:15",
      "09:30",
      "09:45",
      "10:00",
    ]);
    expect(() => timeChoicesOf({ step: 7 })).toThrow(/7/);
  });

  it("STAGE-TIME-17: more forms of AM and PM", () => {
    expect(["9:30 a.m.", "9 p.m.", "9 : 30"].map((text) => shortOf(parseTypedTime(text, 12)))).toEqual([
      "09:30",
      "21:00",
      "09:30",
    ]);
  });
});
