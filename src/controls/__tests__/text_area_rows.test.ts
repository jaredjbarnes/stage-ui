import { expect, it } from "vitest";
import * as textArea from "../text_area";

// (design system 0.2.0) The height rule of TextArea is pure: rowsFor(lineCount, minRows, maxRows).
// The contract file does not export it yet (concern DS-AT1); the test reads it from the module.
type RowsFor = (lineCount: number, minRows: number, maxRows: number) => number;

it("DS-AREA-01: the height follows the text", () => {
  const rowsFor = (textArea as unknown as { rowsFor?: RowsFor }).rowsFor;

  expect(typeof rowsFor, "text_area.tsx exports no rowsFor").toBe("function");
  const { TEXT_AREA_MIN_ROWS: min, TEXT_AREA_MAX_ROWS: max } = textArea;

  expect([1, 7, 30].map((lines) => rowsFor?.(lines, min, max))).toEqual([3, 7, 12]);
});
