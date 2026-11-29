// The two explicit palettes and the live colour scheme, read from the documentation site.
//
// The elements are mounted inside a Zensical page, so the site's palette toggle decides the
// colours. Zensical 0.1.4 writes `data-md-color-scheme` on `<body>` (`site/index.html`, probed),
// while the Material contract puts it on `<html>`; both are read, `<html>` first. A
// `MutationObserver` on each attribute re-derives the palette when the toggle fires, and
// `prefers-color-scheme` is the fallback until the site script has set one. `postMessage({
// scheme: "dark" })` from an embedding page wins until the next attribute change.
//
// Nothing here relies on layerchart's dark defaults: every fill, stroke and text colour is passed
// explicitly from the palette below.

const LIGHT = Object.freeze({
  surface: "#ffffff",
  text: "#1f2937",
  grid: "#e5e7eb",
  muted: "#4b5563",
  postgres: "#4f46e5",
  neo4j: "#ea580c",
  error: "#b91c1c",
  tipBackground: "#ffffff",
  tipBorder: "#e5e7eb",
});

const DARK = Object.freeze({
  surface: "#0f172a",
  text: "#e5e7eb",
  grid: "#334155",
  muted: "#94a3b8",
  postgres: "#818cf8",
  neo4j: "#fb923c",
  error: "#fca5a5",
  tipBackground: "#0f172a",
  tipBorder: "#334155",
});

const media =
  typeof window !== "undefined" && typeof window.matchMedia === "function"
    ? window.matchMedia("(prefers-color-scheme: dark)")
    : null;

let systemDark = media?.matches ?? false;
let override = null;

function attributeScheme() {
  const root = typeof document === "undefined" ? null : document.documentElement;
  const body = typeof document === "undefined" ? null : document.body;
  return root?.dataset.mdColorScheme || body?.dataset.mdColorScheme || null;
}

function parseColour(value) {
  const match = /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+))?\s*\)$/.exec(
    value ?? "",
  );
  if (!match) return null;
  if (match[4] !== undefined && Number(match[4]) < 0.5) return null;
  return [Number(match[1]), Number(match[2]), Number(match[3])];
}

/**
 * Whether the page surface the visitor actually sees is dark, or `null` when it cannot be read.
 *
 * Zensical 0.1.4 keeps `<body data-md-color-scheme="default">` while its *automatic* palette turns
 * the page dark through a `prefers-color-scheme` media query; only an explicit toggle rewrites the
 * attribute to `slate`/`default`. So a `default` attribute alone cannot tell light from an
 * auto-dark page — the computed body background can.
 */
function renderedSurfaceDark() {
  if (typeof document === "undefined" || !document.body) return null;
  const colour = parseColour(getComputedStyle(document.body).backgroundColor);
  if (colour === null) return null;
  const [red, green, blue] = colour;
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue < 128;
}

function resolve() {
  if (override === "light" || override === "dark") return override;
  const scheme = attributeScheme();
  if (scheme === "slate") return "dark";
  if (scheme === "default") {
    const rendered = renderedSurfaceDark();
    return (rendered ?? systemDark) ? "dark" : "light";
  }
  return systemDark ? "dark" : "light";
}

let active = $state(resolve());

function refresh() {
  active = resolve();
}

if (typeof document !== "undefined") {
  const observer = new MutationObserver(() => {
    override = null;
    refresh();
  });
  for (const node of [document.documentElement, document.body]) {
    if (node) {
      observer.observe(node, { attributes: true, attributeFilter: ["data-md-color-scheme"] });
    }
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", refresh, { once: true });
  }
}

media?.addEventListener("change", (event) => {
  systemDark = event.matches;
  refresh();
});

if (typeof window !== "undefined") {
  window.addEventListener("message", (event) => {
    const scheme = event.data?.scheme;
    if (scheme === "light" || scheme === "dark") {
      override = scheme;
      refresh();
    }
  });
}

/** `"light"` or `"dark"`, reactive: read it inside `$derived`/the template. */
export function scheme() {
  return active;
}

/** The palette for the current scheme, reactive. */
export function palette() {
  return active === "dark" ? DARK : LIGHT;
}

/** The CSS custom properties the extracted stylesheet reads for surfaces and tooltips. */
export function surfaceVars(colours) {
  return [
    `--c2s-surface:${colours.surface}`,
    `--c2s-text:${colours.text}`,
    `--c2s-muted:${colours.muted}`,
    `--c2s-grid:${colours.grid}`,
    `--c2s-error:${colours.error}`,
    `--c2s-tip-background:${colours.tipBackground}`,
    `--c2s-tip-border:${colours.tipBorder}`,
  ].join(";");
}
