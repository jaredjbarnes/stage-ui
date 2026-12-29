// (0.3.1) The <textarea> of TextArea, as a control. TextArea (the stacked row) now composes it; a
// BareField can hold it. One implementation of the growth (rowsFor), the count and the focus props.
// Draw (a fragment):
//   <textarea id={id} className={`tarea${mono ? " mono" : ""}`} rows={rowsFor(lines, minRows,
//     maxRows)} value placeholder readOnly disabled={field.disabled}
//     aria-invalid={field.invalid || undefined} aria-describedby={describedBy}
//     data-panel-focus={panelFocus ? "" : undefined} onChange=… />
//   {max != null ? <span className="count">{value.length} / {max}</span> : null}
// autoFocus: one time on mount with preventScroll (as TextInput). field = useFieldState().
// TextArea 0.3.1 keeps its props and markup: <div class="fr stack …"><div class="fhead"><FieldLabel/>
// </div><FieldContext.Provider …><TextAreaInput …/></FieldContext.Provider></div>.
export interface TextAreaInputProps {
  id: string;
  describedBy?: string;
  value: string;
  placeholder?: string;
  minRows?: number;
  maxRows?: number;
  max?: number;
  mono?: boolean;
  readOnly?: boolean;
  onChange: (text: string) => void;
  panelFocus?: boolean;
  autoFocus?: boolean;
}

export function TextAreaInput(props: TextAreaInputProps): JSX.Element {
  void props;
  throw new Error("not implemented");
}
