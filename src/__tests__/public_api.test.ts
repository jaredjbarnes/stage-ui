import { describe, expect, it } from "vitest";
import * as stageUi from "../index";

// (design system 0.3.0) 0.3.0 adds to the API and removes nothing. The list below is each value
// export of src/index.ts at the 0.2.0 release (57826cc), with its kind. Type exports have no
// value, so tsc guards them in the apps, not this test.

type ExportKind = "function" | "class" | "constant";

const EXPORTS_0_2_0: Readonly<Record<string, ExportKind>> = {
  rawControlsOf: "function",
  Button: "function",
  Chip: "function",
  DATE_PLACEHOLDER: "constant",
  DateInput: "function",
  FieldRow: "function",
  FormGroup: "function",
  List: "function",
  ListRow: "function",
  SelectRow: "function",
  rowsFor: "function",
  TEXT_AREA_MAX_ROWS: "constant",
  TEXT_AREA_MIN_ROWS: "constant",
  TextArea: "function",
  TextField: "function",
  TextInput: "function",
  ExternalLink: "function",
  TextLink: "function",
  Tick: "function",
  ValueRow: "function",
  DisclosurePresenter: "class",
  Icon: "function",
  MoreMenu: "function",
  PopoverMenu: "function",
  SearchField: "function",
  Segmented: "function",
  SkeletonRows: "function",
  addDays: "function",
  addMonths: "function",
  compareDays: "function",
  DatePickerPresenter: "class",
  formatDay: "function",
  formatDayLong: "function",
  formatMonth: "function",
  WEEK_START: "constant",
  isoDayOf: "function",
  monthGridOf: "function",
  parseIsoDay: "function",
  OverlayContext: "constant",
  useOverlayStack: "function",
  OverlayStack: "class",
  DEFAULT_PLACEMENT: "constant",
  POPOVER_OFFSET: "constant",
  VIEWPORT_MARGIN: "constant",
  placementOf: "function",
  Popover: "function",
  Portal: "function",
  PORTAL_CLASS: "constant",
  DesignGallery: "function",
  BrowserHistory: "class",
  MemoryHistory: "class",
  motionBetween: "function",
  NavPresenter: "class",
  stackFor: "function",
  DRAWN_DEPTH: "constant",
  drawnEntries: "function",
  HeaderAwayPresenter: "class",
  PanelContext: "constant",
  usePanel: "function",
  PanelStack: "function",
  StackPresenter: "class",
  TOAST_MS: "constant",
  ToastPresenter: "class",
  scheduleTimeout: "function",
  localToday: "function",
};

function kindOf(value: unknown): ExportKind | "missing" {
  if (value === undefined) return "missing";
  if (typeof value !== "function") return "constant";

  return Function.prototype.toString.call(value).startsWith("class") ? "class" : "function";
}

describe("The public API (design system 0.3.0)", () => {
  it("DS-API-01: no 0.2.0 export goes", () => {
    const exported: Record<string, unknown> = stageUi;
    const kinds = Object.fromEntries(
      Object.keys(EXPORTS_0_2_0).map((name) => [name, kindOf(exported[name])])
    );

    expect(Object.keys(EXPORTS_0_2_0)).toHaveLength(65);
    expect(kinds).toEqual(EXPORTS_0_2_0);
  });
});
