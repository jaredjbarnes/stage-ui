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

export const GALLERY_CATALOG: readonly GalleryEntry[] = [];
