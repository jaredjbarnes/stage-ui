import type { Schedule } from "../time/schedule";
import type { SavePlayerPresenter } from "./save_player_presenter";

// (0.4.0 gallery, D34, Jared: "build the gallery players at the root, always build that way")
// The root presenter of the gallery. It owns every presenter that the gallery samples use, so no
// gallery view makes one. The host builds ONE GalleryPresenter at its root, outside React, and
// passes it to <DesignGallery gallery={...} />:
//   - gallery/main.tsx: a module constant, for the life of the page.
//   - an app (the squad Design system panel): its own root presenter builds it and disposes it.
// It holds two SavePlayerPresenters with the same schedule: `saveIndicators` (the Save Indicators
// section) and `rangeCycle` (the save cycle of the RangeInput sample). A new gallery presenter is
// a new field here, never a hook in a sample.
// The constructor is pure (D33b): it only builds the players. dispose() disposes each player once.
export interface GalleryPresenterConfig {
  // The timer of the fake writes; default scheduleTimeout. A test gives a recording schedule.
  schedule?: Schedule;
}

export class GalleryPresenter {
  constructor(config: GalleryPresenterConfig = {}) {
    throw new Error("not implemented");
  }

  get saveIndicators(): SavePlayerPresenter {
    throw new Error("not implemented");
  }

  get rangeCycle(): SavePlayerPresenter {
    throw new Error("not implemented");
  }

  dispose(): void {
    throw new Error("not implemented");
  }
}
