import { GALLERY_CATALOG, type GalleryState } from "../testing/gallery_catalog";
import type { GalleryPresenter } from "./gallery_presenter";
import { GALLERY_SAMPLES } from "./gallery_samples";
import { SaveIndicators } from "./save_indicators";

// (design system 0.2.0) The gallery: each component of GALLERY_CATALOG in each of its states. The
// package page (`npm run gallery`) mounts it, and an app can mount it too (the squad: Platform,
// Design system), so a drift of the app CSS shows next to the library look. The focus state puts
// data-ring="on" around the sample: the ring shows with no keyboard. A catalog entry with no sample
// shows a line that says so.
// The releases of the catalog. The type is here, not in src/testing, because dist ships no types of
// src/testing and an app reads this one.
export type GalleryRelease = "0.2.0" | "0.3.0" | "0.3.1" | "0.4.0";

// (D34, TO BUILD) DesignGallery takes `gallery: GalleryPresenter` (required; built by the host at
// its root). It gives gallery.saveIndicators to <SaveIndicators player={...} />, and gives
// `gallery` to each sample: GallerySample becomes (state, gallery) => ReactNode.
export interface DesignGalleryProps {
  release?: GalleryRelease;
  // (D34) The root presenter of the gallery, built by the host outside React.
  gallery: GalleryPresenter;
}

export function DesignGallery({ release, gallery }: DesignGalleryProps): JSX.Element {
  const entries = GALLERY_CATALOG.filter((entry) => release == null || entry.release === release);

  return (
    <div className="dg">
      {/* (D33) The Save Indicators section comes first. */}
      {release == null || release === "0.4.0" ? <SaveIndicators player={gallery.saveIndicators} /> : null}
      {entries.map((entry) => {
        // (0.3.0) A second entry of one component has its own sample key.
        const key = entry.sample ?? entry.component;

        return (
          <section key={key} className="dg-entry" aria-label={key}>
            <h2 className="h2">
              {entry.component}{" "}
              {entry.sample != null ? <span className="small">{entry.sample} </span> : null}
              <span className="faint small">{entry.release}</span>
            </h2>
            {entry.states.map((state) => (
              <div key={state} className="dg-state">
                <div className="cap">{STATE_WORDS[state]}</div>
                <div className="dg-sample" data-ring={state === "focus" ? "on" : undefined}>
                  {sampleOf(key, state, gallery)}
                </div>
              </div>
            ))}
          </section>
        );
      })}
    </div>
  );
}

function sampleOf(key: string, state: GalleryState, gallery: GalleryPresenter) {
  const sample = GALLERY_SAMPLES[key];

  return sample == null ? <p className="dg-note">No sample for {key}.</p> : sample(state, gallery);
}

const STATE_WORDS: Readonly<Record<GalleryState, string>> = {
  rest: "Rest",
  hover: "Hover",
  focus: "Focus",
  error: "Error",
  disabled: "Disabled",
  read_only: "Read only",
  busy: "Busy",
  on: "On",
  off: "Off",
  empty: "Empty",
  long_text: "Long text",
  open: "Open",
};
