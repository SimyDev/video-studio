/* The brushes of the wolf moon: easing, pines, snow, wolves and the ball that is the moon. The first half comes from the still. */
export const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k;
export const p = (t, a, d) => cl((t - a) / d);
export const out = (x) => 1 - Math.pow(1 - x, 4), inn = (x) => x * x * x, io = (x) => (x < .5 ? 8 * x ** 4 : 1 - Math.pow(-2 * x + 2, 4) / 2), soft = (x) => x * x * (3 - 2 * x);
export const rng = (s) => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const hill = (x, s, a) => Math.sin(x * .0021 + s) * a + Math.sin(x * .0057 + s * 2.3) * a * .42 + Math.sin(x * .0133 + s * 4.1) * a * .12;
export const MR = 372;

export function pine(g, r, x, y, h, col, snow) {                // x, y: the foot. snow: colour of the lit side, or null
  const n = Math.max(7, Math.round(h / 24)), w = h * (.17 + r() * .05), L = [], R = [];
  for (let i = 0; i <= n; i++) {
    const k = i / n, yy = y - h + k * h * .93, ww = w * Math.pow(k, .82) * (.82 + r() * .36);
    L.push([x - ww, yy + ww * .34 + r() * 3], [x - ww * .42, yy + ww * .12]); R.push([x + ww * (.85 + r() * .3), yy + ww * .34 + r() * 3], [x + ww * .42, yy + ww * .12]);
  }
  g.fillStyle = col; g.beginPath(); g.moveTo(x, y - h - h * .03); L.forEach((q) => g.lineTo(...q)); g.lineTo(x - h * .012, y - h * .05); g.lineTo(x - h * .012, y + 6); g.lineTo(x + h * .012, y + 6); g.lineTo(x + h * .012, y - h * .05); R.reverse().forEach((q) => g.lineTo(...q)); g.fill();
  if (snow) { g.fillStyle = snow; R.reverse(); for (let i = 2; i < R.length - 1; i += 2) { const [a, b] = R[i], [c, d] = R[i - 1]; if (r() < .2) continue;
    g.beginPath(); g.moveTo(c, d - 1); g.quadraticCurveTo((a + c) / 2 + 2, (b + d) / 2 - h * .014, a, b); g.quadraticCurveTo((a + c) / 2, (b + d) / 2 + h * .004, c, d + h * .006); g.fill(); } }
}
const inks = {}; const ink = (c) => inks[c] ||= c.match(/[\d.]+/g).map(Number);
export function stipple(c, r, amount, ramp) {                   // shading by dots: ramp(x, y) gives [chance, colour], in the canvas' own pixels
  const g = c.getContext('2d'), im = g.getImageData(0, 0, c.width, c.height), d = im.data, w = c.width, h = c.height;
  for (let i = 0; i < amount; i++) { const x = r() * w | 0, y = r() * h | 0, [k, col] = ramp(x, y), big = r() < .45 ? 2 : 1; if (r() >= k) continue; const [R, G, B, A] = ink(col);
    for (let yy = y; yy < Math.min(h, y + big); yy++) for (let xx = x; xx < Math.min(w, x + big); xx++) { const o = (yy * w + xx) * 4; if (d[o + 3] < 200) continue; d[o] += (R - d[o]) * A; d[o + 1] += (G - d[o + 1]) * A; d[o + 2] += (B - d[o + 2]) * A; } }
  g.putImageData(im, 0, 0);
}
export function mist(c, y0, y1, col, a = 1) { const g = c.getContext('2d'), q = g.createLinearGradient(0, y0, 0, y1), [r, gg, b] = rgb(col); q.addColorStop(0, `rgba(${r},${gg},${b},0)`); q.addColorStop(1, `rgba(${r},${gg},${b},${a})`); g.globalCompositeOperation = 'source-atop'; g.fillStyle = q; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'source-over'; }
export function forest(canvas, W, seed, base, amp, hmin, hmax, gap, col, snow, fog, fogH) {
  const c = canvas(W, 900), g = c.getContext('2d'), r = rng(seed), y = (x) => base + hill(x, seed, amp);
  for (let x = -40; x < W + 40; x += gap * (.45 + r())) { const clump = .65 + .35 * Math.sin(x * .006 + seed) + .2 * Math.sin(x * .019 + seed * 3); pine(g, r, x, y(x) + 8, mix(hmin, hmax, cl(clump * (.5 + r() * .6))), col, snow); }
  g.fillStyle = col; g.beginPath(); g.moveTo(0, 900); for (let x = 0; x <= W; x += 20) g.lineTo(x, y(x)); g.lineTo(W, 900); g.fill();
  if (fog) mist(c, base - fogH, base + 60, fog, .95);
  return c;
}
const SNOW = [[0, '#d9e6e2'], [.10, '#9cc3cb'], [.30, '#4f88a0'], [.62, '#1c4a68'], [1, '#0b2640']];
/* Snow from y(x) down to the bottom of its canvas: drifts, a lit edge between x0 and x1, and printed shade. */
export function snow(canvas, W, H, y, seed, { top = 130, deep = H * .75, stops = SNOW, lit = null, litColor = '#ffe3b5', dots = 150000, glow = 190, warm = 'rgba(255,240,208,.55)' } = {}) {
  const c = canvas(W, H), g = c.getContext('2d'), r = rng(seed), q = g.createLinearGradient(0, top, 0, deep); for (const [a, b] of stops) q.addColorStop(a, b);
  const path = () => { g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 6) g.lineTo(x, y(x)); g.lineTo(W, y(W)); g.lineTo(W, H); g.closePath(); };
  path(); g.fillStyle = q; g.fill(); g.save(); path(); g.clip();
  for (let i = 0; i < W * H / 88000; i++) { const x = r() * W, yy = top + 190 + r() * (H - top - 200), w = 160 + r() * 420, a = .05 + r() * .13; g.fillStyle = r() < .5 ? `rgba(8,34,62,${a})` : `rgba(205,232,230,${a * .8})`; g.beginPath(); g.moveTo(x - w, yy); g.bezierCurveTo(x - w * .4, yy - 46 * r() - 12, x + w * .3, yy - 40 * r(), x + w, yy + 20); g.bezierCurveTo(x + w * .3, yy + 16, x - w * .4, yy + 22, x - w, yy); g.fill(); }
  if (lit) { g.lineWidth = 9; g.strokeStyle = litColor; g.beginPath(); for (let x = lit[0]; x <= lit[1]; x += 6) g[x === lit[0] ? 'moveTo' : 'lineTo'](x, y(x) + 2); g.stroke(); }
  g.restore();
  stipple(c, r, dots, (x, yy) => { const d = yy - y(x); return d < glow ? [cl(1 - d / glow) * .55, warm] : [cl((d - glow * .8) / 500) * .6, 'rgba(6,26,50,.42)']; });
  return c;
}

/* A wolf from its shape: dark, with the moon behind it. Its feet are at c.foot. */
export function wolf(canvas, shape, h, mirror, { edge = '#ffd79a', body = '#0a2036', thick = .0145 } = {}) {
  const k = h / shape.h, c = canvas(Math.ceil(shape.w * k) + 20, Math.ceil(h) + 20), g = c.getContext('2d');
  if (mirror) { g.translate(c.width, 0); g.scale(-1, 1); } g.translate(10, 10); g.scale(k, k); g.fillStyle = edge; g.fill(shape.path);
  const o = canvas(c.width, c.height), gg = o.getContext('2d'); gg.drawImage(c, 0, 0); gg.globalCompositeOperation = 'source-in'; gg.fillStyle = body; gg.fillRect(0, 0, o.width, o.height);
  const cut = canvas(c.width, c.height), cg = cut.getContext('2d'); cg.drawImage(o, 0, 0); cg.globalCompositeOperation = 'destination-in'; cg.drawImage(o, 0, Math.max(1.9, h * thick));
  g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(cut, 0, 0); c.foot = c.height - 10; c.dark = o;
  const sh = canvas(c.width + 60, c.height + 60), sg = sh.getContext('2d'); sg.filter = `blur(${Math.max(2, h * .022)}px)`; sg.drawImage(o, 30, 30); sg.filter = 'none'; sg.globalCompositeOperation = 'destination-in'; const fd = sg.createLinearGradient(0, 30 + c.height * .18, 0, 30 + c.height); fd.addColorStop(0, 'rgba(0,0,0,0)'); fd.addColorStop(.5, 'rgba(0,0,0,.45)'); fd.addColorStop(1, '#000'); sg.fillStyle = fd; sg.fillRect(0, 0, sh.width, sh.height); c.shade = sh; return c;
}
/* Puts a wolf on the ground at x, y, with its shadow towards us. */
export function stand(g, w, x, y, { shade = .6, lean = -.12, a = 1, turn = 0 } = {}) {
  if (shade) { g.save(); g.globalAlpha = shade * a; g.translate(x, y + 2); g.transform(1, 0, lean, -1.1, 0, 0); g.drawImage(w.shade, -w.width / 2 - 30, -w.foot - 30); g.restore(); }
  g.save(); g.globalAlpha = a; g.translate(x, y); if (turn) g.rotate(turn); g.drawImage(w, -w.width / 2, -w.foot); g.restore();
}

/* A wolf that looks straight at you. c.eyes is where its eyes go, from the middle of its feet. */
const HALF = [[0, -326], [14, -330], [28, -342], [70, -396], [84, -346], [92, -318], [100, -296], [116, -256], [99, -253], [119, -216], [101, -213], [114, -178], [100, -170], [126, -136], [136, -88], [128, -40], [126, -6], [118, 0], [80, 0], [74, -8], [72, -60], [58, -104], [30, -120], [0, -124]];
export function facing(canvas, h, { body = '#0a2036', edge = '#ffd79a', face = '#0e2a42', pale = '#143852' } = {}) {
  const k = h / 408, c = canvas(Math.ceil(300 * k) + 20, Math.ceil(h) + 20), X = c.width / 2, Y = c.height - 10;
  const draw = (g, pts, col, dy = 0) => { g.fillStyle = col; g.beginPath(); pts.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](X + x * k, Y + y * k + dy)); [...pts].reverse().forEach(([x, y]) => g.lineTo(X - x * k, Y + y * k + dy)); g.closePath(); g.fill(); };
  const side = (g, pts, col) => { g.fillStyle = col; for (const m of [1, -1]) { g.beginPath(); pts.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](X + m * x * k, Y + y * k)); g.closePath(); g.fill(); } };
  const o = canvas(c.width, c.height), og = o.getContext('2d'); draw(og, HALF, body);
  side(og, [[40, -336], [68, -380], [76, -340], [62, -326]], face);
  side(og, [[10, -322], [64, -312], [84, -290], [58, -292], [22, -286], [6, -258]], face);
  side(og, [[48, -258], [92, -270], [104, -250], [90, -244], [102, -214], [84, -216], [60, -188], [30, -196], [34, -226]], pale);
  side(og, [[0, -262], [16, -256], [27, -222], [16, -204], [0, -198]], pale);
  side(og, [[0, -186], [40, -176], [78, -178], [60, -158], [66, -140], [44, -146], [36, -124], [18, -138], [0, -128]], face);
  og.fillStyle = '#050f1e'; og.beginPath(); og.ellipse(X, Y - 222 * k, 12 * k, 8.5 * k, 0, 0, 7); og.fill();
  const r = rng(Math.round(h)); stipple(o, r, c.width * c.height * .5, (x, y) => [.28, 'rgba(4,16,32,.5)']);
  const g = c.getContext('2d'); draw(g, HALF, edge); const cut = canvas(c.width, c.height), cg = cut.getContext('2d'); cg.drawImage(o, 0, 0); cg.globalCompositeOperation = 'destination-in'; cg.drawImage(o, 0, Math.max(2, h * .011)); g.drawImage(cut, 0, 0);
  c.foot = Y; c.k = k; return c;
}
/* Its eyes, from 0 (shut) to 1. */
export function eyes(g, x, y, k, open, col = [155, 255, 110]) {
  if (open <= 0) return;
  for (const m of [1, -1]) { const ex = x + m * 35 * k, ey = y - 276 * k, R = 46 * k * open; g.save(); g.globalCompositeOperation = 'lighter'; const q = g.createRadialGradient(ex, ey, 0, ex, ey, R); q.addColorStop(0, `rgba(${col},${.75 * open})`); q.addColorStop(1, `rgba(${col},0)`); g.fillStyle = q; g.fillRect(ex - R, ey - R, 2 * R, 2 * R); g.restore();
    g.save(); g.translate(ex, ey); g.rotate(-m * .38); g.fillStyle = '#f2ffc4'; g.beginPath(); g.moveTo(-15 * k, 0); g.quadraticCurveTo(0, -10 * k * open, 15 * k, 0); g.quadraticCurveTo(0, 8 * k * open, -15 * k, 0); g.fill(); g.fillStyle = '#07182a'; g.beginPath(); g.ellipse(0, -.6 * k, 2.6 * k, 5 * k * open, m * .38, 0, 7); g.fill(); g.restore(); }
}

/* A basketball for a moon. */
export function ballMoon(canvas) {
  const moon = canvas(MR * 2 + 20, MR * 2 + 20), g = moon.getContext('2d'), r = rng(3), c = MR + 10;
  g.save(); g.beginPath(); g.arc(c, c, MR, 0, 7); g.clip(); const q = g.createRadialGradient(c - 90, c - 130, 30, c, c, MR * 1.12); q.addColorStop(0, '#ffdc9c'); q.addColorStop(.42, '#f7b25c'); q.addColorStop(.8, '#e98a3a'); q.addColorStop(1, '#cf6a2a'); g.fillStyle = q; g.fillRect(0, 0, 999, 999);
  for (let i = 0; i < 15; i++) { const a = r() * 7, d = Math.sqrt(r()) * MR * .9, s = 18 + r() * 62; g.fillStyle = `rgba(190,84,30,${.07 + r() * .1})`; g.beginPath(); g.ellipse(c + Math.cos(a) * d, c + Math.sin(a) * d, s, s * .8, a, 0, 7); g.fill(); }
  g.translate(c, c); g.rotate(-.38); g.strokeStyle = '#7c3417'; g.lineWidth = 11; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-MR, 0); g.quadraticCurveTo(0, 46, MR, 0); g.stroke(); g.beginPath(); g.moveTo(0, -MR); g.quadraticCurveTo(46, 0, 0, MR); g.stroke();
  for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * MR * 1.08, 0, MR * .62, MR * .86, 0, 0, 7); g.stroke(); } g.restore();
  stipple(moon, r, 150000, (x, y) => { const d = Math.hypot(x - c + 80, y - c + 120) / MR; return d > .8 ? [cl(d - .7) * .8, 'rgba(140,56,24,.5)'] : [cl(.8 - d) * .5, 'rgba(255,244,205,.6)']; });
  return moon;
}

/* A pine with a bough for every win. Bough 0 is the lowest: its edge is PITCH above the ground of the one before. */
export const PITCH = 13, STEM = 46;
export function tally(canvas, wins, { body, edge, ghost = false, seed = 1 }) {
  const size = 1.4, c = canvas(340, wins * PITCH + STEM + 40, size), g = c.getContext('2d'), r = rng(seed), X = 170, foot = c.h - 6;
  if (!ghost) { g.fillStyle = '#071b2c'; g.fillRect(X - 9, foot - STEM - 30, 18, STEM + 34); }
  for (let i = 0; i < wins; i++) {
    const y = foot - STEM - i * PITCH, w = 138 * Math.pow(1 - i / (wins + 2.5), .86) * (.9 + r() * .2);
    for (const m of [-1, 1]) { const ww = w * (.93 + r() * .14), tip = y + ww * .20;
      if (!ghost) { g.fillStyle = body; g.beginPath(); g.moveTo(X, y - PITCH); g.quadraticCurveTo(X + m * ww * .55, y - 2, X + m * ww, tip); g.lineTo(X + m * ww * .78, tip + 2); g.lineTo(X + m * ww * .6, tip + 5); g.lineTo(X + m * ww * .4, y + 11); g.lineTo(X, y + 12); g.fill(); }
      g.strokeStyle = edge; g.lineWidth = ghost ? 2 : 3.6; g.lineCap = 'round'; g.globalAlpha = ghost ? .5 : m > 0 ? 1 : .62; g.beginPath(); g.moveTo(X + m * ww * .14, y - PITCH * .55); g.quadraticCurveTo(X + m * ww * .55, y - 1, X + m * ww, tip); g.stroke(); g.globalAlpha = 1; }
  }
  if (!ghost) stipple(c, r, 60000, (x, y) => [.3, 'rgba(4,20,40,.4)']);
  c.footY = foot; return c;
}
/* Shows the boughs from a up to b of it, with its foot at x, y. */
export function boughs(g, c, x, y, z, a, b) {
  if (b <= a) return; const top = Math.max(0, c.footY - STEM - b * PITCH - 5), low = a <= 0 ? c.h : c.footY - STEM - a * PITCH + 14;
  g.save(); g.beginPath(); g.rect(x - 175 * z, y - (c.footY - top) * z, 350 * z, (low - top) * z); g.clip(); g.drawImage(c, x - 170 * z, y - c.footY * z, c.w * z, c.h * z); g.restore();
}

/* A pine from above, with its shadow on the snow. */
export function above(g, r, x, y, R) {
  g.save(); g.filter = 'blur(10px)'; g.fillStyle = 'rgba(4,24,46,.62)'; g.beginPath(); g.moveTo(x - R * .7, y - R * .5); g.lineTo(x - R * 2.0, y + R * 2.1); g.lineTo(x + R * .6, y + R * .7); g.fill(); g.restore();
  [['#06182a', 1], ['#0c2c45', .8], ['#154660', .6], ['#2b6f86', .4], ['#8fc0bf', .18]].forEach(([col, q], j) => { const n = 22 + (r() * 6 | 0), a0 = r() * 7; g.fillStyle = col; g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = a0 + i * Math.PI / n, d = R * q * (i % 2 ? .74 : .9 + r() * .16); g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * d + j * 2, y + Math.sin(a) * d - j * 3); } g.fill(); });
}
/* A paw print that points up. */
export function paw(g, x, y, s, turn = 0) {
  g.save(); g.translate(x, y); g.rotate(turn); g.beginPath(); g.moveTo(0, -s * .12); g.bezierCurveTo(s * .34, -s * .1, s * .52, s * .34, s * .3, s * .46); g.quadraticCurveTo(0, s * .34, -s * .3, s * .46); g.bezierCurveTo(-s * .52, s * .34, -s * .34, -s * .1, 0, -s * .12); g.fill();
  for (const [a, b, q, w] of [[-.42, -.2, -.3, .13], [-.16, -.46, -.08, .14], [.16, -.46, .08, .14], [.42, -.2, .3, .13]]) { g.beginPath(); g.ellipse(a * s, b * s, w * s, w * 1.55 * s, q, 0, 7); g.fill(); } g.restore();
}
