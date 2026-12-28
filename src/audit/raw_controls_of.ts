// (design system 0.2.0) The audit that keeps an app on the library. Pure: it reads the text of one
// source file. The squad and stage-ui both run it in a test over their own files, and each test
// prints every hit as "file:line rule".
//   raw_control      <input, <textarea, <select or <button written in the file.
//   inline_style     style={...} on one of those elements, or on a library control.
//   library_class    className with a library control class written by hand: btn, chip, fr, field,
//                    seg, lrow, list, group, tick (an app composes components, it never copies their
//                    markup).
// The caller decides where the rules apply (stage-ui: files outside src/controls; the squad: every
// file under src/window) and passes an allow-list of { file, reason } (the hits of a listed file
// are not reported). A JSX comment or a string that contains "<button" is not a hit.
export type RawControlRule = "raw_control" | "inline_style" | "library_class";

export interface RawControlHit {
  line: number;
  rule: RawControlRule;
  // The text of the line, trimmed, for the message.
  text: string;
}

export interface AllowedRawControl {
  file: string;
  reason: string;
}

export function rawControlsOf(_source: string): RawControlHit[] {
  throw new Error("not implemented");
}
