import type { KeyboardEvent, Ref } from "react";
import { ICON_SIZE } from "./button";
import { Icon } from "./icon";
import type { ToggleButtonProps } from "./toggle_button";

// (0.4.0) One item of a toggle row: a ToggleButton, or a radio of a single ToggleGroup. A radio
// gives its state as aria-checked and takes a roving tabIndex; a ToggleButton gives aria-pressed.
export interface ToggleItemProps extends ToggleButtonProps {
  role: "radio" | undefined;
  tabIndex?: number;
  onKeyDown?: (event: KeyboardEvent<HTMLButtonElement>) => void;
  buttonRef?: Ref<HTMLButtonElement>;
}

export function ToggleItem({
  label,
  pressed,
  onToggle,
  size = "md",
  icon,
  iconOnly = false,
  disabled = false,
  role,
  tabIndex,
  onKeyDown,
  buttonRef,
}: ToggleItemProps): JSX.Element {
  const named = iconOnly ? label : undefined;
  const classes = ["btn", "secondary", size, "ring-in", "tog"];

  if (pressed) classes.push("on");
  if (iconOnly) classes.push("icon");

  return (
    <button
      ref={buttonRef}
      type="button"
      role={role}
      className={classes.join(" ")}
      aria-pressed={role == null ? pressed : undefined}
      aria-checked={role === "radio" ? pressed : undefined}
      aria-label={named}
      title={named}
      tabIndex={tabIndex}
      disabled={disabled}
      onClick={() => onToggle()}
      onKeyDown={onKeyDown}
    >
      {icon != null ? <Icon name={icon} size={ICON_SIZE[size]} /> : null}
      {iconOnly ? null : label}
    </button>
  );
}
