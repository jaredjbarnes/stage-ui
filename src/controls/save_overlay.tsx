import { useSignalValue } from "@j13b/react-state";
import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Icon } from "./icon";
import { SaveOverlayPresenter, type SaveOverlayStep } from "./save_overlay_presenter";
import type { SaveState } from "./save_state";

// (0.4.0, SAVE rev 9, review C-UI040-R4) The one internal part of SaveMark and QuietSaveMark: the
// span.smark with sveil, sword, sdot and serr, driven by a SaveOverlayPresenter. `voice` is the
// live region of SaveMark (QuietSaveMark gives none), so the markup of the two cannot drift.
// Not exported from the package.
export interface SaveOverlayProps {
  save: SaveState;
  voice?: ReactNode;
}

export function SaveOverlay({ save, voice }: SaveOverlayProps): JSX.Element {
  const [overlay] = useState(() => new SaveOverlayPresenter());
  const step = useSignalValue(overlay.stepBroadcast);
  // (S-C01) The number of the entry: the key of span.sword, so each entry is a new element and its
  // entry animation always plays.
  const entry = useSignalValue(overlay.entryBroadcast);
  const word = useRef<HTMLSpanElement>(null);

  useEffect(() => () => overlay.dispose(), [overlay]);
  // The step follows the save state. A layout effect: the new step draws before the paint.
  useLayoutEffect(() => {
    overlay.handleSave(save);
  }, [overlay, save]);
  // The entry of "Saving" ends at its animationend. With no running animation (none, or no CSS at
  // all), no animationend comes: the view ends the entry at once, so an outcome never waits.
  useLayoutEffect(() => {
    if (step === "busy" && !hasAnimation(word.current)) overlay.handleEnterEnd();
  }, [overlay, step, entry]);

  return (
    <span className={`smark${STEP_CLASS[step]}`}>
      <span className="sveil" />
      <span
        key={entry}
        ref={word}
        className="sword"
        aria-hidden="true"
        onAnimationEnd={(event) => {
          if (step === "busy" && ENTRY_ANIMATIONS.has(event.animationName)) overlay.handleEnterEnd();
        }}
      >
        Saving
      </span>
      <span className="sdot" aria-hidden="true">
        <Icon name="check" size={14} />
      </span>
      <span className="serr" aria-hidden="true">
        <Icon name="alert" size={18} />
      </span>
      {voice}
    </span>
  );
}

const STEP_CLASS: Readonly<Record<SaveOverlayStep, string>> = {
  idle: "",
  busy: " busy",
  done: " done",
  bad: " bad",
};

// The entry animations of the word: the full one, and the fade of reduced motion.
const ENTRY_ANIMATIONS: ReadonlySet<string> = new Set(["sw-enter", "rm-fade-in"]);

// Whether the word runs an entry animation now. No window, no computed style or "none": no.
function hasAnimation(element: HTMLElement | null): boolean {
  const view = element?.ownerDocument.defaultView;

  if (element == null || view == null) return false;
  const names = view.getComputedStyle(element).animationName;

  return names !== "" && names.split(",").some((name) => ENTRY_ANIMATIONS.has(name.trim()));
}
