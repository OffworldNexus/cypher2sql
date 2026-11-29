<svelte:options customElement={{ tag: "c2s-speedup", shadow: "none" }} />

<script>
  import { AnnotationLine, Axis, Bars, Chart, Grid, Labels, Layer, Tooltip } from "layerchart";

  import { bench } from "./lib/benchData.js";
  import { times } from "./lib/format.js";
  import { palette, surfaceVars } from "./lib/theme.svelte.js";
  import { heroProblem } from "./lib/validate.js";

  let width = $state(0);
  let height = $state(0);

  const rows = Array.isArray(bench?.hero) ? bench.hero : [];
  const problem = heroProblem(bench?.hero, bench?.headline);
  if (problem) console.error(`c2s-speedup: ${problem}`);

  const labels = rows.map((shape) => shape.label);
  const maxRatio = rows[0]?.ratio ?? 1;
  const xMax = Math.max(5, Math.ceil(maxRatio / 5) * 5);
  const subtitle = problem
    ? ""
    : `up to ${times(bench.headline.max)} · median ${times(bench.headline.median)}`;

  const colours = $derived(palette());
  const compact = $derived(width > 0 && width < 430);
  const fontSize = $derived(compact ? 10 : 11);
  const gutter = $derived(compact ? 92 : 124);
</script>

<div class="frame" style={surfaceVars(colours)}>
  <p class="title">Faster than Neo4j on every shape</p>
  {#if subtitle}
    <p class="subtitle">{subtitle} · higher is better</p>
  {/if}
  {#if problem}
    <p class="c2s-error" role="alert">Chart failed to render: {problem}.</p>
  {:else}
    <div class="chart" bind:clientWidth={width} bind:clientHeight={height}>
      {#if width > 0 && height > 0}
        <Chart
          data={rows}
          x="ratio"
          y="label"
          valueAxis="x"
          xDomain={[0, xMax]}
          yDomain={labels}
          width={width}
          height={height}
          padding={{ top: 16, right: compact ? 38 : 50, bottom: 30, left: gutter }}
          bandPadding={0.22}
          axis={false}
          grid={false}
          rule={false}
          labels={false}
          points={false}
          highlight={false}
        >
          <Layer>
            <Grid x={{ stroke: colours.grid, strokeWidth: 1 }} />
            <Bars fill={colours.postgres} radius={compact ? 2 : 3} />
            <AnnotationLine
              x={1}
              label="same as Neo4j"
              labelPlacement="bottom-right"
              labelXOffset={4}
              props={{
                line: { stroke: colours.muted, opacity: 0.7, strokeWidth: 1, dashArray: "3 3" },
                label: { fill: colours.muted, fontSize: compact ? 8.5 : 9.5 },
              }}
            />
            <Labels
              format={times}
              placement="outside"
              offset={4}
              fontSize={compact ? 9.5 : 10.5}
              fill={colours.text}
            />
            <Axis
              placement="left"
              tickLength={0}
              tickLabelProps={{ fontSize, fill: colours.text, dx: -6 }}
            />
            <Axis
              placement="bottom"
              label="× faster than Neo4j"
              labelProps={{ fontSize: compact ? 9.5 : 10.5, fill: colours.muted }}
              tickLabelProps={{ fontSize, fill: colours.text }}
              tickLength={3}
              format={(value) => `${value}×`}
            />
          </Layer>
          <Tooltip.Root portal={false} variant="none" classes={{ content: "c2s-tip" }}>
            {#snippet children({ data })}
              <p class="c2s-tip__title">{data.name}</p>
              <div class="c2s-tip__row">
                <span>Faster</span>
                <strong>{times(data.ratio)}</strong>
              </div>
              <div class="c2s-tip__row c2s-tip__muted">
                <span>PostgreSQL p50</span>
                <span>{data.pg_p50.toFixed(3)} ms</span>
              </div>
              <div class="c2s-tip__row c2s-tip__muted">
                <span>Neo4j p50</span>
                <span>{data.neo_p50.toFixed(3)} ms</span>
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
    margin: 0 0 2px;
    font-size: 11.5px;
    line-height: 1.3;
    color: var(--c2s-muted);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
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
