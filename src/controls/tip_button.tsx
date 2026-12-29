import { useSignalValue } from "@j13b/react-state";
import { useEffect, useRef, useState } from "react";
import { Popover } from "../overlay/popover";
import { Button } from "./button";
import { DisclosurePresenter } from "./disclosure_presenter";
import { Icon, type IconName } from "./icon";

// (design system 0.2.0, DS-G) The one "icon that opens a short text" of a form row. InfoTip and
// ErrorTip are this button with a fixed icon, label and tone, so the two behave the same.
//
// Draw: <button type="button" id={id} class="ftip ring-in {tone}"> with Icon `icon`, aria-label
// `label`, aria-expanded, aria-controls = `${id}-pop`. (DS-G3, Jared: "too much padding on it")
// The VISIBLE box is 22 x 22 with no padding, no background and no border (not the .ib look):
// the icon fills it but for 3 px, and the ring (inset 0, --r 11px) draws in that 3 px.
// The TAP target is larger than what shows: a ::before at inset -11px -5px (32 x 44) takes the
// click and the tap, with nothing drawn. In a SelectRow the button sits above the select
// (z-index), so a click or a tap on it does not open the select.
// Tone "info": Icon "info" 14 px, outline, --faint (--muted on hover): small and quiet.
// Tone "bad":  Icon "alert" 16 px, a FILLED --bad disc with a "!" in --bg: larger and loud.
// Fill, color and size all differ, so the two never look like mirror glyphs (also in grey).
// (DS-G ruling 2) No key handler: a native button turns Enter and Space into a click, and a second
// handler would toggle two times. A service test clicks to stand for Enter; the browser scenarios
// check the real keys.
// Act: a click, a tap, Enter or Space toggles a Popover (role "dialog", aria-label `label`,
// placement bottom/start, focus "box", class "tip" plus the tone: max width 280 px, 13 px text;
// "bad" has --bad text). Escape closes it and the focus goes back to the button. A click outside or
// a Tab out closes it. It never opens by itself.
// It works in a disabled row too (the person may ask why the field is off or wrong).
// The text is NOT drawn here when closed: FieldLabel draws the hidden copy that the control names.
// (later release, not exported)
// (design system 0.3.1, Q-DS-1) The reveal opening. The button listens for REVEAL_EVENT (a DOM
// event, added in an effect on the button element, removed on unmount). On it:
//   - it opens the Popover with focus "none" (a press opens with focus "box", as before). The
//     focus prop of the Popover follows the way of the LAST opening;
//   - it closes the Popover at the first keydown or input event of detail.control, or when
//     detail.control loses the focus (the listeners are removed when the tip closes or unmounts);
//   - Escape and a click outside close it as before.
// Only ErrorTip gets the event (revealFirstError sends it to `#<rowId>-err` and `.gcap .ferr`).
// InfoTip never opens by itself.
export type TipTone = "info" | "bad";

export interface TipButtonProps {
  id: string;
  icon: IconName;
  label: string;
  text: string;
  tone: TipTone;
  // (0.4.0, SAVE rev 8) A button under the text in the popover (a failed save: "Retry"). A press
  // calls onClick and closes the popover. Markup: <button class="btn secondary sm ring-in">.
  action?: TipAction;
  // More classes for the button ("from-save": ErrorTip of a failed save, which fades in after the
  // save overlay).
  className?: string;
}

export interface TipAction {
  label: string;
  onClick: () => void;
}

// The class that the CSS and the tests find each tone by.
const TONE_CLASS: Readonly<Record<TipTone, string>> = { info: "finfo", bad: "ferr" };

// (DS-G3) The info icon is small and quiet, the error disc larger and loud.
const TONE_ICON_SIZE: Readonly<Record<TipTone, number>> = { info: 14, bad: 16 };

const TIP_PLACEMENT = { side: "bottom", align: "start" } as const;

export function TipButton({ id, icon, label, text, tone, action, className }: TipButtonProps): JSX.Element {
  const [tip] = useState(() => new DisclosurePresenter());
  const open = useSignalValue(tip.open);
  const anchor = useRef<HTMLButtonElement>(null);
  const popId = `${id}-pop`;

  // (D33, TO BUILD) StrictMode kills this presenter: make it with useOwnedPresenter
  // (use_owned_presenter.ts) and remove this effect and the useState or useMemo.
  useEffect(() => () => tip.dispose(), [tip]);

  return (
    <>
      <button
        ref={anchor}
        type="button"
        id={id}
        className={`ftip ring-in ${tone} ${TONE_CLASS[tone]}${className == null ? "" : ` ${className}`}`}
        aria-label={label}
        aria-expanded={open}
        aria-controls={popId}
        onClick={() => tip.handleToggle()}
      >
        <Icon name={icon} size={TONE_ICON_SIZE[tone]} />
      </button>
      <Popover
        anchor={anchor}
        open={open}
        onClose={() => tip.handleClose()}
        role="dialog"
        label={label}
        id={popId}
        placement={TIP_PLACEMENT}
        focus="box"
        className={`tip ${tone}`}
      >
        {text}
        {action != null ? (
          <Button
            label={action.label}
            kind="secondary"
            size="sm"
            onClick={() => {
              action.onClick();
              tip.handleClose();
            }}
          />
        ) : null}
      </Popover>
    </>
  );
}
