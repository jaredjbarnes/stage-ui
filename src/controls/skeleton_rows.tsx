// Placeholder rows that show while a list loads, so the list never says it
// is empty before it knows. `columns` is the row's grid (the list's own
// columns), and `widths` is the width of a bar in each column, in pixels.
// (DS-G) The line is BETWEEN rows only: `.skelrow:not(:first-child) { border-top }`. The first row
// of a list has no top line, so nothing pokes past the round corners of the box. A skeleton row
// after a real list row still gets its line. Jared: "The skeleton row has an extra border on the
// first row that is going outside the bounds of the rounded corners."
export function SkeletonRows({
  columns,
  widths,
}: {
  columns: string;
  widths: readonly number[];
}) {
  return (
    <>
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="skelrow"
          aria-hidden="true"
          style={{ gridTemplateColumns: columns, opacity: 1 - i / 4 }}
        >
          {widths.map((w, c) => (
            // The first bar grows a little in each row, so the rows do not look
            // the same.
            <span key={`${c}:${w}`} style={{ width: c === 0 ? w + i * 30 : w }} />
          ))}
        </div>
      ))}
    </>
  );
}
