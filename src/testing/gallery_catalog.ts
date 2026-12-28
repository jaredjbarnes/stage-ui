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
  | "long_text";

export interface GalleryEntry {
  component: string;
  release: "0.2.0" | "0.3.0" | "0.4.0";
  states: readonly GalleryState[];
}

export const GALLERY_CATALOG: readonly GalleryEntry[] = [
  // ─── 0.2.0: the controls ───
  { component: "Button", release: "0.2.0", states: ["rest", "focus", "disabled", "busy", "long_text"] },
  { component: "TextLink", release: "0.2.0", states: ["rest", "focus"] },
  { component: "ExternalLink", release: "0.2.0", states: ["rest", "focus"] },
  { component: "FormGroup", release: "0.2.0", states: ["rest"] },
  { component: "FieldRow", release: "0.2.0", states: ["rest", "focus", "error"] },
  { component: "TextInput", release: "0.2.0", states: ["rest", "focus", "read_only", "disabled"] },
  { component: "TextField", release: "0.2.0", states: ["empty", "rest", "focus", "error", "disabled"] },
  {
    component: "TextArea",
    release: "0.2.0",
    states: ["empty", "rest", "focus", "error", "read_only", "long_text"],
  },
  { component: "SelectRow", release: "0.2.0", states: ["rest", "focus", "error", "disabled"] },
  { component: "Tick", release: "0.2.0", states: ["on", "off", "focus", "disabled"] },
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
  { component: "PanelStack", release: "0.2.0", states: ["rest"] },
];
