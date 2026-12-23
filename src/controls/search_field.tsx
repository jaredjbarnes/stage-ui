import type { RefObject } from "react";
import { Icon } from "./icon";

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
