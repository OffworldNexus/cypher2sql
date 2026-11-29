// Entry point of the published bundle: importing a component compiled with
// `<svelte:options customElement="…" />` registers the element at module scope, so the docs page
// only needs the raw tags. Both elements share layerchart and the generated dataset, which is why
// this is one bundle with one stylesheet.
import "./lib/chart.css";

export { default as C2sBoxplot } from "./Boxplot.svelte";
export { default as C2sSpeedup } from "./Speedup.svelte";
