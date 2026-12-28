// Stage UI: a design system of full-screen panels, few actions and quick
// navigation. Presenters own the state; the views only draw.
//
// CSS: import "@j13b/stage-ui/tokens.css", then "@j13b/stage-ui/base.css",
// then the CSS of the app.

export { rawControlsOf, type AllowedRawControl, type RawControlHit, type RawControlRule } from "./audit/raw_controls_of";
export { Button, type ButtonKind, type ButtonProps, type ButtonSize } from "./controls/button";
export { Chip } from "./controls/chip";
export { FieldRow, type FieldRowProps } from "./controls/field_row";
export { FormGroup } from "./controls/form_group";
export { List, ListRow } from "./controls/list_row";
export { type SelectOption, SelectRow } from "./controls/select_row";
export { rowsFor, TEXT_AREA_MAX_ROWS, TEXT_AREA_MIN_ROWS, TextArea, type TextAreaProps } from "./controls/text_area";
export { TextField } from "./controls/text_field";
export { TextInput, type TextInputKind, type TextInputProps } from "./controls/text_input";
export { ExternalLink, TextLink } from "./controls/text_link";
export { Tick } from "./controls/tick";
export { ValueRow } from "./controls/value_row";
export { DisclosurePresenter } from "./controls/disclosure_presenter";
export { Icon, type IconName } from "./controls/icon";
export type { MenuTrigger } from "./controls/menu_trigger";
export { type MenuItem, MoreMenu } from "./controls/more_menu";
export { PopoverMenu } from "./controls/popover_menu";
export { SearchField, type SearchFieldProps, type SearchFieldSize } from "./controls/search_field";
export { type SegOption, Segmented } from "./controls/segmented";
export { SkeletonRows } from "./controls/skeleton_rows";
// (design system 0.2.0) The gallery of the components, for an app page.
export { DesignGallery, type GalleryRelease } from "./gallery/design_gallery";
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
export type { StackHeader } from "./stack/stack_header";
export { StackPresenter, type StackPresenterConfig } from "./stack/stack_presenter";
export type { StackTransition } from "./stack/stack_transition";
export type { Toast } from "./stack/toast";
export { TOAST_MS, ToastPresenter } from "./stack/toast_presenter";
export type { CancelSchedule, Schedule } from "./time/schedule";
export { scheduleTimeout } from "./time/schedule_timeout";
