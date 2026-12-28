import type { ReactNode } from "react";

// (design system 0.2.0) THE form layout. A form is a column of FormGroups; a FormGroup is one card
// (`.group`, radius 16, raise 0.045) of rows: FieldRow, TextArea, SelectRow, Tick, ValueRow. A thin
// line between rows. `title`: an optional small caps heading above the card (`.gcap`). `note`: a
// faint line under the card. Space: 24 px between groups, 8 px from title to card.
// A field never stands alone in a form. A field outside a form (an "add a folder" box next to its
// button, a list search) is a TextField or a SearchField.
export function FormGroup(_props: {
  title?: string;
  note?: string;
  children: ReactNode;
}): JSX.Element {
  throw new Error("not implemented");
}
