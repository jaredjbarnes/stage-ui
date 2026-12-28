// (design system 0.2.0, DS-G) The description of a field, behind an info icon after its label.
// Jared: "descriptions for the inputs to be after the label of the input will be an information
// icon they can click and a popover shows them more information."
//
// Draw: a <button type="button" class="ib finfo ring-in"> with Icon "info" (16 px, --faint; --ink on
// hover), aria-label "About <label>", aria-expanded, aria-controls = the popover id. Its hit box is
// 28 x 28 inside the 50 px row (no taller row). In a SelectRow it sits above the select (z-index),
// so a click on it does not open the select.
// Act: a click, Enter or Space toggles a Popover (role "dialog", label "About <label>",
// placement bottom/start, focus "box", class "tip": max width 280 px, 13 px --muted text).
// Escape closes it and the focus goes back to the button; a click outside or a Tab out closes it.
// It works in a disabled row too (the person may ask why the field is off).
// The text is also in the DOM at all times as <span id="<rowId>-desc" class="sr">, the description
// of the control (describedByOf), so a screen reader reads it with no click.
export interface InfoTipProps {
  rowId: string;
  label: string;
  text: string;
}

export function InfoTip(_props: InfoTipProps): JSX.Element {
  throw new Error("not implemented");
}
