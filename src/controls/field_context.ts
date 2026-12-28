import { createContext, useContext } from "react";

// (design system 0.2.0) What a form row tells the control inside it. FieldRow gives it, so a
// TextInput in a row with an error is aria-invalid with no prop from the app.
export interface FieldState {
  invalid: boolean;
}

export const FieldContext = createContext<FieldState>({ invalid: false });

export function useFieldState(): FieldState {
  return useContext(FieldContext);
}
