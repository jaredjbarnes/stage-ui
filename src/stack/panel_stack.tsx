import { useSignalValue } from "@j13b/react-state";
import { type ReactNode, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { PanelContext } from "./panel_context";
import type { PanelEntry } from "./panel_entry";
import type { StackPresenter } from "./stack_presenter";
import type { StackTransition } from "./stack_transition";
import { replaceFocusOf } from "./replace_focus_of";
import { isScrollIntent } from "./is_scroll_intent";
import type { StuckHeadPresenter } from "./stuck_head_presenter";

// The Stage UI motion: push 360ms, pop 300ms, this easing, origin 50% 30%; reduced
// motion is a 150ms crossfade with no scaling.
const EASE = "cubic-bezier(.2,.8,.2,1)";
const PUSH_MS = 360;
const POP_MS = 300;
const FADE_MS = 150;
const SWAP_MS = 200;

type Frame = { transform?: string; opacity: number };

function reduceMotion(): boolean {
  return (
    typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function play(el: HTMLElement, from: Frame, to: Frame, ms: number): Promise<unknown> {
  const anim = reduceMotion()
    ? el.animate([{ opacity: from.opacity }, { opacity: to.opacity }], {
        duration: FADE_MS,
        easing: "ease",
        fill: "forwards",
      })
    : el.animate([from, to], { duration: ms, easing: EASE, fill: "forwards" });

  return anim.finished.catch(() => undefined);
}

// A hidden scroller loses its scroll position (Chrome drops it with the
// layout), so a covered panel keeps it on the element and gets it back when
// it shows again.
function cover(el: HTMLElement): void {
  if (!el.isConnected) return;

  if (!el.hidden) el.dataset.top = String(el.scrollTop);

  el.hidden = true;
  el.inert = true;
}

function uncover(el: HTMLElement): void {
  el.hidden = false;
  el.inert = false;

  const top = Number(el.dataset.top ?? 0);

  if (top > 0) el.scrollTop = top;
}

// Where a panel is scrolled, read correctly while it is hidden too.
function scrollOf(el: HTMLElement): number {
  return el.hidden ? Number(el.dataset.top ?? 0) : el.scrollTop;
}

// After a panel arrives: its search or text box, else its h1. A panel coming
// back into view gets its h1 — its fields keep what they had.
function focusPanel(el: HTMLElement, returning: boolean): void {
  const field = returning ? null : el.querySelector<HTMLElement>("[data-panel-focus]");

  if (field != null) {
    field.focus({ preventScroll: true });

    return;
  }

  const h1 = el.querySelector<HTMLElement>("h1");

  if (h1 != null) {
    h1.tabIndex = -1;
    h1.focus({ preventScroll: true });
  }
}

// (design system 0.3.0, STAGE-FOCUS) A replace keeps a person who types. At the start of a replace
// (before uncover), read focus = replaceFocusOf(document.activeElement, out) when `out` exists, else
// "h1". After uncover(inc):
//   "field" and inc has [data-panel-focus]: TRY to focus it (preventScroll) NOW, before the
//           crossfade.
// (Rev 1b, BUG-02 and BUG-05: CHANGE) One end rule for EVERY motion (push, pop, replace, reset):
//   at the end of the motion, if inc.contains(document.activeElement), do nothing: the focus is
//   already in the arriving panel (the early "field" focus, an autoFocus field, or a click of the
//   person during the motion). Else call focusPanel(inc, returning) as 0.2.0.
//   So a marked field that cannot take the focus (disabled, hidden) gives the 0.2.0 h1, never
//   <body>. Do NOT decide from "the field was found": decide from where the focus IS.
// Play one transition on the two panel elements. `onLeft` runs when the
// outgoing panel has gone (so the root can drop and dispose it).
// (rev 1b) The one end rule of every motion: when the focus is already in the arriving panel
// (the early field focus, an autoFocus field, or a click), keep it. Else focusPanel as 0.2.0.
function endFocus(inc: HTMLElement, returning: boolean): void {
  if (inc.contains(inc.ownerDocument.activeElement)) return;
  focusPanel(inc, returning);
}

async function runTransition(
  t: StackTransition,
  out: HTMLElement | undefined,
  inc: HTMLElement,
  onLeft: (key: string) => void
): Promise<void> {
  // The transition that showed each panel last. A cover at the end of a motion
  // checks it: when a quick Back showed the panel again before the motion ended,
  // the panel stays shown.
  inc.dataset.shownBy = String(t.id);
  // (0.3.0) Read before uncover: the focus is still in the outgoing panel.
  const keep =
    t.motion === "replace" && out != null
      ? replaceFocusOf(document.activeElement, out)
      : "h1";
  uncover(inc);

  if (t.motion === "push") {
    if (out != null) {
      const mark = out.dataset.shownBy;

      void play(
        out,
        { transform: "scale(1)", opacity: 1 },
        { transform: "scale(.8)", opacity: 0 },
        PUSH_MS
      ).then(() => {
        if (out.dataset.shownBy === mark) cover(out);
      });
    }

    await play(
      inc,
      { transform: "scale(1.2)", opacity: 0 },
      { transform: "scale(1)", opacity: 1 },
      PUSH_MS
    );
    endFocus(inc, false);

    return;
  }

  if (t.motion === "pop") {
    if (out != null && t.fromKey != null) {
      const from = t.fromKey;

      void play(
        out,
        { transform: "scale(1)", opacity: 1 },
        { transform: "scale(1.2)", opacity: 0 },
        POP_MS
      ).then(() => onLeft(from));
    }

    await play(
      inc,
      { transform: "scale(.8)", opacity: 0 },
      { transform: "scale(1)", opacity: 1 },
      POP_MS
    );
    endFocus(inc, true);

    return;
  }

  // A replace or a reset: a crossfade with no scaling.
  // (0.3.0) A person who types keeps the cursor: try the marked field of the new panel, before the
  // fade. endFocus then sees where the focus is.
  if (keep === "field") {
    inc.querySelector<HTMLElement>("[data-panel-focus]")?.focus({ preventScroll: true });
  }
  if (out != null && t.fromKey != null) {
    const from = t.fromKey;

    const mark = out.dataset.shownBy;

    void play(out, { opacity: 1 }, { opacity: 0 }, SWAP_MS).then(() => {
      if (out.dataset.shownBy === mark) cover(out);
      onLeft(from);
    });
  }

  await play(inc, { opacity: 0 }, { opacity: 1 }, SWAP_MS);
  endFocus(inc, t.motion === "replace");
}

// The stage: the top panels of the stack (`drawnBroadcast`), the covered one
// hidden and inert. A panel that goes deeper leaves the page; it saves where it
// was scrolled and gets it back when Back draws it again. The stack presenter decides what
// is drawn and which motion comes next; this view only plays the motion.
export function PanelStack<R>({
  stack,
  render,
}: {
  stack: StackPresenter<R>;
  render: (entry: PanelEntry<R>) => ReactNode;
}) {
  const entries = useSignalValue(stack.drawnBroadcast);
  const transition = useSignalValue(stack.transitionBroadcast);
  const els = useRef(new Map<string, HTMLElement>());
  const played = useRef<number | null>(null);
  const topKey = stack.topKey;

  useLayoutEffect(() => {
    if (transition == null || played.current === transition.id) return;

    played.current = transition.id;

    const inc = els.current.get(transition.toKey);

    if (inc == null) return;

    const out = transition.fromKey != null ? els.current.get(transition.fromKey) : undefined;

    void runTransition(transition, out, inc, (key) => stack.handleExitDone(key));
  }, [transition, stack]);

  return (
    <main className="stage">
      {entries.map((e) => (
        <PanelShell
          key={e.key}
          isTop={e.key === topKey && !e.leaving}
          leaving={e.leaving}
          savedTop={stack.savedScroll(e.key)}
          stuck={stack.stuckHeadOf(e.key)}
          onSaveScroll={(top) => stack.saveScroll(e.key, top)}
          onScroll={(top) => stack.handlePanelScroll(top)}
          onScrollIntent={() => stack.handleScrollIntent()}
          onLayoutShift={() => stack.handleLayoutShift()}
          onEl={(el) => {
            if (el != null) els.current.set(e.key, el);
            else els.current.delete(e.key);
          }}
        >
          {render(e)}
        </PanelShell>
      ))}
    </main>
  );
}

// One full-screen panel: its own scroller, `stuck` once scrolled past 24px (cleared under 4px) (the
// title shrinks and a fade appears under it), and `--pinh`, the height of its
// sticky title area, for rows that stick just below it.
function PanelShell({
  isTop,
  leaving,
  savedTop,
  stuck,
  onSaveScroll,
  onScroll: onTopScroll,
  onScrollIntent: onTopScrollIntent,
  onLayoutShift: onTopLayoutShift,
  onEl,
  children,
}: {
  isTop: boolean;
  leaving: boolean;
  // Where the panel was scrolled the last time it was in the page.
  savedTop: number;
  // The stuck rule of this entry. The stack owns it; the shell never makes or disposes one.
  stuck: StuckHeadPresenter;
  onSaveScroll: (top: number) => void;
  // The panel scrolled while on top.
  onScroll: (top: number) => void;
  // The reader started to scroll it while on top.
  onScrollIntent: () => void;
  // The page moves the scroll of this panel itself, while on top.
  onLayoutShift: () => void;
  onEl: (el: HTMLElement | null) => void;
  children: ReactNode;
}) {
  const save = useRef(onSaveScroll);
  const topScroll = useRef<((top: number) => void) | null>(null);

  const topIntent = useRef<(() => void) | null>(null);

  topScroll.current = isTop ? onTopScroll : null;
  topIntent.current = isTop ? onTopScrollIntent : null;

  // Only the panel on top holds the header; a covered panel's call does
  // nothing. The callback is stable and reads the place at the call, so a
  // child that keeps it gets the right answer after the stack changes.
  const topShift = useRef<(() => void) | null>(null);

  topShift.current = isTop ? onTopLayoutShift : null;
  const onLayoutShift = useCallback(() => topShift.current?.(), []);
  const gone = useRef(leaving);

  save.current = onSaveScroll;
  gone.current = leaving;
  const [el, setEl] = useState<HTMLElement | null>(null);
  const onElLatest = useRef(onEl);

  onElLatest.current = onEl;

  // Stable, so React does not detach and re-attach the ref on every render.
  const attach = useCallback((node: HTMLElement | null) => {
    setEl(node);
    onElLatest.current(node);
  }, []);

  // A panel that mounts already covered (the parents of a deep link) starts
  // hidden. One covered later is hidden when its exit motion ends.
  // biome-ignore lint/correctness/useExhaustiveDependencies: on mount only
  useLayoutEffect(() => {
    if (el == null) return;

    // Drawn again after going too deep: it comes back where it was. A covered
    // one keeps the position for when it is uncovered.
    // Cover first: covering records the element's own (new, 0) scroll.
    if (!isTop && !leaving) cover(el);

    if (savedTop > 0) {
      el.dataset.top = String(savedTop);

      if (!el.hidden) el.scrollTop = savedTop;
    }

    // A panel that left the stack for good has nothing to come back to.
    return () => {
      if (!gone.current) save.current(scrollOf(el));
    };
  }, [el]);

  useEffect(() => {
    if (el == null) return;

    // (0.5.1, BUG-HEADER-SHAKE) The stuck rule of this entry (StackPresenter.stuckHeadOf). onScroll
    // calls stuck.handleScroll(el.scrollTop); each intent calls stuck.handleIntent(el.scrollTop); a
    // subscription to stuckBroadcast sets or removes the class "stuck".
    // (review-headerfix)
    // - F4: the setup calls stuck.handleScroll(el.scrollTop) one time, before it sets the class, so a
    //   presenter on a scrolled element (a restore, a Suspense show) shows the right head.
    // - F1: each intent calls stuck.handleIntent(el.scrollTop).
    // - F3: an intent counts only when isScrollIntent(event) is true (keydown: scroll keys, not in an
    //   editable target).
    const onScroll = (): void => {
      stuck.handleScroll(el.scrollTop);
      topScroll.current?.(el.scrollTop);
    };
    const showStuck = (isStuck: boolean): void => {
      el.classList.toggle("stuck", isStuck);
    };
    const stuckSubscription = stuck.stuckBroadcast.subscribe(showStuck);

    stuck.handleScroll(el.scrollTop);
    showStuck(stuck.stuckBroadcast.get());
    const ro = new ResizeObserver(() => measure());
    let pinned: Element | null = null;
    const measure = (): void => {
      const pin = el.querySelector<HTMLElement>(".pin");

      if (pin !== pinned) {
        if (pinned != null) ro.unobserve(pinned);
        if (pin != null) ro.observe(pin);

        pinned = pin;
      }

      el.style.setProperty("--pinh", `${pin?.offsetHeight ?? 0}px`);
    };
    // The title area can mount after the panel (a panel waiting for data).
    const mo = new MutationObserver(measure);

    // What the reader does to scroll: a wheel, a touch, a key, a press on the
    // scroll bar. A scroll with none of these is the page moving itself.
    const onIntent = (event: Event): void => {
      const facts = {
        type: event.type,
        key: event instanceof KeyboardEvent ? event.key : undefined,
        isInEditable: isEditable(event.target),
      };

      if (!isScrollIntent(facts)) return;
      stuck.handleIntent(el.scrollTop);
      topIntent.current?.();
    };
    const intents = ["wheel", "touchstart", "keydown", "pointerdown"] as const;

    for (const type of intents) el.addEventListener(type, onIntent, { passive: true });
    el.addEventListener("scroll", onScroll, { passive: true });
    mo.observe(el, { childList: true, subtree: true });
    measure();

    return () => {
      stuckSubscription.unsubscribe();
      el.removeEventListener("scroll", onScroll);

      for (const type of intents) el.removeEventListener(type, onIntent);
      ro.disconnect();
      mo.disconnect();
    };
  }, [el, stuck]);

  return (
    <section
      className="panel"
      ref={attach}
      aria-hidden={isTop ? undefined : true}
      style={leaving ? { pointerEvents: "none" } : undefined}
    >
      <PanelContext.Provider
        value={{
          isTop,
          scrollEl: el,
          onLayoutShift,
        }}
      >{children}</PanelContext.Provider>
    </section>
  );
}

// True when the target of an event is a field that takes text: a key there is typing, not a scroll.
function isEditable(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;

  return target.isContentEditable || target.closest("input, textarea, select") != null;
}
