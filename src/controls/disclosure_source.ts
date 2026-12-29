import type { DisclosurePresenter } from "./disclosure_presenter";
import type { OneOpenPresenter } from "./one_open_presenter";

// (0.4.0, ACCORDION) Where a DisclosureRow or a DisclosureSection keeps its open state. One of three,
// chosen once when the component is built (not a flag checked on each render):
//   absent           the component makes its own DisclosurePresenter(defaultOpen) (uncontrolled).
//   { disclosure }   the app's DisclosurePresenter: the app can open it (handleOpen), for example
//                    when a hidden row gets an error at Save (controlled).
//   { oneOpen }      a key in the app's OneOpenPresenter: open when openKey === key.
export interface OneOpenSlot {
  presenter: OneOpenPresenter;
  key: string;
}

export type DisclosureSource = { disclosure: DisclosurePresenter } | { oneOpen: OneOpenSlot };
