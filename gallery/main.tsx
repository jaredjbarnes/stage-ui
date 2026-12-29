import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "../css/tokens.css";
import "../css/base.css";
import { DesignGallery, GalleryPresenter, trackFocusRing } from "../src/index";

// (design system 0.2.0) The gallery page of the package: `npm run gallery`. It is not in dist.
// The body of the stage page does not scroll, so this page lets the root scroll.
const root = document.getElementById("root");

if (root == null) throw new Error("The gallery page has no #root element.");
root.style.overflow = "auto";
// (D17) The sticky focus ring: installed once at the root of the page, for the life of the page.
trackFocusRing(document);
// (D34, TO BUILD) The gallery root presenter: built here once, outside React, for the life of the
// page: const gallery = new GalleryPresenter(); then <DesignGallery gallery={gallery} />.
// index.ts exports GalleryPresenter (and GalleryPresenterConfig) next to DesignGallery.
const gallery = new GalleryPresenter();

createRoot(root).render(
  <StrictMode>
    <DesignGallery gallery={gallery} />
  </StrictMode>
);
