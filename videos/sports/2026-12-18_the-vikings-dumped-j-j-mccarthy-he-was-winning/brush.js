/* More brushes of the barefoot case, on top of the ones from the storyboard: light, brick, buildings, figures and their poses.
   Every place is painted on a sheet that is larger than the frame, so the camera can drift without showing an edge. */
import { BONE, GOLD, INK, at, ball, lit } from './looks/v1-1/a/ink.js';
export * from './looks/v1-1/a/ink.js';
export const PX = 100, PY = 60, WINE = '#5a1426', PLUM = '#241537';

export const io = (u) => { u = Math.min(1, Math.max(0, u)); return u < .5 ? 8 * u ** 4 : 1 - (-2 * u + 2) ** 4 / 2; };      // the one curve of every camera move
/** A light that goes on at second a, with the flicker of an old switch. Everything that appears in this film is lit, and never slides in. */
export const lamp = (t, a) => { const u = t - a; return u < 0 ? 0 : u < .05 ? .8 : u < .1 ? .25 : u < .17 ? .95 : u < .21 ? .6 : 1; };
export const range = (n) => Array.from({ length: n }, (_, i) => i);

/** A painting of 1080 x 1920 with room around it. Draw it with put(). */
export const sheet = (k, paint, size = 1.25) => k.canvas(1080 + 2 * PX, 1920 + 2 * PY, (g) => { g.translate(PX, PY); paint(g); }, size);
export const put = (g, c, dx = 0, dy = 0) => g.drawImage(c, dx - PX, dy - PY, c.w, c.h);
export const soft = (g, px, paint) => { g.save(); g.filter = `blur(${Math.max(.2, px * g.canvas.width / (g.canvas.w ?? 1080))}px)`; paint(g); g.restore(); };

export const poly = (g, fill, ...xy) => { g.fillStyle = fill; g.beginPath(); for (let i = 0; i < xy.length; i += 2) g[i ? 'lineTo' : 'moveTo'](xy[i], xy[i + 1]); g.closePath(); g.fill(); };
export const line = (g, color, w, ...xy) => { g.strokeStyle = color; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i < xy.length; i += 2) g[i ? 'lineTo' : 'moveTo'](xy[i], xy[i + 1]); g.stroke(); };
export const oval = (g, fill, x, y, a, b, turn = 0) => { g.fillStyle = fill; g.beginPath(); g.ellipse(x, y, a, b, turn, 0, 7); g.fill(); };
export const box = (g, fill, x, y, w, h, r = 0) => { g.fillStyle = fill; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
export const shade = (g, x, y, a, b, dark = .6, px = 12) => soft(g, px, (q) => oval(q, `rgba(6,3,12,${dark})`, x, y, a, b));

/** Light that spreads from (x0, y0), w0 wide, to (x1, y1), w1 wide. */
export function beam(k, g, x0, y0, w0, x1, y1, w1, color, a0, a1 = 0, px = 7) {
  soft(g, px, (q) => { q.globalCompositeOperation = 'lighter'; poly(q, k.ramp(q, x0, y0, x1, y1, [[0, k.alpha(color, a0)], [1, k.alpha(color, a1)]]), x0 - w0, y0, x0 + w0, y0, x1 + w1, y1, x1 - w1, y1); });
}
export function glow(k, g, x, y, r, color, a = .6, flat = 1) {
  g.save(); g.globalCompositeOperation = 'lighter'; g.translate(x, y); g.scale(1, flat); const q = g.createRadialGradient(0, 0, 0, 0, 0, r); q.addColorStop(0, k.alpha(color, a)); q.addColorStop(.35, k.alpha(color, a * .38)); q.addColorStop(1, k.alpha(color, 0)); g.fillStyle = q; g.fillRect(-r, -r, 2 * r, 2 * r); g.restore();
}
/** A hanging lamp with its shade, the light at (x, y). */
export function pendant(k, g, x, y, w, top, { color = '#1c1020', hot = '#fff6d8' } = {}) { g.fillStyle = color; g.fillRect(x - 2, top, 4, y - top - w * .5); poly(g, color, x - w * .24, y - w * .66, x + w * .24, y - w * .66, x + w, y, x - w, y); oval(g, hot, x, y, w * .8, w * .18); }

export function bricks(g, r, x0, y0, x1, y1, w, h, tones, mortar) {
  g.fillStyle = mortar; g.fillRect(x0, y0, x1 - x0, y1 - y0); g.save(); g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); g.clip();
  for (let y = y0, i = 0; y < y1; y += h, i++) for (let x = x0 - (i % 2) * w / 2; x < x1; x += w) { g.fillStyle = tones[r() * tones.length | 0]; g.fillRect(x + 1.2, y + 1.2, w - 2.4, h - 2.4); g.fillStyle = 'rgba(255,220,180,.05)'; g.fillRect(x + 1.2, y + 1.2, w - 2.4, 2); }
  g.restore();
}
/** A row of buildings from x0 to x1 that stand on `base`. */
export function blocks(k, g, r, x0, x1, base, low, high, color, { on = .06, edge = 'rgba(160,138,200,.22)', glass = 'rgba(8,5,16,.4)', wide = [80, 120], tanks = .3, warm = GOLD } = {}) {
  for (let x = x0; x < x1;) {
    const w = wide[0] + r() * wide[1], h = low + (high - low) * r(), y = base - h; g.fillStyle = color; g.fillRect(x, y, w, h); g.fillRect(x - 4, y, w + 8, 10);
    if (r() < tanks) { const X = x + w * .3, W = w * .36; g.fillRect(X, y - 44, W, 30); g.fillRect(X + 3, y - 16, 3, 16); g.fillRect(X + W - 6, y - 16, 3, 16); g.beginPath(); g.moveTo(X - 4, y - 43); g.lineTo(X + W / 2, y - 64); g.lineTo(X + W + 4, y - 43); g.fill(); } else if (r() < .4) { g.fillRect(x + w * .7, y - 66, 3.5, 68); g.fillRect(x + w * .63, y - 46, 18, 3); }
    g.fillStyle = edge; g.fillRect(x, y, 4, h);
    for (let yy = y + 28; yy < base; yy += 30) for (let xx = x + 12; xx < x + w - 14; xx += 22) { const lamp = r() < on; g.fillStyle = lamp ? k.alpha(warm, .5 + r() * .45) : glass; g.fillRect(xx, yy, 10, 15); }
    x += w + (r() < .3 ? 18 : 2);
  }
}
/** A pine, its foot at (x, y), h high. */
export function pine(g, r, x, y, h, color) { g.fillStyle = color; g.beginPath(); g.moveTo(x, y - h); const n = 9; for (const m of [1, -1]) { const at = (i) => [x + m * h * .23 * (i / n) ** .85 * (.85 + r() * .3), y - h + h * .95 * i / n]; if (m > 0) for (let i = 1; i <= n; i++) { const [a, b] = at(i); g.lineTo(a, b); g.lineTo(x + m * (a - x) * m * .55, b - h * .012); } else { g.lineTo(x, y); for (let i = n; i >= 1; i--) { const [a, b] = at(i); g.lineTo(a, b); g.lineTo(x + (a - x) * .5, b - h * .07); } } } g.closePath(); g.fill(); g.fillRect(x - h * .015, y - h * .1, h * .03, h * .12); }

/* ---------- figures. They stand on 0, 0 and are white: lit() gives them their dark and their edge of light ---------- */
export const limb = (g, w, ...xy) => { g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i < xy.length; i += 2) g[i ? 'lineTo' : 'moveTo'](xy[i], xy[i + 1]); g.stroke(); };
const path = (g) => (d) => g.fill(new Path2D(d)), egg = (g, x, y, w, h, q = 0) => { g.beginPath(); g.ellipse(x, y, w, h, q, 0, 7); g.fill(); };
const head = (g) => { egg(g, 0, -274, 20, 26); path(g)('M-21 -272C-30 -300 -14 -316 4 -312C22 -314 32 -298 22 -270L16 -288L-14 -290Z'); g.fillRect(-9, -256, 18, 24); };
const chest = (g) => path(g)('M-50 -230C-36 -242 -14 -240 -9 -248L9 -248C14 -240 36 -242 50 -230L40 -150L31 -126L-31 -126L-40 -150Z');
/** The man of the story, with a ball under his arm and bare feet. 300 high. */
export const him = (g) => { const p = path(g); head(g); chest(g); p('M-50 -232C-66 -224 -72 -180 -68 -126L-54 -124C-52 -168 -46 -196 -36 -214Z'); p('M50 -232C72 -222 80 -188 70 -158L42 -146L36 -160L54 -178C52 -200 46 -212 36 -216Z'); egg(g, 54, -158, 31, 17, -.45); p('M-32 -132L-36 -24L-40 -2L-16 -2L-5 -108L5 -108L18 -2L43 -2L37 -24L32 -132Z'); egg(g, -31, -3, 19, 6); egg(g, 33, -3, 19, 6); };
/** Walking towards you with his arms around himself. up is the leg that's in the air: -1 or 1. */
export const cold = (up) => (g) => { head(g); chest(g); for (const m of [1, -1]) { limb(g, 21, m * 44, -216, m * 60, -176, m * 6, -164); const high = m === up; limb(g, 28, m * 17, -134, m * 22, high ? -76 : -70, m * (high ? 15 : 24), high ? -30 : -10); egg(g, m * (high ? 15 : 27), high ? -20 : -4, high ? 12 : 18, high ? 14 : 6.5); } };
/** Leaning into something in front of him, to the right. step goes from -1 to 1. */
export const pushing = (step) => (g) => { g.save(); g.translate(0, 0); egg(g, 92, -232, 20, 25, .5); path(g)('M68 -240C72 -266 96 -274 116 -258L98 -250L80 -230Z'); limb(g, 60, 62, -186, 12, -118); limb(g, 24, 66, -204, 112, -176, 162, -178); limb(g, 30, 10, -112, 34 + step * 26, -62, 2 + step * 44, -8); limb(g, 30, 4, -112, 14 - step * 26, -58, -22 - step * 44, -8); egg(g, 12 + step * 44, -5, 20, 7); egg(g, -12 - step * 44, -5, 20, 7); g.restore(); };
/** The detective, from far away. */
export const tec = (g) => { const p = path(g); p('M-19 -252C-22 -286 -6 -282 0 -277C8 -284 24 -284 20 -252Z'); egg(g, 0, -251, 35, 7.5, -.04); egg(g, 0, -240, 14, 16); p('M-22 -232L22 -232L30 -212L-30 -212Z'); p('M-40 -212C-24 -224 24 -224 40 -212L34 -140L52 -58L6 -54L0 -92L-6 -54L-52 -58L-34 -140Z'); for (const m of [-1, 1]) { g.save(); g.scale(m, 1); p('M36 -214C56 -204 64 -168 60 -138C56 -126 46 -122 38 -126L30 -136L46 -150C48 -168 42 -184 34 -196Z'); g.restore(); } p('M-30 -62L-8 -62L-11 -4L-28 -4Z'); p('M30 -62L8 -62L11 -4L28 -4Z'); egg(g, -20, -3, 17, 6); egg(g, 20, -3, 17, 6); };
/** A man in a suit with a hat, from the front. */
export const suit = (g) => { const p = path(g); p('M-24 -262C-26 -300 -8 -298 0 -292C10 -300 28 -298 24 -262Z'); egg(g, 0, -262, 42, 8); egg(g, 0, -246, 17, 22); g.fillRect(-9, -232, 18, 16); p('M-56 -212C-36 -226 -14 -222 -8 -230L8 -230C14 -222 36 -226 56 -212L46 -130L46 -92L-46 -92L-46 -130Z'); for (const m of [-1, 1]) { limb(g, 22, m * 50, -198, m * 62, -150, m * 58, -104); egg(g, m * 58, -94, 11, 13); p(`M${m * 2} -96L${m * 8} -2L${m * 34} -2L${m * 44} -96Z`); egg(g, m * 23, -4, 20, 7); } };
/** Head and shoulders from behind, for people in seats. With or without a hat. */
export const seat = (hat) => (g) => { const p = path(g); egg(g, 0, -118, 27, 33); g.fillRect(-13, -96, 26, 30); p('M-92 40C-92 -40 -60 -66 -16 -74L16 -74C60 -66 92 -40 92 40Z'); if (hat) { p('M-34 -128C-38 -184 -12 -178 0 -170C14 -180 40 -182 35 -128Z'); egg(g, 0, -127, 58, 11, -.03); } };
/** A figure as a picture with light on the side of `to`, with where its feet are. put it with stand(). */
export const person = (k, paint, scale = 1, look = {}) => { const w = 420 * scale, h = 360 * scale, c = lit(k, w, h, (g) => { g.translate(w / 2, h - 24 * scale); g.scale(scale, scale); paint(g); }, { size: 2, soft: 2.6, ...look }); c.foot = h - 24 * scale; return c; };
export const stand = (g, c, x, y, z = 1, turn = 0, mirror = false) => at(g, x, y, z, turn, (q) => q.drawImage(c, -c.w / 2, -c.foot, c.w, c.h), mirror);

/** A gear with n teeth around 0, 0. */
export const gear = (g, r0, n, holes = 5) => { g.beginPath(); for (let i = 0; i < n * 4; i++) { const a = i / (n * 4) * 2 * Math.PI, r = i % 4 < 2 ? r0 : r0 * .87; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); for (let i = 0; i < holes; i++) { const a = i / holes * 2 * Math.PI; g.moveTo(Math.cos(a) * r0 * .52 + r0 * .2, Math.sin(a) * r0 * .52); g.arc(Math.cos(a) * r0 * .52, Math.sin(a) * r0 * .52, r0 * .2, 0, 2 * Math.PI, true); } g.fill(); };

/* Dust in the light, for a pass. */
export const DUST = `
float motes(vec2 p, float size, float seed){ vec2 q=p/size+vec2(t*.10,-t*.07+seed); vec2 g=floor(q), o=vec2(h(g+seed),h(g+seed+7.))*.7+.15; float d=length(fract(q)-o), r=.02+.035*h(g+3.); return smoothstep(r,r*.3,d)*step(.62,h(g+11.))*(.5+.5*sin(t*1.7+h(g)*40.)); }
float dust(vec2 p){ return motes(p,70.,1.)*.6+motes(p,130.,5.)*.8; }`;
export { BONE, GOLD, INK, ball };
