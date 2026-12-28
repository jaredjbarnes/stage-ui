import { Icon } from "./icon";

// (design system 0.2.0) Text that acts. Two kinds, never a Button look:
//   TextLink      an in-app move (open an agent, a message): <button class="tlink ring-in">,
//                 ink color, underline on hover and focus.
//   ExternalLink  a web address: <a href target="_blank" rel="noreferrer" class="tlink ring-in">
//                 with the "external" icon after the text.
// Focus (DS-G, changed): the ring sits further from the text, and the line does not grow. Jared:
// "we don't need to make the height of the element bigger just have the offset of the circling
// highlight not be so close to the text." The CSS of `.tlink`:
//   padding 6px 8px and margin -6px -8px: the box grows, the negative margin gives the space back,
//   so the line box and the layout keep their height and width;
//   (DS-G ruling 4) --r: 10px is set on `.tlink` itself (the ring rule reads var(--r) from the
//   element, as for every control). The ring rule of .tlink sets only inset 0 (not 3px): its inner
//   edge is 3 px from the text top and bottom and 5 px from its ends. The ring is still inside the box of the link (no
//   negative inset), so the DS-RING-01 rule holds.
// A parent with overflow hidden and no padding cuts the 6 px; the List and FormGroup rows have
// padding of 18 px or more.
export function TextLink({
  label,
  onOpen,
  title,
}: {
  label: string;
  onOpen: () => void;
  title?: string;
}): JSX.Element {
  return (
    <button type="button" className="tlink ring-in" title={title} onClick={onOpen}>
      {label}
    </button>
  );
}

export function ExternalLink({ label, href }: { label: string; href: string }): JSX.Element {
  return (
    <a className="tlink ring-in" href={href} target="_blank" rel="noreferrer">
      {label}
      <Icon name="external" size={14} />
    </a>
  );
}
