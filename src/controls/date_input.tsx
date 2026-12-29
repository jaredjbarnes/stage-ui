import { useSignalValue } from "@j13b/react-state";
import { type ChangeEvent, type KeyboardEvent, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { type DateKey, DatePickerPresenter } from "../date/date_picker_presenter";
import { formatDay } from "../date/format_day";
import { formatDayLong } from "../date/format_day_long";
import { formatMonth } from "../date/format_month";
import { type IsoDay, WEEK_START } from "../date/iso_day";
import { type DayTextOutcome, TYPED_DATE_PLACEHOLDER } from "../date/day_text";
import { monthGridOf } from "../date/month_grid_of";
import { MONTH_NAMES, WEEKDAY_NAMES } from "../date/day_words";
import { yearChoicesOf } from "../date/year_choices_of";
import { Popover } from "../overlay/popover";
import { localToday } from "../time/local_today";
import type { Today } from "../time/today";
import { Button } from "./button";
import { type BusyLock, busyLockOf } from "./busy_lock";
import { useFieldState } from "./field_context";
import { Icon } from "./icon";

// (0.3.1) Also in a BareField: the frame names it (label for) and gives disabled and invalid; the
// CSS of `.bare .dval` aligns it left. The control does not change.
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
//     (DS-G ruling 1) The STATE is on the gridcell <td>: aria-selected (true on the value, false on
//     the others), aria-current "date" (today), aria-disabled true (outside min..max). aria-selected
//     is not allowed on a button, and one element holds all three. The <button> inside holds the
//     roving tabindex (only `focused` has 0, the others -1), the focus, the aria-label and the
//     click. It has no disabled attribute: a move never lands outside min..max, and a click there
//     is refused by handlePick.
//     Looks: the value has the --p fill; today a ring of --line2; another month --faint; a day
//     outside min..max --faint, no hover;
//   - a footer, only when `clearable`: Button ghost sm "Clear" (onChange(null), close).
// Act: a click on the button opens (handleOpen(value)); a click on a day or Enter/Space on the
// focused day picks it: onChange(day), the calendar closes, the focus goes back to the button. The
// keys of DatePickerPresenter.handleKey move the focus. Escape closes, the focus goes back to the
// button. A click outside closes with no pick.
// The presenter: DateInput makes its own DatePickerPresenter from today, min and max, and disposes
// it on unmount.
//
// (0.4.0, YEAR, Jared 2026-12-29: "the chevron on the year picker within the month is too jammed")
// Cause: select.cal-year keeps the NATIVE chevron with padding 0 6px, so the OS arrow sits on the
// year text and on the edge. CHANGE: the select stays (same class, same events), wrapped:
//   <span class="cal-yearbox"><select class="cal-year" aria-label="Year">…</select>
//     <Icon name="down" size={14} /></span>
// CSS on the control scale, as the BareField xs select: appearance none; height var(--h-xs);
// radius var(--ctl-r-xs); padding 0 calc(20px + var(--ctl-px-xs)) 0 var(--ctl-px-xs) (the gap 6,
// the chevron 14, then the side padding); the svg is absolute at right var(--ctl-px-xs), centered,
// --faint, pointer-events none. Font, border and fill do not change.
// (design system 0.3.0) Two additions. A 0.2.0 call draws as before, plus the year select.
//
// 1. The year select (always). The calendar header becomes:
//      Button "Previous month" | <span class="cal-title" aria-live="polite">{month name}
//        <span class="sr"> {year}</span></span> |
//    (Rev 1b, CHANGE) The live title says the year too: its text is formatMonth(month)
//    ("January 2027"), as in 0.2.0, but only the month name shows (the select shows the year).
//      <select class="cal-year" aria-label="Year"> | Button "Next month"
//    The options are yearChoicesOf({ today, min, max, focused }), the selected one is the year of
//    `month`. A change calls picker.handleYear(year). The focus stays on the select (focusIsOurs =
//    false, as the month buttons do). The grid aria-label stays formatMonth(month) ("December
//    2026"), so the grid name has the year.
//
// 2. Typed entry (opt in: `typed`). For a day that a person knows (a birth date): typing is quicker
//    than 40 years of month steps.
//    Draw (typed): <input id={id} class="dval-in" type="text" inputMode="numeric"
//      value={picker.text} placeholder={placeholder ?? TYPED_DATE_PLACEHOLDER}
//      autoComplete={autoComplete ?? "off"} aria-describedby={describedBy}
//      aria-invalid from the row, disabled from the row, spellCheck false>
//    then <button type="button" class="dcal ring-in" aria-label="Choose a date"
//      aria-haspopup="dialog" aria-expanded aria-controls={calendarId} disabled from the row> with
//      Icon "calendar". The <label for={id}> of FieldRow names the input. The Popover anchors to
//      the calendar button; a pick or Escape gives the focus back to the calendar button.
//    The text: DatePickerPresenter owns it (picker.text). handleValue(value) runs on mount and when
//    the value prop changes. Each keystroke calls handleType(text) (no onChange while the person
//    types). Enter (preventDefault) or blur of the input calls handleCommit(value, clearable) and
//    gives the outcome to onTyped; "day" also calls onChange(day), "cleared" calls onChange(null).
//    (Rev 1b, BUG-04) handleCommit gives a DayCommit. "untouched" (no keystroke since the last
//    commit, pick or value) calls NEITHER onTyped NOR onChange. So a Tab through the field changes
//    nothing, and Enter then Tab commits one time.
//    (Rev 1b, BUG-03) A calendar pick in a typed field: handlePick sets the text to the picked day;
//    DateInput gives onTyped({ kind: "day", day }), then onChange(day). So a pick clears an old
//    refusal and its text, also when the picked day equals the value. Not typed: onChange only.
//    Not typed: the 0.2.0 button markup, and `onTyped` and `autoComplete` are not used.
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
  typed?: boolean;
  onTyped?: (outcome: DayTextOutcome) => void;
  autoComplete?: string;
}

export const DATE_PLACEHOLDER = "Choose a day";

const CALENDAR_PLACEMENT = { side: "bottom", align: "end" } as const;

const DATE_KEYS: ReadonlySet<string> = new Set<DateKey>([
  "ArrowLeft",
  "ArrowRight",
  "ArrowUp",
  "ArrowDown",
  "PageUp",
  "PageDown",
  "Home",
  "End",
  "Enter",
  " ",
]);

function isDateKey(key: string): key is DateKey {
  return DATE_KEYS.has(key);
}

// (review part d, BUG-D01, CHANGE) The calendar is part of the lock (D25): a day pick, the clear
// action and the calendar keys go through lock.change and lock.key, as the box does.
export function DateInput({
  id,
  describedBy,
  value,
  placeholder,
  min,
  max,
  clearable = false,
  today = localToday,
  onChange,
  typed = false,
  onTyped,
  autoComplete = "off",
}: DateInputProps): JSX.Element {
  const row = useFieldState();
  // (D25) While the row saves: no typing, no calendar and no change.
  const lock = busyLockOf(row.busy === true);
  // The element that the calendar anchors to and gives the focus back to: the field button, or the
  // calendar button of a typed field.
  const anchor = useRef<HTMLButtonElement>(null);
  const picker = usePicker(anchor, today, min, max);
  const open = useSignalValue(picker.open);
  const text = useSignalValue(picker.text);
  const calendarId = `${id}-cal`;

  // (0.3.0) The text follows the value prop, and drops a text that was not committed.
  useLayoutEffect(() => {
    picker.handleValue(value);
  }, [picker, value]);

  const commit = () => {
    const outcome = picker.handleCommit(value, clearable);

    // (rev 1b) No edit since the last commit, pick or value: no callback.
    if (outcome.kind === "untouched") return;
    onTyped?.(outcome);
    if (outcome.kind === "day") onChange(outcome.day);
    else if (outcome.kind === "cleared") onChange(null);
  };
  const toggle = lock.change(() => (open ? picker.handleClose() : picker.handleOpen(value)));

  return (
    <>
      {typed ? (
        <>
          <input
            id={id}
            className="dval-in"
            type="text"
            inputMode="numeric"
            value={text}
            placeholder={placeholder ?? TYPED_DATE_PLACEHOLDER}
            autoComplete={autoComplete}
            aria-describedby={describedBy}
            aria-invalid={row.invalid ? true : undefined}
            disabled={row.disabled}
            spellCheck={false}
            {...lock.marks}
            onPointerDown={lock.pointer()}
            onChange={lock.change((event: ChangeEvent<HTMLInputElement>) => picker.handleType(event.target.value))}
            onKeyDown={lock.key((event) => {
              if (event.key !== "Enter") return;
              event.preventDefault();
              commit();
            })}
            onBlur={commit}
          />
          <button
            ref={anchor}
            type="button"
            className="dcal ring-in"
            aria-label="Choose a date"
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-controls={calendarId}
            disabled={row.disabled}
            {...lock.marks}
            onKeyDown={lock.key()}
            onPointerDown={lock.pointer()}
            onClick={toggle}
          >
            <Icon name="calendar" size={18} />
          </button>
        </>
      ) : (
        <button
          ref={anchor}
          type="button"
          id={id}
          // The empty field shows the placeholder in --faint.
          className={`dval${value == null ? " faint" : ""}`}
          disabled={row.disabled}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls={calendarId}
          aria-describedby={describedBy}
          aria-invalid={row.invalid ? true : undefined}
          {...lock.marks}
          onKeyDown={lock.key()}
          onPointerDown={lock.pointer()}
          onClick={toggle}
        >
          {value != null ? formatDay(value) : (placeholder ?? DATE_PLACEHOLDER)}
          <Icon name="calendar" size={18} />
        </button>
      )}
      <Popover
        anchor={anchor}
        open={open}
        onClose={() => picker.handleClose()}
        role="dialog"
        label="Choose a date"
        id={calendarId}
        placement={CALENDAR_PLACEMENT}
        focus="none"
        className="cal"
      >
        <Calendar
          picker={picker}
          value={value}
          clearable={clearable}
          min={min}
          max={max}
          lock={lock}
          onPick={lock.change((day: IsoDay) => {
            if (picker.handlePick(day).kind !== "picked") return;
            // (rev 1b) A typed field: the pick clears an old refusal, then gives the day.
            if (typed) onTyped?.({ kind: "day", day });
            onChange(day);
          })}
          onClear={lock.change(() => {
            picker.handleClose();
            onChange(null);
          })}
        />
      </Popover>
    </>
  );
}

// The presenter of one DateInput. A new min, max or text direction makes a new one, and the old one
// is disposed. `today` is read through a ref: an app that gives a new Today function on each draw
// must not lose the open calendar.
function usePicker(
  field: { current: HTMLElement | null },
  today: Today,
  min: IsoDay | undefined,
  max: IsoDay | undefined
): DatePickerPresenter {
  const latestToday = useRef(today);
  const [direction, setDirection] = useState<"ltr" | "rtl">("ltr");

  latestToday.current = today;
  // The direction is known only after the field is in the page.
  useLayoutEffect(() => {
    setDirection(directionOf(field.current));
  }, [field]);
  const picker = useMemo(
    () => new DatePickerPresenter({ today: () => latestToday.current(), min, max, direction }),
    [min, max, direction]
  );

  // (D33, TO BUILD) StrictMode kills this presenter: make it with useOwnedPresenter
  // (use_owned_presenter.ts) and remove this effect and the useState or useMemo.
  useEffect(() => () => picker.dispose(), [picker]);

  return picker;
}

function directionOf(element: HTMLElement | null): "ltr" | "rtl" {
  const view = element?.ownerDocument.defaultView;

  return element != null && view?.getComputedStyle(element).direction === "rtl" ? "rtl" : "ltr";
}

interface CalendarProps {
  picker: DatePickerPresenter;
  value: IsoDay | null;
  clearable: boolean;
  min?: IsoDay;
  max?: IsoDay;
  // (D29) The lock of the row: the calendar keys go through it.
  lock: BusyLock;
  onPick: (day: IsoDay) => void;
  onClear: () => void;
}

// The open calendar: the month header, the weekday heads, the 6-week grid and the Clear footer.
function Calendar({ picker, value, clearable, min, max, lock, onPick, onClear }: CalendarProps): JSX.Element {
  const month = useSignalValue(picker.month);
  const focused = useSignalValue(picker.focused);
  const years = yearChoicesOf({ today: picker.today, min, max, focused });
  const grid = useRef<HTMLTableElement>(null);
  // The focus follows the focused day while the focus is in the grid, and on the first draw.
  const focusIsOurs = useRef(true);

  useLayoutEffect(() => {
    if (!focusIsOurs.current) return;
    grid.current?.querySelector<HTMLButtonElement>(`button[data-day="${focused}"]`)?.focus();
  }, [focused]);

  const onKey = (event: KeyboardEvent<HTMLTableElement>) => {
    if (!isDateKey(event.key)) return;
    event.preventDefault();
    focusIsOurs.current = true;
    const outcome = picker.handleKey(event.key);

    if (outcome.kind === "picked") onPick(outcome.day);
  };

  return (
    <>
      <div className="cal-head">
        <Button
          label="Previous month"
          kind="ghost"
          size="sm"
          icon="back"
          iconOnly
          onClick={() => {
            focusIsOurs.current = false;
            picker.handleMonth(-1);
          }}
        />
        <span className="cal-title" aria-live="polite">
          {MONTH_NAMES[month.month - 1]}
          {/* (rev 1b) The live title says the year; the select shows it. */}
          <span className="sr"> {month.year}</span>
        </span>
        {/* (0.3.0) The year: the focus stays here after a change, as on the month buttons. */}
        {/* (0.4.0, YEAR) Our own chevron, with room: the native arrow sat on the year text. */}
        <span className="cal-yearbox">
          <select
            className="cal-year"
            aria-label="Year"
            value={month.year}
            onChange={(event) => {
              focusIsOurs.current = false;
              picker.handleYear(Number(event.target.value));
            }}
          >
            {years.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
          <Icon name="down" size={14} />
        </span>
        <Button
          label="Next month"
          kind="ghost"
          size="sm"
          icon="forward"
          iconOnly
          onClick={() => {
            focusIsOurs.current = false;
            picker.handleMonth(1);
          }}
        />
      </div>
      <table ref={grid} role="grid" aria-label={formatMonth(month)} onKeyDown={lock.key(onKey)}>
        <thead>
          <tr>
            {WEEKDAY_NAMES.map((_, index) => {
              const name = WEEKDAY_NAMES[(index + WEEK_START) % 7] ?? "";

              return (
                <th key={name} scope="col">
                  <abbr title={name}>{name.slice(0, 1)}</abbr>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {monthGridOf(month, WEEK_START).map((week) => (
            <tr key={week[0]}>
              {week.map((day) => {
                const isAllowed = picker.isAllowed(day);
                const isOtherMonth = Number(day.slice(5, 7)) !== month.month;

                return (
                  <td
                    key={day}
                    role="gridcell"
                    aria-selected={day === value}
                    aria-current={day === picker.today ? "date" : undefined}
                    aria-disabled={isAllowed ? undefined : true}
                    className={isOtherMonth ? "other" : undefined}
                  >
                    <button
                      type="button"
                      data-day={day}
                      tabIndex={day === focused ? 0 : -1}
                      aria-label={formatDayLong(day)}
                      onClick={() => onPick(day)}
                    >
                      {Number(day.slice(8, 10))}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      {clearable ? (
        <div className="cal-foot">
          <Button label="Clear" kind="ghost" size="sm" onClick={onClear} />
        </div>
      ) : null}
    </>
  );
}
