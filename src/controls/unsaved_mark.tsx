// (0.4.0, SAVEGROUP) The mark of a SaveGroup member whose draft differs from the saved value. An
// overlay: no layout space and no pointer events (the row is position relative). The sr word is
// not live: a screen reader would say it on each key. Its LOOK is on hold (save_mark.tsx); the CSS
// gives the structure only.
// (rev 11, D28) The LOOK: no colour. .smark.unsaved::before is a 6 px dot in the gutter, left of
// the label: position absolute; left 7px (div.bare: 3px); top 50%; margin-top -3px; radius 50%;
// background var(--ink); opacity 0.7. The 3 px --ai bar is REMOVED. The label does not move.
export function UnsavedMark(): JSX.Element {
  return (
    <span className="smark unsaved">
      <span className="sr">Unsaved</span>
    </span>
  );
}
