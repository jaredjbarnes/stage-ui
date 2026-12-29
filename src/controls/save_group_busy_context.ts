import { createContext } from "react";

// (0.4.0, SAVE-LOCK) True while the SaveGroup around a row saves (its save is "saving"). SaveGroup
// provides it; each row reads it and sets FieldState.busy = its own save is saving OR this. So
// every member is locked while the group saves, with no prop on each row.
export const SaveGroupBusyContext = createContext<boolean>(false);
