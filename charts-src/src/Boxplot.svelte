<svelte:options customElement={{ tag: "c2s-boxplot", shadow: "none" }} />

<script>
  import { Axis, BoxPlot, Chart, Grid, Layer, Tooltip } from "layerchart";

  import { bench } from "./lib/benchData.js";
  import { milliseconds } from "./lib/format.js";
  import { logScale } from "./lib/logScale.js";
  import { palette, surfaceVars } from "./lib/theme.svelte.js";
  import { boxProblem } from "./lib/validate.js";

  let width = $state(0);
  let height = $state(0);

  // One row per (shape, engine): two boxes per shape, PostgreSQL above Neo4j. The build computed
  // min/q1/median/q3/max/outliers from the artifact's raw `samples_ms`, so the drawn five numbers
  // are the published ones, not a second estimate.
  const rows = Array.isArray(bench?.box) ? bench.box : [];
  const problem = boxProblem(bench?.box);
  if (problem) console.error(`c2s-boxplot: ${problem}`);

  const categories = rows.map((row) => row.category);
  const bandPadding = 0.2;
  const labels = new Map(
    rows.map((row) => [row.category, row.engineKey === "postgres" ? row.label : ""]),
  );

  const axis = logScale();
  const xDomain = [0.25, 200];
  const colours = $derived(palette());
  const compact = $derived(width > 0 && width < 430);
  const fontSize = $derived(compact ? 9.5 : 10.5);
  const padding = $derived({
    top: 6,
    right: compact ? 36 : 48,
    bottom: 32,
    left: compact ? 78 : 112,
  });
  // d3 band step: range / (n - paddingInner + 2 * paddingOuter), paddingInner === paddingOuter.
  const halfStep = $derived(
    Math.max(0, height - padding.top - padding.bottom) /
      (2 * (categories.length + bandPadding)),
  );
  const tickLabel = (value) => labels.get(String(value)) ?? "";
  const medianLabel = (value) => {
    const row = rows.find((candidate) => candidate.category === String(value));
    return row ? milliseconds(row.median) : "";
  };
</script>

<div class="frame" style={surfaceVars(colours)}>
  <p class="title">End-to-end latency by query shape</p>
  <p class="subtitle">
    25 timed runs per box · box = quartiles, whisker = 1.5×IQR, dot = outlier · log ms, lower is
    better · number = median
  </p>
  <p class="legend">
    <span class="legend__item">
      <span class="legend__swatch" style={`background:${colours.postgres}`}></span>PostgreSQL
    </span>
    <span class="legend__item">
      <span class="legend__swatch" style={`background:${colours.neo4j}`}></span>Neo4j
    </span>
  </p>
  {#if problem}
    <p class="c2s-error" role="alert">Chart failed to render: {problem}.</p>
  {:else}
    <div class="chart" bind:clientWidth={width} bind:clientHeight={height}>
      {#if width > 0 && height > 0}
        <Chart
          data={rows}
          x="median"
          y="category"
          valueAxis="x"
          xScale={axis}
          xDomain={xDomain}
          yDomain={categories}
          width={width}
          height={height}
          padding={padding}
          bandPadding={bandPadding}
          axis={false}
          grid={false}
          rule={false}
          labels={false}
          points={false}
          highlight={false}
        >
          <Layer>
            <Grid x={{ stroke: colours.grid, strokeWidth: 1 }} />
            {#each rows as row (row.category)}
              <BoxPlot
                data={row}
                min="min"
                q1="q1"
                median="median"
                q3="q3"
                max="max"
                outliers="outliers"
                capWidth={0.5}
                radius={2}
                outlierRadius={compact ? 2 : 2.5}
                fill={row.engineKey === "postgres" ? colours.postgres : colours.neo4j}
                fillOpacity={0.9}
                stroke={row.engineKey === "postgres" ? colours.postgres : colours.neo4j}
                strokeWidth={1.1}
                tooltip
              />
            {/each}
            <Axis
              placement="right"
              tickLength={0}
              tickMarks={false}
              format={medianLabel}
              tickLabelProps={{ fontSize: compact ? 9 : 10, fill: colours.text, dx: 2 }}
            />
            <Axis
              placement="left"
              tickLength={0}
              tickMarks={false}
              format={tickLabel}
              tickLabelProps={{ fontSize, fill: colours.text, dy: halfStep }}
            />
            <Axis
              placement="bottom"
              label="ms, log scale · lower is better"
              labelProps={{ fontSize: compact ? 9.5 : 10.5, fill: colours.muted }}
              tickLabelProps={{ fontSize, fill: colours.text }}
              tickLength={3}
            />
          </Layer>
          <Tooltip.Root portal={false} variant="none" classes={{ content: "c2s-tip" }}>
            {#snippet children({ data })}
              <p class="c2s-tip__title">{data.label}</p>
              <div class="c2s-tip__row">
                <span>Engine</span>
                <strong>{data.engine}</strong>
              </div>
              <div class="c2s-tip__row">
                <span>Median</span>
                <strong>{data.median.toFixed(3)} ms</strong>
              </div>
              <div class="c2s-tip__row c2s-tip__muted">
                <span>Quartiles</span>
                <span>
                  {data.q1.toFixed(3)} – {data.q3.toFixed(3)} ms
                </span>
              </div>
              <div class="c2s-tip__row c2s-tip__muted">
                <span>Whiskers</span>
                <span>
                  {data.min.toFixed(3)} – {data.max.toFixed(3)} ms
                </span>
              </div>
              <div class="c2s-tip__row c2s-tip__muted">
                <span>Outliers</span>
                <span>{data.outliers.length} of {data.samples} runs</span>
              </div>
              <div class="c2s-tip__row c2s-tip__muted">
                <span>Rows returned</span>
                <span>{data.rows}</span>
              </div>
            {/snippet}
          </Tooltip.Root>
        </Chart>
      {:else}
        <p class="c2s-placeholder" role="status">Chart has no size yet; it will draw as soon as the page gives it one.</p>
      {/if}
    </div>
  {/if}
</div>

<style>
  .frame {
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    gap: 2px;
    width: 100%;
    height: 100%;
    padding: 10px 12px 8px;
    background: var(--c2s-surface);
    color: var(--c2s-text);
    border-radius: 8px;
    overflow: hidden;
  }

  .title {
    margin: 0;
    font-size: 15px;
    font-weight: 650;
    line-height: 1.25;
    letter-spacing: -0.01em;
  }

  .subtitle {
    margin: 0;
    font-size: 11px;
    line-height: 1.3;
    color: var(--c2s-muted);
  }

  .legend {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0 12px;
    margin: 0 0 2px;
    font-size: 10.5px;
    line-height: 1.3;
    color: var(--c2s-muted);
  }

  .legend__item {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    white-space: nowrap;
  }

  .legend__swatch {
    width: 10px;
    height: 10px;
    border-radius: 2px;
    flex: none;
  }

  .chart {
    position: relative;
    flex: 1 1 auto;
    min-width: 0;
    min-height: 0;
    width: 100%;
  }

  .chart :global(.lc-root-container) {
    width: 100%;
  }
</style>
