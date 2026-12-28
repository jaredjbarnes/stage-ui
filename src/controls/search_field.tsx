import type { RefObject } from "react";
import { Icon } from "./icon";

// (design system 0.2.0) CHANGE, breaking: the light runs only with `attention` (default false). Today it
// runs whenever the value is empty, so the same field shows the light "sometimes". Focus always shows
// the ring INSIDE the pill (ring-in), on any focus. A list search is `size="list"` (44 px, 15 px,
// as the squad's own list search today), and Escape clears a non-empty value (onChange("")). The
// squad's window/search/search_field.tsx is then deleted.
// The 60px search pill. It runs the travelling light while it waits for input
// (`attn`), and `/` anywhere on its panel focuses it (see `useSlashFocus`).
export function SearchField({
  value,
  onChange,
  placeholder,
  inputRef,
  onEnter,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  inputRef?: RefObject<HTMLInputElement>;
  onEnter?: () => void;
}) {
  return (
    <label className={`field fx${value === "" ? " attn" : ""}`}>
      <Icon name="search" color="var(--muted)" />
      <span className="sr">Search</span>
      <input
        ref={inputRef}
        data-panel-focus
        data-slash-focus
        value={value}
        placeholder={placeholder}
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
      <kbd>/</kbd>
    </label>
  );
}
