import { type ReactNode, useId } from "react";
import { ErrorTip } from "./error_tip";

// (design system 0.2.0) THE form layout. A form is a column of FormGroups; a FormGroup is one card
// (`.group`, radius 16, raise 0.045) of rows: FieldRow, TextArea, SelectRow, Tick, ValueRow. A thin
// line between rows. `title`: an optional small caps heading above the card (`.gcap`). `note`: a
// faint line under the card. Space: 24 px between groups, 8 px from title to card.
// A field never stands alone in a form. A field outside a form (an "add a folder" box next to its
// button, a list search) is a TextField or a SearchField.
//
// (design system 0.3.0, N-54) An error state for a problem of the whole group, which no one row
// owns ("Tick at least one day" for the Days group). An error needs a title: the type refuses
// `error` with no title, because the error is drawn as the caption of the group.
//   error given (a string or null; the app keeps the prop while the form shows):
//     <div class="fgroup{bad}" role="group" aria-labelledby={`${id}-title`}
//          aria-describedby={hasError ? `${id}-error` : undefined}>
//       <div class="cap gcap">{hasError ? <ErrorTip rowId={id} label={title} text={error}/> : null}
//         <span id={`${id}-title`}>{title}</span></div>
//       <div class="group">…</div>
//       {note}
//       <span id={`${id}-error`} class="sr" aria-live="polite">{hasError ? error : ""}</span>
//     </div>
//     The error is the red disc LEFT of the caption, as FieldLabel draws it left of a label (DS-G3).
//     No error line (DS-G2). The class `bad` on .fgroup draws the card edge in --bad (1 px inset), as
//     a row with an error. The live copy is always present, so a new error is read (S-01).
//   error absent (undefined): the 0.2.0 markup, with no role, no ids and no live copy.
// "" counts as no error. A new error does not open the tip by itself (as ErrorTip).
export type FormGroupProps = {
  note?: string;
  children: ReactNode;
} & ({ title?: string; error?: undefined } | { title: string; error: string | null });

export function FormGroup(props: FormGroupProps): JSX.Element {
  const { title, note, children } = props;

  if (props.error === undefined) {
    return (
      <div className="fgroup">
        {title != null ? <div className="cap gcap">{title}</div> : null}
        <div className="group">{children}</div>
        {note != null ? <div className="foot">{note}</div> : null}
      </div>
    );
  }

  return (
    <ErrorGroup title={props.title} error={props.error} note={note}>
      {children}
    </ErrorGroup>
  );
}

// The group with an error state (the error prop is given, maybe null).
function ErrorGroup({
  title,
  error,
  note,
  children,
}: {
  title: string;
  error: string | null;
  note?: string;
  children: ReactNode;
}): JSX.Element {
  const id = useId();
  const hasError = error != null && error !== "";

  return (
    <div
      className={`fgroup${hasError ? " bad" : ""}`}
      role="group"
      aria-labelledby={`${id}-title`}
      aria-describedby={hasError ? `${id}-error` : undefined}
    >
      <div className="cap gcap">
        {hasError ? <ErrorTip rowId={id} label={title} text={error} /> : null}
        <span id={`${id}-title`}>{title}</span>
      </div>
      <div className="group">{children}</div>
      {note != null ? <div className="foot">{note}</div> : null}
      <span id={`${id}-error`} className="sr" aria-live="polite">
        {hasError ? error : ""}
      </span>
    </div>
  );
}
