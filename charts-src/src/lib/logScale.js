// A minimal d3-compatible logarithmic scale.
//
// LayerChart accepts any object that behaves like a d3 scale (`scale.domain()`, `.range()`,
// `.copy()`, `.ticks()`, `.tickFormat()`), and its own package does not re-export `scaleLog`.
// Rather than add a fifth dev dependency for one line of maths, this is exactly the part
// LayerChart consumes: value mapping, decade ticks, and the copy Chart makes before setting the
// domain and pixel range.
//
// The chart itself — bars, axes, rules, labels, tooltips — is LayerChart's.

const DECADES = [0.1, 1, 10, 100, 1000, 10000];

function formatTick(value) {
  if (value >= 1000) return `${value / 1000}k`;
  return `${value}`;
}

export function logScale() {
  let domain = [1, 100];
  let range = [0, 1];

  const scale = (value) => {
    const [d0, d1] = domain;
    const [r0, r1] = range;
    const start = Math.log(d0);
    const span = Math.log(d1) - start;
    if (span === 0) return r0;
    return r0 + ((Math.log(value) - start) / span) * (r1 - r0);
  };

  scale.domain = (next) => {
    if (next === undefined) return [...domain];
    domain = [...next];
    return scale;
  };

  scale.range = (next) => {
    if (next === undefined) return [...range];
    range = [...next];
    return scale;
  };

  scale.copy = () => {
    const copy = logScale();
    copy.domain(domain);
    copy.range(range);
    return copy;
  };

  scale.invert = (pixel) => {
    const [d0, d1] = domain;
    const [r0, r1] = range;
    const start = Math.log(d0);
    const span = Math.log(d1) - start;
    if (span === 0 || r1 === r0) return d0;
    return Math.exp(start + ((pixel - r0) / (r1 - r0)) * span);
  };

  scale.ticks = () => {
    const [d0, d1] = domain;
    const low = Math.min(d0, d1);
    const high = Math.max(d0, d1);
    const ticks = DECADES.filter((value) => value >= low && value <= high);
    return ticks.length > 0 ? ticks : [low];
  };

  scale.tickFormat = () => (value) => formatTick(value);

  // LayerChart calls `nice` when asked to; a log domain is already at its decade edges.
  scale.nice = () => scale;

  return scale;
}
