import type { SaveMarkProps } from "./save_mark";
import { SaveOverlay } from "./save_overlay";

// (0.4.0, review C-UI040-R4) The save overlay with no voice: the same span.smark, sveil, sword, sdot
// and serr as SaveMark (one shared internal part), and no span.sr live region. SaveGroup renders it
// as the last child of .sbody, because its head words already say "Saving", "Saved" and "Not saved".
// A row never uses it: a row speaks its progress through SaveMark.
export function QuietSaveMark({ save }: SaveMarkProps): JSX.Element {
  return <SaveOverlay save={save} />;
}
