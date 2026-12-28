import type { IBroadcast } from "@j13b/state/core";
import type { Today } from "../time/today";
import type { IsoDay, MonthRef } from "./iso_day";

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
  constructor(_config: DatePickerConfig) {
    throw new Error("not implemented");
  }

  get open(): IBroadcast<boolean> {
    throw new Error("not implemented");
  }

  get month(): IBroadcast<MonthRef> {
    throw new Error("not implemented");
  }

  get focused(): IBroadcast<IsoDay> {
    throw new Error("not implemented");
  }

  // The day of the Today port, for aria-current="date".
  get today(): IsoDay {
    throw new Error("not implemented");
  }

  // True when `day` is in min..max (both included).
  isAllowed(_day: IsoDay): boolean {
    throw new Error("not implemented");
  }

  handleOpen(_value: IsoDay | null): void {
    throw new Error("not implemented");
  }

  handleKey(_key: DateKey): DateKeyOutcome {
    throw new Error("not implemented");
  }

  handlePick(_day: IsoDay): DatePickOutcome {
    throw new Error("not implemented");
  }

  handleMonth(_step: -1 | 1): void {
    throw new Error("not implemented");
  }

  handleClose(): void {
    throw new Error("not implemented");
  }

  dispose(): void {
    throw new Error("not implemented");
  }
}
