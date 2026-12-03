import { formatClock } from './util.js';

// The plot is drawn in a 600x200 viewBox and stretched to fit.
const VIEW_W = 600;
const VIEW_H = 200;
const AXIS_PADDING = 10;
// History is averaged into about this many buckets, then drawn as a smooth curve.
const SMOOTH_BUCKETS = 34;
const MIN_BUCKET_MS = 60_000;

export const SERIES_COLORS = { grill: '#FF8A5B', probe: '#FFD666', target: '#9aa0a6' };

const extent = (values) =>
  values.reduce(([lo, hi], v) => [Math.min(lo, v), Math.max(hi, v)], [Infinity, -Infinity]);

// Average `points` ([ms, value]) into fixed-width time buckets. The final raw point is kept so
// the line ends at the latest reading.
export function bucketMeans(points, startMs, bucketMs) {
  const buckets = new Map();
  for (const [t, v] of points) {
    const index = Math.floor((t - startMs) / bucketMs);
    const sum = buckets.get(index) ?? { t: 0, v: 0, n: 0 };
    sum.t += t;
    sum.v += v;
    sum.n += 1;
    buckets.set(index, sum);
  }
  const means = [...buckets.keys()]
    .sort((a, b) => a - b)
    .map((index) => {
      const { t, v, n } = buckets.get(index);
      return [t / n, v / n];
    });
  if (points.length > 0) means.push(points[points.length - 1]);
  return means;
}

// Catmull-Rom spline through `pts` ([x, y] in plot units), as cubic Bezier segments. Control
// points are clamped so the curve never overshoots the plot.
export function smoothPath(pts) {
  const clampY = (y) => Math.min(VIEW_H, Math.max(0, y));
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = clampY(p1[1] + (p2[1] - p0[1]) / 6);
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = clampY(p2[1] - (p3[1] - p1[1]) / 6);
    d += `C${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d;
}

// Staircase path: hold each value until the next change.
export function stepPath(pts) {
  return pts
    .map(([x, y], i) =>
      i === 0 ? `M${x.toFixed(1)} ${y.toFixed(1)}` : `L${x.toFixed(1)} ${pts[i - 1][1].toFixed(1)}L${x.toFixed(1)} ${y.toFixed(1)}`,
    )
    .join('');
}

const strokeAttrs = (color, width) =>
  `fill="none" stroke="${color}" stroke-width="${width}" stroke-linejoin="round" vector-effect="non-scaling-stroke"`;

// history: { temp, probe, target: [[ms, value], ...], start, end } in ms.
// Returns null when there is too little data, else { plot, axisY, axisX } as HTML strings.
export function renderChart(history) {
  const readings = [...history.temp, ...history.probe].map(([, v]) => v);
  if (readings.length < 2) return null;

  const targets = history.target.map(([, v]) => v);
  const [lowest, highest] = extent([...readings, ...targets]);
  const lo = Math.floor((lowest - AXIS_PADDING) / 10) * 10;
  const hi = Math.ceil((highest + AXIS_PADDING) / 10) * 10;

  const span = history.end - history.start;
  const x = (t) => ((t - history.start) / span) * VIEW_W;
  const y = (v) => VIEW_H - ((v - lo) / (hi - lo)) * VIEW_H;
  const bucketMs = Math.max(MIN_BUCKET_MS, span / SMOOTH_BUCKETS);

  const curve = (points, color) => {
    const plotted = bucketMeans(points, history.start, bucketMs).map(([t, v]) => [x(t), y(v)]);
    return plotted.length < 2 ? '' : `<path d="${smoothPath(plotted)}" ${strokeAttrs(color, 3)} stroke-linecap="round"/>`;
  };
  const steps = (points, color) => {
    if (points.length < 2) return '';
    const plotted = points.map(([t, v]) => [x(t), y(v)]);
    return `<path d="${stepPath(plotted)}" ${strokeAttrs(color, 2)} stroke-dasharray="6 5"/>`;
  };

  const gridlines = [0, 0.5, 1]
    .map((f) => {
      const row = (f * VIEW_H).toFixed(0);
      return `<line x1="0" x2="${VIEW_W}" y1="${row}" y2="${row}" stroke="#F4E7C5" stroke-opacity=".12" vector-effect="non-scaling-stroke"/>`;
    })
    .join('');

  const plot =
    `<svg viewBox="0 0 ${VIEW_W} ${VIEW_H}" preserveAspectRatio="none">${gridlines}` +
    `${steps(history.target, SERIES_COLORS.target)}${curve(history.probe, SERIES_COLORS.probe)}${curve(history.temp, SERIES_COLORS.grill)}</svg>`;

  const axisY = [[0, hi], [50, Math.round((hi + lo) / 2)], [100, lo]]
    .map(([pct, value]) => {
      const nudge = pct === 100 ? 12 : pct === 0 ? 0 : 6;
      return `<span class="yl" style="top:calc(${pct}% - ${nudge}px)">${value}°</span>`;
    })
    .join('');

  const axisX = `<span>${formatClock(history.start)}</span><span>${formatClock((history.start + history.end) / 2)}</span><span>now</span>`;

  return { plot, axisY, axisX };
}
