/* The palace's rooms, painted once in setup(): everything that stays the same. world.js places them for each frame, lights
   them and writes on them. One light rules everywhere: warm gold from the stage, the bulbs and the lamps, against blue velvet
   and navy night. All in units of 1080 x 1920. Nothing here writes words: that is k.text's job, every frame. */
export const W = 1080, H = 1920;
export const GILT = [[0, '#2a1a08'], [.18, '#8a6224'], [.34, '#e8c070'], [.5, '#a5772c'], [.72, '#5a3c14'], [1, '#1a0f04']];
export const GOLD = [[0, '#ffe9a0'], [.3, '#ffc23a'], [.62, '#e0920e'], [.8, '#ffd77a'], [1, '#9a5a08']];
/** Gold leaf for k.text: in the letters' own units, from their top to the baseline. */
export const gold = (k, g, size) => k.ramp(g, 0, -size * .74, 0, 0, GOLD);

/** Puts the point (cx, cy) of a room in the middle of the frame, z times as big, turned by `turn` radians. */
export function view(g, cx, cy, z, turn = 0) {
  const c = Math.cos(turn), s = Math.sin(turn);
  g.setTransform(z * c, z * s, -z * s, z * c, 540 - z * (c * cx - s * cy), 960 - z * (s * cx + c * cy));
}
export const bar = (k, g, x, y, w, h, across = false) => { g.fillStyle = across ? k.ramp(g, x, 0, x + w, 0, GILT) : k.ramp(g, 0, y, 0, y + h, GILT); g.fillRect(x, y, w, h); };
export function frame(k, g, x, y, w, h, b) { bar(k, g, x, y, w, b); bar(k, g, x, y + h - b, w, b); bar(k, g, x, y, b, h, true); bar(k, g, x + w - b, y, b, h, true); }
export function glow(k, g, x, y, r, color, a) {
  if (a <= .003) return;
  g.fillStyle = k.ball(g, x, y, r, [[0, k.alpha(color, Math.min(1, a))], [.25, k.alpha(color, Math.min(1, a) * .38)], [1, k.alpha(color, 0)]], x, y);
  g.beginPath(); g.arc(x, y, r * 1.12, 0, 7); g.fill();
}
/** A light bulb in its socket. `on` from 0 to 1; `dead` is a blown one. Its light goes on `light`, a layer that is added. */
export function bulb(k, g, light, x, y, r, on, dead = false) {
  g.fillStyle = k.ball(g, x, y + r * .12, r * 1.32, [[0, '#7a5620'], [.62, '#3a2608'], [1, '#100a04']]); g.beginPath(); g.arc(x, y + r * .12, r * 1.32, 0, 7); g.fill();
  const q = k.sat(on);
  const stops = q > .02 ? [[0, '#ffffff'], [.32, k.blend('#8a7a5c', '#fff2c4', q)], [1, k.blend('#2a2418', '#e8961e', q)]]
    : dead ? [[0, '#55525a'], [.5, '#1e1d24'], [1, '#08080c']] : [[0, '#a09482'], [.45, '#4a4234'], [1, '#17140f']];
  g.fillStyle = k.ball(g, x, y, r, stops); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  if (dead) { g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = Math.max(1, r * .08); g.beginPath(); g.moveTo(x - r * .5, y - r * .3); g.lineTo(x - r * .05, y + r * .05); g.lineTo(x + r * .2, y - r * .2); g.lineTo(x + r * .55, y + r * .35); g.stroke(); }
  if (q > .02 && light) { light.save(); light.globalCompositeOperation = 'lighter'; glow(k, light, x, y, r * 5, '#ffb04a', .5 * q); glow(k, light, x, y, r * 1.6, '#fff0c8', .55 * q); light.restore(); }
}
/** Blue damask, the palace's wallpaper, with printed shade. */
export function damask(k, g, x, y, w, h, seed, base = '#0a1236', motif = '#14225e', [ox, oy] = [0, 0]) {
  const r = k.rng(seed); g.fillStyle = base; g.fillRect(x, y, w, h); g.fillStyle = motif;
  for (let j = 0, yy = y + 24; yy < y + h + 40; yy += 66, j++) for (let xx = x + (j % 2) * 38 - 38; xx < x + w + 40; xx += 76) {
    g.beginPath(); g.moveTo(xx, yy - 22); g.quadraticCurveTo(xx + 15, yy, xx, yy + 22); g.quadraticCurveTo(xx - 15, yy, xx, yy - 22); g.fill();
    g.fillRect(xx - 1, yy - 30, 2, 8); g.fillRect(xx - 1, yy + 22, 2, 8);
  }
  k.stipple(g, r, w * h / 10, (px, py) => (px + ox >= x && px + ox < x + w && py + oy >= y && py + oy < y + h ? [.55, '#02030c', .35] : [0, '#000000', 0]));     // stipple gives the canvas's own units
}
/** The velvet of the curtains, painted: folds that catch a light from `lx`. */
export function velvet(k, g, x, y, w, h, fold, lx = x + w / 2) {
  for (let i = 0; i < w; i += 2) {
    const px = x + i, f = Math.sin(i / fold * 6.283), lit = .35 + .65 * Math.exp(-Math.abs(px - lx) / 260);
    g.fillStyle = k.blend('#03082a', k.blend('#0c2070', '#3a62e0', Math.max(0, f) * .7), (.55 + .45 * f) * lit); g.fillRect(px, y, 2.4, h);
  }
}
const heads = (k, g, r, y0, n, s, color, rim, x0 = -60, x1 = W + 60) => {
  for (let x = x0 + r() * 60; x < x1; x += (W / n) * (.7 + r() * .5) * s) {
    const hx = x + (r() - .5) * 20, hy = y0 + (r() - .5) * 18, hr = (34 + r() * 8) * s;
    g.fillStyle = color; g.beginPath(); g.ellipse(hx, hy + hr * 2.6, hr * 2.1, hr * 1.5, 0, Math.PI, 0); g.lineTo(hx + hr * 2.1, H * 2); g.lineTo(hx - hr * 2.1, H * 2); g.fill();
    g.beginPath(); g.ellipse(hx, hy, hr * .82, hr, 0, 0, 7); g.fill();
    if (rim) { g.strokeStyle = rim; g.lineWidth = 2.5 * s; g.beginPath(); g.ellipse(hx, hy, hr * .82, hr, 0, Math.PI * 1.12, Math.PI * 1.88); g.stroke(); }
  }
};

/* ---------- the stage, from the stalls (the still) ---------- */
export const L = 64, R = 1016, VB = 486, FL = 1122, VY = 470;
export const Y = (z) => VY + (FL - VY) * 10 / z;     // the turf: z is 10 at the curtain, and smaller toward us
export const swag = (x) => { const u = 2 * (((x - L) / ((R - L) / 3)) % 1) - 1; return VB - 74 * u * u; };

/** The gilt frame, the footlights, the apron, and the dark heads in the front rows. */
export function house(k) {
  return k.canvas(W, H, (g) => {
    const r = k.rng(9), gilt = (x0, x1) => k.ramp(g, x0, 0, x1, 0, [[0, '#2a1a08'], [.18, '#8a6224'], [.34, '#e8c070'], [.5, '#a5772c'], [.72, '#5a3c14'], [1, '#1a0f04']]);
    for (const [x0, x1] of [[0, L], [R, W]]) {
      g.fillStyle = gilt(x0, x1); g.fillRect(x0, 0, x1 - x0, H);
      for (let x = x0 + 10; x < x1 - 6; x += 12) { g.fillStyle = 'rgba(20,10,0,.45)'; g.fillRect(x, 140, 3, 1300); g.fillStyle = 'rgba(255,220,150,.25)'; g.fillRect(x + 3, 140, 2, 1300); }
      for (let y = 140; y < 1460; y += 260) { g.fillStyle = 'rgba(20,10,0,.5)'; g.fillRect(x0, y, x1 - x0, 6); g.fillStyle = 'rgba(255,225,160,.45)'; g.fillRect(x0, y + 6, x1 - x0, 2); }
    }
    g.fillStyle = k.ramp(g, 0, 0, 0, 120, [[0, '#1a0f04'], [.4, '#7a5520'], [.62, '#e0b868'], [.8, '#8a6224'], [1, '#2a1a08']]); g.fillRect(0, 0, W, 120);
    for (let x = 0; x < W; x += 22) { g.fillStyle = 'rgba(25,12,0,.55)'; g.fillRect(x, 84, 12, 20); g.fillStyle = 'rgba(255,226,160,.35)'; g.fillRect(x, 84, 12, 3); }
    for (let x = 36; x < W; x += 72) {
      for (let a = 0; a < 8; a++) { const q = a * Math.PI / 4; g.fillStyle = k.ball(g, x + Math.cos(q) * 13, 46 + Math.sin(q) * 13, 9, [[0, '#f6d48a'], [.6, '#8a6224'], [1, '#2a1a08']], x + Math.cos(q) * 13, 52 + Math.sin(q) * 13); g.beginPath(); g.ellipse(x + Math.cos(q) * 13, 46 + Math.sin(q) * 13, 9, 9, 0, 0, 7); g.fill(); }
      g.fillStyle = k.ball(g, x, 46, 11, [[0, '#fff0c0'], [.5, '#c89440'], [1, '#3a2408']], x, 52); g.beginPath(); g.arc(x, 46, 11, 0, 7); g.fill();
    }
    const ay = Y(5.7);
    g.fillStyle = k.ramp(g, 0, ay, 0, ay + 90, [[0, '#2a1a0c'], [.12, '#6a4a24'], [.2, '#1c1208'], [1, '#07040a']]); g.fillRect(0, ay, W, 96);
    for (let x = 40; x < W; x += 76) { g.fillStyle = k.ramp(g, x - 26, 0, x + 26, 0, [[0, '#120a04'], [.45, '#8a6630'], [1, '#100804']]); g.beginPath(); g.moveTo(x - 30, ay + 4); g.quadraticCurveTo(x, ay - 26, x + 30, ay + 4); g.fill(); }
    for (const [y0, s, c] of [[ay + 70, .8, '#070814'], [ay + 150, 1, '#04050c'], [ay + 250, 1.25, '#020208']]) heads(k, g, r, y0, 9, s, c, 'rgba(255,190,90,.28)');
  }, 1);
}
/** The fringe under the valance, gold threads with their own shadows. */
export function fringe(k) {
  return k.canvas(W, 140, (g) => {
    const r = k.rng(4);
    for (let x = L - 8; x < R + 8; x += 3.2) {
      const y0 = 20 + swag(x) - VB, len = 34 + r() * 8;
      g.strokeStyle = k.ramp(g, 0, y0, 0, y0 + len, [[0, '#4a300c'], [.3, '#f2c66a'], [.75, '#c08a2a'], [1, 'rgba(90,60,10,0)']]); g.lineWidth = 2.2; g.beginPath(); g.moveTo(x, y0); g.lineTo(x + (r() - .5) * 2, y0 + len); g.stroke();
    }
    for (let x = L; x < R; x += 1) { const y0 = 20 + swag(x) - VB; g.fillStyle = '#7a5418'; g.fillRect(x, y0 - 8, 1.2, 9); }
    for (let x = L; x < R; x += 1) { const y0 = 20 + swag(x) - VB; g.fillStyle = 'rgba(255,226,150,.8)'; g.fillRect(x, y0 - 8, 1.2, 2); }
  }, 2);
}

/* ---------- the auditorium around the stage, for the view from the balcony ---------- */
export const AUD = { x: -1000, y: -700, w: 3080, h: 3500 };
export function auditorium(k) {
  const { x: ox, y: oy, w, h } = AUD;
  return k.canvas(w, h, (g) => {
    g.translate(-ox, -oy); const r = k.rng(51);
    g.fillStyle = k.ramp(g, 0, oy, 0, oy + h, [[0, '#03040e'], [.3, '#070b26'], [1, '#03040c']]); g.fillRect(ox, oy, w, h);
    damask(k, g, ox, 0, -ox, 2000, 61, '#080e2e', '#101a4c', [ox, oy]); damask(k, g, W, 0, ox + w - W, 2000, 62, '#080e2e', '#101a4c', [ox, oy]);
    // the ceiling: a gilt sunburst over the stage, its rays fanning out
    for (let i = 0; i < 26; i++) {
      const a = Math.PI + Math.PI * (i + .5) / 26; g.fillStyle = i % 2 ? '#0a1030' : '#141a40';
      g.beginPath(); g.moveTo(540, 40); g.arc(540, 40, 1500, a - Math.PI / 52, a + Math.PI / 52); g.fill();
    }
    for (const [rad, b] of [[260, 26], [520, 18], [820, 14], [1100, 12]]) { g.strokeStyle = k.ramp(g, 0, 40 - rad, 0, 40, GILT); g.lineWidth = b; g.beginPath(); g.arc(540, 40, rad, Math.PI, 0); g.stroke(); }
    // the arch's frame around the stage opening
    g.strokeStyle = k.ramp(g, -60, 0, 0, 0, GILT); g.lineWidth = 60; g.strokeRect(-30, -30, W + 60, 1700);
    // the opera boxes, two tiers on each side, lit by little sconces
    for (const side of [-1, 1]) for (const y of [380, 900]) {
      const x0 = side < 0 ? -520 : W + 60, bw = 460;
      g.fillStyle = '#05061a'; g.fillRect(x0, y - 200, bw, 260);
      g.fillStyle = k.ramp(g, 0, y - 200, 0, y + 60, [[0, '#1a0a20'], [1, '#3a1830']]); g.fillRect(x0 + 20, y - 180, bw - 40, 200);
      heads(k, g, r, y - 40, 22, .55, '#05050f', 'rgba(255,190,90,.25)', x0 + 30, x0 + bw - 30);
      g.fillStyle = k.ramp(g, 0, y, 0, y + 130, GILT); g.beginPath(); g.moveTo(x0, y); g.quadraticCurveTo(x0 + bw / 2, y + 60, x0 + bw, y); g.lineTo(x0 + bw, y + 110); g.quadraticCurveTo(x0 + bw / 2, y + 170, x0, y + 110); g.fill();
      g.fillStyle = '#0c1446'; g.beginPath(); g.moveTo(x0 + 16, y + 28); g.quadraticCurveTo(x0 + bw / 2, y + 86, x0 + bw - 16, y + 28); g.lineTo(x0 + bw - 16, y + 88); g.quadraticCurveTo(x0 + bw / 2, y + 146, x0 + 16, y + 88); g.fill();
      for (const sx of [x0 + 30, x0 + bw - 30]) glow(k, g, sx, y - 120, 70, '#ffb050', .55);
    }
    // the stalls in front of the stage, row after row of heads
    for (let i = 0; i < 9; i++) heads(k, g, r, 1950 + i * 90, 11 - i * .5, 1.2 + i * .12, i % 2 ? '#03030a' : '#05060f', 'rgba(255,190,90,.2)', -1000, 2080);
  }, .5);
}

/* ---------- the marquee on Broadway ---------- */
export const MQ = { top: 735, board: [70, 760, 1010, 1078], band: 1100, soffit: 1170 };
export function street(k) {
  return k.canvas(W, H, (g) => {
    const r = k.rng(31);
    g.fillStyle = k.ramp(g, 0, 0, 0, 700, [[0, '#02040e'], [.6, '#070c2a'], [1, '#121842']]); g.fillRect(0, 0, W, 700);
    // the facade: terracotta in the dark, lit from below by the marquee
    g.fillStyle = k.ramp(g, 0, 0, 0, 700, [[0, '#07081a'], [.55, '#141228'], [1, '#4a3024']]); g.fillRect(0, 0, W, 700);
    for (let x = 40; x < W; x += 180) {
      g.fillStyle = k.ramp(g, 0, 200, 0, 600, [[0, '#03040c'], [1, '#1a1018']]); g.beginPath(); g.moveTo(x, 600); g.lineTo(x, 260); g.arc(x + 56, 260, 56, Math.PI, 0); g.lineTo(x + 112, 600); g.fill();
      g.fillStyle = 'rgba(255,190,110,.22)'; g.fillRect(x + 54, 210, 4, 390); g.fillRect(x, 420, 112, 4);
      g.fillStyle = k.ramp(g, 0, 140, 0, 620, [[0, 'rgba(255,200,140,0)'], [1, 'rgba(255,200,140,.14)']]); g.fillRect(x - 24, 140, 12, 480); g.fillRect(x + 124, 140, 12, 480);
    }
    bar(k, g, 0, 120, W, 22); for (let x = 0; x < W; x += 24) { g.fillStyle = 'rgba(20,10,0,.6)'; g.fillRect(x, 142, 12, 16); }
    k.stipple(g, r, 70000, (x, y) => (y < 700 ? [.5 * (1 - y / 700) + .15, '#020208', .4] : [0, '#000000', 0]));
    // the blade sign, behind the crest at the right, rising out of the frame
    g.fillStyle = '#060c34'; g.fillRect(800, -10, 150, 690); frame(k, g, 800, -10, 150, 690, 14); g.fillStyle = '#03051a'; g.fillRect(950, -10, 34, 690);
    // the crest: a gilt fan over the marquee
    g.fillStyle = k.ramp(g, 0, 560, 0, 690, GILT); g.beginPath(); g.arc(540, 700, 150, Math.PI, 0); g.fill();
    for (let i = 0; i < 12; i++) { const a = Math.PI + Math.PI * (i + .5) / 12; g.strokeStyle = 'rgba(40,20,0,.6)'; g.lineWidth = 4; g.beginPath(); g.moveTo(540, 700); g.lineTo(540 + Math.cos(a) * 150, 700 + Math.sin(a) * 150); g.stroke(); }
    bar(k, g, 10, 680, W - 20, 58);
    // the frame and the milk glass board, lit from inside
    frame(k, g, 30, MQ.top, W - 60, MQ.band - MQ.top + 6, 30);
    const [bx, by, bx1, by1] = MQ.board;
    g.fillStyle = k.ball(g, 540, 920, 620, [[0, '#fff8e4'], [.6, '#fbe7bc'], [1, '#e2c088']], 540, 900); g.fillRect(bx, by, bx1 - bx, by1 - by);
    for (const y of [862, 962]) { g.fillStyle = 'rgba(120,84,30,.35)'; g.fillRect(bx, y, bx1 - bx, 3); }
    // the band with the sockets of the record's bulbs, and the soffit full of little lights
    g.fillStyle = k.ramp(g, 0, MQ.band, 0, MQ.soffit, [[0, '#0e1650'], [1, '#050a2a']]); g.fillRect(20, MQ.band, W - 40, MQ.soffit - MQ.band);
    bar(k, g, 20, MQ.band, W - 40, 6); bar(k, g, 20, MQ.soffit - 6, W - 40, 6);
    g.fillStyle = k.ramp(g, 0, MQ.soffit, 0, 1300, [[0, '#3a2410'], [1, '#160c08']]); g.beginPath(); g.moveTo(20, MQ.soffit); g.lineTo(W - 20, MQ.soffit); g.lineTo(W + 60, 1300); g.lineTo(-60, 1300); g.fill();
    for (const [y, step, rr] of [[1192, 52, 6], [1228, 60, 7], [1272, 70, 8]]) for (let x = 40 + (y % 2) * 20; x < W; x += step) { glow(k, g, x, y, rr * 5, '#ffb050', .45); g.fillStyle = '#fff0c8'; g.beginPath(); g.arc(x, y, rr * .7, 0, 7); g.fill(); }
    // the entrance: glass doors full of the lobby's light, and the ticket booth
    g.fillStyle = k.ramp(g, 0, 1300, 0, 1760, [[0, '#6a3c14'], [.4, '#c88a40'], [1, '#4a2a10']]); g.fillRect(0, 1300, W, 460);
    glow(k, g, 540, 1500, 700, '#ffd08a', .35);
    for (let x = 60; x < W; x += 160) bar(k, g, x, 1300, 14, 460, true);
    bar(k, g, 0, 1300, W, 16); bar(k, g, 0, 1400, W, 8);
    g.fillStyle = '#0a0c26'; g.beginPath(); g.moveTo(420, 1760); g.lineTo(420, 1470); g.quadraticCurveTo(540, 1380, 660, 1470); g.lineTo(660, 1760); g.fill();
    g.fillStyle = k.ramp(g, 0, 1440, 0, 1560, [[0, '#ffe2a8'], [1, '#c88a3a']]); g.beginPath(); g.moveTo(444, 1570); g.lineTo(444, 1482); g.quadraticCurveTo(540, 1412, 636, 1482); g.lineTo(636, 1570); g.fill();
    g.strokeStyle = k.ramp(g, 420, 0, 660, 0, GILT); g.lineWidth = 8; g.beginPath(); g.moveTo(420, 1760); g.lineTo(420, 1470); g.quadraticCurveTo(540, 1380, 660, 1470); g.lineTo(660, 1760); g.stroke();
    // the sidewalk, wet, with the lights in it
    g.fillStyle = k.ramp(g, 0, 1760, 0, H, [[0, '#2a1a10'], [1, '#07060c']]); g.fillRect(0, 1760, W, 160);
    for (let x = 60; x < W; x += 70) { g.fillStyle = k.ramp(g, 0, 1760, 0, 1900, [[0, 'rgba(255,190,110,.32)'], [1, 'rgba(255,190,110,0)']]); g.fillRect(x + r() * 20, 1762, 6 + r() * 8, 140); }
  }, 1.4);
}
/** The palm in front of the marquee and the people under it: near, dark, and moving faster than the rest. */
export function streetNear(k) {
  return k.canvas(W + 300, H, (g) => {
    const r = k.rng(77);
    g.strokeStyle = '#020309'; g.lineWidth = 46; g.beginPath(); g.moveTo(40, H); g.quadraticCurveTo(90, 900, 40, 160); g.stroke();
    for (let i = 0; i < 11; i++) {
      const a = -Math.PI * .95 + i * .19, len = 240 + r() * 110; g.fillStyle = '#020309'; g.beginPath(); g.moveTo(40, 160);
      g.quadraticCurveTo(40 + Math.cos(a) * len * .6, 160 + Math.sin(a) * len * .6 - 60, 40 + Math.cos(a) * len, 160 + Math.sin(a) * len * .5 + 120);
      g.quadraticCurveTo(40 + Math.cos(a) * len * .5, 160 + Math.sin(a) * len * .5, 40, 172); g.fill();
    }
    heads(k, g, r, 1800, 6, 1.35, '#020208', 'rgba(255,200,120,.35)', -40, W + 300);
  }, 1);
}

/** People passing close to the camera: heads and shoulders, dark, with the warm light on their crowns. */
export function crowd(k) {
  return k.canvas(W + 600, 420, (g) => { const r = k.rng(88); heads(k, g, r, 120, 7, 1.15, '#03030a', 'rgba(255,200,120,.32)', -40, W + 640); heads(k, g, r, 250, 6, 1.45, '#010105', 'rgba(255,200,120,.22)', -40, W + 640); }, 1);
}

/* ---------- the blade sign, from below ---------- */
export const BL = { x: 560, w: 300, bulb: 710, y0: 330, step: 172, r: 60 };
export function blade(k) {
  return k.canvas(W, H, (g) => {
    const r = k.rng(41);
    g.fillStyle = k.ramp(g, 0, 0, 0, H, [[0, '#02030c'], [.55, '#08103a'], [1, '#3a2236']]); g.fillRect(0, 0, W, H);
    glow(k, g, 300, H + 200, 1100, '#ff9a50', .22);
    // the building's corner, left, with lit windows here and there
    g.fillStyle = k.ramp(g, 0, 0, 470, 0, [[0, '#05061a'], [1, '#0e0e26']]); g.beginPath(); g.moveTo(0, 0); g.lineTo(470, 0); g.lineTo(470, H); g.lineTo(0, H); g.fill();
    for (let y = 80; y < H; y += 230) for (let x = 40; x < 440; x += 130) {
      const on = r() < .3; g.fillStyle = on ? k.ramp(g, 0, y, 0, y + 150, [[0, '#ffd090'], [1, '#a86020']]) : '#03040c'; g.fillRect(x, y, 70, 150);
      g.fillStyle = 'rgba(255,200,140,.18)'; g.fillRect(x - 6, y + 150, 82, 6);
    }
    k.stipple(g, r, 60000, (x, y) => (x < 470 ? [.5, '#000006', .4] : [.12, '#2a3a7a', .3]));
    // the sign: its face of navy enamel in a gilt border, and its side in shadow
    const { x, w } = BL;
    g.fillStyle = '#02041a'; g.beginPath(); g.moveTo(x + w, -10); g.lineTo(x + w + 70, 30); g.lineTo(x + w + 70, H); g.lineTo(x + w, H); g.fill();
    g.fillStyle = k.ramp(g, x, 0, x + w, 0, [[0, '#0a1a66'], [.5, '#071250'], [1, '#040a34']]); g.fillRect(x, -10, w, H + 20);
    k.stipple(g, r, 40000, (px) => (px > x && px < x + w ? [.4, '#020418', .35] : [0, '#000000', 0]));
    frame(k, g, x, -40, w, H + 80, 24); bar(k, g, x + 44, -10, 6, H + 20, true); bar(k, g, x + w - 50, -10, 6, H + 20, true);
  }, 1.3);
}

/* ---------- the stage from the fly loft, straight down ---------- */
export const TOP = { x: -200, y: -240, w: 1480, h: 2400 };
export function turf(k) {
  const { x: ox, y: oy, w, h } = TOP;
  return k.canvas(w, h, (g) => {
    g.translate(-ox, -oy); const r = k.rng(23);
    for (let y = oy, i = 0; y < oy + h; y += 130, i++) { g.fillStyle = i % 2 ? '#0c3016' : '#0a2812'; g.fillRect(ox, y, w, 130); }
    k.stipple(g, r, 260000, () => [.6, r() < .5 ? '#16441f' : '#061a0a', .5]);
    g.fillStyle = 'rgba(235,238,225,.8)';
    for (let y = oy + 65; y < oy + h; y += 130) g.fillRect(120, y - 3, 840, 6);
    for (const x of [120, 954]) g.fillRect(x, oy, 8, h);
    for (let y = oy; y < oy + h; y += 26) for (const x of [420, 652]) g.fillRect(x, y - 1.5, 10, 3);
    k.stipple(g, r, 30000, () => [.5, '#0a2812', .6]);
    // the curtain's hem at the top, seen from above, and its fringe
    velvet(k, g, ox, oy, w, 250 - oy, 46); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(ox, 220, w, 30);
    for (let x = ox; x < ox + w; x += 4) { g.fillStyle = r() < .5 ? '#e0b060' : '#8a6020'; g.fillRect(x, 248 + Math.sin(x * .05) * 3, 2.4, 14 + r() * 6); }
    // the apron and the dark of the pit
    g.fillStyle = k.ramp(g, 0, 1730, 0, 1800, [[0, '#3a2410'], [1, '#1a0e06']]); g.fillRect(ox, 1730, w, 70);
    for (let x = 40; x < W; x += 90) { g.fillStyle = k.ramp(g, x - 30, 0, x + 30, 0, [[0, '#120a04'], [.45, '#a07838'], [1, '#100804']]); g.beginPath(); g.ellipse(x, 1760, 30, 16, 0, 0, 7); g.fill(); }
    g.fillStyle = '#020206'; g.fillRect(ox, 1800, w, oy + h - 1800);
  }, 1);
}

/* ---------- the lobby, and the doors to the house ---------- */
export const DOOR = [360, 170, 720, 470];
export const carpet = (y) => { const half = 200 + (y - DOOR[3]) * .29; return [540 - half, 540 + half]; };
export function lobby(k, odds) {
  return k.canvas(W, H, (g) => {
    const r = k.rng(17), [dx, dy, dx1, dy1] = DOOR;
    damask(k, g, 0, 0, W, dy1 + 40, 18);
    for (const x of [70, 1010]) { bar(k, g, x - 30, 0, 60, dy1 + 40, true); glow(k, g, x, 300, 120, '#ffb050', .6); g.fillStyle = '#fff0c8'; g.beginPath(); g.arc(x, 300, 9, 0, 7); g.fill(); }
    // through the doors: the house far away, and its stage with the curtains nearly closed
    g.fillStyle = '#02030c'; g.fillRect(dx, dy, dx1 - dx, dy1 - dy);
    const sx = 450, sx1 = 630, sy = 250, sy1 = 380, gap = (sx1 - sx) * odds / 100;
    velvet(k, g, sx, sy, sx1 - sx, sy1 - sy, 10, 540);
    g.fillStyle = k.ramp(g, 0, sy, 0, sy1, [[0, '#6a3a10'], [1, '#fff0c0']]); g.fillRect(540 - gap / 2, sy + 10, gap, sy1 - sy - 10);
    glow(k, g, 540, sy1, 160, '#ffb24a', .75); g.fillStyle = '#0e3a18'; g.fillRect(sx - 10, sy1, sx1 - sx + 20, 14);
    frame(k, g, sx - 14, sy - 14, sx1 - sx + 28, sy1 - sy + 20, 10);
    heads(k, g, r, 420, 18, .4, '#020208', 'rgba(255,190,90,.35)', dx, dx1);
    frame(k, g, dx - 26, dy - 26, dx1 - dx + 52, dy1 - dy + 26, 26);
    g.fillStyle = '#05061c'; g.beginPath(); g.moveTo(dx - 26, dy1); g.lineTo(dx - 140, dy1 + 60); g.lineTo(dx - 140, dy - 40); g.lineTo(dx - 26, dy - 10); g.fill();
    g.beginPath(); g.moveTo(dx1 + 26, dy1); g.lineTo(dx1 + 140, dy1 + 60); g.lineTo(dx1 + 140, dy - 40); g.lineTo(dx1 + 26, dy - 10); g.fill();
    // the floor: terrazzo with brass lines, and the carpet up to the doors
    g.fillStyle = k.ramp(g, 0, dy1, 0, H, [[0, '#1a1420'], [1, '#07060c']]); g.fillRect(0, dy1, W, H - dy1);
    for (let i = -8; i <= 8; i++) { g.strokeStyle = 'rgba(200,150,70,.25)'; g.lineWidth = 2; g.beginPath(); g.moveTo(540 + i * 50, dy1); g.lineTo(540 + i * 300, H); g.stroke(); }
    const [a0, a1] = carpet(dy1), [b0, b1] = carpet(H);
    g.fillStyle = k.ramp(g, 0, dy1, 0, H, [[0, '#0e1c66'], [1, '#060c34']]); g.beginPath(); g.moveTo(a0, dy1); g.lineTo(a1, dy1); g.lineTo(b1, H); g.lineTo(b0, H); g.fill();
    for (let y = dy1 + 30, i = 0; y < H; y += 20 + (y - dy1) * .12, i++) {
      const [c0, c1] = carpet(y), s = (y - dy1) / (H - dy1) * .8 + .2;
      for (let x = c0 + 40 * s; x < c1 - 20 * s; x += 90 * s) { g.fillStyle = 'rgba(200,150,60,.22)'; g.beginPath(); g.moveTo(x, y - 8 * s); g.lineTo(x + 10 * s, y); g.lineTo(x, y + 8 * s); g.lineTo(x - 10 * s, y); g.fill(); }
    }
    for (const sgn of [-1, 1]) { g.strokeStyle = k.ramp(g, 0, dy1, 0, H, [[0, '#a07830'], [1, '#e8c070']]); g.lineWidth = 14; g.beginPath(); g.moveTo(sgn < 0 ? a0 + 18 : a1 - 18, dy1); g.lineTo(sgn < 0 ? b0 + 60 : b1 - 60, H); g.stroke(); }
    // the light of the house, spilling out of the doors onto the carpet
    g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = k.ramp(g, 0, dy1, 0, 1500, [[0, 'rgba(255,180,90,.45)'], [1, 'rgba(255,180,90,0)']]);
    g.beginPath(); g.moveTo(dx, dy1); g.lineTo(dx1, dy1); g.lineTo(b1 - 40, 1500); g.lineTo(b0 + 40, 1500); g.fill(); g.restore();
  }, 1.2);
}
/** A ticket: its paper, its stub and its perforation. Words are written on it every frame. */
export const TK = { w: 640, h: 250, stub: 170 };
export function ticket(k, body, edge, ink) {
  const { w, h, stub } = TK;
  return k.canvas(w + 40, h + 40, (g) => {
    g.translate(20, 20); const r = k.rng(body.length * 13);
    const shape = () => { g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 0); g.lineTo(w, h * .5 - 26); g.arc(w, h * .5, 26, -Math.PI / 2, Math.PI / 2, true); g.lineTo(w, h); g.lineTo(0, h); g.lineTo(0, h * .5 + 26); g.arc(0, h * .5, 26, Math.PI / 2, -Math.PI / 2, true); g.closePath(); };
    g.save(); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 24; g.shadowOffsetY = 12; shape(); g.fillStyle = body; g.fill(); g.restore();
    shape(); g.save(); g.clip();
    g.fillStyle = k.ramp(g, 0, 0, w, h, [[0, k.blend(body, '#ffffff', .12)], [.5, body], [1, k.blend(body, '#000000', .3)]]); g.fillRect(0, 0, w, h);
    g.fillStyle = edge; g.fillRect(0, 0, stub, h);
    g.fillStyle = k.ramp(g, 0, 0, stub, h, [[0, 'rgba(255,255,255,.25)'], [1, 'rgba(0,0,0,.2)']]); g.fillRect(0, 0, stub, h);
    k.stipple(g, r, 9000, () => [.6, '#000000', .18]); g.restore();
    g.strokeStyle = ink; g.globalAlpha = .55; g.lineWidth = 3; g.strokeRect(stub + 16, 16, w - stub - 32, h - 32); g.globalAlpha = 1;
    for (let y = 8; y < h; y += 16) { g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.arc(stub, y, 3.5, 0, 7); g.fill(); }
  }, 2);
}

/* ---------- the box office ---------- */
export const BOX = { pane: [200, 400, 880, 1000], sign: [230, 236, 850, 372], counter: 1000, low: 1056 };
export function booth(k) {
  return k.canvas(W, H, (g) => {
    const r = k.rng(29), [px, py, px1, py1] = BOX.pane;
    damask(k, g, 0, 0, W, H, 30);
    g.fillStyle = k.ramp(g, 0, 1560, 0, H, [[0, '#1c1620'], [1, '#08070c']]); g.fillRect(0, 1560, W, H - 1560);
    for (let i = -10; i <= 10; i++) { g.strokeStyle = 'rgba(210,160,80,.3)'; g.lineWidth = 2; g.beginPath(); g.moveTo(540 + i * 40, 1560); g.lineTo(540 + i * 160, H); g.stroke(); }
    // the kiosk: a stepped gilt crown, the sign glass, the arched window and the enamel body
    g.fillStyle = '#060b30'; g.fillRect(150, 150, 780, 1410);
    for (let i = 0; i < 4; i++) bar(k, g, 150 + i * 40, 120 - i * 24, 780 - i * 80, 30);
    bar(k, g, 140, 150, 800, 18);
    g.fillStyle = '#03051a'; const [sx, sy, sx1, sy1] = BOX.sign; g.fillRect(sx, sy, sx1 - sx, sy1 - sy); frame(k, g, sx - 12, sy - 12, sx1 - sx + 24, sy1 - sy + 24, 12);
    for (let x = sx + 20; x < sx1; x += 36) for (const y of [sy + 10, sy1 - 10]) { g.fillStyle = '#2a2010'; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); }
    const arch = () => { g.beginPath(); g.moveTo(px, py1); g.lineTo(px, py + 170); g.quadraticCurveTo(px, py, 540, py); g.quadraticCurveTo(px1, py, px1, py + 170); g.lineTo(px1, py1); g.closePath(); };
    arch(); g.fillStyle = k.ramp(g, 0, py, 0, py1, [[0, '#5a3010'], [.55, '#e0a050'], [1, '#ffdca0']]); g.fill();
    g.save(); arch(); g.clip(); glow(k, g, 540, 860, 520, '#fff0c8', .55);
    for (let y = 520; y < 900; y += 120) { g.fillStyle = 'rgba(90,50,10,.35)'; g.fillRect(px, y, px1 - px, 10); }
    for (let x = px + 20; x < px1; x += 38) { g.fillStyle = k.ramp(g, x, 0, x + 8, 0, GILT); g.fillRect(x, py, 8, 300); }
    g.fillStyle = k.ramp(g, 0, py + 280, 0, py + 320, GILT); g.fillRect(px, py + 290, px1 - px, 22); g.restore();
    g.strokeStyle = k.ramp(g, px - 20, 0, px1 + 20, 0, GILT); g.lineWidth = 26; arch(); g.stroke();
    // the marble counter, and the enamel below it with its deco sunbursts
    g.fillStyle = k.ramp(g, 0, BOX.counter, 0, BOX.low, [[0, '#f2e6d0'], [.3, '#b8a88c'], [1, '#3a3026']]); g.fillRect(170, BOX.counter, 740, BOX.low - BOX.counter);
    g.fillStyle = k.ramp(g, 0, BOX.low, 0, 1560, [[0, '#0c1a5a'], [1, '#050a2c']]); g.fillRect(170, BOX.low, 740, 1560 - BOX.low);
    for (const cx of [360, 720]) { for (let i = 0; i < 9; i++) { const a = Math.PI + Math.PI * (i + .5) / 9; g.strokeStyle = 'rgba(232,192,112,.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(cx, 1520); g.lineTo(cx + Math.cos(a) * 150, 1520 + Math.sin(a) * 150); g.stroke(); } }
    k.stipple(g, r, 50000, (x, y) => (y > BOX.low && x > 170 && x < 910 ? [.4, '#01020c', .35] : [0, '#000000', 0]));
    frame(k, g, 160, BOX.low, 760, 1560 - BOX.low, 14); bar(k, g, 540 - 7, BOX.low, 14, 1560 - BOX.low, true);
  }, 1.2);
}
/** One ticket stub, seen a little from above: its top face and its edge. */
export function stub(k, body, edge) {
  return k.canvas(200, 34, (g) => {
    g.fillStyle = k.blend(body, '#000000', .45); g.fillRect(0, 12, 200, 20);
    g.fillStyle = k.ramp(g, 0, 0, 200, 0, [[0, k.blend(body, '#ffffff', .15)], [1, body]]); g.beginPath(); g.moveTo(10, 0); g.lineTo(200, 0); g.lineTo(190, 14); g.lineTo(0, 14); g.fill();
    g.fillStyle = edge; g.fillRect(0, 12, 46, 20); g.fillStyle = 'rgba(255,240,200,.5)'; g.fillRect(0, 12, 200, 2);
  }, 2);
}

/* ---------- the star's dressing room ---------- */
export const MIR = [120, 330, 960, 1180];
export function dressing(k) {
  return k.canvas(W, H, (g) => {
    const r = k.rng(37), [mx, my, mx1, my1] = MIR;
    for (let x = 0; x < W; x += 60) { g.fillStyle = (x / 60) % 2 ? '#0a1238' : '#0c163f'; g.fillRect(x, 0, 60, H); }
    for (let x = 0; x < W; x += 60) { g.fillStyle = 'rgba(200,160,80,.12)'; g.fillRect(x, 0, 2, H); }
    k.stipple(g, r, 90000, (x, y) => [.45 + .3 * Math.abs(y - 800) / 1100, '#01020a', .4]);
    // the mirror: the room behind us in it, soft, with a door and its star
    g.fillStyle = k.ramp(g, 0, my, 0, my1, [[0, '#16204a'], [.6, '#0a1030'], [1, '#060818']]); g.fillRect(mx, my, mx1 - mx, my1 - my);
    g.save(); g.beginPath(); g.rect(mx, my, mx1 - mx, my1 - my); g.clip(); g.filter = k.blur(14);
    g.fillStyle = '#0c1640'; g.fillRect(620, 420, 260, 760); g.fillStyle = 'rgba(255,200,120,.25)'; g.fillRect(612, 420, 8, 760);
    g.fillStyle = '#c89a40'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 26 : 62; g.lineTo(230 + Math.cos(a) * rr * .7, 450 + Math.sin(a) * rr * .7); } g.fill();
    g.fillStyle = '#04061a'; g.beginPath(); g.ellipse(300, 1080, 170, 240, 0, 0, 7); g.fill();
    g.filter = 'none'; g.fillStyle = k.ramp(g, mx, my, mx1, my1, [[0, 'rgba(255,255,255,0)'], [.38, 'rgba(255,255,255,0)'], [.42, 'rgba(255,255,255,.06)'], [.5, 'rgba(255,255,255,0)'], [1, 'rgba(255,255,255,0)']]); g.fillRect(mx, my, mx1 - mx, my1 - my); g.restore();
    frame(k, g, mx - 34, my - 34, mx1 - mx + 68, my1 - my + 68, 34);
    // the dresser: a warm wooden top with a gilt edge, and what is on it
    g.fillStyle = k.ramp(g, 0, 1200, 0, 1290, [[0, '#6a4020'], [1, '#2a160a']]); g.fillRect(40, 1214, 1000, 70); bar(k, g, 40, 1206, 1000, 10);
    g.fillStyle = k.ramp(g, 0, 1284, 0, H, [[0, '#2a160a'], [1, '#0a0604']]); g.fillRect(60, 1284, 960, H - 1284);
    for (const x of [300, 780]) { bar(k, g, x - 50, 1400, 100, 14); bar(k, g, x - 50, 1620, 100, 14); }
    k.stipple(g, r, 30000, (x, y) => (y > 1200 ? [.5, '#000000', .3] : [0, '#000000', 0]));
    // a football on the dresser, in the light of the mirror
    g.save(); g.translate(840, 1160); g.rotate(-.22); g.fillStyle = k.ball(g, 0, 0, 110, [[0, '#c0743a'], [.6, '#6a3414'], [1, '#2a1206']], -20, -30); g.beginPath(); g.ellipse(0, 0, 110, 62, 0, 0, 7); g.fill();
    g.strokeStyle = '#f4ead8'; g.lineWidth = 5; g.beginPath(); g.moveTo(-40, -30); g.lineTo(40, -30); g.stroke(); for (let x = -30; x <= 30; x += 15) { g.beginPath(); g.moveTo(x, -40); g.lineTo(x, -20); g.stroke(); } g.restore();
    // a jar of greasepaint and a brush
    g.fillStyle = k.ramp(g, 170, 0, 260, 0, [[0, '#3a3a4a'], [.4, '#9a9ab0'], [1, '#2a2a36']]); g.fillRect(170, 1140, 90, 78); g.fillStyle = '#c8a050'; g.fillRect(166, 1128, 98, 16);
    g.strokeStyle = '#5a3a1a'; g.lineWidth = 8; g.beginPath(); g.moveTo(300, 1210); g.lineTo(420, 1180); g.stroke();
  }, 1.5);
}

/* ---------- the lobby's poster cases ---------- */
export const CASES = [[150, 330], [820, 330], [1400, 330]], CW = 500, CH = 900;
export function posters(k) {
  return k.canvas(2100, H, (g) => {
    const r = k.rng(47);
    damask(k, g, 0, 0, 2100, 1560, 48);
    bar(k, g, 0, 0, 2100, 40); for (let x = 0; x < 2100; x += 26) { g.fillStyle = 'rgba(20,10,0,.6)'; g.fillRect(x, 40, 14, 18); }
    g.fillStyle = k.ramp(g, 0, 1560, 0, H, [[0, '#0c1446'], [1, '#04061a']]); g.fillRect(0, 1560, 2100, H - 1560);
    for (let x = 0; x < 2100; x += 120) for (let y = 1580; y < H; y += 70) { g.fillStyle = 'rgba(220,170,80,.14)'; g.beginPath(); g.arc(x + (y % 140 ? 60 : 0), y, 16, 0, 7); g.fill(); }
    bar(k, g, 0, 1540, 2100, 24);
    for (const x of [90, 735, 1360, 2010]) { bar(k, g, x - 22, 60, 44, 1480, true); glow(k, g, x, 250, 130, '#ffb050', .5); g.fillStyle = '#fff0c8'; g.beginPath(); g.arc(x, 250, 8, 0, 7); g.fill(); }
    // the banner over the two Seattle posters
    g.fillStyle = '#060a30'; g.fillRect(820, 150, 1080, 140); frame(k, g, 808, 138, 1104, 164, 14);
    CASES.forEach(([x, y], i) => {
      g.fillStyle = '#02030c'; g.fillRect(x, y, CW, CH); poster(k, g, x + 34, y + 34, CW - 68, CH - 68, i, r); frame(k, g, x, y, CW, CH, 34);
      g.fillStyle = 'rgba(255,255,255,.05)'; g.beginPath(); g.moveTo(x + 34, y + 34); g.lineTo(x + 240, y + 34); g.lineTo(x + 34, y + 420); g.fill();
    });
  }, .9);
}
function poster(k, g, x, y, w, h, i, r) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  if (i === 0) {          // Dallas: a hot sky over a flat skyline, and a tower with a ball on top
    g.fillStyle = k.ramp(g, 0, y, 0, y + h, [[0, '#1a0a20'], [.45, '#6a2a2a'], [.72, '#e07a30'], [1, '#2a120a']]); g.fillRect(x, y, w, h);
    glow(k, g, x + w * .6, y + h * .7, 260, '#ffd080', .6);
    g.fillStyle = '#12060c'; for (let bx = x; bx < x + w;) { const bw = 20 + r() * 40, bh = 60 + r() * 180; g.fillRect(bx, y + h * .78 - bh, bw, bh + h); bx += bw + 2; }
    g.fillRect(x + w * .3 - 6, y + h * .78 - 300, 12, 300); g.beginPath(); g.arc(x + w * .3, y + h * .78 - 310, 34, 0, 7); g.fill();
  } else if (i === 1) {   // Seattle on Christmas night: rain, a needle on the skyline, a string of lights
    g.fillStyle = k.ramp(g, 0, y, 0, y + h, [[0, '#020a14'], [.6, '#0a2a3a'], [1, '#04121c']]); g.fillRect(x, y, w, h);
    g.fillStyle = '#01060c'; for (let bx = x; bx < x + w;) { const bw = 24 + r() * 40, bh = 80 + r() * 160; g.fillRect(bx, y + h * .8 - bh, bw, bh + h); bx += bw + 3; }
    const nx = x + w * .62, ny = y + h * .8; g.beginPath(); g.moveTo(nx - 30, ny); g.lineTo(nx - 6, ny - 330); g.lineTo(nx + 6, ny - 330); g.lineTo(nx + 30, ny); g.fill();
    g.beginPath(); g.ellipse(nx, ny - 340, 70, 16, 0, 0, 7); g.fill(); g.fillRect(nx - 2, ny - 420, 4, 80);
    g.strokeStyle = 'rgba(160,210,230,.25)'; g.lineWidth = 1.5; for (let n = 0; n < 220; n++) { const rx = x + r() * w, ry = y + r() * h; g.beginPath(); g.moveTo(rx, ry); g.lineTo(rx - 6, ry + 26); g.stroke(); }
    for (let n = 0; n < 18; n++) { const lx = x + 10 + n * (w - 20) / 17, ly = y + h * .86 + Math.sin(n * .7) * 10; glow(k, g, lx, ly, 18, n % 3 ? '#ffcf6a' : '#7ad0a0', .8); }
  } else {                // home: LA at night, palms, and the palace's own glow
    g.fillStyle = k.ramp(g, 0, y, 0, y + h, [[0, '#04061e'], [.55, '#1a1a4a'], [.8, '#c87a30'], [1, '#2a1408']]); g.fillRect(x, y, w, h);
    glow(k, g, x + w * .5, y + h * .78, 300, '#ffc060', .55);
    g.fillStyle = '#05040c'; g.fillRect(x, y + h * .8, w, h);
    for (const [px, ph] of [[.14, .55], [.3, .42], [.82, .5]]) {
      const bx = x + w * px, top = y + h * (.8 - ph); g.strokeStyle = '#05040c'; g.lineWidth = 9; g.beginPath(); g.moveTo(bx, y + h * .8); g.quadraticCurveTo(bx + 14, top + 120, bx, top); g.stroke();
      for (let f = 0; f < 9; f++) { const a = -Math.PI + f * .39; g.fillStyle = '#05040c'; g.beginPath(); g.moveTo(bx, top); g.quadraticCurveTo(bx + Math.cos(a) * 50, top + Math.sin(a) * 40 - 14, bx + Math.cos(a) * 80, top + Math.sin(a) * 30 + 34); g.quadraticCurveTo(bx + Math.cos(a) * 40, top + Math.sin(a) * 20, bx, top + 6); g.fill(); }
    }
  }
  k.stipple(g, r, w * h / 6, (px, py) => (px > x && px < x + w && py > y && py < y + h ? [.5, '#000000', .3] : [0, '#000000', 0]));
  g.restore();
}
