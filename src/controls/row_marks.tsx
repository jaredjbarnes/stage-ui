import { SaveMark } from "./save_mark";
import type { SaveState } from "./save_state";
import { UnsavedMark } from "./unsaved_mark";

// (0.4.0, SAVE rev 9) The overlays at the end of a container: the unsaved bar of a SaveGroup member,
// then the save overlay as the LAST child (when `save` is given). Both take no layout space.
export interface RowMarksProps {
  save?: SaveState;
  unsaved?: boolean;
}

export function RowMarks({ save, unsaved = false }: RowMarksProps): JSX.Element {
  return (
    <>
      {unsaved ? <UnsavedMark /> : null}
      {save != null ? <SaveMark save={save} /> : null}
    </>
  );
}
