'use strict';

// Run with `node script/check-atlas.cjs`. No browser or dependencies required.
const assert = require('node:assert/strict');
const G = require('../assets/js/atlas-geometry.js');
let checks = 0;

function near(actual, expected, message, tolerance = 1e-10) {
  assert.ok(Number.isFinite(actual) && Number.isFinite(expected), `${message}: non-finite coordinate`);
  assert.ok(Math.abs(actual - expected) <= tolerance * Math.max(1, Math.abs(actual), Math.abs(expected)),
    `${message}: expected ${expected}, received ${actual}`);
  checks++;
}

function samePoint(actual, expected, message) {
  for (const coordinate of Object.keys(expected)) near(actual[coordinate], expected[coordinate], `${message} (${coordinate})`);
}

function sameProjectivePoint(a, b, message) {
  const an = Math.hypot(a.X, a.Y, a.Z), bn = Math.hypot(b.X, b.Y, b.Z);
  assert.ok(an > 0 && bn > 0, `${message}: invalid homogeneous point`);
  for (const [i, j] of [['X', 'Y'], ['Y', 'Z'], ['Z', 'X']]) {
    near((a[i] * b[j] - a[j] * b[i]) / (an * bn), 0, `${message} (${i}${j})`);
  }
}

// The lifted curve must blow down to the original nodal cubic in either chart.
for (const q of [-3, -1.4, -1, -.6, -.01, 0, .01, .6, 1, 1.4, 3]) {
  const p = G.curve(q), lift = G.lift(q);
  near(p.y * p.y, p.x * p.x * (p.x + 1), `Cubic equation at ${q}`);
  samePoint(G.down(lift.theta, lift.r), p, `Blow-down at ${q}`);
  samePoint(G.blowupX(q, p.x), p, `First affine blow-up chart at ${q}`);
  if (q !== 0) {
    const c = G.charts(q);
    samePoint(G.blowupX(c.x[1], c.x[0]), p, `Displayed first coordinates at ${q}`);
    samePoint(G.blowupY(c.y[0], c.y[1]), p, `Displayed second coordinates at ${q}`);
    near(c.x[1] * c.y[0], 1, `Reciprocal slopes on overlap at ${q}`);
    near(c.y[1], c.x[0] * c.x[1], `Fiber transition on overlap at ${q}`);
  }
}

// A blow-up separates the two branches even though both map to the node.
const branches = [-1, 1].map(q => {
  const lift = G.lift(q);
  near(lift.r, 0, `Branch ${q} lies on the exceptional locus`);
  samePoint(G.down(lift.theta, lift.r), { x: 0, y: 0 }, `Branch ${q} maps to the node`);
  return G.embed(lift.theta, lift.r);
});
assert.ok(Math.hypot(branches[0].x - branches[1].x, branches[0].y - branches[1].y,
  branches[0].z - branches[1].z) > .1, 'The two node branches must remain distinct upstairs');
checks++;

// The sign-reversing seam must agree in both the illustration and its base.
for (const theta of [-Math.PI / 2, -.3, 0, Math.PI / 4, Math.PI]) {
  for (const r of [-3, -.4, 0, .7, 3]) {
    samePoint(G.embed(theta + Math.PI, -r), G.embed(theta, r), 'Moebius seam');
    samePoint(G.down(theta + Math.PI, -r), G.down(theta, r), 'Blow-down respects seam');
  }
}

// The homogeneous curve and all available affine views represent one point.
for (let i = 0; i <= 32; i++) {
  const h = G.homogeneous(-Math.PI / 2 + i * Math.PI / 32);
  near(h.Y * h.Y * h.Z, h.X * h.X * (h.X + h.Z), `Projective cubic sample ${i}`);
  for (const chart of ['x', 'y', 'z']) {
    const point = G.chartPoint(h, chart);
    if (point === null) continue;
    const reconstructed = chart === 'z' ? { X: point.x, Y: point.y, Z: 1 }
      : chart === 'x' ? { X: 1, Y: point.x, Z: point.y }
        : { X: point.x, Y: 1, Z: point.y };
    sameProjectivePoint(reconstructed, h, `Chart ${chart}, sample ${i}`);
    samePoint(G.chartPoint({ X: -7 * h.X, Y: -7 * h.Y, Z: -7 * h.Z }, chart), point,
      `Homogeneous rescaling in chart ${chart}, sample ${i}`);
  }
}

// Excluded points must not be silently turned into finite chart coordinates.
const node = { X: 0, Y: 0, Z: 1 }, infinity = { X: 0, Y: 1, Z: 0 };
assert.equal(G.chartPoint(node, 'x'), null, 'The node is outside U_X');
assert.equal(G.chartPoint(node, 'y'), null, 'The node is outside U_Y');
assert.equal(G.chartPoint(infinity, 'z'), null, 'Infinity is outside U_Z');
assert.equal(G.chartPoint(infinity, 'x'), null, 'This infinity point is outside U_X');
samePoint(G.chartPoint(node, 'z'), { x: 0, y: 0 }, 'Node in U_Z');
samePoint(G.chartPoint(infinity, 'y'), { x: 0, y: 0 }, 'Infinity in U_Y');
sameProjectivePoint(G.homogeneous(-Math.PI / 2), G.homogeneous(Math.PI / 2),
  'The antipodal boundary endpoints are the same projective point');
checks += 4;

console.log(`Atlas geometry: ${checks} invariant checks passed.`);
