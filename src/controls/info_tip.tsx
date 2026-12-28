// (design system 0.2.0, DS-G) The description of a field, behind an info icon after its label.
// Jared: "descriptions for the inputs to be after the label of the input will be an information
// icon they can click and a popover shows them more information."
// = TipButton with id `${rowId}-info`, icon "info", label "About <label>", tone "info". The class
// `finfo` is on the button too (the CSS and the tests find it by that name).
export interface InfoTipProps {
  rowId: string;
  label: string;
  text: string;
}

export function InfoTip(_props: InfoTipProps): JSX.Element {
  throw new Error("not implemented");
}
