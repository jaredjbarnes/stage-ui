import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "../css/tokens.css";
import "../css/base.css";
import { DesignGallery } from "../src/index";

// (design system 0.2.0) The gallery page of the package: `npm run gallery`. It is not in dist.
// The body of the stage page does not scroll, so this page lets the root scroll.
const root = document.getElementById("root");

if (root == null) throw new Error("The gallery page has no #root element.");
root.style.overflow = "auto";
createRoot(root).render(
  <StrictMode>
    <DesignGallery />
  </StrictMode>
);
