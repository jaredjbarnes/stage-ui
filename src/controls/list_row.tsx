import type { ReactNode } from "react";

// (design system 0.2.0) A list of things that open (agents, tools, roles, projects): List is the
// card (`.list`), ListRow a row button (`.lrow`): leading (an avatar, an icon), a title, a detail on
// one line (ellipsis: (DS-AT4) the detail element has the classes `d ellip`, and `.ellip` of
// css/base.css cuts it), trailing (a badge, a time, a chevron). min height 60 px. The whole row opens
// the thing. Focus: the ring inside the row (inset 4 px, radius 16), as stage-ui has it.
// A row with its own actions puts them in `trailing` as sm Buttons; their clicks do not open the row.
export function List(_props: { label: string; children: ReactNode }): JSX.Element {
  throw new Error("not implemented");
}

export function ListRow(_props: {
  title: string;
  detail?: string;
  leading?: ReactNode;
  trailing?: ReactNode;
  disabled?: boolean;
  onOpen: () => void;
}): JSX.Element {
  throw new Error("not implemented");
}
