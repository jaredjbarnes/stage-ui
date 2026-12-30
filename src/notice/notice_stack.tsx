import { type FocusEvent, type ReactNode, useLayoutEffect, useRef } from "react";
import type { NoticeUrgency } from "./notice_tone";

// The words that the stack says for its newest notice, one time, in the live region of its urgency.
export interface NoticeAnnouncement {
  // A new id says the words again, also when they are the same words.
  id: number;
  // Such as "Alert: Spend cap reached. The agents spent $5 of $5."
  text: string;
  urgency: NoticeUrgency;
}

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
//     <ol>{children: NoticeToast items}</ol>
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
  children: ReactNode;
}

export function NoticeStack({ label, announcement, onHold, onRelease, children }: NoticeStackProps): JSX.Element {
  // The two facts of the hold. Refs, not state: a change draws nothing.
  const pointerIn = useRef(false);
  const focusIn = useRef(false);
  const section = useRef<HTMLElement>(null);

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
    change("focus", root.contains(document.activeElement));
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
      <ol>{children}</ol>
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
