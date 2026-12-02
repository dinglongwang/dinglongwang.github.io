/* The real blow-up: (theta + pi, -r) ~ (theta, r).
   A bounded radial display coordinate embeds the total space as an open
   Moebius strip. Original r is retained for the blow-down map. */
(function (root) {
  'use strict';
  const G = {
    homogeneous(phi) { const s = Math.cos(phi), t = Math.sin(phi); return { X: s*(t*t-s*s), Y: t*(t*t-s*s), Z: s*s*s }; },
    chartPoint(h, chart) { const d=h[chart.toUpperCase()]; if(Math.abs(d)<1e-7)return null; return chart==='z'?{x:h.X/d,y:h.Y/d}:chart==='x'?{x:h.Y/d,y:h.Z/d}:{x:h.X/d,y:h.Z/d}; },
    blowupX(u,x) { return {x,y:u*x}; },
    blowupY(s,y) { return {x:s*y,y}; },
    curve(t) { return { x: t * t - 1, y: t * (t * t - 1) }; },
    lift(t) { return { theta: Math.atan(t), r: (t * t - 1) * Math.sqrt(1 + t * t) }; },
    down(theta, r) { return { x: r * Math.cos(theta), y: r * Math.sin(theta) }; },
    embed(theta, r) {
      const rho = 0.74 * Math.tanh(r / 1.25), radius = 1.24 + rho * Math.cos(theta);
      return { x: radius * Math.cos(2 * theta), y: rho * Math.sin(theta), z: radius * Math.sin(2 * theta) };
    },
    charts(q) { const p = G.curve(q); return { x: [p.x, q], y: [1 / q, p.y], base: [p.x, p.y] }; }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = G;
  root.AtlasGeometry = G;
})(typeof window !== 'undefined' ? window : globalThis);
