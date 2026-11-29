<svelte:options customElement={{ tag: "c2s-boxplot", shadow: "none" }} />

<script>
  import { Axis, BoxPlot, Chart, Grid, Layer, Rect, Text, Tooltip } from "layerchart";

  import { bench } from "./lib/benchData.js";
  import { milliseconds } from "./lib/format.js";
  import { logScale } from "./lib/logScale.js";
  import { palette, surfaceVars } from "./lib/theme.svelte.js";
  import { boxProblem } from "./lib/validate.js";

  let width = $state(0);
  let height = $state(0);

  // The build computed min/q1/median/q3/max/outliers from the artifact's raw `samples_ms`, so the
  // drawn five numbers are the published ones, not a second estimate.
  const rows = Array.isArray(bench?.box) ? bench.box : [];
  const ENGINE_LABEL = { postgres: "PostgreSQL", neo4j: "Neo4j" };
  const ENGINE_ORDER = ["postgres", "neo4j"];
  const MILLIS = " ms";

  // One lane per shape: a bold shape header, then a PostgreSQL row and a Neo4j row. Nothing here
  // reorders or regroups the artifact; a lane is just a run of rows that share a `kind`.
  const lanes = [];
  for (const row of rows) {
    let lane = lanes.at(-1);
    if (!lane || lane.kind !== row.kind) {
      lane = { kind: row.kind, label: row.label, rows: [] };
      lanes.push(lane);
    }
    lane.rows.push(row);
  }

  const laneProblem =
    lanes.length === 6 &&
    lanes.every(
      (lane) =>
        lane.rows.length === ENGINE_ORDER.length &&
        ENGINE_ORDER.every((key) => lane.rows.some((row) => row.engineKey === key)),
    )
      ? null
      : "the boxes do not pair into six PostgreSQL/Neo4j lanes";
  const problem = boxProblem(bench?.box) ?? laneProblem;
  if (problem) console.error(`c2s-boxplot: ${problem}`);

  // Three band rows per lane: the header, PostgreSQL, Neo4j. The header row is what separates one
  // lane from the next, so no shape name ever has to share a row with a box.
  const bands = lanes.flatMap((lane, laneIndex) => [
    { key: `lane-${lane.kind}-header`, lane: laneIndex, role: "header", label: lane.label },
    ...ENGINE_ORDER.map((engineKey) => {
      const row = lane.rows.find((candidate) => candidate.engineKey === engineKey);
      return {
        key: row?.category ?? `${lane.kind}:${engineKey}`,
        lane: laneIndex,
        role: "engine",
        engineKey,
        row,
        label: ENGINE_LABEL[engineKey],
      };
    }),
  ]);
  const categories = bands.map((band) => band.key);

  const axis = logScale();
  const xDomain = [0.25, 1000];
  const bandPadding = 0.32;

  const colours = $derived(palette());
  const compact = $derived(width > 0 && width < 430);
  const fontSize = $derived(compact ? 8.5 : 9.5);
  const headerFont = $derived(compact ? 9.5 : 10.5);
  const padding = $derived({
    top: 6,
    right: compact ? 50 : 58,
    bottom: 30,
    left: compact ? 78 : 96,
  });
  // Exactly the band geometry Chart gives its y scale: d3 puts band `i` at `(i + padding) * step`
  // with `step = range / (rows + padding)`. The lane band and the header/median text use it too,
  // so nothing can drift from the boxes.
  const bandStep = $derived(
    Math.max(0, height - padding.top - padding.bottom) / (bands.length + bandPadding),
  );
  const plotWidth = $derived(Math.max(0, width - padding.left - padding.right));
  const bandCenter = (index) => (index + bandPadding + 0.5) * bandStep;
  // The band sits behind the two engine rows only; the header above it keeps the lanes apart.
  const laneBandTop = (laneIndex) => (laneIndex * 3 + 1 + bandPadding) * bandStep;

  const medianLabel = (row) => `${milliseconds(row.median)}${MILLIS}`;
</script>

<div class="frame" style={surfaceVars(colours)}>
  <p class="title">End-to-end latency by query shape</p>
  <p class="subtitle">
    25 timed runs per box · box = IQR, line = median, whisker = 1.5×IQR, dot = outlier
  </p>
  <p class="legend">
    <span class="legend__item">
      <span class="legend__swatch" style={`background:${colours.postgres}`}></span>PostgreSQL
    </span>
    <span class="legend__item">
      <span class="legend__swatch" style={`background:${colours.neo4j}`}></span>Neo4j
    </span>
    <span class="legend__note">number = median, in ms</span>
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
            {#each lanes as lane, laneIndex (lane.kind)}
              <Rect
                x={0}
                y={laneBandTop(laneIndex)}
                width={plotWidth}
                height={2 * bandStep}
                rx={4}
                fill={colours.grid}
                fillOpacity={0.45}
              />
            {/each}
            <Grid x={{ stroke: colours.grid, strokeWidth: 1 }} />
            {#each bands as band, index (band.key)}
              {#if band.role === "engine"}
                <BoxPlot
                  data={band.row}
                  min="min"
                  q1="q1"
                  median="median"
                  q3="q3"
                  max="max"
                  outliers="outliers"
                  width={Math.max(4, bandStep * 0.52)}
                  capWidth={0.5}
                  radius={2}
                  outlierRadius={compact ? 2 : 2.5}
                  fill={band.engineKey === "postgres" ? colours.postgres : colours.neo4j}
                  fillOpacity={0.9}
                  stroke={band.engineKey === "postgres" ? colours.postgres : colours.neo4j}
                  strokeWidth={1.1}
                  tooltip
                />
                <Rect
                  x={-padding.left + 2}
                  y={bandCenter(index) - 2.5}
                  width={5}
                  height={5}
                  rx={1}
                  fill={band.engineKey === "postgres" ? colours.postgres : colours.neo4j}
                />
                <Text
                  value={band.label}
                  x={-padding.left + 11}
                  y={bandCenter(index)}
                  fontSize={fontSize}
                  fill={colours.text}
                  textAnchor="start"
                  verticalAnchor="middle"
                />
                <Text
                  value={medianLabel(band.row)}
                  x={plotWidth + 6}
                  y={bandCenter(index)}
                  fontSize={fontSize}
                  fill={colours.text}
                  textAnchor="start"
                  verticalAnchor="middle"
                />
              {:else}
                <Text
                  value={band.label}
                  x={-padding.left + 11}
                  y={bandCenter(index)}
                  fontSize={headerFont}
                  fontWeight={650}
                  fill={colours.text}
                  textAnchor="start"
                  verticalAnchor="middle"
                />
              {/if}
            {/each}
            <Axis
              placement="bottom"
              label="end-to-end latency (ms, log scale) — lower is better"
              labelProps={{ fontSize: compact ? 8.5 : 10, fill: colours.muted }}
              tickLabelProps={{ fontSize, fill: colours.text }}
              tickLength={3}
              format={(value) => `${value}`}
            />
          </Layer>
          <Tooltip.Root portal={false} variant="none" classes={{ content: "c2s-tip" }}>
            {#snippet children({ data })}
              <p class="c2s-tip__title">{data.label} · {data.engine}</p>
              <div class="c2s-tip__row">
                <span>Median</span>
                <strong>{medianLabel(data)}</strong>
              </div>
              <div class="c2s-tip__row c2s-tip__muted">
                <span>Quartiles</span>
                <span>
                  {milliseconds(data.q1)} – {milliseconds(data.q3)}{MILLIS}
                </span>
              </div>
              <div class="c2s-tip__row c2s-tip__muted">
                <span>Whiskers</span>
                <span>
                  {milliseconds(data.min)} – {milliseconds(data.max)}{MILLIS}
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

  .legend__note {
    white-space: nowrap;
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
