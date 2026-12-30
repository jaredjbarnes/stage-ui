import { useSignalValue } from "@j13b/react-state";
import {
  Children,
  type FocusEvent,
  isValidElement,
  type ReactElement,
  type ReactNode,
  useLayoutEffect,
  useRef,
} from "react";
import { NoticeMoreButton } from "../controls/notice_buttons";
import { useOwnedPresenter } from "../controls/use_owned_presenter";
import { NoticePresencePresenter, type NoticeSlot } from "./notice_presence";
import type { NoticeUrgency } from "./notice_tone";

// The words that the stack says for its newest notice, one time, in the live region of its urgency.
export interface NoticeAnnouncement {
  // A new id says the words again, also when they are the same words.
  id: number;
  // Such as "Alert: Spend cap reached. The agents spent $5 of $5."
  text: string;
  urgency: NoticeUrgency;
}

// (0.5.2, TOAST-MOTION) The "+N more" row under the toasts: the app has more notices than it shows.
export interface NoticeMore {
  // The number of notices that do not show. 0 draws no row.
  count: number;
  // A click on the row. The app opens its full list.
  onOpen: () => void;
}

// (0.5.2, TOAST-MOTION) The motion of the stack:
// - M-1 Slots. The stack draws each child in its own <li class="notice-slot"> (NoticeToast is now a
//   <div class="notice">, not an <li>). The keys of the children go to a NoticePresencePresenter
//   (one for each stack, useOwnedPresenter, D35) in a layout effect. The stack keeps the last
//   element of each key, so a slot "out" still draws its child.
// - M-2 Enter. A new slot plays the CSS animation notice-in at its mount: its row grows from 0fr to
//   1fr (grid-template-rows on the slot) while the card fades in and moves 16 px from the right. The
//   row growth moves the older toasts down. No event is needed at the end of an entry.
// - M-3 Leave. A slot "out" gets data-leaving, inert and aria-hidden="true". In a layout effect the
//   view starts ONE Web Animations motion on the slot (Element.animate, as PanelStack):
//   opacity 1 -> 0 in the first half, then the row 1fr -> 0fr in the second half (LEAVE_MS 300,
//   the --ease curve), fill "forwards". Its `finished` (also a cancel) calls handleExitDone(key). The
//   toasts below slide up while the row closes. The gap between cards is the padding at the bottom
//   of the slot, inside the row that closes, so a closed row leaves no gap.
// - M-4 Reduced motion (prefers-reduced-motion: reduce): no notice-in move or row growth (a 150 ms
//   fade only), and the leave is an opacity fade of 150 ms with no row motion. No Element.animate
//   (no DOM, an old engine): handleExitDone at once, in the same layout effect.
// - M-5 Tests hold a leave with testing/held_animations.ts and end it with releaseOn(slot). No test
//   waits on time. A test that removes a child and does not hold the motion is wrong: happy-dom
//   ends the motion on a real timer.
// - M-6 (N01, extended) The focus fact is true only when document.activeElement is in the section
//   and NOT in a slot with data-leaving. So a close of the focused toast releases at the render that
//   removes it, as before.
// - M-7 The "+N more" row: when more.count > 0, a NoticeMoreButton after the <ol>, inside the
//   section (so a pointer or focus on it holds the stack, D21). It does not move with the slots.
// - D21, N01 and N04 do not change otherwise.
//
// (0.5.0, NOTICE) The stack of toasts at the top right of the window, over the panels, newest on
// top. It draws only.
// (C-NOTIFY-01) The hold. The stack keeps two private facts in refs (no render): the pointer is
// inside, and the focus is inside. The stack is held while one of them is true.
// - onHold: one call when the stack goes from not held to held.
// - onRelease: one call when the stack goes from held to not held: both facts are false.
// So onHold and onRelease always alternate, and the first call is onHold. A focus move from one
// toast to the next in the stack changes nothing. A pointer leave while the focus is in the stack
// does not release (a keyboard user still reads the toast). A blur releases only when relatedTarget
// is outside the section and the pointer is not inside.
// (review-notify N01, CHANGE) The focus fact must stay true when the focused toast leaves the DOM (a
// close, a replace by key, a fourth toast): the browser sends no blur then. After each render (a
// layout effect), the stack sets the focus fact from section.contains(document.activeElement); a
// change to false releases as a blur does (when the pointer is not inside).
// (review-notify N04, CHANGE) Each live region draws its text in a node with key={announcement.id},
// so a new id makes a new node and the same words are said again.
// Markup:
//   <section class="notice-stack" aria-label={label} onPointerEnter onPointerLeave onFocus onBlur>
//     <ol>{one <li class="notice-slot"><div class="notice-slot-body">{child}</div></li> for each slot}</ol>
//   (review-toastmotion F3, CHANGE, for the developer) The body gets one inner element for the gap:
//     <li class="notice-slot"><div class="notice-slot-body"><div class="notice-slot-gap">{child}</div></div></li>
//   The padding goes on .notice-slot-gap, inside the clip, so a 0fr row is 0 px high.
//   (review-toastmotion F4, HOLD) M-8: the entry is a CSS animation on the li. A browser plays it
//   again when React moves the li (a change of the order of kept children). Keep the order of the
//   kept children stable: newest first, and a new key for a replace.
//     {more.count > 0: <button class="notice-more">+N more</button>}
//     <div class="sr" aria-live="polite">{the announcement when polite}</div>
//     <div class="sr" aria-live="assertive">{the announcement when assertive}</div>
//   </section>
// The list itself is not live, so a screen reader says each notice one time, from the two regions.
// Both regions are always in the page, so the first notice is said too. The stack takes no space
// when it is empty. Position: fixed, top var(--s5), right var(--s5), z var(--z-pop).
export interface NoticeStackProps {
  label: string;
  announcement: NoticeAnnouncement | null;
  onHold: () => void;
  onRelease: () => void;
  // (0.5.2) The "+N more" row. Absent: no row.
  more?: NoticeMore;
  // Each child must have a key (the presence of each toast follows it).
  children: ReactNode;
}

// M-3 and M-4: the leave motion. The same curve as PanelStack and --ease.
const EASE = "cubic-bezier(.2,.8,.2,1)";
const LEAVE_MS = 300;
const FADE_MS = 150;

export function NoticeStack({
  label,
  announcement,
  onHold,
  onRelease,
  more,
  children,
}: NoticeStackProps): JSX.Element {
  // The two facts of the hold. Refs, not state: a change draws nothing.
  const pointerIn = useRef(false);
  const focusIn = useRef(false);
  const section = useRef<HTMLElement>(null);
  // M-1. The presence of each child, and the last element of each key, so a slot "out" still draws.
  const presence = useOwnedPresenter(() => new NoticePresencePresenter(), []);
  const slots = useSignalValue(presence.slotsBroadcast);
  const elements = useRef(new Map<string, ReactElement>());
  const slotEls = useRef(new Map<string, HTMLElement>());
  const leaves = useRef(new Map<string, Animation>());
  const keys: string[] = [];

  for (const child of Children.toArray(children)) {
    if (!isValidElement(child) || child.key == null) continue;
    keys.push(String(child.key));
    elements.current.set(String(child.key), child);
  }
  const keyList = JSON.stringify(keys);

  // M-1. Layout, so the slots change before the paint.
  // biome-ignore lint/correctness/useExhaustiveDependencies: keyList holds the keys
  useLayoutEffect(() => {
    presence.handleKeys(keys);
  }, [presence, keyList]);

  // M-3, M-4. One leave motion for each slot "out". A slot "in" again (P-3) stops its motion; the
  // late `finished` then changes nothing (P-4).
  useLayoutEffect(() => {
    const phases = new Map(slots.map((slot) => [slot.key, slot.phase]));

    for (const [key, motion] of leaves.current) {
      if (phases.get(key) === "out") continue;
      leaves.current.delete(key);
      motion.cancel();
    }
    for (const [key] of elements.current) {
      if (!phases.has(key) && !keys.includes(key)) elements.current.delete(key);
    }
    for (const slot of slots) {
      const el = slotEls.current.get(slot.key);

      if (slot.phase !== "out" || el == null || leaves.current.has(slot.key)) continue;
      if (typeof el.animate !== "function") {
        presence.handleExitDone(slot.key);
        continue;
      }
      const motion = leaveMotion(el);
      // (review-toastmotion F2, CHANGE, for the developer) A real cancel rejects `finished` one
      // microtask later. So `end` must return at once when leaves.current.get(slot.key) !== motion
      // (a cancelled or replaced motion). Only the motion that is current ends the leave.
      const end = (): void => {
        if (leaves.current.get(slot.key) === motion) leaves.current.delete(slot.key);
        presence.handleExitDone(slot.key);
      };

      leaves.current.set(slot.key, motion);
      motion.finished.then(end, end);
    }
  });

  // Each change of a fact goes through here, so the calls alternate: a hold only when the stack was
  // not held before, a release only when it was held and now neither fact is true.
  function change(fact: "pointer" | "focus", inside: boolean): void {
    const wasHeld = pointerIn.current || focusIn.current;

    if (fact === "pointer") pointerIn.current = inside;
    else focusIn.current = inside;

    const isHeld = pointerIn.current || focusIn.current;

    if (!wasHeld && isHeld) onHold();
    if (wasHeld && !isHeld) onRelease();
  }

  // (N01) After each render: a focused toast that left the DOM sent no blur, so the focus fact is
  // read again from the page. No deps on purpose: each render can remove the focused toast.
  useLayoutEffect(() => {
    const root = section.current;

    if (root == null) return;
    // M-6: the focus in a leaving slot is not inside.
    const active = document.activeElement;
    const isInside = root.contains(active) && active?.closest("[data-leaving]") == null;

    change("focus", isInside);
  });

  function handleBlur(event: FocusEvent<HTMLElement>): void {
    const next = event.relatedTarget;

    // A focus move to a next toast in the stack is not a leave.
    if (next instanceof Node && event.currentTarget.contains(next)) return;
    change("focus", false);
  }

  return (
    <section
      ref={section}
      className="notice-stack"
      aria-label={label}
      onPointerEnter={() => change("pointer", true)}
      onPointerLeave={() => change("pointer", false)}
      onFocus={() => change("focus", true)}
      onBlur={handleBlur}
    >
      <ol>
        {slots.map((slot) => (
          <Slot
            key={slot.key}
            slot={slot}
            element={elements.current.get(slot.key)}
            onEl={(el) => {
              if (el != null) slotEls.current.set(slot.key, el);
              else slotEls.current.delete(slot.key);
            }}
          />
        ))}
      </ol>
      {more != null && more.count > 0 ? <NoticeMoreButton count={more.count} onClick={more.onOpen} /> : null}
      <div className="sr" aria-live="polite">
        <LiveText announcement={announcement} urgency="polite" />
      </div>
      <div className="sr" aria-live="assertive">
        <LiveText announcement={announcement} urgency="assertive" />
      </div>
    </section>
  );
}

// (N04) The words of one region in a node keyed by the announcement id: a new id is a new node, so a
// screen reader says the same words again.
function LiveText({
  announcement,
  urgency,
}: {
  announcement: NoticeAnnouncement | null;
  urgency: NoticeUrgency;
}): JSX.Element | null {
  if (announcement?.urgency !== urgency) return null;

  return <span key={announcement.id}>{announcement.text}</span>;
}

// M-1, M-3. One <li class="notice-slot"> with its child. A slot "out" is inert and hidden from a
// screen reader. The body holds the gap under the card, inside the row that closes.
function Slot({
  slot,
  element,
  onEl,
}: {
  slot: NoticeSlot;
  element: ReactElement | undefined;
  onEl: (el: HTMLElement | null) => void;
}): JSX.Element {
  const isLeaving = slot.phase === "out";
  const li = useRef<HTMLLIElement | null>(null);

  // React 18 has no `inert` prop, so the slot sets the property on its element.
  useLayoutEffect(() => {
    if (li.current != null) li.current.inert = isLeaving;
  }, [isLeaving]);

  return (
    <li
      ref={(el) => {
        li.current = el;
        onEl(el);
      }}
      className="notice-slot"
      data-leaving={isLeaving ? "" : undefined}
      aria-hidden={isLeaving ? "true" : undefined}
    >
      <div className="notice-slot-body">{element}</div>
    </li>
  );
}

// M-3: the card fades in the first half, then the row closes in the second half. M-4: reduced
// motion is a fade only.
function leaveMotion(el: HTMLElement): Animation {
  if (reduceMotion()) {
    return el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: FADE_MS, easing: "ease", fill: "forwards" });
  }

  return el.animate(
    [
      { opacity: 1, gridTemplateRows: "1fr", offset: 0 },
      { opacity: 0, gridTemplateRows: "1fr", offset: 0.5 },
      { opacity: 0, gridTemplateRows: "0fr", offset: 1 },
    ],
    { duration: LEAVE_MS, easing: EASE, fill: "forwards" }
  );
}

function reduceMotion(): boolean {
  return typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
}
