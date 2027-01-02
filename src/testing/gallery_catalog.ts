// (design system 0.2.0) The catalog of the gallery: each exported component with the states that the
// gallery draws. gallery/ (a vite page: `npm run gallery`, never in dist) renders it, and a test
// checks that each component export of src/index.ts has an entry (a new control with no gallery
// entry fails the test). The focus state uses data-ring="on", so it shows with no keyboard.
export type GalleryState =
  | "rest"
  | "hover"
  | "focus"
  | "error"
  | "disabled"
  | "read_only"
  | "busy"
  | "on"
  | "off"
  | "empty"
  | "long_text"
  // (DS-G) An overlay drawn open: the InfoTip, the DateInput calendar, the Popover.
  | "open";

// (design system 0.3.0) `sample`: the key of the entry in GALLERY_SAMPLES and the React key in
// DesignGallery. Absent: `component`. A second entry of one component (a 0.3.0 variant of a 0.2.0
// control) has its own sample key, so two entries never share a key. The heading shows `component`
// and then `sample` when it is given.
export interface GalleryEntry {
  component: string;
  sample?: string;
  release: "0.2.0" | "0.3.0" | "0.3.1" | "0.4.0" | "0.5.0" | "0.5.4";
  states: readonly GalleryState[];
}

export const GALLERY_CATALOG: readonly GalleryEntry[] = [
  // ─── 0.2.0: the controls ───
  { component: "Button", release: "0.2.0", states: ["rest", "focus", "disabled", "busy", "long_text"] },
  { component: "TextLink", release: "0.2.0", states: ["rest", "focus"] },
  { component: "ExternalLink", release: "0.2.0", states: ["rest", "focus"] },
  { component: "FormGroup", release: "0.2.0", states: ["rest"] },
  // (DS-G) The row with a description (the info icon), open shows its popover, disabled dims the label.
  { component: "FieldRow", release: "0.2.0", states: ["rest", "focus", "error", "disabled", "open"] },
  { component: "TextInput", release: "0.2.0", states: ["rest", "focus", "read_only", "disabled"] },
  { component: "TextField", release: "0.2.0", states: ["empty", "rest", "focus", "error", "disabled"] },
  {
    component: "TextArea",
    release: "0.2.0",
    states: ["empty", "rest", "focus", "error", "read_only", "long_text"],
  },
  { component: "SelectRow", release: "0.2.0", states: ["rest", "focus", "error", "disabled"] },
  // (0.3.1) Controls that stand alone: BareField holds each control with a hidden label. Samples:
  // "Filter by agent" (SelectInput, sm), "New goal title" (TextInput), "Notes" (TextAreaInput),
  // "Due" (DateInput), "Color" (Swatches), "Done" (CheckInput).
  { component: "BareField", release: "0.3.1", states: ["rest", "focus", "error", "disabled"] },
  { component: "SelectInput", release: "0.3.1", states: ["rest", "focus", "error", "disabled"] },
  { component: "TextAreaInput", release: "0.3.1", states: ["empty", "rest", "focus", "error"] },
  { component: "CheckInput", release: "0.3.1", states: ["on", "off", "focus", "disabled"] },
  // (DS-G) The calendar popover. A fixed Today (2026-12-27) and value, so the gallery never moves.
  { component: "DateInput", release: "0.2.0", states: ["empty", "rest", "focus", "open", "error", "disabled"] },
  { component: "Tick", release: "0.2.0", states: ["on", "off", "focus", "disabled"] },
  { component: "Switch", release: "0.4.0", states: ["on", "off", "focus", "disabled"] },
  { component: "SwitchInput", release: "0.4.0", states: ["on", "off", "focus", "disabled"] },
  { component: "ToggleButton", release: "0.4.0", states: ["on", "off", "focus", "disabled"] },
  { component: "ToggleGroup", release: "0.4.0", states: ["rest", "on", "focus", "disabled"] },
  { component: "NavRow", release: "0.4.0", states: ["rest", "focus", "disabled", "long_text"] },
  { component: "DisclosureRow", release: "0.4.0", states: ["rest", "open", "focus", "error"] },
  { component: "DisclosureSection", release: "0.4.0", states: ["rest", "open", "focus", "error"] },
  { component: "Badge", release: "0.4.0", states: ["rest", "on", "long_text"] },
  { component: "EmptyState", release: "0.4.0", states: ["rest", "empty"] },
  { component: "SaveMark", release: "0.4.0", states: ["rest", "busy", "on", "error"] },
  { component: "SaveGroup", release: "0.4.0", states: ["rest", "busy", "on", "error"] },
  // (RANGE) In a FieldRow and as BareField md, sm and xs.
  { component: "RangeInput", release: "0.4.0", states: ["rest", "focus", "busy", "error", "disabled"] },
  { component: "TimeInput", release: "0.4.0", states: ["rest", "focus", "open", "error", "disabled"] },
  { component: "Chip", release: "0.2.0", states: ["on", "off", "focus", "disabled"] },
  { component: "Segmented", release: "0.2.0", states: ["rest", "focus"] },
  { component: "List", release: "0.2.0", states: ["rest"] },
  { component: "ListRow", release: "0.2.0", states: ["rest", "focus", "disabled", "long_text"] },
  { component: "ValueRow", release: "0.2.0", states: ["rest"] },
  { component: "SearchField", release: "0.2.0", states: ["empty", "rest", "focus", "on"] },
  // ─── Older parts of the library ───
  { component: "Icon", release: "0.2.0", states: ["rest"] },
  { component: "MoreMenu", release: "0.2.0", states: ["rest"] },
  { component: "PopoverMenu", release: "0.2.0", states: ["rest"] },
  { component: "SkeletonRows", release: "0.2.0", states: ["rest"] },
  // (DS-G) The overlay layer: a Popover near the bottom edge of its sample box shows the flip.
  { component: "Popover", release: "0.2.0", states: ["open"] },
  { component: "Portal", release: "0.2.0", states: ["rest"] },
  { component: "PanelStack", release: "0.2.0", states: ["rest"] },
  // ─── 0.3.0 ───
  { component: "Swatches", release: "0.3.0", states: ["rest", "focus", "error", "disabled"] },
  // The typed day: an empty field, a value, a refused text with its row error, the open calendar
  // with the year select. A fixed Today (2026-12-27).
  { component: "DateInput", sample: "DateInput typed", release: "0.3.0", states: ["empty", "rest", "error", "open"] },
  { component: "List", sample: "List with title", release: "0.3.0", states: ["rest"] },
  { component: "FormGroup", sample: "FormGroup error", release: "0.3.0", states: ["rest", "error"] },
  // ─── 0.5.0: notices ───
  // (NOTICE) The four tones: info, attention (Needs you), alert and reminder.
  { component: "NoticeStack", release: "0.5.0", states: ["rest", "empty"] },
  { component: "NoticeToast", release: "0.5.0", states: ["rest", "focus", "long_text"] },
  { component: "NoticeRow", release: "0.5.0", states: ["rest", "on", "focus", "long_text"] },
  // ─── 0.5.4: the confirm card ───
  // (CONFIRM) A button opens the card below it: tone warn, and tone neutral with a long body.
  { component: "ConfirmPopover", release: "0.5.4", states: ["open", "long_text"] },
];
