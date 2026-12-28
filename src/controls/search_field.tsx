import type { RefObject } from "react";
import { Icon } from "./icon";

// (design system 0.2.0) CHANGE, breaking: the light runs only with `attention` (default false). Today it
// runs whenever the value is empty, so the same field shows the light "sometimes". Focus always shows
// the ring INSIDE the pill (ring-in), on any focus. A list search is `size="list"` (44 px, 15 px,
// as the squad's own list search today), and Escape clears a non-empty value (onChange("")). The
// squad's window/search/search_field.tsx is then deleted.
// (DS-AT2) The props, typed. `size` and `attention` are the contract of 0.2.0; the body reads them
// when the developer builds DS-INPUT-02.
export type SearchFieldSize = "pill" | "list";

export interface SearchFieldProps {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  inputRef?: RefObject<HTMLInputElement>;
  onEnter?: () => void;
  // "pill" (default): 60 px. "list": 44 px, 15 px text, for a list search.
  size?: SearchFieldSize;
  // The travelling light runs only when true. Default false.
  attention?: boolean;
}

// The 60px search pill. It runs the travelling light while it waits for input
// (`attn`), and `/` anywhere on its panel focuses it (see `useSlashFocus`).
export function SearchField({
  value,
  onChange,
  placeholder,
  inputRef,
  onEnter,
}: SearchFieldProps) {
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
