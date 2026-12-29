import type { RefObject } from "react";
import { Icon } from "./icon";

// (design system 0.2.0) CHANGE, breaking: the light runs only with `attention` (default false). Today it
// runs whenever the value is empty, so the same field shows the light "sometimes". Focus always shows
// the ring INSIDE the pill (ring-in), on any focus. A list search is `size="list"` (44 px, 15 px,
// as the squad's own list search today), and Escape clears a non-empty value (onChange("")). The
// squad's window/search/search_field.tsx is then deleted.
// (DS-AT2) The props, typed.
// (0.3.1, SIZE) "list" is the md size of the control scale (--h-md 44 px, --ctl-r-md, --ctl-px-md,
// --ctl-t-md). "pill" (60 px) stays: the large search of a page, not a control size.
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

// The search pill: 60 px ("pill"), or 44 px for a list ("list"). The travelling light runs only
// with `attention`. Focus shows the ring inside the pill. `/` anywhere on its panel focuses it (see
// `useSlashFocus`). Escape clears a value that is not empty; on an empty value it does nothing, so
// the key goes on to the panel.
export function SearchField({
  value,
  onChange,
  placeholder,
  inputRef,
  onEnter,
  size = "pill",
  attention = false,
}: SearchFieldProps) {
  const isList = size === "list";

  return (
    <label className={`field ring-in-within${isList ? " list" : ""}${attention ? " attn" : ""}`}>
      <Icon name="search" color="var(--muted)" size={isList ? 18 : 20} />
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
          } else if (e.key === "Escape" && value !== "") {
            e.preventDefault();
            e.stopPropagation();
            onChange("");
          }
        }}
      />
      {isList ? null : <kbd>/</kbd>}
    </label>
  );
}
