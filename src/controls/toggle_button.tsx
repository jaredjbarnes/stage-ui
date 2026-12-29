import type { ButtonSize } from "./button";
import type { IconName } from "./icon";
import { ToggleItem } from "./toggle_item";

// (0.4.0, TOGGLE) A button that stays pressed: Bold, Pin, "Show timing", a filter that is a single
// action. It is a Button with aria-pressed:
//   <button type="button" class="btn secondary {size} ring-in tog[ on][ icon]"
//           aria-pressed={pressed} aria-label/title (icon only) disabled onClick={onToggle}>
// The label NEVER changes with the state (a screen reader says "Pin, toggle button, pressed"). For
// two different actions, use two Buttons.
// Look: off = the secondary Button. on = background var(--raise2), border-color var(--ink),
// color var(--ink). It gets the secondary press (STAGE-PRESS-02). Disabled: as Button.
// Not a Switch: a Switch is a setting row; a ToggleButton sits in a bar or beside other buttons.
export interface ToggleButtonProps {
  label: string;
  pressed: boolean;
  onToggle: () => void;
  size?: ButtonSize;
  icon?: IconName;
  iconOnly?: boolean;
  disabled?: boolean;
}

export function ToggleButton(props: ToggleButtonProps): JSX.Element {
  return <ToggleItem {...props} role={undefined} />;
}
