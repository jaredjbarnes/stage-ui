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
// onChange(the key there). Space on the focused swatch calls onChange(its key).
// disabled from the row (FieldContext): every button is disabled, nothing calls onChange.
// The library knows no palette: `color` is any CSS color ("#f43f5e", "var(--avatar-rose)").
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

export function Swatches<K extends string>(props: SwatchesProps<K>): JSX.Element {
  void props;
  throw new Error("not implemented");
}
