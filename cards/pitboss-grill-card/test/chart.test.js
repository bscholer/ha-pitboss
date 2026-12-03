import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bucketMeans, renderChart, smoothPath, stepPath } from '../src/chart.js';

test('bucketMeans averages within a bucket and keeps the last raw point', () => {
  const points = [[0, 100], [10, 200], [100, 300]];
  const out = bucketMeans(points, 0, 50);
  assert.deepEqual(out, [[5, 150], [100, 300], [100, 300]]);
});

test('bucketMeans of nothing is empty', () => {
  assert.deepEqual(bucketMeans([], 0, 50), []);
});

test('smoothPath starts at the first point and ends at the last', () => {
  const d = smoothPath([[0, 10], [100, 50], [200, 20]]);
  assert.match(d, /^M0\.0 10\.0C/);
  assert.match(d, /200\.0 20\.0$/);
});

test('smoothPath never leaves the plot vertically', () => {
  const d = smoothPath([[0, 0], [10, 200], [20, 0], [30, 200]]);
  const ys = [...d.matchAll(/C([\d.]+) ([\d.-]+) ([\d.]+) ([\d.-]+)/g)].flatMap((m) => [m[2], m[4]].map(Number));
  assert.ok(ys.every((y) => y >= 0 && y <= 200));
});

test('stepPath holds each value until the next change', () => {
  assert.equal(stepPath([[0, 10], [5, 20]]), 'M0.0 10.0L5.0 10.0L5.0 20.0');
});

test('renderChart needs at least two readings', () => {
  assert.equal(renderChart({ temp: [[0, 200]], probe: [], target: [], start: 0, end: 1000 }), null);
});

test('renderChart pads the axis to the next ten', () => {
  const history = {
    temp: [[0, 201], [1000, 249]], probe: [], target: [[0, 250]], start: 0, end: 3_600_000,
  };
  const out = renderChart(history);
  assert.match(out.axisY, /260°/);
  assert.match(out.axisY, /190°/);
  assert.match(out.plot, /<svg/);
});
