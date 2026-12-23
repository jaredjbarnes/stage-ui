import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import dts from "vite-plugin-dts";
import { defineConfig } from "vitest/config";

const root = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig({
  esbuild: { jsx: "automatic" },
  test: { environment: "node", globals: true },
  build: {
    target: "es2022",
    minify: false,
    sourcemap: true,
    emptyOutDir: true,
    outDir: "dist",
    lib: { entry: { index: resolve(root, "src/index.ts") }, formats: ["es"] },
    rollupOptions: {
      external: [/^react/, /^@j13b\//],
      output: { preserveModules: true, preserveModulesRoot: "src", entryFileNames: "[name].js" },
    },
  },
  plugins: [
    dts({
      include: ["src/**/*"],
      exclude: ["**/*.test.ts", "**/*.test.tsx", "**/__tests__/**", "src/testing/**"],
      rollupTypes: false,
    }),
  ],
});
