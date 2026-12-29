import { useSignalValue } from "@j13b/react-state";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Icon } from "./icon";
import { SaveOverlayPresenter, type SaveOverlayStep } from "./save_overlay_presenter";
import type { SaveState } from "./save_state";

// (0.4.0, SAVE rev 8) Jared 2026-12-29: "I don't think we should make feedback in the layout, but
// maybe as an over lay … none of these overlays will have pointer events" and "fade in the overlay
// of saving and then have a cool little animation when it is successful or errors and fades a way,
// then the error still goes permanantly on the error of the left of the label … until its cleared".
//
// The mark is an OVERLAY. It takes NO layout space and NO pointer events:
//   <span class="smark[ busy| done| bad]">   position absolute; inset 0; pointer-events none;
//                                            border-radius inherit; overflow hidden; z-index 1
//     <span class="sbar" aria-hidden="true" />      the bottom edge (2 px)
//     <span class="sfill" aria-hidden="true" />     the whole box (a tint, and an inset ring for bad)
//     <span class="sicon" aria-hidden="true">{check | alert, 14 px}</span>   in the right padding,
//                                                   right 2px, centered
//     <span class="sr" aria-live="polite">{"" | "Saving" | "Saved" | `Not saved: ${reason}`}</span>
//   </span>
// The icon shows only in a ROW (right 3px, in the 18 px padding). A bare frame is compact and a
// SaveGroup shows its state in its head, so CSS hides .sicon there (the element stays).
// Dark is the tuned theme: the success glow peaks at 16% var(--ok); the failure tint is 12% var(--bad).
// The container (FieldRow, BareField, SelectRow, TextArea, Tick, Switch, ToggleGroup) draws it as
// its LAST child and is position relative. The element stays the same across states (no key
// change), so a class change starts the animation of the new state one time.
//
// (rev 9, Jared's storyboard; review part b BUG-04: build it, 0.4.0 must not export a throw)
// Markup (the same element in each step; the class is the step of SaveOverlayPresenter):
//   <span class="smark[ busy| done| bad]">
//     <span class="sveil" />                                    the blur veil
//     <span class="sword" aria-hidden="true">Saving</span>      onAnimationEnd -> handleEnterEnd
//                                                               (only for the entry animation)
//     <span class="sdot" aria-hidden="true"><Icon check 14 /></span>    the green dot, right
//     <span class="serr" aria-hidden="true"><Icon alert 18 /></span>    the error mark, left
//     <span class="sr" aria-live="polite">{"" | "Saving" | "Saved" | `Not saved: ${reason}`}</span>
//   </span>
// The live words follow the SAVE STATE at once (not the step), so a screen reader hears the truth.
// (review C-UI040-R4, CHANGE: one voice for each fact) The span.sr live words say PROGRESS only:
// idle "", saving "Saving", saved "Saved", failed "". A failed save is said once, by the error place
// (the live `${id}-error` span of FieldLabel or BareField, which holds shownErrorOf(...).text).
// SaveGroup says the state in its head words, so it renders QuietSaveMark (quiet_save_mark.tsx):
// the same span.smark and parts, with no live span. Both share one internal part, so the markup
// cannot drift.
// The ErrorTip of a failed save appears with the class from-save (it fades in after the overlay).
// Each container (FieldRow, BareField, SelectRow, TextArea, Tick, Switch, ToggleGroup) renders
// <SaveMark save={save} /> as its LAST child when `save` is given, and its ErrorTip from
// shownErrorOf(error, save). A SaveGroup renders ONE SaveMark over its rows (.sbody), not the head.
// CSS: css/base.css takes the rev 9 block of save-states-mock.html (timeline in architect notes rev 9).
// The overlay root never animates its own opacity (the blur would see nothing); each part fades.
// The rev 8 look below is REPLACED by rev 9.
// ON HOLD (2026-12-29, Jared: "I want the overlay, just not the one you buit"): the structure
// stays (absolute, inset 0, pointer-events none, the classes busy, done, bad, the lifecycle, the
// error that stays on the disc). The LOOK below (sweep, glow, pop, ring, nudge, the timings) is
// rejected and waits for Jared's description. Do not build the look; build the structure only.
// LIFECYCLE (all in css/base.css; the numbers live only there and here, never in a test):
//   busy  smark-in 160ms ease-out (opacity 0 -> 1, after a 120ms delay, so a fast save shows no
//         flash) + the bar: a light segment, 30% wide, sweeps left to right, smark-sweep 1100ms
//         linear infinite, var(--muted) at 0.7.
//   done  650ms, forwards, ends at opacity 0 (it fades away by itself):
//         sfill  smark-glow: var(--ok) tint 0 -> 16% at 120ms -> 0 at 650ms.
//         sicon  check, smark-pop: scale 0.6 opacity 0 -> scale 1.12 at 180ms -> 1 at 260ms,
//                stays, opacity 0 at 650ms. Color var(--ok).
//         sbar   fills to 100% in var(--ok) in 160ms, then fades with the rest.
//   bad   800ms, forwards, ends at opacity 0:
//         sfill  smark-alarm: an inset 1.5px var(--bad) ring and a 12% tint; full at 90ms, down to
//                40% at 220ms, full again at 330ms (two beats), 0 at 800ms.
//         sicon  alert, smark-nudge: pops as done (to scale 1 at 200ms) then moves x 3px, -3px,
//                2px, 0 by 420ms; opacity 0 at 800ms. Color var(--bad).
//         sbar   turns var(--bad) and fades.
//       The failure ALSO stays in the error place: the ErrorTip disc left of the label (start of a
//       bare frame), the `bad` ring, its popover "Not saved: <reason>" with a Retry button (ErrorTip
//       `action`), until the state leaves failed (Retry, a new edit, or idle). shown_error.ts.
//   The fade away of done and bad is ONE keyframes, smark-out (to opacity 0), on .smark.done
//   (250ms after a 400ms delay) and .smark.bad (280ms after 520ms), with fill forwards.
//   idle  nothing; the live text is "".
// prefers-reduced-motion: reduce: no sweep, no pop, no nudge, no scale. busy = a still bar at
// opacity 0.5. done = the tint and a still check, fading by opacity only. bad = the still ring and
// the alert, fading by opacity only. (An opacity fade is not motion.)
//
// A SaveGroup member: the row prop `unsaved` adds <span class="smark unsaved"> with a 3 px var(--ai)
// bar on the LEFT edge (top and bottom 10 px), var(--ai) at opacity 0.55 (rev 8c: subtle) and the sr word "Unsaved" (not live).
export interface SaveMarkProps {
  save: SaveState;
}

export function SaveMark({ save }: SaveMarkProps): JSX.Element {
  const [overlay] = useState(() => new SaveOverlayPresenter());
  const step = useSignalValue(overlay.stepBroadcast);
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
  }, [overlay, step]);

  return (
    <span className={`smark${STEP_CLASS[step]}`}>
      <span className="sveil" />
      <span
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
      {/* The live words follow the save state at once, not the step. */}
      <span className="sr" aria-live="polite">
        {liveWordsOf(save)}
      </span>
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

function liveWordsOf(save: SaveState): string {
  switch (save.kind) {
    case "idle":
      return "";
    case "saving":
      return "Saving";
    case "saved":
      return "Saved";
    case "failed":
      return `Not saved: ${save.reason}`;
  }
}

// Whether the word runs an entry animation now. No window, no computed style or "none": no.
function hasAnimation(element: HTMLElement | null): boolean {
  const view = element?.ownerDocument.defaultView;

  if (element == null || view == null) return false;
  const names = view.getComputedStyle(element).animationName;

  return names !== "" && names.split(",").some((name) => ENTRY_ANIMATIONS.has(name.trim()));
}
