import { describe, expect, it } from "vitest";
import { describedByOf } from "../field_note";

// (design system 0.2.0, DS-G) The aria-describedby of the control of a row: the ids of the hidden
// description and error copies. Pure.

describe("describedByOf (DS-G)", () => {
  it("DS-FORM-10: describedByOf joins the description and the error", () => {
    expect([
      describedByOf("r1", "The name.", "Write a name."),
      describedByOf("r1", "The name.", null),
      describedByOf("r1", undefined, "Write a name."),
      describedByOf("r1", undefined, ""),
      describedByOf("r1", "", null),
    ]).toEqual(["r1-desc r1-error", "r1-desc", "r1-error", undefined, undefined]);
  });
});
