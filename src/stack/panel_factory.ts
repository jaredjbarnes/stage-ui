import type { PanelOptions } from "./panel_options";
import type { PanelPresenter } from "./panel_presenter";

// Makes the presenter of a panel for a route. Each app gives its own.
export type PanelFactory<R> = (route: R, options: PanelOptions<R>) => PanelPresenter;
