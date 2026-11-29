// Entry point of the published bundle: importing a component compiled with
// `<svelte:options customElement="…" />` registers the element at module scope, so the docs page
// only needs the raw tags. Both elements share layerchart and the generated dataset, which is why
// this is one bundle with one stylesheet.
import "./lib/chart.css";

export { default as C2sBoxplot } from "./Boxplot.svelte";
export { default as C2sSpeedup } from "./Speedup.svelte";

// A chart that throws must never leave an empty box behind. Any uncaught error or rejected
// promise is surfaced inside the nearest chart element (and in the console), so a broken bundle
// reads as a failure on the page instead of a silently blank rectangle.

const TAGS = "c2s-speedup, c2s-boxplot";

function nearestChart(node) {
  if (!(node instanceof Element)) return null;
  return node.closest(TAGS) ?? node.querySelector(TAGS);
}

function chartFor(event) {
  return (
    nearestChart(event.target) ??
    nearestChart(event.currentTarget) ??
    document.querySelector("c2s-boxplot") ??
    document.querySelector("c2s-speedup")
  );
}

function report(target, message) {
  const text = `Chart failed to render: ${message}`;
  if (target?.querySelector(":scope > .c2s-error")?.textContent === text) return;
  if (target) {
    const note = document.createElement("p");
    note.className = "c2s-error";
    note.setAttribute("role", "alert");
    note.textContent = text;
    target.append(note);
  }
}

function reason(value) {
  if (value instanceof Error) return value.message || value.name;
  if (typeof value === "string") return value;
  try {
    return JSON.stringify(value) ?? String(value);
  } catch {
    return String(value);
  }
}

window.addEventListener("error", (event) => {
  const message = reason(event.error ?? event.message ?? "unknown error");
  console.error("c2s-charts:", message);
  report(chartFor(event), message);
});

window.addEventListener("unhandledrejection", (event) => {
  const message = reason(event.reason ?? "unhandled rejection");
  console.error("c2s-charts:", message);
  report(chartFor(event), message);
});
