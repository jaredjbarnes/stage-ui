import {
  type FocusEvent,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  useId,
  useLayoutEffect,
  useRef,
} from "react";
import { Icon, type IconName } from "./icon";

// (design system 0.2.0) The one button. Each press control of an app is a Button, a Chip, a
// Segmented item, a ListRow, a Tick or a TextLink. An app never writes <button>.
//   primary    the main action of a view or a form: one for each form, at its end or in the header.
//   secondary  an action beside the primary (border, no fill). The default.
//   ghost      a quiet action: Cancel, Back, a tool in a bar (no border).
//   danger     an action that removes or stops: Retire, Delete, Stop all (red text; never filled).
// Sizes: md 48 px (forms, dialogs), sm 40 px (headers, rows, bars). Radius: a pill (half the height).
// Icon only: `icon` with `iconOnly`; `label` is then the aria-label and the tooltip. 36 px square
// at sm, 44 px at md.
// States: rest, hover (raise), focus (the ring INSIDE the button, see tokens.css "focus ring"),
// pressed (raise2), busy (the label stays, a spinner replaces the icon, clicks do nothing,
// aria-busy), disabled (opacity 0.4, no hover, not in the Tab order).
// Markup: <button type={type} class="btn {kind} {size} ring-in">. type defaults to "button", so a
// button in a form never submits by chance.
// (0.4.0, PRESS, Jared 2026-12-29: "the button click of the primary to feel more impactful") The
// pressed state. One CSS block "Button press" in base.css replaces the two :active rules.
//   Press selector of a Button: `:active` OR `[data-pressed]`, never with :disabled or
//   [aria-busy="true"]. The legacy hand-written primary `.btn.p` gets the primary press too.
//   primary (.btn.primary, .btn.p):  background var(--p-press); transform scale(0.96);
//                                    box-shadow inset 0 2px 6px rgba(0, 0, 0, 0.28).
//   secondary, ghost, danger:        background var(--raise2); transform scale(0.98). No shadow.
//   Motion: `.btn` has transition: transform 0.16s var(--ease), background-color 0.16s var(--ease),
//   box-shadow 0.16s var(--ease). A press rule sets transition-duration 0.06s, so the press goes in
//   at once and the release springs back.
//   prefers-reduced-motion: reduce: `.btn` has transition none, and a press has transform none. The
//   fill and the shadow stay: the press still shows, with no movement.
//   Keyboard: Space gives :active in the browsers; Enter does not. So the button sets
//   data-pressed="" on keydown of Enter or Space (not when disabled or busy, not on a repeat key
//   that is already pressed), and removes it on keyup of that key and on blur. It writes the
//   attribute on event.currentTarget (no React state, no render).
//   No ripple and no flash: a ripple needs a timer and the pointer place, and the press above
//   already gives a clear, immediate answer.
// (0.4.0) Sizes and kinds below do not change.
export type ButtonKind = "primary" | "secondary" | "ghost" | "danger";
// (0.3.1, SIZE) The sizes come from the ONE control scale (css/tokens.css): md 44 px (was 48), sm
// 36 px (was 40), xs 32 px (new: the "back seat" size for dense rows). Class `btn {kind} {size}`;
// icon 20 px (md), 18 px (sm), 16 px (xs). A quieter surface is the existing kind "ghost", a
// separate axis from size: <Button kind="ghost" size="sm" …> takes a back seat in both ways.
export type ButtonSize = "md" | "sm" | "xs";

// The icon of each size of the scale.
export const ICON_SIZE: Record<ButtonSize, number> = { md: 20, sm: 18, xs: 16 };

export interface ButtonProps {
  label: string;
  kind?: ButtonKind;
  size?: ButtonSize;
  icon?: IconName;
  iconOnly?: boolean;
  busy?: boolean;
  disabled?: boolean;
  type?: "button" | "submit";
  onClick?: () => void;
  // Extra content after the label (a count). Not for layout.
  trailing?: ReactNode;
  // (D1 rev, Jared: "the text within the button just jumps around"; he keeps the label scaling with
// the button) CHANGE: the scale stays as it is (scale(0.96) primary, scale(0.98) others; no ::before).
// The jitter is the text drawn again at each frame: the label is laid out at each sub-pixel size
// and its anti-aliasing changes when the transform starts. CSS:
//   .btn { backface-visibility: hidden; -webkit-font-smoothing: antialiased; }
//   .btn:hover:not(:disabled), .btn:focus-visible, .btn:active, .btn[data-pressed]
//     { will-change: transform; }   (the layer exists BEFORE the press, so the GPU scales a bitmap)
// No change of padding, border width, font-weight or letter-spacing on press (checked: none today).
// The transform values do not change, so the PRESS scenarios on scale stay.
// (0.4.0, S9 Tooltip) A short tip on hover and on keyboard focus: what the button does, or its
  // shortcut ("Search (/)"). The button draws <span class="tip" role="tooltip" id={`${id}-tip`}>
  // {tooltip}</span> inside it and gets aria-describedby={`${id}-tip`} and the class `has-tip`.
  // CSS: the tip is below the button, centered, var(--pop) fill, 12 px text, no pointer events;
  // opacity 0 at rest; opacity 1 on :hover and :focus-visible, with transition-delay 0.4s on show
  // and 0s on hide; prefers-reduced-motion: no transition (it still waits 0.4s on hover only by the
  // delay, which is not motion). Escape (WCAG 1.4.13): keydown Escape sets data-tip-hidden on the
  // button until pointerleave or blur, and the tip is hidden while it is set. An icon-only Button
  // keeps its title only when it has no tooltip (two tips would show). Not on a disabled button.
  // (review part b, BUG-01, CHANGE) The tip class is `btip`, never `tip`: `.pop.tip` is the box of
  // InfoTip and ErrorTip, and a shared `.tip` rule hid them. The CSS uses .btip and .has-tip.
  // (BUG-05, CHANGE) <span class="btip" role="tooltip" id={`${id}-tip`} aria-hidden="true">: the tip
  // is not part of the name ("Search", not "Search Search (/)"); aria-describedby still reads it.
  // (BUG-08, CHANGE) When disabled or busy becomes true, the Button removes data-pressed.
  tooltip?: string;
}

export function Button({
  label,
  kind = "secondary",
  size = "md",
  icon,
  iconOnly = false,
  busy = false,
  disabled = false,
  type = "button",
  onClick,
  trailing,
  tooltip,
}: ButtonProps): JSX.Element {
  const id = useId();
  const named = iconOnly ? label : undefined;
  // A disabled button gets no tip: it takes no hover and no focus, so the tip could never close.
  const tip = tooltip != null && tooltip !== "" && !disabled ? tooltip : null;
  const tipId = `${id}-tip`;
  const element = useRef<HTMLButtonElement>(null);

  // (BUG-08) A press mark from a key must not stay on a button that became disabled or busy: no
  // keyup or blur may come to remove it.
  useLayoutEffect(() => {
    if (disabled || busy) element.current?.removeAttribute("data-pressed");
  }, [disabled, busy]);

  return (
    <button
      ref={element}
      type={type}
      className={`btn ${kind} ${size} ring-in${iconOnly ? " icon" : ""}${tip != null ? " has-tip" : ""}`}
      aria-busy={busy ? true : undefined}
      aria-label={named}
      // Two tips would show: the title only when there is no tooltip.
      title={tip != null ? undefined : named}
      aria-describedby={tip != null ? tipId : undefined}
      disabled={disabled}
      // A busy button keeps its focus and its label, but a press does nothing.
      onClick={busy ? undefined : onClick}
      onKeyDown={KEY_DOWN[disabled || busy ? "still" : "press"][tip != null ? "tip" : "plain"]}
      onKeyUp={releaseOnKey}
      onBlur={tip != null ? releaseAndShowTip : release}
      onPointerLeave={tip != null ? showTipAgain : undefined}
    >
      {busy ? (
        <span className="spin" aria-hidden="true" />
      ) : icon != null ? (
        <Icon name={icon} size={ICON_SIZE[size]} />
      ) : null}
      {iconOnly ? null : label}
      {trailing}
      {tip != null ? (
        // (BUG-05) aria-hidden: the tip is not part of the name; aria-describedby still reads it.
        <span className="btip" role="tooltip" id={tipId} aria-hidden="true">
          {tip}
        </span>
      ) : null}
    </button>
  );
}

// (0.4.0, PRESS) The keys that press a button. Enter gives no :active, so data-pressed shows the
// press for both. The attribute is written on the element: no state, no render.
const PRESS_KEYS = new Set(["Enter", " "]);

function pressOnKey(event: KeyboardEvent<HTMLButtonElement>): void {
  const button = event.currentTarget;

  if (!PRESS_KEYS.has(event.key) || button.hasAttribute("data-pressed")) return;
  button.setAttribute("data-pressed", "");
}

function releaseOnKey(event: KeyboardEvent<HTMLButtonElement>): void {
  if (PRESS_KEYS.has(event.key)) event.currentTarget.removeAttribute("data-pressed");
}

function release(event: FocusEvent<HTMLButtonElement>): void {
  event.currentTarget.removeAttribute("data-pressed");
}

// (0.4.0, S9 Tooltip) WCAG 1.4.13: Escape hides the tip with no move of the pointer or the focus.
// The attribute stays until the pointer leaves or the focus goes; then the tip can show again.
// The keydown handler of each kind of button, chosen by a lookup: no branch inside a handler.
// A disabled or busy button never shows the press; a busy button with a tip still hides it.
const KEY_DOWN = {
  press: { plain: pressOnKey, tip: pressOrHideTip },
  still: { plain: undefined, tip: hideTipOnEscape },
} as const;

function hideTipOnEscape(event: KeyboardEvent<HTMLButtonElement>): void {
  if (event.key === "Escape") event.currentTarget.setAttribute("data-tip-hidden", "");
}

function pressOrHideTip(event: KeyboardEvent<HTMLButtonElement>): void {
  hideTipOnEscape(event);
  pressOnKey(event);
}

function showTipAgain(event: PointerEvent<HTMLButtonElement>): void {
  event.currentTarget.removeAttribute("data-tip-hidden");
}

function releaseAndShowTip(event: FocusEvent<HTMLButtonElement>): void {
  release(event);
  event.currentTarget.removeAttribute("data-tip-hidden");
}
