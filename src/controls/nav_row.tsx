import { Icon } from "./icon";

// (0.4.0, ACCORDION, Jared 2026-12-29: "We often have a navigation row within a group of field
// rows") A row of a FormGroup that OPENS another panel: "Instructions", "Roles 3". It reads as a
// field row: the label at the left, an optional value at the right (--muted), and the chevron
// (Icon "chev", 16 px, --faint) at the right edge.
//   <button type="button" class="fr nav ring-in" onClick={onOpen} disabled>
//     <span class="l">{label}</span>[<span class="v">{value}</span>]<Icon name="chev" size={16} />
//   </button>
// The whole row is the button (Enter and Space press it). Disabled: opacity 0.4, no press.
// DisclosureRow is its sibling: the same row, but its chevron turns down and its rows open in place.
export interface NavRowProps {
  label: string;
  value?: string;
  onOpen: () => void;
  disabled?: boolean;
}

export function NavRow({ label, value, onOpen, disabled = false }: NavRowProps): JSX.Element {
  return (
    <button type="button" className="fr nav ring-in" onClick={() => onOpen()} disabled={disabled}>
      <span className="l">{label}</span>
      {value != null ? <span className="v">{value}</span> : null}
      <Icon name="chev" size={16} />
    </button>
  );
}
