/* The scissors of Left at the pound. Everything is a piece of coloured card: it has a grain, a bright edge where the light from the
   upper left falls on the cut, a dark edge on the other side, and a shadow on whatever is behind it. The higher it lies, the longer. */
export const C = { night: '#141d3c', navy: '#1d2c56', blue: '#2f4f86', sky: '#7fb6cf', ice: '#dcecf0', cream: '#fff1d8', gold: '#f2ae36', amber: '#c9761c', orange: '#f2632a', clay: '#c9542f', brown: '#8a4d29', dark: '#4a2718', black: '#231418', green: '#4d7d45', leaf: '#8db653' };
export const as = (d) => (typeof d === 'string' ? new Path2D(d) : d);
export const oval = (x, y, w, h = w, q = 0) => { const p = new Path2D(); p.ellipse(x, y, w, h, q, 0, Math.PI * 2); return p; };
export const box = (x, y, w, h, r = 6) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
export const poly = (...xy) => { const p = new Path2D(); for (let i = 0; i < xy.length; i += 2) p[i ? 'lineTo' : 'moveTo'](xy[i], xy[i + 1]); p.closePath(); return p; };
/** A soft closed line through points. */
export const loop = (pts) => { const p = new Path2D(), n = pts.length, mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; p.moveTo(...mid(pts[n - 1], pts[0])); for (let i = 0; i < n; i++) p.quadraticCurveTo(...pts[i], ...mid(pts[i], pts[(i + 1) % n])); p.closePath(); return p; };

/* The card itself: a relief of fibres, lit from the upper left. One tile, that every piece takes another part of. */
let tile = null;
function card(k) {
  if (tile) return tile; const N = 640, r = k.rng(77), soft = (v) => v * v * (3 - 2 * v);
  const grid = (n) => { const a = Array.from({ length: n * n }, () => r()), at = (i, j) => a[((j % n + n) % n) * n + (i % n + n) % n]; return (x, y) => { x *= n / N; y *= n / N; const i = Math.floor(x), j = Math.floor(y), f = soft(x - i), u = soft(y - j); return k.mix(k.mix(at(i, j), at(i + 1, j), f), k.mix(at(i, j + 1), at(i + 1, j + 1), f), u); }; };
  const a = grid(52), b = grid(150), c = grid(320), high = (x, y) => a(x, y) * .55 + b(x, y) * .75 + c(x, y) * .8;
  return tile = k.canvas(N, N, (g) => {
    const im = g.getImageData(0, 0, N, N), d = im.data;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const o = (y * N + x) * 4, v = high(x, y) - high(x + 1.6, y + 1.6), q = v > 0 ? 255 : 0; d[o] = q; d[o + 1] = q; d[o + 2] = q ? 240 : 20; d[o + 3] = Math.min(255, Math.abs(v) * (q ? 74 : 88)); }
    g.putImageData(im, 0, 0); g.lineCap = 'round';
    for (let i = 0; i < 520; i++) { const x = r() * N, y = r() * N, q = r() * 6.3, l = 8 + r() * 22; g.strokeStyle = r() < .55 ? 'rgba(255,250,235,.13)' : 'rgba(20,16,40,.10)'; g.lineWidth = .8 + r(); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(q) * l * .5 + r() * 8 - 4, y + Math.sin(q) * l * .5 + r() * 8 - 4, x + Math.cos(q) * l, y + Math.sin(q) * l); g.stroke(); }
  }, 1);
}

/** Scissors for one sheet. S is how fine the sheet is. */
export function pen(k, g, S, seed = 5) {
  const grain = g.createPattern(card(k), 'repeat'), r = k.rng(seed);
  const p = {
    g, k, r, z: 1,
    /** moved, scaled and turned */
    at(x, y, z, paint, turn = 0, flip = false) { const was = p.z; g.save(); g.translate(x, y); if (turn) g.rotate(turn); g.scale(flip ? -z : z, z); p.z *= z; paint(p); p.z = was; g.restore(); return p; },
    /** One piece of card. lift: how high it lies. shade: [x0, y0, x1, y1, colour, colour] over it. rim: the colour of its lit edge. */
    cut(d, color, { lift = 6, a = .44, shade = null, edge = .42, rim = '#fff6e2', wide = 1.9, fiber = .8, rule = 'nonzero', dark = '#0b0a22', to = [1.1, 1.5] } = {}) {
      d = as(d); g.save();
      if (lift) { g.shadowColor = k.alpha(dark, a); g.shadowBlur = lift * 1.7 * S * p.z; g.shadowOffsetX = lift * .62 * S * p.z; g.shadowOffsetY = lift * 1.05 * S * p.z; }
      g.fillStyle = color; g.fill(d, rule); g.restore();
      const m = g.getTransform(), det = m.a * m.d - m.b * m.c, inv = (x, y) => [(m.d * x - m.c * y) / det, (m.a * y - m.b * x) / det], w = wide / p.z;
      g.save(); g.clip(d, rule); if (shade) { const q = g.createLinearGradient(...shade.slice(0, 4)); shade.slice(4).forEach((c, i, all) => q.addColorStop(i / (all.length - 1), c)); g.fillStyle = q; g.fill(d, rule); }
      if (fiber) { g.save(); const u = r() * 640, v = r() * 640; g.globalAlpha = fiber; g.translate(u, v); g.scale(1 / p.z, 1 / p.z); g.fillStyle = grain; g.fillRect(-5200, -5200, 9800, 9800); g.restore(); }
      if (edge) { const [x, y] = inv(...to); g.lineWidth = w; g.lineJoin = 'round'; g.translate(-x * 1.1, -y * 1.1); g.strokeStyle = k.alpha(dark, edge * .7); g.stroke(d); g.translate(x * 2.1, y * 2.1); g.strokeStyle = typeof rim === 'string' ? k.alpha(rim, Math.min(1, edge * 1.5)) : rim; g.stroke(d); }
      g.restore(); return p;
    },
    /** A pressed or drawn line. */
    line(d, w, color) { g.lineCap = g.lineJoin = 'round'; g.lineWidth = w; g.strokeStyle = color; g.stroke(as(d)); return p; },
    /** Colour without a shadow or an edge, such as light on a piece. */
    tint(d, color) { g.fillStyle = color; g.fill(as(d)); return p; },
    inside(d, paint, rule = 'nonzero') { g.save(); g.clip(as(d), rule); paint(p); g.restore(); return p; },
  };
  return p;
}
/** A picture that is cut once. */
export function sheet(k, w, h, paint, { size = 1.2, ox = 0, oy = 0, seed = 5 } = {}) { const c = k.canvas(w, h, null, size), g = c.getContext('2d'); g.translate(ox, oy); paint(pen(k, g, size, seed), g); return c; }
/** A sheet on a layer, with one shadow under all of it. */
export function lay(k, g, c, x, y, { z = 1, lift = 0, a = .5, opacity = 1, turn = 0, mx = 0, my = 0 } = {}) { g.save(); g.globalAlpha = opacity; if (lift) { g.shadowColor = k.alpha('#080818', a); g.shadowBlur = lift * 1.6 * k.scale; g.shadowOffsetX = lift * .6 * k.scale; g.shadowOffsetY = lift * k.scale; } g.translate(x + mx, y + my); if (turn) g.rotate(turn); g.drawImage(c, -mx, -my, c.w * z, c.h * z); g.restore(); }
/** Words cut out of card: a thick backing in `edge`, and the letters on top of it. */
export function words(k, g, text, x, y, { lift = 9, a = .55, ...o } = {}) { g.save(); g.shadowColor = k.alpha('#080818', a); g.shadowBlur = lift * 1.5 * k.scale; g.shadowOffsetX = lift * .55 * k.scale; g.shadowOffsetY = lift * k.scale; const w = k.text(g, text, x, y, { font: 'number', align: 'center', ...o }); g.restore(); return w; }
/** The grain of the card over everything on a layer that is there by now. */
export function fiber(k, g, a = .8) { g.save(); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = a; g.fillStyle = g.createPattern(card(k), 'repeat'); g.fillRect(0, 0, 1080, 1920); g.restore(); }

/** A paw print, toes up, about 100 high. */
export const paw = () => { const p = new Path2D('M0 6C22 6 40 28 38 44C36 58 20 56 0 54C-20 56 -36 58 -38 44C-40 28 -22 6 0 6Z'); for (const [x, y, w, h, q] of [[-38, 2, 12, 17, -.45], [-15, -22, 13, 19, -.12], [15, -22, 13, 19, .12], [38, 2, 12, 17, .45]]) { p.moveTo(x + w * Math.cos(q), y + w * Math.sin(q)); p.ellipse(x, y, w, h, q, 0, Math.PI * 2); } return p; };
