// (design system 0.2.0) Text that acts. Two kinds, never a Button look:
//   TextLink      an in-app move (open an agent, a message): <button class="tlink ring-in">,
//                 ink color, underline on hover and focus.
//   ExternalLink  a web address: <a href target="_blank" rel="noreferrer" class="tlink ring-in">
//                 with the "external" icon after the text.
// Focus: the ring inside the text box (2 px inset), radius 6.
export function TextLink(_props: { label: string; onOpen: () => void; title?: string }): JSX.Element {
  throw new Error("not implemented");
}

export function ExternalLink(_props: { label: string; href: string }): JSX.Element {
  throw new Error("not implemented");
}
