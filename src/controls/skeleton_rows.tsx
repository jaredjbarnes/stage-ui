// Placeholder rows that show while a list loads, so the list never says it
// is empty before it knows. `columns` is the row's grid (the list's own
// columns), and `widths` is the width of a bar in each column, in pixels.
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
