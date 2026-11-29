# Zensical 0.1.4 extension points + layerchart 2.13.0 box plots

Probes: `/tmp/opencode/zprobe` (site build), `/tmp/opencode/lcprobe` (vite + SSR render);
`zensical/…` below is the installed package in the project venv.

## Q1 — no Python plugin API in 0.1.4

- Public Python surface is `build/serve/version` only (`zensical/zensical.pyi`): no entry points,
  no local module path.
- `plugins = [...]` is a **compat allowlist, not a loader**: fixed MkDocs names map onto built-in
  extensions and unimplemented options are dropped (`config.py:129-215`, `config.py:2369`); an
  unknown name is silently discarded (`["myplugin"]` + `--strict` ⇒ clean). `hooks` is accepted
  (`config.py:568-580`) but never runs (a raising hook and a missing file both build clean).
- `extra_javascript` works (`config.py:563`, `config.py:1715`) and `docs/` assets are copied
  verbatim. Module type is inferred only for `.mjs`, so pin it:
  `{ path = "assets/charts/c2s-charts.js", type = "module" }` ⇒ `<script … type="module">`.
  `extra_css` works the same way for a stylesheet shipped next to the bundle.
- **No sanitising**: `<script type="module">`, `<iframe src=…>`, `<c2s-chart data-k="v">fallback
  </c2s-chart>` and `<div data-probe="hello">` all survive byte-for-byte in `site/index.html`;
  only HTML inside fenced code is escaped.

**Ship a web component** as `extra_javascript = [{path, type="module"}]` defining the element plus
a raw `<c2s-chart …>` in Markdown — the only supported path today.

## Q2 — layerchart 2.13.0 ships `BoxPlot`

- Export: root re-exports components (`dist/index.d.ts` → `dist/components/index.js:25`) ⇒
  `import { Chart, Svg, BoxPlot, Axis } from "layerchart"`; also `BoxPlot.svg` / `.canvas`.
- Props (`BoxPlot.shared.svelte.d.ts`): `data: Object` (**one datum**) with accessors
  `min q1 median q3 max outliers` **or** `values` (raw samples → d3 `quantile`, 1.5×IQR fences,
  `iqrMultiplier`); plus `width capWidth radius outlierRadius tooltip`.
- Orientation comes from the chart: `valueAxis="x"` ⇒ horizontal (`BoxPlot.base.svelte`). Marks
  need a layer (`Chart > Svg > …`); a bare `<Axis>`/`<BoxPlot>` child of `Chart` throws Svelte
  `missing_context` (probed).

```svelte
<Chart {data} ssr width={720} height={260} valueAxis="x" xScale={scaleLog()} xDomain={[1, 100]}
  y="category" yScale={scaleBand().padding(0.2)}>
  <Svg>{#each data as d (d.category)}
    <BoxPlot data={d} min="min" q1="q1" median="median" q3="q3" max="max" outliers="outliers" />
  {/each}<Axis placement="bottom" /><Axis placement="left" /></Svg>
</Chart>
```

Data shape: `[{ category: "shortest_1", min, q1, median, q3, max, outliers: [22, 40] }]`, or
`[{ category, values: [raw…] }]` to let the mark compute the five numbers. Outliers are
**unlabelled circles** (`lc-boxplot-outlier`) — add `<Labels>`/`<Text>` or `tooltip`.

**Shipped:** `extra_javascript` + `<c2s-speedup>`/`<c2s-boxplot>` — a Svelte custom-element bundle
under `docs/assets/charts/` (module plus an `extra_css` stylesheet), replacing the former iframes.
