/* Easing, seeded random numbers and painting. All of it is on k too: k.out(t, a), k.rng(5), k.stipple(…). */
export const sat = (x) => Math.min(1, Math.max(0, x)), clamp = (x, a, b) => Math.min(b, Math.max(a, x)), mix = (a, b, q) => a + (b - a) * q;

/* Time. Every one goes from 0 to 1, starts at second a, and takes `length` seconds. */
export const ease = (t, a, b) => { const u = sat((t - a) / Math.max(1e-6, b - a)); return u * u * (3 - 2 * u); };          /* from a to b, soft on both ends */
export const out = (t, a, length = .6) => 1 - (1 - sat((t - a) / Math.max(1e-6, length))) ** 4;                            /* arrives: fast, then settles */
export const leave = (t, a, length = .4) => sat((t - a) / Math.max(1e-6, length)) ** 3;                                   /* goes: slow, then fast */
export const move = (t, a, length = 1) => { const u = sat((t - a) / Math.max(1e-6, length)); return u < .5 ? 8 * u ** 4 : 1 - (-2 * u + 2) ** 4 / 2; };   /* a camera move */
export const pop = (t, a, length = .5) => { const u = sat((t - a) / Math.max(1e-6, length)); return u <= 0 ? 0 : 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2; };   /* arrives a little too far, and comes back */
export const hit = (t, a, fade = 5) => (t < a ? 0 : Math.exp(-(t - a) * fade));                                           /* a flash that dies out */

/* The same numbers every time: const r = rng(7); r() */
export const rng = (seed) => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let x = Math.imul(seed ^ seed >>> 15, 1 | seed); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };
/** A rolling line around 0: ground, ridges, waves. */
export const hill = (x, seed, height) => Math.sin(x * .0021 + seed) * height + Math.sin(x * .0057 + seed * 2.3) * height * .42 + Math.sin(x * .0133 + seed * 4.1) * height * .12;

export const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const alpha = (c, a) => `rgba(${rgb(c).join(',')},${a})`;
export const blend = (a, b, q) => { const x = rgb(a), y = rgb(b); return '#' + x.map((v, i) => Math.round(mix(v, y[i], sat(q))).toString(16).padStart(2, '0')).join(''); };
/** A gradient from [[0, '#…'], [1, '#…']], from (x0, y0) to (x1, y1). */
export const ramp = (g, x0, y0, x1, y1, stops) => { const q = g.createLinearGradient(x0, y0, x1, y1); for (const [k, c] of stops) q.addColorStop(k, c); return q; };
export const ball = (g, x, y, r, stops, lx = x - r * .25, ly = y - r * .35) => { const q = g.createRadialGradient(lx, ly, r * .06, x, y, r * 1.12); for (const [k, c] of stops) q.addColorStop(k, c); return q; };

/** Ground from y(x) down to `floor`. */
export function land(g, y, x0, x1, floor, fill, step = 10) { g.fillStyle = fill; g.beginPath(); g.moveTo(x0, floor); for (let x = x0; x <= x1; x += step) g.lineTo(x, y(x)); g.lineTo(x1, y(x1)); g.lineTo(x1, floor); g.closePath(); g.fill(); }
/** Colour that thickens from y0 to y1, only where something is painted already. Fog between layers of land gives depth. */
export function mist(g, y0, y1, color, a = 1) { g.save(); g.resetTransform(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = ramp(g, 0, y0, 0, y1, [[0, alpha(color, 0)], [1, alpha(color, a)]]); g.fillRect(0, 0, g.canvas.w ?? 1080, g.canvas.h ?? 1920); g.restore(); }
/** Printed shade: dots, only where something is painted already. shade(x, y) returns [how dense from 0 to 1, '#rrggbb', opacity]. In setup() only: it is slow. */
export function stipple(g, r, dots, shade) {
  const c = g.canvas, k = c.width / (c.w ?? 1080), im = g.getImageData(0, 0, c.width, c.height), d = im.data, w = c.width, hh = c.height, inks = {};
  for (let i = 0; i < dots * k * k; i++) {
    const x = r() * w | 0, y = r() * hh | 0, [dense, color, a = .5] = shade(x / k, y / k), big = r() < .45 ? 2 : 1; if (r() >= dense) continue; const [R, G, B] = inks[color] ??= rgb(color);
    for (let yy = y; yy < Math.min(hh, y + big); yy++) for (let xx = x; xx < Math.min(w, x + big); xx++) { const o = (yy * w + xx) * 4; if (d[o + 3] < 200) continue; d[o] += (R - d[o]) * a; d[o + 1] += (G - d[o + 1]) * a; d[o + 2] += (B - d[o + 2]) * a; }
  }
  g.putImageData(im, 0, 0);
}
/** A figure from an .svg file in the film's folder, such as assets/wolf.svg: {w, h, path}. Only its shapes, and no words. */
export async function shape(file) {
  const answer = await fetch(`/film/${file}`); if (!answer.ok) throw new Error(`${file} is not in the film's folder`);
  const doc = new DOMParser().parseFromString(await answer.text(), 'image/svg+xml'), svg = doc.documentElement, box = (svg.getAttribute('viewBox') ?? `0 0 ${svg.getAttribute('width')} ${svg.getAttribute('height')}`).split(/[\s,]+/).map(Number), path = new Path2D();
  if (doc.querySelector('text,image,foreignObject')) throw new Error(`${file} has words or a photo in it. Only shapes can be used`);
  for (const p of doc.querySelectorAll('path')) { let m = new DOMMatrix([1, 0, 0, 1, -box[0], -box[1]]); const up = []; for (let e = p; e && e !== svg; e = e.parentElement) up.unshift(e.getAttribute('transform')); for (const a of up) if (a) for (const [, kind, args] of a.matchAll(/(\w+)\(([^)]*)\)/g)) { const n = args.split(/[\s,]+/).filter(Boolean).map(Number); if (kind === 'translate') m = m.translate(n[0], n[1] ?? 0); else if (kind === 'scale') m = m.scale(n[0], n[1] ?? n[0]); else if (kind === 'rotate') m = m.translate(n[1] ?? 0, n[2] ?? 0).rotate(n[0]).translate(-(n[1] ?? 0), -(n[2] ?? 0)); else if (kind === 'matrix') m = m.multiply(new DOMMatrix(n)); } path.addPath(new Path2D(p.getAttribute('d')), m); }
  return { w: box[2], h: box[3], path };
}
/** A shape as a dark figure with light on its edge, as high as `h`, with its feet at c.foot. For figures in front of a light. */
export function figure(k, { w, h: high, path }, h, { color = '#0a2036', light = '#ffd79a', edge = .0145, mirror = false } = {}) {
  const q = h / high, wide = Math.ceil(w * q) + 20, tall = Math.ceil(h) + 20, put = (g) => { if (mirror) { g.translate(wide, 0); g.scale(-1, 1); } g.translate(10, 10); g.scale(q, q); };
  const body = k.canvas(wide, tall, (g) => { put(g); g.fillStyle = color; g.fill(path); }, 2);
  const inner = k.canvas(wide, tall, (g) => { g.drawImage(body, 0, 0, wide, tall); g.globalCompositeOperation = 'destination-in'; g.drawImage(body, 0, Math.max(1.6, h * edge), wide, tall); }, 2);
  const c = k.canvas(wide, tall, (g) => { g.save(); put(g); g.fillStyle = light; g.fill(path); g.restore(); g.drawImage(inner, 0, 0, wide, tall); }, 2); c.foot = tall - 10; c.body = body; return c;
}
