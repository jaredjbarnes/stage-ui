// Stage UI: a design system of full-screen panels, few actions and quick
// navigation. Presenters own the state; the views only draw.
//
// CSS: import "@j13b/stage-ui/tokens.css", then "@j13b/stage-ui/base.css",
// then the CSS of the app.

export { rawControlsOf, type AllowedRawControl, type RawControlHit, type RawControlRule } from "./audit/raw_controls_of";
export { Button, type ButtonKind, type ButtonProps, type ButtonSize } from "./controls/button";
export { Chip } from "./controls/chip";
export { DATE_PLACEHOLDER, DateInput, type DateInputProps } from "./controls/date_input";
export { FieldRow, type FieldRowProps } from "./controls/field_row";
export { FormGroup, type FormGroupProps } from "./controls/form_group";
export { List, type ListProps, ListRow } from "./controls/list_row";
// (design system 0.3.0) New.
export { rovingIndexOf } from "./controls/roving_index_of";
export { type SwatchChoice, Swatches, type SwatchesProps } from "./controls/swatches";
export { type SelectOption, SelectRow, type SelectRowProps } from "./controls/select_row";
// (0.3.1) A control that stands alone: the frame, and the controls that were only parts of a row.
export {
  BareField,
  type BareFieldKind,
  type BareFieldProps,
  type BareFieldSize,
} from "./controls/bare_field";
export { SelectInput, type SelectInputProps } from "./controls/select_input";
export { TextAreaInput, type TextAreaInputProps } from "./controls/text_area_input";
export { CheckInput, type CheckInputProps } from "./controls/check_input";
export { rowsFor, TEXT_AREA_MAX_ROWS, TEXT_AREA_MIN_ROWS, TextArea, type TextAreaProps } from "./controls/text_area";
export { TextField } from "./controls/text_field";
export { TextInput, type TextInputKind, type TextInputProps } from "./controls/text_input";
export { ExternalLink, TextLink } from "./controls/text_link";
export { Tick } from "./controls/tick";
// (0.4.0) The toggles: a setting that works at once, a button that stays pressed, and a group.
export { Switch, type SwitchProps } from "./controls/switch";
export { SwitchInput, type SwitchInputProps } from "./controls/switch_input";
export { ToggleButton, type ToggleButtonProps } from "./controls/toggle_button";
export {
  type MultipleToggleGroupProps,
  type SingleToggleGroupProps,
  ToggleGroup,
  type ToggleGroupProps,
  type ToggleOption,
} from "./controls/toggle_group";
export { toggledValues } from "./controls/toggled_values";
// (0.4.0) The navigation row and the accordion, inside and outside a FormGroup.
export { NavRow, type NavRowProps } from "./controls/nav_row";
export { DisclosureRow, type DisclosureRowProps } from "./controls/disclosure_row";
export { DisclosureSection, type DisclosureSectionProps } from "./controls/disclosure_section";
export type { DisclosureSource, OneOpenSlot } from "./controls/disclosure_source";
export { OneOpenPresenter } from "./controls/one_open_presenter";
// (0.4.0, S9) Badge and EmptyState. (Tooltip is Button `tooltip`.)
export { Badge, type BadgeProps, type BadgeTone } from "./controls/badge";
export { BADGE_MAX, badgeTextOf } from "./controls/badge_text";
export { EmptyState, type EmptyStateAction, type EmptyStateProps } from "./controls/empty_state";
// (0.4.0, SAVE) The save state of an input, its mark, and an optional presenter.
export { SAVE_IDLE, SAVE_SETTLE_MS, type SaveState } from "./controls/save_state";
export { SaveMark, type SaveMarkProps } from "./controls/save_mark";
export { type ShownError, shownErrorOf } from "./controls/shown_error";
// (0.4.0, TIME) TimeInput and its clock helpers.
export { TimeInput, type TimeInputProps } from "./controls/time_input";
export { RangeInput, type RangeInputProps } from "./controls/range_input";
export {
  defaultRangeFormat,
  rangeDecimalsOf,
  rangeKeyValue,
  rangePercentOf,
  type RangeSpec,
  snapRangeValue,
} from "./controls/range_value";
export { type HourCycle, type IsoTime, MINUTES_IN_DAY } from "./clock/iso_time";
export { isoTimeOf, minutesOf } from "./clock/minutes_of";
export { formatTime } from "./clock/format_time";
export { parseTypedTime } from "./clock/parse_typed_time";
export { type TimeChoicesInput, timeChoicesOf } from "./clock/time_choices_of";
export {
  type ParsedTimeText,
  TIME_PLACEHOLDER_12,
  TIME_PLACEHOLDER_24,
  TIME_TEXT_WORDS,
  type TimeCommit,
  type TimeTextOutcome,
  type TimeTextRefusalReason,
} from "./clock/time_text";
export {
  DEFAULT_TIME_STEP,
  type TimeKey,
  type TimeKeyOutcome,
  type TimePickerConfig,
  TimePickerPresenter,
  type TimePickOutcome,
} from "./clock/time_picker_presenter";
export {
  type SaveStatusConfig,
  SaveStatusPresenter,
  type SaveWrite,
} from "./controls/save_status_presenter";
export { SaveGroup, type SaveGroupProps } from "./controls/save_group";
export { type ContainsNode, type FocusTarget, focusLeftGroup } from "./controls/focus_left_group";
export { type FocusScope, FocusScopeContext } from "./overlay/focus_scope_context";
export { ValueRow } from "./controls/value_row";
export { DisclosurePresenter } from "./controls/disclosure_presenter";
export { Icon, type IconName } from "./controls/icon";
export type { MenuTrigger } from "./controls/menu_trigger";
export { type MenuItem, MoreMenu } from "./controls/more_menu";
export { PopoverMenu } from "./controls/popover_menu";
export { SearchField, type SearchFieldProps, type SearchFieldSize } from "./controls/search_field";
export { type SegOption, Segmented } from "./controls/segmented";
export { SkeletonRows } from "./controls/skeleton_rows";
// (design system 0.2.0, DS-G) The overlay layer and the day of a date field.
export { addDays } from "./date/add_days";
export { addMonths } from "./date/add_months";
export { compareDays } from "./date/compare_days";
// (design system 0.3.0) The typed day and the year select.
export {
  DAY_TEXT_WORDS,
  type DayTextOutcome,
  type DayTextRefusalReason,
  type ParsedDayText,
  TYPED_DATE_PLACEHOLDER,
} from "./date/day_text";
export { formatDayNumeric } from "./date/format_day_numeric";
export { parseTypedDay } from "./date/parse_typed_day";
export { YEARS_AHEAD, YEARS_BACK, type YearChoicesInput, yearChoicesOf } from "./date/year_choices_of";
export {
  type DateKey,
  type DateKeyOutcome,
  type DatePickOutcome,
  type DatePickerConfig,
  DatePickerPresenter,
} from "./date/date_picker_presenter";
export { formatDay } from "./date/format_day";
export { formatDayLong } from "./date/format_day_long";
export { formatMonth } from "./date/format_month";
export { type DayParts, type IsoDay, type MonthRef, WEEK_START } from "./date/iso_day";
export { isoDayOf } from "./date/iso_day_of";
export { monthGridOf } from "./date/month_grid_of";
export { parseIsoDay } from "./date/parse_iso_day";
export { OverlayContext, useOverlayStack } from "./overlay/overlay_context";
export { type OverlayLayer, OverlayStack } from "./overlay/overlay_stack";
export {
  type Align,
  DEFAULT_PLACEMENT,
  type Placement,
  type PlacementInput,
  type PlacementResult,
  POPOVER_OFFSET,
  type Rect,
  type Side,
  type Size,
  type TextDirection,
  VIEWPORT_MARGIN,
} from "./overlay/placement";
export { placementOf } from "./overlay/placement_of";
export { Popover, type PopoverCloseReason, type PopoverFocus, type PopoverProps, type PopoverRole } from "./overlay/popover";
export { Portal, PORTAL_CLASS, type PortalProps } from "./overlay/portal";
// (design system 0.2.0) The gallery of the components, for an app page.
export { DesignGallery, type GalleryRelease } from "./gallery/design_gallery";
export { GalleryPresenter, type GalleryPresenterConfig } from "./gallery/gallery_presenter";
export { BrowserHistory } from "./nav/browser_history";
export type { HistoryPort, NavEntryState } from "./nav/history_port";
export { MemoryHistory } from "./nav/memory_history";
export { motionBetween } from "./nav/motion_between";
export type { NavMotion } from "./nav/nav_motion";
export { NavPresenter } from "./nav/nav_presenter";
export type { NavState } from "./nav/nav_state";
export type { RouteCodecPort } from "./nav/route_codec_port";
export { stackFor } from "./nav/stack_for";
export { DRAWN_DEPTH, drawnEntries } from "./stack/drawn_entries";
export { HeaderAwayPresenter } from "./stack/header_away_presenter";
export { PanelContext, type PanelInfo, usePanel } from "./stack/panel_context";
export type { PanelEntry } from "./stack/panel_entry";
export type { PanelFactory } from "./stack/panel_factory";
export type { PanelOptions } from "./stack/panel_options";
export type { PanelPresenter } from "./stack/panel_presenter";
export { PanelStack } from "./stack/panel_stack";
// (design system 0.3.0, STAGE-FOCUS) The replace focus rule.
export { type ReplaceFocus, replaceFocusOf, TEXT_FIELD_TYPES } from "./stack/replace_focus_of";
export type { StackHeader } from "./stack/stack_header";
export { StackPresenter, type StackPresenterConfig } from "./stack/stack_presenter";
export type { StackTransition } from "./stack/stack_transition";
export type { Toast } from "./stack/toast";
export { TOAST_MS, ToastPresenter } from "./stack/toast_presenter";
export type { CancelSchedule, Schedule } from "./time/schedule";
export { scheduleTimeout } from "./time/schedule_timeout";
export { localToday } from "./time/local_today";
export type { Today } from "./time/today";
// (0.4.0, review batch, RING) The sticky focus ring: install once at the app root.
export { type FocusRingDocument, RING_HOST_SELECTOR, type RingNode, ringHostOf, trackFocusRing } from "./focus/focus_ring_tracker";
// (0.5.0, NOTICE) Notices: the toast stack at the top right, a toast card, and a row of a list.
export { type NoticeTone, type NoticeUrgency } from "./notice/notice_tone";
export { NoticeToast, type NoticeToastProps } from "./notice/notice_toast";
export {
  type NoticeAnnouncement,
  type NoticeMore,
  NoticeStack,
  type NoticeStackProps,
} from "./notice/notice_stack";
export { NoticeRow, type NoticeRowProps } from "./notice/notice_row";
// (0.5.4, CONFIRM) A card of one question at an anchor: a title, a body, Cancel and a confirm.
export { ConfirmPopover, type ConfirmPopoverProps, type ConfirmTone } from "./overlay/confirm_popover";
