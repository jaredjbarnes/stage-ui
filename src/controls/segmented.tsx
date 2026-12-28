export interface SegOption<K extends string> {
  key: K;
  label: string;
  // A quiet count after the label ("Env 2").
  count?: number;
}

// (design system 0.2.0) CHANGE: each segment has `ring-in` (the ring inside the segment). Arrow keys
// move the selection (roving tabindex: only the selected segment is in the Tab order). Use it for 2
// to 4 named views; a choice of more is a SelectRow.
// A pill track of mutually exclusive choices; the selected segment is filled.
export function Segmented<K extends string>({
  options,
  value,
  onChange,
  label,
  small,
}: {
  options: readonly SegOption<K>[];
  value: K;
  onChange: (k: K) => void;
  label: string;
  small?: boolean;
}) {
  return (
    <div className={`seg${small ? " sm" : ""}`} role="tablist" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.key}
          type="button"
          role="tab"
          aria-selected={o.key === value}
          onClick={() => onChange(o.key)}
        >
          {o.label}
          {o.count != null && o.count > 0 ? <span className="n">{o.count}</span> : null}
        </button>
      ))}
    </div>
  );
}
