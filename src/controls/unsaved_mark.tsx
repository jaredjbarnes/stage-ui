// (0.4.0, SAVEGROUP) The mark of a SaveGroup member whose draft differs from the saved value. An
// overlay: no layout space and no pointer events (the row is position relative). The sr word is
// not live: a screen reader would say it on each key. Its LOOK is on hold (save_mark.tsx); the CSS
// gives the structure only.
export function UnsavedMark(): JSX.Element {
  return (
    <span className="smark unsaved">
      <span className="sr">Unsaved</span>
    </span>
  );
}
