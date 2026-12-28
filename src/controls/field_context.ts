import { createContext, useContext } from "react";

// (design system 0.2.0) What a form row tells the control inside it. FieldRow gives it, so a
// TextInput in a row with an error is aria-invalid with no prop from the app.
// (DS-G) `disabled` moved to the row: FieldRow disabled dims the WHOLE row (the label too, Jared:
// "the disabled one should have the label contrast as well"), and the control inside reads it here.
// TextInput and DateInput have no disabled prop of their own.
export interface FieldState {
  invalid: boolean;
  disabled: boolean;
}

export const FieldContext = createContext<FieldState>({ invalid: false, disabled: false });

export function useFieldState(): FieldState {
  return useContext(FieldContext);
}
