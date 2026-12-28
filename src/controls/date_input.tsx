import type { IsoDay } from "../date/iso_day";
import type { Today } from "../time/today";

// (design system 0.2.0, DS-G) A day, in a FieldRow: the control that replaces TextInput kind "date".
// Jared: "Lets build a custom date picker, the popover experience there is not very good."
//
// Draw (closed): <button type="button" id={id} class="dval"> at the value side of the row, 14 px
// mono, --muted (--ink when focused), right-aligned: formatDay(value) ("Dec 27, 2026"), or
// `placeholder` in --faint when value is null; then Icon "calendar" (18 px, --faint) at the right
// edge. aria-haspopup "dialog", aria-expanded, aria-controls, aria-describedby = describedBy,
// aria-invalid from the row. The <label for={id}> of FieldRow names it (a button is labelable).
// disabled from the row (FieldContext): the button is disabled and the calendar never opens.
//
// Draw (open): a Popover (role "dialog", label "Choose a date", placement bottom/end, focus
// "none" then the focused day cell gets the focus, class "cal"):
//   - a header: Button ghost sm iconOnly "back" ("Previous month"), the month title
//     (formatMonth, aria-live polite), Button ghost sm iconOnly "forward" ("Next month");
//   - the weekday heads S M T W T F S (abbr title = the full name);
//   - a role="grid" of monthGridOf(month, WEEK_START): 6 rows of 7 day buttons (role gridcell
//     on each td), 36 x 36, radius --r-sm. Text = the day number. aria-label = formatDayLong.
//     Roving tabindex: only `focused` has tabindex 0. The value: aria-selected true, the --p fill.
//     Today: aria-current "date", a ring of --line2. A day of another month: --faint. A day outside
//     min..max: aria-disabled true, --faint, no hover;
//   - a footer, only when `clearable`: Button ghost sm "Clear" (onChange(null), close).
// Act: a click on the button opens (handleOpen(value)); a click on a day or Enter/Space on the
// focused day picks it: onChange(day), the calendar closes, the focus goes back to the button. The
// keys of DatePickerPresenter.handleKey move the focus. Escape closes, the focus goes back to the
// button. A click outside closes with no pick.
// The presenter: DateInput makes its own DatePickerPresenter from today, min and max, and disposes
// it on unmount.
export interface DateInputProps {
  id: string;
  describedBy?: string;
  value: IsoDay | null;
  placeholder?: string;
  min?: IsoDay;
  max?: IsoDay;
  clearable?: boolean;
  // Default: localToday. The gallery and the tests give a fixed day.
  today?: Today;
  onChange: (day: IsoDay | null) => void;
}

export const DATE_PLACEHOLDER = "Choose a day";

export function DateInput(_props: DateInputProps): JSX.Element {
  throw new Error("not implemented");
}
