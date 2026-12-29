import { type IBroadcast, Signal } from "@j13b/state/core";
import type { Today } from "../time/today";
import type { DayCommit } from "./day_text";
import { addDays } from "./add_days";
import { addMonths } from "./add_months";
import { compareDays } from "./compare_days";
import { formatDayNumeric } from "./format_day_numeric";
import { parseTypedDay } from "./parse_typed_day";
import { weekdayOf } from "./day_number_of";
import { type IsoDay, type MonthRef, WEEK_START } from "./iso_day";
import { partsOf } from "./parts_of";

// (design system 0.2.0, DS-G) The state of one calendar popover. DateInput owns one (an uncontrolled
// widget, as PopoverMenu owns its DisclosurePresenter). The view only draws these broadcasts and
// calls the handlers; every rule is here, so a test drives it with no DOM.
//
//   open      the calendar shows.
//   month     the month on screen.
//   focused   the day with the roving focus (the one cell with tabindex 0). Always a day of the
//             grid of `month`: a move to a day of another month moves `month` too.
//
// handleOpen(value)  opens. month and focused = the value, else today (from the Today port), held
//                    between min and max.
// handleKey(key)     ArrowLeft -1 day, ArrowRight +1, ArrowUp -7, ArrowDown +7, PageUp -1 month,
//                    PageDown +1 month (addMonths), Home = the week start, End = the week end. A
//                    move never goes before min or after max (it stops at the limit). Enter and
//                    " " pick `focused`. Escape is the Popover's, not a key here. Other keys: "none".
// handlePick(day)    a day in min..max: closes and gives "picked"; the owner calls onChange(day).
//                    A day outside: nothing changes, "refused" (the cell is aria-disabled, so this
//                    comes only from a stale click).
// handleMonth(step)  the back and forward buttons: month +-1; focused moves by the same months.
// handleClose()      closes, with no pick.
// rtl: ArrowLeft and ArrowRight swap when the Popover reports direction rtl (DateInput passes it).
//
// (design system 0.3.0) The year select and the typed text. The 0.2.0 members do not change.
// handleYear(year)   the year select: focused moves to the same month and day in `year`
//                    (addMonths by 12 x the year step, so Feb 29 becomes Feb 28), held in min..max;
//                    month follows.
// text               the text of the typed input. "" at the start.
// handleValue(value) the value prop is new: text = formatDayNumeric(value), or "" for null. It
//                    drops a text that the person did not commit.
// handleType(text)   a keystroke: text = the text as typed, and the text is now "edited". No other
//                    rule runs.
// (Rev 1b) "edited" is private state. handleValue, a "picked" handlePick, and a commit that gives
//                    day, cleared or kept make it false. A refused commit keeps it true (the
//                    refused text is still the person's edit, and the next blur reports it again).
// (Rev 1b, BUG-03) handlePick(day), when "picked", also sets text = formatDayNumeric(day).
// handleCommit(value, clearable): DayCommit
//                    Enter or blur. Not edited: { kind: "untouched" }, and nothing changes.
//                    Edited: parseTypedDay(text), then:
//                    "day" in min..max      text = formatDayNumeric(day); { kind: "day", day }.
//                    "day" before min       { kind: "refused", reason: "before_min", text }.
//                    "day" after max        { kind: "refused", reason: "after_max", text }.
//                    "refused" (parse)      { kind: "refused", reason, text }.
//                    "empty", value != null and clearable
//                                           { kind: "cleared" }.
//                    "empty", other cases   text = the value text (or ""); { kind: "kept" }.
//                    A refused commit leaves `text` as typed.
// The presenter never calls onChange: DateInput does, from the outcome.
export type DateKey =
  | "ArrowLeft"
  | "ArrowRight"
  | "ArrowUp"
  | "ArrowDown"
  | "PageUp"
  | "PageDown"
  | "Home"
  | "End"
  | "Enter"
  | " ";

export type DatePickOutcome =
  | { kind: "picked"; day: IsoDay }
  | { kind: "refused"; reason: "before_min" | "after_max" };

export type DateKeyOutcome = { kind: "moved"; focused: IsoDay } | DatePickOutcome | { kind: "none" };

export interface DatePickerConfig {
  today: Today;
  min?: IsoDay;
  max?: IsoDay;
  direction?: "ltr" | "rtl";
}

export class DatePickerPresenter {
  private readonly _open = new Signal<boolean>(false);
  // (0.3.0) The text of the typed input.
  private readonly _text = new Signal<string>("");
  // (rev 1b) True from a keystroke to the next value, pick or commit that is not refused.
  private _edited = false;
  private readonly _month: Signal<MonthRef>;
  private readonly _focused: Signal<IsoDay>;
  private readonly _today: Today;
  private readonly _min: IsoDay | null;
  private readonly _max: IsoDay | null;
  private readonly _isRtl: boolean;

  constructor(config: DatePickerConfig) {
    if (config.min != null && config.max != null && compareDays(config.min, config.max) > 0) {
      throw new Error(
        `DatePickerPresenter: min must not be after max, got min ${config.min} and max ${config.max}`
      );
    }
    this._today = config.today;
    this._min = config.min ?? null;
    this._max = config.max ?? null;
    this._isRtl = config.direction === "rtl";
    const start = this._held(this._today());

    this._focused = new Signal<IsoDay>(start);
    this._month = new Signal<MonthRef>(monthOf(start));
  }

  get open(): IBroadcast<boolean> {
    return this._open.broadcast;
  }

  get month(): IBroadcast<MonthRef> {
    return this._month.broadcast;
  }

  get focused(): IBroadcast<IsoDay> {
    return this._focused.broadcast;
  }

  // The day of the Today port, for aria-current="date".
  get today(): IsoDay {
    return this._today();
  }

  // True when `day` is in min..max (both included).
  isAllowed(day: IsoDay): boolean {
    return refusalOf(day, this._min, this._max) == null;
  }

  handleOpen(value: IsoDay | null): void {
    this._focus(value ?? this._today());
    this._open.set(true);
  }

  handleKey(key: DateKey): DateKeyOutcome {
    if (key === "Enter" || key === " ") return this.handlePick(this._focused.get());

    const focused = this._focus(this._stepOf(key, this._focused.get()));

    return { kind: "moved", focused };
  }

  handlePick(day: IsoDay): DatePickOutcome {
    const reason = refusalOf(day, this._min, this._max);

    if (reason != null) return { kind: "refused", reason };
    this._open.set(false);
    this._text.set(formatDayNumeric(day));
    this._edited = false;

    return { kind: "picked", day };
  }

  handleMonth(step: -1 | 1): void {
    this._focus(addMonths(this._focused.get(), step));
  }

  handleClose(): void {
    this._open.set(false);
  }

  handleYear(year: number): void {
    const focused = this._focused.get();

    this._focus(addMonths(focused, (year - partsOf(focused).year) * 12));
  }

  get text(): IBroadcast<string> {
    return this._text.broadcast;
  }

  handleValue(value: IsoDay | null): void {
    this._text.set(textOf(value));
    this._edited = false;
  }

  handleType(text: string): void {
    this._text.set(text);
    this._edited = true;
  }

  handleCommit(value: IsoDay | null, clearable: boolean): DayCommit {
    if (!this._edited) return { kind: "untouched" };
    const text = this._text.get();
    const parsed = parseTypedDay(text);

    switch (parsed.kind) {
      case "refused":
        return { kind: "refused", reason: parsed.reason, text };
      case "empty":
        this._edited = false;
        if (value != null && clearable) return { kind: "cleared" };
        this._text.set(textOf(value));

        return { kind: "kept" };
      case "day": {
        const reason = refusalOf(parsed.day, this._min, this._max);

        if (reason != null) return { kind: "refused", reason, text };
        this._text.set(formatDayNumeric(parsed.day));
        this._edited = false;

        return { kind: "day", day: parsed.day };
      }
      default: {
        const never: never = parsed;

        return never;
      }
    }
  }

  dispose(): void {
    this._open.dispose();
    this._month.dispose();
    this._focused.dispose();
    this._text.dispose();
  }

  // The day that a move key gives, before the limits.
  private _stepOf(key: Exclude<DateKey, "Enter" | " ">, from: IsoDay): IsoDay {
    const back = (weekdayOf(partsOf(from)) - WEEK_START + 7) % 7;

    switch (key) {
      case "ArrowLeft":
        return addDays(from, this._isRtl ? 1 : -1);
      case "ArrowRight":
        return addDays(from, this._isRtl ? -1 : 1);
      case "ArrowUp":
        return addDays(from, -7);
      case "ArrowDown":
        return addDays(from, 7);
      case "PageUp":
        return addMonths(from, -1);
      case "PageDown":
        return addMonths(from, 1);
      case "Home":
        return addDays(from, -back);
      case "End":
        return addDays(from, 6 - back);
      default: {
        const never: never = key;

        throw new Error(`DatePickerPresenter: unknown key ${String(never)}`);
      }
    }
  }

  // Moves the focus to `day` held in min..max. The month follows the focused day.
  private _focus(day: IsoDay): IsoDay {
    const held = this._held(day);

    this._focused.set(held);
    const month = monthOf(held);
    const shown = this._month.get();

    if (shown.year !== month.year || shown.month !== month.month) this._month.set(month);

    return held;
  }

  private _held(day: IsoDay): IsoDay {
    if (this._min != null && compareDays(day, this._min) < 0) return this._min;
    if (this._max != null && compareDays(day, this._max) > 0) return this._max;

    return day;
  }
}

// The typed text of a value: "MM/DD/YYYY", or "" for null.
function textOf(value: IsoDay | null): string {
  return value == null ? "" : formatDayNumeric(value);
}

function monthOf(day: IsoDay): MonthRef {
  const { year, month } = partsOf(day);

  return { year, month };
}

function refusalOf(
  day: IsoDay,
  min: IsoDay | null,
  max: IsoDay | null
): "before_min" | "after_max" | null {
  if (min != null && compareDays(day, min) < 0) return "before_min";
  if (max != null && compareDays(day, max) > 0) return "after_max";

  return null;
}
