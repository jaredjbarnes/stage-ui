// (design system 0.2.0) A field that stands alone, outside a form: the 44 px pill of a list search
// with no icon, a hidden label (aria-label), 15 px sans. Kinds text and password. Enter calls onEnter.
// Focus: the ring INSIDE the pill (inset 3 px). Used for an inline "add" box beside its Button.
export function TextField({
  label,
  value,
  placeholder,
  kind = "text",
  disabled,
  invalid = false,
  onChange,
  onEnter,
}: {
  label: string;
  value: string;
  placeholder?: string;
  kind?: "text" | "password";
  disabled?: boolean;
  invalid?: boolean;
  onChange: (text: string) => void;
  onEnter?: () => void;
}): JSX.Element {
  return (
    <div className={`field list ring-in-within${invalid ? " bad" : ""}`}>
      <input
        type={kind}
        aria-label={label}
        aria-invalid={invalid ? true : undefined}
        value={value}
        placeholder={placeholder}
        disabled={disabled}
        autoComplete="off"
        spellCheck={false}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && onEnter != null) {
            e.preventDefault();
            onEnter();
          }
        }}
      />
    </div>
  );
}
