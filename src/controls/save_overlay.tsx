import { useSignalValue } from "@j13b/react-state";
import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Icon } from "./icon";
import { SaveOverlayPresenter, type SaveOverlayStep } from "./save_overlay_presenter";
import type { SaveState } from "./save_state";

// (0.4.0, SAVE rev 9, review C-UI040-R4) The one internal part of SaveMark and QuietSaveMark: the
// span.smark with sveil, sword, sdot and serr, driven by a SaveOverlayPresenter. `voice` is the
// live region of SaveMark (QuietSaveMark gives none), so the markup of the two cannot drift.
// Not exported from the package.
// (rev 10, Jared: "first place the dot where the other will appear, second have the saving go right
// a little bit before animating back and have the text disappear into the dot like the success
// does"; "the circle on the overlay lines up with the circle after it fades away") FAILED mirrors
// SAVED, 1100 ms, the same easings. css/base.css takes the rules of save-states-mock.html rev 10:
//   MARKUP: span.serr holds <Icon name="alert" size={16} /> (was 18): the same icon and size as the
//     ErrorTip disc that stays.
//   .smark .serr { left: var(--lx); top: var(--ey, 50%); width 22px; height 22px; margin-top -11px;
//     color: var(--bad); transform: scale(0); z-index: 1 }: the box of the disc (22 px at the
//     content start of the row). --ey is 50%; a TextArea (.fr.stack) sets --ey to the centre line of
//     its .fhead, where its disc is.
//   .smark.bad .sveil: sm-out 240ms ease-in 860ms.
//   .smark.bad .sword: sw-back 560ms linear: it moves RIGHT 34 px (0-300 ms, ease-out
//     cubic-bezier(0.2,0.8,0.2,1)) so the dot never covers it, then back LEFT to
//     translateX(calc(-100% + 11px)) (300-560 ms, the ease-in of sw-into
//     cubic-bezier(0.55,0,0.75,0)), and fades from 92%.
//   .smark.bad .serr: err-life 860ms linear, then sm-out 240ms ease-in 860ms. err-life scales the
//     disc circle: 0 -> 1 (the disc size, at 21%) -> 1 (to 54%) -> 1.85 (65%) -> 1.65 (72%..86%)
//     -> 1 (100%). (The 0.36, 1.12 and 1 of the 22 px green dot.)
//   .smark.bad .serr svg path: stroke-dasharray 20, bang-draw 860ms: hidden to 62%, drawn 64-80%,
//     then stays (the "!" of the disc).
//   .fr > .ftip.from-save, div.bare > .ftip.from-save: tip-hand 1ms linear 860ms both (opacity 0
//     to 1, no scale): the disc is under the overlay, in the same place and size, before the
//     overlay fades. So the hand-off has no jump.
//   REMOVED: sw-hit, err-hit and tip-in. Reduced motion: .bad .sword rm-word-out 860ms; .bad .serr
//     rm-err (a fade in at scale 1) then sm-out 240ms at 860ms; the path drawn at once.
//   (rev 10b, Jared: "Sometimes the checkbox doesn't show up") The check and the "!" show in EVERY
//   container. REMOVE the rule "div.bare .smark .sdot svg, .sgroup .sbody > .smark .sdot svg
//   { display: none }" (base.css, "The icons show only in a row"); no rule may hide .sdot svg or
//   .serr svg. A replay needs no key on .sdot or .serr: an outcome shows only after the entry of
//   "Saving" ended (SaveOverlayPresenter), so a styled busy frame always lies between two outcomes,
//   and the check and "!" animations start again from none.
//   Containers: FieldRow, SelectRow, BareField, Tick and Switch put the disc first, at --lx, so the
//   circles meet. SaveGroup has no disc in its body (the head says "Not saved"): its quiet overlay
//   plays the same step at --lx and fades with no hand-off.
//   (D32, BUG-E02) A bare Tick or Switch frame has 7 px padding (D31), so its overlay uses
//   --lx: 7px and --dx: 7px: the failed disc lands on the ErrorTip disc (no jump) and the saved dot
//   sits on the control box. The frame (36 or 54 px wide) has no room for a word, so in it
//   .sword is display none: the saving step is the veil and the lock; the voice (QuietSaveMark)
//   still says "Saving", "Saved" and "Not saved". css/base.css:
//     div.bare:has(> .tk) span.smark, div.bare:has(> .sw) span.smark { --lx: 7px; --dx: 7px }
//     div.bare:has(> .tk) span.smark .sword, div.bare:has(> .sw) span.smark .sword { display: none }
//   (C-UI040-07) The type selector "span" is necessary: :has(> .tk) weighs as one class, so
//   div.bare:has(> .tk) .smark is (0,3,1), the same as div.bare.sm .smark. span.smark makes it
//   (0,3,2), so it wins by weight, not by its place in the file.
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

  // (D33, TO BUILD) StrictMode kills this presenter: make it with useOwnedPresenter
  // (use_owned_presenter.ts) and remove this effect and the useState or useMemo.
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
        <Icon name="alert" size={16} />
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
