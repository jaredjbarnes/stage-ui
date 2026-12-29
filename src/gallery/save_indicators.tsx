// (0.4.0 gallery, D33, Jared: "make a section like you did in the mockup that I can use", "Call the
// section Save Indicators") One place for every save surface, laid out like save-states-mock.html.
// DesignGallery renders it FIRST, before the catalog entries, as
// <section className="dg-entry" id="save-indicators" aria-label="Save Indicators"> with
// <h2 className="h2">Save Indicators</h2>, when `release` is absent or "0.4.0".
// Parts, in this order, each with a cap line:
//   1. "Play a save": SavePlayerControls over ONE SavePlayerPresenter (useOwnedPresenter). Every
//      surface in part 2 takes its `save`.
//   2. "Every surface": a FormGroup with a FieldRow (TextInput), a SelectRow, a TextArea row (the
//      disc on the label line) and a Tick row; a SaveGroup "Limits" with two FieldRows (its quiet
//      overlay and its head); BareField TextInput at md, sm and xs; BareTogglesOnSave (a bare
//      CheckInput and SwitchInput at md, sm and xs); a RangeInput in a FieldRow and a bare range,
//      whose onCommit calls handlePlay.
//   3. "Each step, held still": four FieldRows with a fixed save: idle, saving, saved, failed
//      (with onRetry). They do not take the player.
//   4. "Unsaved": a FieldRow with `unsaved` and a SaveGroup with changedCount 2.
// The SaveMark catalog sample keeps its states but drops its player (SavePlayer moves here). The
// RangeInput sample keeps its own save cycle (Jared asked for it there).
export function SaveIndicators(): JSX.Element {
  throw new Error("not implemented");
}
