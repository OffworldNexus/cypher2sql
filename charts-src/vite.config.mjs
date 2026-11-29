import { resolve } from "node:path";

import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig } from "vite";

// One ES bundle defining the two custom elements the performance page mounts, published into
// `docs/assets/charts/` next to the extracted stylesheet. Stable, hash-free filenames keep the
// committed output byte-identical between builds: Zensical copies these files verbatim, loads the
// module through `extra_javascript`, and the tests compare `c2s-charts.data.json` with
// `scripts/bench/bench.json`.
//
// Only the two elements are compiled as custom elements; `customElement` is a filename predicate
// so layerchart's own components keep their normal compilation.
const isElement = (filename) =>
  filename.endsWith("/src/Speedup.svelte") || filename.endsWith("/src/Boxplot.svelte");

export default defineConfig({
  plugins: [svelte({ compilerOptions: { customElement: ({ filename }) => isElement(filename) } })],
  build: {
    outDir: resolve(import.meta.dirname, "../docs/assets/charts"),
    emptyOutDir: true,
    target: "es2022",
    lib: {
      entry: resolve(import.meta.dirname, "src/elements.js"),
      formats: ["es"],
      fileName: () => "c2s-charts.js",
      cssFileName: "c2s-charts",
    },
    rollupOptions: {
      output: {
        // One file: the elements share layerchart and the generated dataset, and a code-split
        // chunk would be a second unversioned URL under `assets/charts/`.
        codeSplitting: false,
      },
    },
  },
});
