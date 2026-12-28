import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

// (design system 0.2.0) The gallery page: `npm run gallery`. Its own root, so the library build
// (vite.config.ts) never includes it.
export default defineConfig({
  root: fileURLToPath(new URL(".", import.meta.url)),
  esbuild: { jsx: "automatic" },
});
