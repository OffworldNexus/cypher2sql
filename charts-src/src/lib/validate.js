// Shape checks for the generated dataset (`build.mjs` writes it, nobody edits it by hand). A
// stale or half-written data module must fail loudly on the page, not draw an empty axes box.

const FIVE_NUMBERS = ["min", "q1", "median", "q3", "max"];

function finite(value) {
  return typeof value === "number" && Number.isFinite(value);
}

/** `null` when the twelve boxes can be drawn, otherwise the reason they cannot. */
export function boxProblem(rows) {
  if (!Array.isArray(rows)) return "the published box data is missing";
  if (rows.length !== 12) {
    return `expected 12 boxes (two per shape), found ${rows.length}`;
  }
  for (const row of rows) {
    const who = `box ${row?.category ?? "(no category)"}`;
    if (!row || typeof row !== "object") return `${who} is not an object`;
    for (const field of FIVE_NUMBERS) {
      if (!finite(row[field])) return `${who} has no finite ${field}`;
    }
    if (!(row.min <= row.q1 && row.q1 <= row.median && row.median <= row.q3 && row.q3 <= row.max)) {
      return `${who} is not ordered min <= q1 <= median <= q3 <= max`;
    }
    if (!Array.isArray(row.outliers)) return `${who} has no outlier list`;
  }
  return null;
}

/** `null` when the six hero bars and the headline can be drawn, otherwise the reason. */
export function heroProblem(rows, headline) {
  if (!Array.isArray(rows)) return "the published hero data is missing";
  if (rows.length !== 6) {
    return `expected 6 bars (one per shape), found ${rows.length}`;
  }
  for (const row of rows) {
    const who = `bar ${row?.label ?? "(no label)"}`;
    if (!row || typeof row !== "object") return `${who} is not an object`;
    if (!finite(row.ratio) || row.ratio <= 0) return `${who} has no positive ratio`;
    if (typeof row.label !== "string" || row.label.length === 0) return `${who} has no label`;
    if (!finite(row.pg_p50) || !finite(row.neo_p50)) return `${who} has no finite p50 pair`;
  }
  if (!finite(headline?.max) || !finite(headline?.median)) {
    return "the headline has no finite maximum and median";
  }
  return null;
}
