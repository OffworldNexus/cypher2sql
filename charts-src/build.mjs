#!/usr/bin/env node
// Build the two benchmark charts published as custom elements under `docs/assets/charts/`.
//
// `scripts/bench/bench.json` is the single source of truth. This script validates its version,
// derives every figure the charts draw — headline, ratios, and the box plot's five numbers plus
// outliers recomputed from each engine's raw `samples_ms` — writes the generated data module the
// Svelte elements import, runs the Vite library build into `docs/assets/charts/` with stable
// filenames, then publishes the same payload as `c2s-charts.data.json` so the tests can hold the
// committed bundle to the artifact. No figure is ever retyped in a component.
//
// Run through `make charts` (which checks Node and runs `npm ci` first) or `npm run build` here.

import { readFile, readdir, stat, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { build } from "vite";

const ROOT = dirname(fileURLToPath(import.meta.url));
const ARTIFACT = resolve(ROOT, "../scripts/bench/bench.json");
const OUT_DIR = resolve(ROOT, "../docs/assets/charts");
const DATA_MODULE = resolve(ROOT, "src/lib/benchData.js");
const DATA_JSON = resolve(OUT_DIR, "c2s-charts.data.json");
const SCHEMA_VERSION = 2;
const ENGINES = [
  ["postgres", "PostgreSQL"],
  ["neo4j", "Neo4j"],
];
const OUTPUTS = ["c2s-charts.css", "c2s-charts.js", "c2s-charts.data.json"];

function fail(message) {
  throw new Error(`charts-src/build.mjs: ${message}`);
}

function numeric(value, where) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    fail(`${where} must be a finite number, found ${JSON.stringify(value)}`);
  }
  return value;
}

function finished(timing, where) {
  if (timing == null || typeof timing !== "object") fail(`${where} is missing`);
  if ("cancelled" in timing) {
    if (!timing.finished) return null;
    return timing.finished;
  }
  return timing;
}

function percentile(sorted, fraction) {
  // Linear interpolation between the two nearest order statistics, which is d3-quantile's
  // default and the same definition `scripts/bench/stats.py` uses: the box plot's quartiles are
  // the stored samples' quartiles, not a p50/p95 stand-in.
  const position = (sorted.length - 1) * fraction;
  const low = Math.floor(position);
  const high = Math.ceil(position);
  if (low === high) return sorted[low];
  return sorted[low] + (sorted[high] - sorted[low]) * (position - low);
}

function boxStats(samples, where) {
  if (samples.length === 0) fail(`${where}.samples_ms is empty`);
  const sorted = [...samples].sort((a, b) => a - b);
  const q1 = percentile(sorted, 0.25);
  const median = percentile(sorted, 0.5);
  const q3 = percentile(sorted, 0.75);
  const iqr = q3 - q1;
  const lowFence = q1 - 1.5 * iqr;
  const highFence = q3 + 1.5 * iqr;
  const inside = sorted.filter((value) => value >= lowFence && value <= highFence);
  return {
    min: inside[0] ?? q1,
    q1,
    median,
    q3,
    max: inside[inside.length - 1] ?? q3,
    outliers: sorted.filter((value) => value < lowFence || value > highFence),
    samples: sorted.length,
  };
}

function shortLabel(name) {
  const head = name.split(":", 1)[0].trim();
  return head.charAt(0).toUpperCase() + head.slice(1);
}

function derive(report) {
  if (report.schema_version !== SCHEMA_VERSION) {
    fail(
      `bench.json schema_version must be ${SCHEMA_VERSION}, found ` +
        `${JSON.stringify(report.schema_version)}; regenerate it with \`make bench\``,
    );
  }
  if (!Array.isArray(report.shapes) || !Array.isArray(report.ingest)) {
    fail("bench.json must hold `shapes` and `ingest` arrays");
  }
  const kinds = report.shapes.map((shape) => shape.kind);
  if (kinds.join(",") !== "1,2,3,4,5,6") {
    fail(`bench.json must carry shapes 1..6 once each, found ${JSON.stringify(kinds)}`);
  }

  const shapes = report.shapes.map((shape) => {
    const where = `shapes[kind=${shape.kind}]`;
    const postgres = finished(shape.postgres, `${where}.postgres`);
    const neo4j = finished(shape.neo4j, `${where}.neo4j`);
    if (postgres == null || neo4j == null) {
      fail(`${where} has a fully cancelled engine; the charts need a finished run for all six`);
    }
    const pg50 = numeric(postgres.p50_ms, `${where}.postgres.p50_ms`);
    const pg95 = numeric(postgres.p95_ms, `${where}.postgres.p95_ms`);
    const neo50 = numeric(neo4j.p50_ms, `${where}.neo4j.p50_ms`);
    const neo95 = numeric(neo4j.p95_ms, `${where}.neo4j.p95_ms`);
    return {
      kind: shape.kind,
      name: shape.name,
      label: shortLabel(shape.name),
      rows: shape.rows,
      pg_p50: pg50,
      pg_p95: pg95,
      neo_p50: neo50,
      neo_p95: neo95,
      ratio: neo50 / pg50,
    };
  });

  const ratios = shapes.map((shape) => shape.ratio).sort((a, b) => a - b);
  const headline = {
    max: ratios[ratios.length - 1],
    median: percentile(ratios, 0.5),
    geomean: Math.exp(ratios.reduce((sum, value) => sum + Math.log(value), 0) / ratios.length),
  };

  const ingest = {};
  for (const [key, name] of ENGINES) {
    const row = report.ingest.find((candidate) => candidate.engine === name);
    if (!row) fail(`bench.json has no ingest row for ${name}`);
    const seconds = numeric(row.raw_seconds, `ingest[${name}].raw_seconds`);
    ingest[name] = { raw_seconds: seconds, raw_label: seconds.toFixed(3) };
  }

  // One row per (shape, engine), in shape order: two boxes per shape on the detail chart.
  const box = report.shapes.flatMap((shape) =>
    ENGINES.map(([key, name]) => {
      const timing = finished(shape[`${key}`], `shapes[kind=${shape.kind}].${key}`);
      if (timing == null) fail(`shapes[kind=${shape.kind}].${key} did not finish`);
      const where = `shapes[kind=${shape.kind}].${key}`;
      const samples = timing.samples_ms;
      if (!Array.isArray(samples) || samples.length === 0) {
        fail(`${where}.samples_ms must carry the raw runs`);
      }
      return {
        category: `${shape.kind}:${key}`,
        kind: shape.kind,
        label: shortLabel(shape.name),
        engine: name,
        engineKey: key,
        rows: shape.rows,
        ...boxStats(
          samples.map((value) => numeric(value, `${where}.samples_ms`)),
          where,
        ),
      };
    }),
  );

  return {
    schema_version: SCHEMA_VERSION,
    headline,
    shapes,
    hero: [...shapes].sort((a, b) => b.ratio - a.ratio),
    box,
    ingest,
  };
}

function dataModule(payload) {
  return (
    "// Generated by charts-src/build.mjs from scripts/bench/bench.json. Do not edit by hand.\n" +
    `export const bench = ${JSON.stringify(payload, null, 2)};\n`
  );
}

async function sizes(directory) {
  const entries = await readdir(directory, { recursive: true, withFileTypes: true });
  const files = entries
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name))
    .sort();
  const rows = [];
  for (const file of files) {
    const info = await stat(file);
    rows.push([file.slice(directory.length + 1), info.size]);
  }
  return rows;
}

const report = JSON.parse(await readFile(ARTIFACT, "utf8"));
const payload = derive(report);

await writeFile(DATA_MODULE, dataModule(payload), "utf8");
await build({ configFile: resolve(ROOT, "vite.config.mjs"), root: ROOT, logLevel: "warn" });
await writeFile(DATA_JSON, `${JSON.stringify(payload, null, 2)}\n`, "utf8");

const built = (await sizes(OUT_DIR)).map(([name]) => name);
const missing = OUTPUTS.filter((name) => !built.includes(name));
if (missing.length > 0) fail(`the build did not produce ${missing.join(", ")}`);
const extra = built.filter((name) => !OUTPUTS.includes(name));
if (extra.length > 0) fail(`the build produced unstaged-by-design files: ${extra.join(", ")}`);

console.log(`bench-data: schema ${SCHEMA_VERSION}, ${payload.shapes.length} shapes`);
console.log(
  `headline: up to ${payload.headline.max.toFixed(1)}x · median ` +
    `${payload.headline.median.toFixed(1)}x · geomean ${payload.headline.geomean.toFixed(1)}x`,
);
for (const [name, bytes] of await sizes(OUT_DIR)) {
  console.log(`  ${name}  ${bytes} B`);
}
