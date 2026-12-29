import { type CSSProperties, type KeyboardEvent, useRef } from "react";
import { busyLockOf } from "./busy_lock";
import { useFieldState } from "./field_context";
import { rovingIndexOf } from "./roving_index_of";

// (0.3.1) Also in a BareField: its hidden label has the id `${id}-label`, so aria-labelledby works
// unchanged. The control does not change.
// (design system 0.3.0) A choice of one color among a few swatches, inside a FieldRow (the avatar
// color of an agent). It replaces the squad agent_color_row (in the squad ALLOWED list until now).
//   <FieldRow label="Color">{(id, describedBy) =>
//     <Swatches id={id} describedBy={describedBy} choices={COLORS} value={color} onChange={set} />}
//   </FieldRow>
//
// Draw: <div role="radiogroup" id={id} class="swatches" aria-labelledby={`${id}-label`} (the label
// element of FieldLabel) aria-describedby={describedBy} aria-invalid from the row>. In it, one
// <button type="button" role="radio" class="swatch ring-in"> for each choice: aria-label = the
// choice label, aria-checked = (key === value), style `--swatch: <color>` (the CSS paints the disc
// with var(--swatch)). 28 x 28 discs, 8 px apart, at the value side of the row (right-aligned). The
// checked disc has a ring of --ink at 2 px outside the disc (not the focus ring); the focus ring is
// the usual ring-in.
// Roving tabindex: only the checked button has tabIndex 0 (the first button when value is null or
// not a key); the others -1. So Tab enters and leaves the group in one step.
// Act (the ARIA radio group pattern): a click on a swatch calls onChange(key). An arrow key,
// Home or End (rovingIndexOf, rtl from the computed direction) moves the focus AND calls
// onChange(the key there). Space on the focused swatch chooses it through the NATIVE click of the
// button (rev 1b, S-01): no Space key handler and no preventDefault on Space, so no browser can
// choose two times.
// disabled from the row (FieldContext): every button is disabled, nothing calls onChange.
// The library knows no palette: `color` is any CSS color ("#f43f5e", "var(--avatar-rose)").
// (review batch, SWATCH, Jared: "the color pickers … go outside the bounds", "maybe is the
// animation that says its focused. It goes over it") Cause: the chosen ring is a box-shadow of 4 px
// OUTSIDE a 28 px disc (36 px), and the frame draws its own focus ring 3 to 7 px inside its border.
// In a bare sm frame (34 px inside) and xs (30 px) the chosen ring crosses the border and the frame
// ring. CHANGE:
//   - the chosen ring is INSIDE the disc: box-shadow inset 0 0 0 2px var(--ink) (no outer spill,
//     no overlap with a neighbour);
//   - the disc follows the control scale: 28 px in a row and in a bare md frame, 24 px in sm,
//     20 px in xs;
//   - a BareField that holds Swatches draws no frame ring (div.bare:has(> .swatches)); the focused
//     disc shows its own ring-in ring (inset 3 px), so one ring shows, inside the disc.
export interface SwatchChoice<K extends string> {
  key: K;
  label: string;
  color: string;
}

export interface SwatchesProps<K extends string> {
  id: string;
  describedBy?: string;
  choices: readonly SwatchChoice<K>[];
  value: K | null;
  onChange: (key: K) => void;
}

export function Swatches<K extends string>({
  id,
  describedBy,
  choices,
  value,
  onChange,
}: SwatchesProps<K>): JSX.Element {
  const row = useFieldState();
  const lock = busyLockOf(row.busy === true);
  const change = lock.change(onChange);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const checked = choices.findIndex(({ key }) => key === value);
  const tabStop = checked < 0 ? 0 : checked;

  const handleKey = (event: KeyboardEvent<HTMLButtonElement>, at: number) => {
    const choice = choices[at];

    // (rev 1b) Space has no handler: the native click of the button chooses, one time.
    if (choice == null) return;
    const element = event.currentTarget;
    const style = element.ownerDocument.defaultView?.getComputedStyle(element);
    const rtl = style?.direction === "rtl";
    const next = rovingIndexOf(choices.length, at, event.key, rtl);
    const target = next == null ? undefined : choices[next];

    if (next == null || target == null) return;
    event.preventDefault();
    buttons.current[next]?.focus();
    change(target.key);
  };

  return (
    <div
      role="radiogroup"
      id={id}
      className="swatches"
      aria-labelledby={`${id}-label`}
      aria-describedby={describedBy}
      aria-invalid={row.invalid ? true : undefined}
      {...lock.marks}
    >
      {choices.map((choice, at) => (
        <button
          key={choice.key}
          ref={(element) => {
            buttons.current[at] = element;
          }}
          type="button"
          role="radio"
          className="swatch ring-in"
          aria-label={choice.label}
          aria-checked={choice.key === value}
          tabIndex={at === tabStop ? 0 : -1}
          disabled={row.disabled}
          style={{ "--swatch": choice.color } as CSSProperties}
          onClick={() => change(choice.key)}
          onPointerDown={lock.pointer()}
          onKeyDown={lock.key((event) => handleKey(event, at))}
        />
      ))}
    </div>
  );
}
