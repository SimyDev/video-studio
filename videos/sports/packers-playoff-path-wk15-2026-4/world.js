/* The waiting list. Packers fans know about waiting: the NFC is a line of fans in the snow at dusk, waiting at the ticket booth
   outside a stadium bowl that glows. One fan for every place in the NFC, down to Green Bay's, at the back of the line, in green and
   gold, with its number pinned to its back. A rope hangs where the playoff spots run out. To the right a path of footprints runs
   through the snow past four stops, one for every game left, to a gate that says PLAYOFFS. The camera moves through it all.
   A three-ink risograph print: blue, yellow and green, each a layer of its own, printed in dots, a little off register.
   people.js has the figures and things. The still this grew from is looks/v1-1/d. */
import { INK, HMAN, out, fan, shadow, goldTrim, clear, sign, tally, snowball, burst, tree, umbrella, car, pine } from './people.js';

const HOR = 880, BC = 470, BR = 560;
const rim = (x) => HOR - 70 - 150 * Math.sqrt(Math.max(0, 1 - ((x - BC) / BR) ** 2));
const place = (i, n) => { const q = (n - i) / (n - 1); return { x: 800 - 440 * q, y: 1300 - 340 * q, s: 1 - .5 * q }; };     // Green Bay's place is nearest, the first place is at the booth
const KINDS = [{}, { hat: 'hood', wide: 1.1 }, { hat: 'flaps' }, { wide: .9 }, { hat: 'hood' }, { wide: 1.15, hat: 'flaps' }, {}, { hat: 'hood', wide: 1.05 }];
/* The games left, in order. Which are at home is in the label of gb_home_games_left: MIA, HOU and DET. */
const STOPS = [
  { id: 'mia', short: 'MIA', team: 'DOLPHINS', home: true, x: 1250, y: 1225, kind: { hat: 'hood', wide: 1.05 }, hand: -1, sign: [1105, 715] },
  { id: 'chi', short: 'CHI', team: 'BEARS', home: false, x: 1650, y: 1195, kind: { hat: 'flaps', wide: 1.1 }, hand: -1, sign: [1560, 680] },
  { id: 'hou', short: 'HOU', team: 'TEXANS', home: true, x: 2050, y: 1225, kind: { hat: 'cowboy' }, hand: -1, sign: [1905, 735] },
  { id: 'det', short: 'DET', team: 'LIONS', home: true, x: 2450, y: 1195, kind: { wide: .95 }, hand: 1, sign: [2590, 615] },
];
const GATE = { x: 2830, y: 1205 };
const TRAIL = [[800, 1330], [1000, 1318], [1250, 1300], [1450, 1282], [1650, 1270], [1850, 1290], [2050, 1300], [2250, 1284], [2450, 1270], [2650, 1252], [2830, 1240]];
const trailY = (x) => { for (let i = 1; i < TRAIL.length; i++) if (x <= TRAIL[i][0]) { const a = TRAIL[i - 1], b = TRAIL[i], u = (x - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * Math.max(0, u); } return TRAIL.at(-1)[1]; };
const VIEW = [64, 154, 956, 1382];        // words fade before the frame, the app's buttons or the source line would cut them
const A = (v) => `rgba(0,0,0,${v})`;

/* Words, in the world or on the frame. They fade where the frame would cut them. */
function put(k, g, words, x, y, o = {}) {
  const font = o.font ?? 'label', track = o.track ?? 0; let size = o.size ?? 40, m = k.measure(String(words), { font, size, track });
  if (o.fit && m.width > o.fit) { size *= o.fit / m.width; m = k.measure(String(words), { font, size, track }); }
  const x0 = o.align === 'center' ? -m.width / 2 : o.align === 'right' ? -m.width : 0, T = g.getTransform();
  let lx = 1e9, ly = 1e9, hx = -1e9, hy = -1e9;
  for (const [px, py] of [[x0, -m.up], [x0 + m.width, -m.up], [x0, m.down], [x0 + m.width, m.down]]) {
    const u = x + px, v = y + py, sx = T.a * u + T.c * v + T.e, sy = T.b * u + T.d * v + T.f;
    lx = Math.min(lx, sx); ly = Math.min(ly, sy); hx = Math.max(hx, sx); hy = Math.max(hy, sy);
  }
  const over = Math.max(VIEW[0] - lx, VIEW[1] - ly, hx - VIEW[2], hy - VIEW[3]), keep = 1 - k.sat((over + 4) / 12);
  const { fit, ...rest } = o; return k.text(g, words, x, y, { ...rest, size, opacity: (o.opacity ?? 1) * keep });
}
/* Three ways to print words: knocked out to the paper, in yellow with the other inks cleared, or in one ink with a paper gap. */
const type = (k, L) => ({
  paper: (w, x, y, o) => { for (const g of [L.blue, L.yel, L.grn]) out(g, (q) => put(k, q, w, x, y, o)); },
  lit: (w, x, y, o) => { for (const g of [L.blue, L.grn]) out(g, (q) => put(k, q, w, x, y, { ...o, edge: INK, edgeWidth: 4 })); put(k, L.yel, w, x, y, o); },
  ink: (name, w, x, y, o) => { for (const n of ['blue', 'yel', 'grn']) if (n !== name) out(L[n], (q) => put(k, q, w, x, y, { ...o, edge: INK, edgeWidth: 7 })); put(k, L[name], w, x, y, o); },
});

export function setup(k) {
  const r = k.rng(11), far = [];
  for (let x = -1700; x < 4300; x += 22 + r() * 38) if (x < BC - BR - 30 || x > BC + BR + 30) far.push([x, 36 + r() * 70, r(), r()]);
  const drifts = Array.from({ length: 34 }, () => [-900 + r() * 4600, HOR + 50 + r() * 1300, 140 + r() * 300, 10 + r() * 22, .05 + r() * .07]);
  const pines = [[1110, 1120, 250], [1460, 1095, 210], [1890, 1110, 270], [2290, 1100, 220], [2660, 1085, 240], [3050, 1110, 300], [-120, 1000, 230], [3300, 1060, 200]];
  const flakes = Array.from({ length: 230 }, () => [r(), r(), r(), r()]);
  return { far, drifts, pines, flakes };
}

/* The camera: which point of the world is in the middle of the frame, and how close. */
const walker = (k, t) => {
  const a = k.cue.runs, b = k.cue.max, end = STOPS.at(-1).x + 40;
  if (t < a) return k.mix(800, 1000, k.ease(t, k.start('table'), a));
  if (t < b) return k.mix(1000, end, (t - a) / (b - a));
  return k.mix(end, 2690, k.out(t, b, 1.1));
};
function camera(k, t) {
  const { cue } = k, S = (n) => k.start(n), C = (x, y, z) => ({ x, y, z });
  const keys = [
    [0, 0, C(790, 1000, 1.78)],
    [.2, 2.9, C(800, 1012, 1.92)],
    [S('record') - .3, 1.1, C(540, 960, 1)],
    [S('spot') - .15, 1.2, C(640, 1000, 1.2)],
    [cue.rams - .45, .9, C(745, 930, 1.45)],
    [cue.november - .45, 1.1, C(470, 600, 1.25)],
    [S('tie') - .2, 1.0, C(720, 900, 1.2)],
    [cue.path - .25, 1.7, C(1950, 960, .5)],
    [S('mia') - .3, .9, C(1150, 1010, 1.45)],
    [S('chi') - .3, .9, C(1720, 980, 1.4)],
    [S('hou') - .25, .8, C(1960, 1040, 1.5)],
    [S('det') - .25, .8, C(2600, 990, 1.35)],
    [S('home') - .3, 1.2, C(1905, 1080, .6)],
    [S('step2') - .3, 1.6, C(800, 990, 1.08)],
    [S('lose') - .2, .6, C(800, 960, 1.25)],
    [S('table') - .25, .9, (u) => C(walker(k, u) + 170, 1010, 1.05)],
    [S('help') - .25, 1.0, C(690, 1000, 1.15)],
    [S('close') - .3, 1.8, C(1760, 900, .4)],
    [cue.xmas - .45, 1.2, C(1720, 1000, 1.05)],
    [cue.can - .45, 1.5, C(1700, 920, .5)],
  ];
  let c = { ...keys[0][2] };
  for (const [a, len, to] of keys.slice(1)) { const q = k.move(t, a, len); if (q > 0) { const T = typeof to === 'function' ? to(t) : to; c = { x: k.mix(c.x, T.x, q), y: k.mix(c.y, T.y, q), z: k.mix(c.z, T.z, q) }; } }
  return { x: c.x + 9 * Math.sin(t * .23), y: c.y + 6 * Math.cos(t * .31), z: c.z * (1 + .012 * Math.sin(t * .27)) };
}
/* Shown from a to b: arrives with a little bounce, and goes. */
const during = (k, t, a, b, len = .5) => k.pop(t, a, len) * (1 - k.leave(t, b - .3, .3));
const fade = (k, t, a, b, len = .35) => k.out(t, a, len) * (1 - k.leave(t, b - .3, .3));

/* ---------- the world ---------- */
function land(k, t, s, L) {
  const { blue, yel, grn } = L;
  // the sky at dusk, deep at the top, and the glow of the bowl at the horizon: yellow over blue prints green
  blue.fillStyle = INK; blue.fillRect(-4000, -4000, 10000, 4000);
  blue.fillStyle = k.ramp(blue, 0, 0, 0, HOR, [[0, A(1)], [.45, A(.84)], [1, A(.36)]]); blue.fillRect(-4000, 0, 10000, HOR);
  yel.save(); yel.translate(BC, rim(BC)); yel.scale(1, .5); yel.fillStyle = k.ball(yel, 0, 0, 520, [[0, A(.55)], [.45, A(.2)], [.85, A(0)]], 0, 0); yel.fillRect(-800, -1200, 1600, 2400); yel.restore();
  // far away: pines and farmhouses along the horizon, in a thinner blue
  for (const [x, h, r, r2] of s.far) {
    blue.fillStyle = A(.5);
    if (r < .12) { const w = h * 1.2; blue.fillRect(x - w / 2, HOR - h * .7, w, h * .7); blue.beginPath(); blue.moveTo(x - w * .6, HOR - h * .7); blue.lineTo(x, HOR - h * 1.15); blue.lineTo(x + w * .6, HOR - h * .7); blue.fill(); if (r2 < .7) { yel.fillStyle = A(.8); yel.fillRect(x - w * .2, HOR - h * .5, w * .14, h * .16); } }
    else { blue.beginPath(); blue.moveTo(x, HOR - h); blue.lineTo(x + h * .28, HOR); blue.lineTo(x - h * .28, HOR); blue.fill(); }
  }
}
function bowl(k, t, L) {
  const { blue, yel } = L;
  blue.fillStyle = INK; blue.beginPath(); blue.moveTo(BC - BR, HOR + 4); for (let x = BC - BR; x <= BC + BR; x += 10) blue.lineTo(x, rim(x)); blue.lineTo(BC + BR, HOR + 4); blue.closePath(); blue.fill();
  out(yel, (g) => { g.beginPath(); g.moveTo(BC - BR, HOR + 4); for (let x = BC - BR; x <= BC + BR; x += 10) g.lineTo(x, rim(x) + 4); g.lineTo(BC + BR, HOR + 4); g.closePath(); g.fill(); });
  out(blue, (g) => { g.fillStyle = A(.55); for (let x = BC - BR + 30; x < BC + BR - 30; x += 30) { const top = rim(x) + 26; g.fillRect(x, top, 10, HOR - top - 18); } g.fillStyle = A(.75); g.beginPath(); for (let x = BC - BR; x <= BC + BR; x += 10) g.lineTo(x, rim(x) + 10); for (let x = BC + BR; x >= BC - BR; x -= 10) g.lineTo(x, rim(x) + 15); g.fill(); });
  for (let x = BC - BR + 20; x < BC + BR - 10; x += 14) { yel.fillStyle = INK; yel.beginPath(); yel.arc(x, rim(x) - 5, 3.8, 0, 7); yel.fill(); }
}
/* The scoreboard over the bowl, which rises for the game in November. */
function scoreboard(k, t, L, up, T) {
  const { blue, yel } = L, { cue } = k, bw = 600, bh = 360, cy = k.mix(HOR + 40, 450, up), bx = BC - bw / 2, by = cy - bh / 2;
  for (const g of [blue, yel, L.grn]) { g.save(); g.beginPath(); g.rect(-4000, -4000, 10000, 4000 + 652); g.clip(); }
  out(blue, (g) => { g.fillRect(bx - 12, by - 12, bw + 24, bh + 24); g.fillRect(BC - 214, by + bh, 54, 700); g.fillRect(BC + 160, by + bh, 54, 700); });
  out(yel, (g) => g.fillRect(bx - 12, by - 12, bw + 24, bh + 24));
  blue.fillStyle = INK; blue.fillRect(bx, by, bw, bh); blue.fillRect(BC - 200, by + bh, 26, 700); blue.fillRect(BC + 174, by + bh, 26, 700);
  out(blue, (g) => { g.lineWidth = 5; g.strokeRect(bx + 18, by + 18, bw - 36, bh - 36); g.fillRect(bx + 40, by + 112, bw - 80, 3); });
  for (let i = 0; i < 22; i++) { yel.fillStyle = A(.6 + .4 * Math.sin(t * 6 + i)); yel.beginPath(); yel.arc(bx + 30 + i * (bw - 60) / 21, by + bh - 9, 4, 0, 7); yel.fill(); }
  const q = k.out(t, cue.score - .2, .9), lar = k.stat('lar_score_vs_gb'), gb = k.stat('gb_score_vs_lar');
  T.lit('NOVEMBER', BC, by + 82, { font: 'label', size: 52, align: 'center', track: .12 });
  T.lit('RAMS', bx + 54, by + 200, { font: 'label', size: 66, track: .04 });
  T.lit(lar.show(q), bx + bw - 54, by + 212, { font: 'number', size: 92, align: 'right' });
  T.lit('PACKERS', bx + 54, by + 300, { font: 'label', size: 66, track: .04 });
  T.lit(gb.show(q), bx + bw - 54, by + 312, { font: 'number', size: 92, align: 'right' });
  for (const g of [blue, yel, L.grn]) g.restore();
}
function booth(k, t, L, n, T) {
  const { blue, yel, grn } = L, b = place(1, n), BW = 230, BH = 250, bx = b.x - 140, by = b.y - 24;
  out(blue, (g) => { g.lineWidth = 12; g.lineJoin = 'round'; g.strokeRect(bx - BW / 2, by - BH * .78, BW, BH * .78); g.beginPath(); g.moveTo(bx - BW * .62, by - BH * .76); g.lineTo(bx, by - BH * 1.02); g.lineTo(bx + BW * .62, by - BH * .76); g.closePath(); g.stroke(); });
  out(yel, (g) => { g.fillRect(bx - BW / 2 - 6, by - BH * .78, BW + 12, BH * .78); });
  blue.fillStyle = INK; blue.fillRect(bx - BW / 2, by - BH * .78, BW, BH * .78);
  blue.beginPath(); blue.moveTo(bx - BW * .62, by - BH * .76); blue.lineTo(bx, by - BH * 1.02); blue.lineTo(bx + BW * .62, by - BH * .76); blue.closePath(); blue.fill();
  out(blue, (g) => { g.beginPath(); g.moveTo(bx - BW * .62, by - BH * .76); g.lineTo(bx, by - BH * 1.02); g.lineTo(bx + BW * .62, by - BH * .76); g.lineTo(bx + BW * .5, by - BH * .8); g.lineTo(bx, by - BH * .95); g.lineTo(bx - BW * .5, by - BH * .8); g.closePath(); g.fill(); g.fillRect(bx - BW * .3, by - BH * .58, BW * .6, BH * .3); });
  yel.fillStyle = INK; yel.fillRect(bx - BW * .3, by - BH * .58, BW * .6, BH * .3);
  blue.fillStyle = INK; blue.beginPath(); blue.arc(bx + BW * .05, by - BH * .43, BH * .055, 0, 7); blue.fill(); blue.beginPath(); blue.ellipse(bx + BW * .05, by - BH * .3, BH * .1, BH * .06, 0, Math.PI, 0); blue.fill(); blue.fillRect(bx - BW * .34, by - BH * .29, BW * .68, BH * .04);
  yel.save(); yel.translate(bx, by + 6); yel.scale(1, .28); yel.fillStyle = k.ball(yel, 0, 0, BW, [[0, A(.6)], [.85, A(0)]], 0, 0); yel.beginPath(); yel.ellipse(0, 0, BW * 1.1, BW * 1.1, 0, 0, Math.PI); yel.fill(); yel.restore();
  const mw = 250, mh = 64, mx = bx - mw / 2, my = by - BH * 1.02 - mh - 26;
  out(blue, (g) => g.fillRect(mx - 6, my - 6, mw + 12, mh + 12)); yel.fillStyle = INK; yel.fillRect(mx, my, mw, mh); blue.fillStyle = INK; blue.fillRect(mx + 30, my + mh, 7, 28); blue.fillRect(mx + mw - 37, my + mh, 7, 28);
  for (let i = 0; i < 12; i++) for (const y of [my + 8, my + mh - 8]) { grn.fillStyle = A(.5 + .5 * Math.sin(t * 3 + i * 1.3 + y)); grn.beginPath(); grn.arc(mx + 12 + i * (mw - 24) / 11, y, 3.2, 0, 7); grn.fill(); }
  put(k, grn, 'PLAYOFF TICKETS', mx + mw / 2, my + mh / 2 + 11, { font: 'label', size: 30, align: 'center', fit: mw - 34 });
}
/* The ground: snow, the paper itself, with a blue haze toward the bowl and toward us, and drifts. */
function snowfield(k, t, s, L) {
  const { blue } = L;
  blue.fillStyle = k.ramp(blue, 0, HOR, 0, HOR + 300, [[0, A(.38)], [1, A(0)]]); blue.fillRect(-4000, HOR, 10000, 300);
  blue.fillStyle = k.ramp(blue, 0, 1460, 0, 1920, [[0, A(0)], [1, A(.3)]]); blue.fillRect(-4000, 1460, 10000, 460); blue.fillStyle = A(.3); blue.fillRect(-4000, 1920, 10000, 3000);
  for (const [x, y, w, h, a] of s.drifts) { blue.fillStyle = A(a); blue.beginPath(); blue.ellipse(x, y, w, h, 0, Math.PI, 0); blue.fill(); }
  for (const [x, y, h] of s.pines) { L.blue.save(); pine(L.blue, x, y, h); L.blue.restore(); blue.fillStyle = A(.22); blue.beginPath(); blue.ellipse(x + 30, y + 6, h * .32, h * .05, 0, 0, 7); blue.fill(); }
}
/* Footprints along the path: dashed where they are only a plan, filled where Green Bay has walked. */
function footprints(k, t, L, plan, walked) {
  const { grn, blue } = L;
  for (let x = 840, i = 0; x < GATE.x - 40; x += 34, i++) {
    const y = trailY(x) + (i % 2 ? 9 : -9), u = (x - 800) / (GATE.x - 800);
    if (x < walked) { grn.fillStyle = A(.85); grn.beginPath(); grn.ellipse(x, y, 13, 6, .15, 0, 7); grn.fill(); continue; }
    if (u > plan) continue;
    blue.save(); blue.lineWidth = 3.2; blue.strokeStyle = A(.75); blue.setLineDash([5, 4]); blue.beginPath(); blue.ellipse(x, y, 13, 6, .15, 0, 7); blue.stroke(); blue.restore();
  }
}
function gate(k, t, L, q) {
  if (q <= 0) return;
  const { blue, yel, grn } = L, x = GATE.x, y = GATE.y, w = 230, h = 380 * q;
  for (const d of [-1, 1]) { clear(L, 'blue', (g) => g.fillRect(x + d * w / 2 - 17, y - h - 6, 34, h + 6)); blue.fillStyle = INK; blue.fillRect(x + d * w / 2 - 11, y - h, 22, h); }
  const ban = (g) => { g.beginPath(); g.moveTo(x - w / 2 - 30, y - h + 10); g.quadraticCurveTo(x, y - h - 70, x + w / 2 + 30, y - h + 10); g.lineTo(x + w / 2 + 30, y - h + 76); g.quadraticCurveTo(x, y - h + 6, x - w / 2 - 30, y - h + 76); g.closePath(); };
  clear(L, 'yel', (g) => { g.lineWidth = 14; ban(g); g.stroke(); g.fill(); }); yel.fillStyle = INK; ban(yel); yel.fill();
  for (let i = 0; i < 9; i++) { grn.fillStyle = A(.5 + .5 * Math.sin(t * 4 + i)); grn.beginPath(); grn.arc(x - w / 2 - 10 + i * (w + 20) / 8, y - h + 70 - 52 * Math.sin(Math.PI * i / 8) * .6, 4, 0, 7); grn.fill(); }
  put(k, grn, 'PLAYOFFS', x, y - h + 24, { font: 'label', size: 38, align: 'center', track: .08, fit: w + 20, opacity: q });
}
/* One game left: a stake with the team's name, the fan who waits there with a sign, and the thing that tells them apart. */
function stop(k, t, L, T, st, i, q, look) {
  if (q <= 0) return;
  const { blue, yel, grn } = L, s = .8 * q, H = HMAN * s, px = st.x - 125, board = [px, st.y - 250 * q];
  shadow(blue, st.x, st.y, s, .28);
  // the prop
  if (st.id === 'mia') umbrella(L, st.x + 150, st.y + 10, 360 * q);
  if (st.id === 'chi') tree(L, st.x + 170, st.y + 10, 380 * q, look.lights, t);
  if (st.id === 'det') car(L, st.x + 190, st.y + 18, 250 * q);
  // the stake and its board
  clear(L, 'blue', (g) => g.fillRect(px - 14, board[1], 28, st.y - board[1] + 6)); blue.fillStyle = INK; blue.fillRect(px - 8, board[1], 16, st.y - board[1]);
  clear(L, 'yel', (g) => g.fillRect(px - 82, board[1] - 34, 164, 64)); yel.fillStyle = INK; yel.fillRect(px - 76, board[1] - 28, 152, 52);
  put(k, blue, st.short, px, board[1] + 12, { font: 'label', size: 38, align: 'center', track: .1, opacity: q });
  // a pennant under it: home or away, or a W once Green Bay has won there
  if (look.flag > 0) {
    const ink = look.flagText === 'AWAY' ? 'blue' : 'grn', f = look.flag, fy = board[1] + 48, fw = 150 * f;
    const shape = (g) => { g.beginPath(); g.moveTo(px + 8, fy); g.lineTo(px + 8 + fw, fy + 6); g.lineTo(px + 8 + fw - 22 * f, fy + 30); g.lineTo(px + 8 + fw, fy + 54); g.lineTo(px + 8, fy + 58); g.closePath(); };
    clear(L, ink, (g) => { g.lineWidth = 10; shape(g); g.stroke(); g.fill(); }); L[ink].fillStyle = INK; shape(L[ink]); L[ink].fill();
    for (const g of [L[ink]]) out(g, (o) => put(k, o, look.flagText, px + 18 + fw * .38, fy + 43, { font: 'label', size: 34, align: 'center', track: .06, opacity: f }));
  }
  // the fan, and the sign with the record
  blue.fillStyle = INK; const me = fan(blue, st.x, st.y, s, { ...st.kind, raise: look.sign > 0 ? st.hand : 0 }); out(yel, (g) => g.fill(me.P));
  if (look.sign > 0) {
    const w = k.stat(`${st.id}_wins`), l = k.stat(`${st.id}_losses`);
    sign(k, L, put, { x: st.sign[0], y: st.sign[1], w: 270, h: 186, turn: -.04 * st.hand + .01 * Math.sin(t * 1.1 + i), hand: me.hands[st.hand], ink: 'blue', q: look.sign,
      body: (g, sw, sh) => { put(k, g, st.team, 0, -sh / 2 + 48, { font: 'label', size: 38, align: 'center', track: .08, fit: sw - 40 }); put(k, g, k.say('{}-{}', w, l), 0, sh / 2 - 22, { font: 'number', size: 96, align: 'center', fit: sw - 50, opacity: look.record }); } });
  }
}

/* ---------- the frame ---------- */
export function draw(k, t, s) {
  const { cue } = k, S = (n) => k.start(n);
  const blue = k.layer('blue'), yel = k.layer('yel'), grn = k.layer('grn'), L = { blue, yel, grn }, T = type(k, L);
  const c = camera(k, t), wx = walker(k, t);
  const rank = k.stat('gb_nfc_rank'), wins = k.stat('gb_wins'), losses = k.stat('gb_losses'), n = rank.value, cut = n - 2;
  const games = k.stat('gb_games_left'), home = k.stat('gb_home_games_left');

  for (const g of [blue, yel, grn]) { g.save(); g.translate(540, 960); g.scale(c.z, c.z); g.translate(-c.x, -c.y); }
  land(k, t, s, L);
  const up = k.move(t, cue.november - .25, .9) * (1 - k.move(t, S('tie') + .2, .8));
  if (up > 0) scoreboard(k, t, L, up, T);
  bowl(k, t, L);
  snowfield(k, t, s, L);
  booth(k, t, L, n, T);

  /* the path, the stops and the gate */
  const plan = k.ease(t, cue.path - .1, cue.four + .2), walking = k.in(t, 'table') ? wx - 30 : 0;
  footprints(k, t, L, plan, walking);
  gate(k, t, L, k.pop(t, cue.four + .5, .6));
  const passed = STOPS.filter((st) => walking > 0 && wx >= st.x).length;
  STOPS.forEach((st, i) => {
    const shot = st.id, q = k.pop(t, cue.four - .15 + i * .14, .5);
    const name = { mia: cue.miami, chi: cue.bears, hou: cue.houston, det: cue.detroit }[shot], rec = { mia: cue.mia112, chi: cue.chi112, hou: cue.hou58, det: cue.det103 }[shot];
    const next = i < STOPS.length - 1 ? S(STOPS[i + 1].id) : S('home');
    const won = k.in(t, 'table') && wx >= st.x, homeQ = k.pop(t, cue.three - .1 + (st.home ? STOPS.filter((o, j) => o.home && j < i).length * .18 : .55), .5);
    const look = {
      sign: during(k, t, name - .1, next), record: k.out(t, rec - .12, .3),
      lights: shot === 'chi' ? Math.max(k.out(t, cue.christmas - .1, .4), k.out(t, cue.xmas - .1, .4)) : 0,
      flag: won ? k.pop(t, cue.runs + (cue.max - cue.runs) * (st.x - 1000) / (STOPS.at(-1).x + 40 - 1000), .4) : k.in(t, 'table') ? 0 : homeQ,
      flagText: won ? 'W' : st.home ? 'HOME' : 'AWAY',
    };
    stop(k, t, L, T, st, i, q, look);
  });

  /* the line: one fan per place, back to front. Seattle holds the last spot, the Rams are next, Green Bay is at the back */
  const apart = k.move(t, cue.twist, .9) * (1 - k.move(t, S('table') - .1, .4));
  const lift = k.pop(t, cue.la - .05, .6) * (1 - k.move(t, S('path') + .2, .6));
  const throwing = k.in(t, 'step2', 'lose');
  const signs = {
    gb: Math.max(during(k, t, cue.gb76 - .12, S('rams')), during(k, t, cue.tie - .1, S('path')), during(k, t, S('help') + .15, S('close'))),
    sea: Math.max(during(k, t, cue.seattle - .1, S('rams')), during(k, t, S('help') + .05, S('close'))),
    lar: Math.max(during(k, t, cue.rams - .1, cue.november - .1), during(k, t, S('tie') + .05, S('path')), during(k, t, S('help') + .1, S('close'))),
  };
  const fans = Array.from({ length: n }, (_, j) => ({ i: j + 1, ...place(j + 1, n) }));
  const sea = fans[cut - 1], lar = fans[cut], gb = fans[n - 1];
  // for the twist, Seattle and the Rams step out of the line toward us, one on each side of Green Bay, and face off
  for (const [f, x] of [[sea, 545], [lar, 1060]]) { f.x = k.mix(f.x, x, apart); f.y = k.mix(f.y, 1325, apart); f.s = k.mix(f.s, 1, apart); }
  const larLift = 110 * lift;
  for (const f of fans) { if (f === gb && k.in(t, 'table')) continue; shadow(blue, f.x, f.y, f.s); }
  const rope = k.pop(t, cue.last - .1, .6), drawn = {};
  for (let i = 1; i < n; i++) {
    const f = fans[i - 1], who = f === sea ? 'sea' : f === lar ? 'lar' : '';
    let raise = 0;
    if (who && throwing && apart > .3 && t > cue.twice - .2) raise = who === 'sea' ? 1 : -1;
    else if (who && signs[who] > 0) raise = -1;
    const y = f.y - (who === 'lar' ? larLift : 0);
    if (who === 'lar' && lift > 0) { const mound = (g) => { g.beginPath(); g.ellipse(f.x, f.y + 6, 120 * f.s, (larLift + 26) * f.s, 0, Math.PI, 0); g.fill(); }; clear(L, 'blue', (g) => { g.lineWidth = 10; mound(g); g.stroke(); mound(g); }); blue.fillStyle = A(.2); mound(blue); }
    blue.fillStyle = INK; drawn[who || i] = fan(blue, f.x, y, f.s, { ...KINDS[(i - 1) % KINDS.length], raise }); out(yel, (g) => g.fill(drawn[who || i].P));
    if (i === cut && rope > 0) {
      // the rope where the playoff spots run out, between Seattle and the Rams
      const p0 = [500, 1236], p1 = [880, 1246], hp = 112 * rope;
      for (const [x, y0] of [p0, p1]) { clear(L, 'blue', (g) => g.fillRect(x - 12, y0 - hp - 4, 24, hp + 8)); blue.fillStyle = INK; blue.fillRect(x - 6, y0 - hp, 12, hp); yel.fillStyle = INK; yel.beginPath(); yel.arc(x, y0 - hp - 6, 11, 0, 7); yel.fill(); }
      const sag = (g) => { g.beginPath(); g.moveTo(p0[0], p0[1] - hp + 14); g.quadraticCurveTo((p0[0] + p1[0]) / 2, p0[1] - hp + 70, p1[0], p1[1] - hp + 14); g.stroke(); };
      clear(L, 'yel', (g) => { g.lineWidth = 22; sag(g); }); yel.save(); yel.lineWidth = 12; yel.strokeStyle = INK; sag(yel); yel.restore();
      const tx = p0[0] - 4, ty = p0[1] - hp - 76;
      clear(L, 'yel', (g) => g.fillRect(tx - 84, ty - 30, 168, 58)); yel.fillStyle = INK; yel.fillRect(tx - 78, ty - 24, 156, 46);
      put(k, blue, 'LAST SPOT', tx, ty + 12, { font: 'label', size: 30, align: 'center', track: .06, opacity: rope });
    }
  }
  // Green Bay: the back of the line, closest to us, in green and gold, its number pinned on its back
  const gbShown = !k.in(t, 'table'), gbRaise = signs.gb > 0 ? 1 : t > cue.can ? 2 : 0;
  const one = (x, y, step, raise, number = true) => {
    const H = HMAN * gb.s; grn.fillStyle = INK; const me = fan(grn, x, y, gb.s, { raise, wide: 1.05, step });
    const clr = (g) => { g.translate(x, y - H / 2); g.scale(1.05, 1.03); g.translate(-x, -(y - H / 2)); g.lineWidth = 12; g.stroke(me.P); g.fill(me.P); };
    out(blue, clr); out(yel, clr); goldTrim(L, x, y, gb.s);
    const bx = x, by = y - .57 * H, bw = .19 * H, bh = .16 * H;
    out(grn, (g) => g.fillRect(bx - bw / 2 - 5, by - bh / 2 - 5, bw + 10, bh + 10)); yel.fillStyle = A(.85); yel.fillRect(bx - bw / 2, by - bh / 2, bw, bh);
    grn.fillStyle = INK; for (const d of [-1, 1]) { grn.beginPath(); grn.arc(bx + d * bw * .38, by - bh * .36, 3.5, 0, 7); grn.fill(); }
    if (number) put(k, grn, k.say('{}', rank), bx, by + bh * .36, { font: 'number', size: bh * .82, align: 'center' });
    else { grn.fillStyle = A(.8); grn.beginPath(); grn.arc(bx, by + bh * .05, bh * .22, 0, 7); grn.fill(); }      // on the run the bib is blank: its number would add a third source to that shot
    return me;
  };
  let gbMe = null;
  if (gbShown) gbMe = one(gb.x + 1.2 * Math.sin(t * .4), gb.y, 0, gbRaise);
  else { const y = trailY(wx) - 18, moving = t > cue.runs - .3 && t < cue.max + .8; gbMe = one(wx, y - (moving ? Math.abs(Math.sin(t * 11)) * 14 : 0), moving ? Math.sin(t * 11) : 0, t > cue.max ? 2 : 0, false); }

  /* the signs */
  const wob = (p) => .012 * Math.sin(t * .9 + p);
  if (signs.gb > 0 && gbMe) {
    const atHelp = t > S('help') - .5, atTie = t > S('rams'), x = atHelp ? 895 : atTie ? 860 : 790, y = atHelp ? 680 : atTie ? 600 : 562, big = k.say('{}-{}', wins, losses);
    const extra = (k.pop(t, cue.sealoss + .35, .4) > 0 ? 1 : 0) + (k.pop(t, cue.ramsloss + .35, .4) > 0 ? 1 : 0);
    sign(k, L, put, { x, y, w: atHelp ? 270 : 320, h: atHelp ? 190 : 220, turn: .05 + wob(0) - .12 * k.out(t, cue.la, .5) * (atTie && !atHelp ? 1 : 0), hand: gbMe.hands[1], ink: 'grn', q: signs.gb,
      body: atHelp ? (g, w, h) => {
        put(k, g, 'PACKERS', 0, -h / 2 + 44, { font: 'label', size: 36, align: 'center', track: .08 });
        const end = tally(g, wins.value, -w / 2 + 30, h / 2 - 34, 70, 17);
        g.save(); g.setLineDash([9, 7]); g.lineWidth = 8; g.lineCap = 'butt'; g.strokeStyle = INK; for (let i = 0; i < extra; i++) { g.beginPath(); g.moveTo(end + i * 17, h / 2 - 34); g.lineTo(end + i * 17 + 3, h / 2 - 104); g.stroke(); } g.restore();
        put(k, g, wins.show(), w / 2 - 22, h / 2 - 30, { font: 'number', size: 64, align: 'right' });
      } : (g, w, h) => { put(k, g, 'PACKERS', 0, -h / 2 + 54, { font: 'label', size: 44, align: 'center', track: .08 }); put(k, g, big, 0, h / 2 - 24, { font: 'number', size: 118, align: 'center', fit: w - 60 }); } });
  }
  const tallySign = (stat, team, hit) => (g, w, h) => {
    put(k, g, team, 0, -h / 2 + 44, { font: 'label', size: 36, align: 'center', track: .08 });
    tally(g, stat.value, -w / 2 + 30, h / 2 - 34, 70, 17); put(k, g, stat.show(), w / 2 - 22, h / 2 - 30, { font: 'number', size: 64, align: 'right' });
  };
  if (signs.sea > 0 && drawn.sea?.hands[-1]) {
    const help = t > S('help') - .5, w8 = k.stat('sea_wins'), l5 = k.stat('sea_losses'), hit = k.out(t, cue.sealoss + .3, .5);
    sign(k, L, put, { x: help ? 430 : 470, y: help ? 672 : 600, w: help ? 270 : 280, h: help ? 190 : 196, turn: -.05 + wob(2) + (help ? .2 * hit : 0), hand: drawn.sea.hands[-1], ink: 'blue', q: signs.sea,
      body: help ? tallySign(w8, 'SEATTLE') : (g, w, h) => { put(k, g, 'SEATTLE', 0, -h / 2 + 48, { font: 'label', size: 40, align: 'center', track: .08 }); put(k, g, k.say('{}-{}', w8, l5), 0, h / 2 - 22, { font: 'number', size: 104, align: 'center', fit: w - 60, opacity: k.out(t, cue.sea85 - .12, .3) }); } });
  }
  if (signs.lar > 0 && drawn.lar?.hands[-1]) {
    const help = t > S('help') - .5, w7 = k.stat('lar_wins'), l6 = k.stat('lar_losses'), hit = k.out(t, cue.ramsloss + .3, .5);
    sign(k, L, put, { x: help ? 690 : 520, y: (help ? 472 : 600) - (help ? 0 : larLift), w: help ? 270 : 280, h: help ? 190 : 200, turn: -.04 + wob(4) + (help ? .2 * hit : 0), hand: drawn.lar.hands[-1], ink: 'blue', q: signs.lar,
      body: help ? tallySign(w7, 'RAMS') : (g, w, h) => { put(k, g, 'RAMS', 0, -h / 2 + 50, { font: 'label', size: 42, align: 'center', track: .1 }); put(k, g, k.say('{}-{}', w7, l6), 0, h / 2 - 22, { font: 'number', size: 108, align: 'center', fit: w - 60, opacity: k.out(t, cue.lar76 - .12, .3) }); } });
  }
  // who holds the last spot, and who is next: yellow name tags over their heads
  const tags = fade(k, t, S('record') + .2, S('path') + .3) + fade(k, t, S('step2') + .2, S('table') + .1);
  if (tags > 0) for (const [who, name, dx] of [['sea', 'SEA', -34], ['lar', 'LAR', -6]]) {
    const f = who === 'sea' ? sea : lar, x = f.x + dx, y = f.y - (who === 'lar' ? larLift : 0) - 1.01 * HMAN * f.s - 14;
    if (signs[who] > .02 && !throwing) continue;
    out(blue, (g) => g.fillRect(x - 40, y - 32, 80, 40)); yel.fillStyle = A(tags); yel.fillRect(x - 36, y - 28, 72, 32);
    put(k, blue, name, x, y - 2, { font: 'label', size: 28, align: 'center', opacity: tags });
  }
  // the head-to-head win the Rams have, as a ribbon on their sign
  const h2h = fade(k, t, cue.la, S('path'));
  if (h2h > 0) { const x = 520, y = 790 - larLift; const rib = (g) => { g.save(); g.translate(x, y); g.rotate(-.05); g.fillRect(-170, -30, 340, 58); g.restore(); }; clear(L, 'grn', rib); grn.fillStyle = A(h2h); rib(grn); grn.save(); grn.translate(x, y); grn.rotate(-.05); out(grn, (o) => put(k, o, k.say('{} HEAD-TO-HEAD WIN', k.stat('lar_gb_h2h_wins')), 0, 12, { font: 'label', size: 32, align: 'center', track: .04, opacity: h2h })); grn.restore(); }
  // Seattle are the champions: a ribbon under their sign
  const champs = fade(k, t, cue.champs - .2, S('rams'));
  if (champs > 0) { const x = 470, y = 742; const rib = (g) => { g.save(); g.translate(x, y); g.rotate(-.06); g.fillRect(-160, -28, 320, 54); g.restore(); }; clear(L, 'grn', rib); grn.fillStyle = A(champs); rib(grn); grn.save(); grn.translate(x, y); grn.rotate(-.06); out(grn, (o) => put(k, o, 'DEFENDING CHAMPS', 0, 11, { font: 'label', size: 32, align: 'center', track: .05, opacity: champs })); grn.restore(); }

  /* the snowballs: one for each game Seattle and the Rams have left against each other */
  const balls = k.stat('sea_lar_games_left').value;
  if (throwing && t > cue.twice - .15 && drawn.sea && drawn.lar) {
    for (let i = 0; i < balls; i++) {
      const from = i % 2 ? drawn.lar.hands[-1] : drawn.sea.hands[1], target = i % 2 ? drawn.sea : drawn.lar;
      if (!from) continue;
      const head = [target.x, target.top + 40], fly = k.ease(t, cue.lose - .5, cue.lose), r = 40 * k.pop(t, cue.twice - .1 + i * .3, .4);
      if (fly < 1) snowball(L, k.mix(from[0], head[0], fly), k.mix(from[1] - 30, head[1], fly) - 170 * Math.sin(Math.PI * fly), r);
      burst(L, head[0], head[1], 90, (t - cue.lose) / .7);
    }
  }
  // every loss for them is a hit on their sign in the help shot
  if (k.in(t, 'help')) for (const [who, at, x, y] of [['sea', cue.sealoss, 430, 672], ['lar', cue.ramsloss, 690, 472]]) {
    const fly = k.ease(t, at - .2, at + .3);
    if (fly > 0 && fly < 1) snowball(L, k.mix(x + 420, x, fly), k.mix(y + 300, y, fly) - 120 * Math.sin(Math.PI * fly), 22);
    burst(L, x, y, 110, (t - at - .3) / .7);
  }
  for (const g of [blue, yel, grn]) g.restore();

  near(k, t, s, L, c);
  words(k, t, L, T, { rank, wins, losses, games, home });
  for (const g of [blue, grn, yel]) out(g, (q) => flakes(k, t, s, q, c));
  const view = k.pass(PRINT, { blue, yel, grn, paper: '#f3ecdc', blueC: '#3255a4', yelC: '#ffd21f', grnC: '#2f6e50' }, { to: 'print' });
  k.finish([view], { print: 0, paper: .25, grain: .02, vignette: .12, glow: 0 });
}

/* Near the lens: a dark bank of snow along the bottom, which moves faster than the world. */
function near(k, t, s, L, c) {
  const off = c.x * c.z * 1.35, g = L.blue;
  g.fillStyle = A(.3); g.beginPath(); g.moveTo(0, 1920);
  for (let x = 0; x <= 1080; x += 20) g.lineTo(x, 1730 + 50 * Math.sin((x + off) * .0045) + 24 * Math.sin((x + off) * .013));
  g.lineTo(1080, 1920); g.closePath(); g.fill();
}
/* Snow, knocked out of every ink: small flakes far away, big ones near, which the camera drifts past faster. */
function flakes(k, t, s, q, c) {
  s.flakes.forEach(([a, b, d, e], i) => {
    const nearer = i < 34, par = nearer ? 1.4 : .3, rr = nearer ? 7 + d * 9 : 2 + d * e * 8;
    const x = ((a * 1200 + t * 14 * (b - .4) - c.x * c.z * par) % 1200 + 1200) % 1200 - 60, y = ((b * 1600 + t * (nearer ? 90 : 30 + d * 40) - c.y * c.z * par * .3) % 1600 + 1600) % 1600 - 40;
    q.beginPath(); q.arc(x, y, rr, 0, 7); q.fill();
  });
}

/* ---------- the words on the frame, shot by shot ---------- */
function words(k, t, L, T, { rank, wins, losses, games, home }) {
  const { cue } = k, S = (n) => k.start(n), E = (n) => k.end(n);
  // hook: out of the playoffs, but not dead
  let q = fade(k, t, -1, E('hook'));
  if (q > 0) {
    T.paper('OUT OF THE', 80, 300, { font: 'label', size: 96, track: .04, opacity: q });
    T.paper('PLAYOFFS', 76, 450, { font: 'number', size: k.fill('PLAYOFFS', 800), opacity: q });
    const st = k.pop(t, cue.dead - .08, .45) * (1 - k.leave(t, E('hook') - .1, .3)), yet = k.out(t, cue.yet - .08, .25);
    if (st > 0) {
      const box = (g) => { g.save(); g.translate(300, 1180); g.rotate(-.07); g.scale(st, st); g.fillRect(-215, -112, 430, 224); g.restore(); };
      clear(L, 'yel', (g) => { g.save(); g.translate(300, 1180); g.scale(1.04, 1.07); g.translate(-300, -1180); box(g); g.restore(); });
      L.yel.fillStyle = INK; box(L.yel);
      L.grn.save(); L.grn.translate(300, 1180); L.grn.rotate(-.07); L.grn.scale(st, st);
      put(k, L.grn, 'NOT DEAD.', 0, -18, { font: 'number', size: 76, align: 'center', fit: 380 });
      put(k, L.grn, 'NOT YET.', 0, 78, { font: 'number', size: 76, align: 'center', fit: 380, opacity: yet });
      L.grn.restore();
    }
  }
  // record: the still. Ninth in the NFC, knocked out of the sky
  q = fade(k, t, cue.ninth - .12, E('record'));
  if (q > 0) {
    const big = k.say('{}TH', rank), y = 340 - 30 * (1 - k.out(t, cue.ninth - .12, .5));
    T.paper(big, 952, y, { font: 'number', size: k.fill(big, 600), align: 'right', opacity: q });
    T.paper('IN THE NFC', 948, y + 88, { font: 'label', size: 72, align: 'right', track: .04, opacity: q });
  }
  // spot: a game ahead
  q = fade(k, t, cue.ahead - .1, E('spot'));
  if (q > 0) T.lit('A GAME AHEAD', 540, 250, { font: 'number', size: 70, align: 'center', opacity: q });
  // tie
  q = fade(k, t, cue.tie - .1, E('tie'));
  if (q > 0) {
    T.paper('TWO-WAY TIE', 956, 262, { font: 'number', size: k.fill('TWO-WAY TIE', 620), align: 'right', opacity: q });
    T.lit('L.A. ON TOP', 956, 350, { font: 'label', size: 70, align: 'right', track: .04, opacity: q * k.out(t, cue.la - .05, .35) });
  }
  // path: step one
  q = fade(k, t, cue.step1 - .1, E('path'));
  if (q > 0) {
    T.paper('STEP', 80, 330, { font: 'number', size: 120, opacity: q });
    const sw = k.measure('STEP', { font: 'number', size: 120 }).width;
    T.lit(k.rank(1), 80 + sw + 28, 330, { font: 'number', size: 120, opacity: q });
    T.paper('WIN OUT', 80, 470, { font: 'number', size: k.fill('WIN OUT', 560), opacity: q * k.out(t, cue.winout - .1, .3) });
    T.lit(k.say('{} GAMES', games), 84, 560, { font: 'label', size: 66, track: .06, opacity: q * k.out(t, cue.four - .1, .3) });
  }
  // the four games, each its own place
  const team = (id, pre, name, a, b, x, y, align) => { const v = fade(k, t, a - .1, b); if (v > 0) { T.lit(pre, x, y - 118, { font: 'label', size: 52, align, track: .12, opacity: v }); T.paper(name, x, y, { font: 'number', size: Math.min(130, k.fill(name, 640)), align, opacity: v }); } };
  team('mia', 'VS', 'MIAMI', cue.miami, E('mia'), 80, 330, 'left');
  team('chi', 'ON THE ROAD', 'CHICAGO', cue.bears, E('chi'), 956, 300, 'right');
  q = fade(k, t, cue.christmas - .1, E('chi'));
  if (q > 0) T.lit('ON CHRISTMAS', 956, 388, { font: 'label', size: 64, align: 'right', track: .05, opacity: q });
  team('hou', 'VS', 'HOUSTON', cue.houston, E('hou'), 80, 300, 'left');
  team('det', 'TO FINISH, VS', 'DETROIT', cue.detroit, E('det'), 540, 340, 'center');
  // home: three of four at Lambeau
  q = fade(k, t, cue.three - .1, E('home'));
  if (k.in(t, 'home')) T.lit('THE GOOD NEWS?', 540, 240, { font: 'label', size: 54, align: 'center', track: .08, opacity: fade(k, t, cue.good - .1, E('home')) });
  if (q > 0) {
    const big = k.say('{} OF {}', home, games);
    T.paper(big, 540, 400, { font: 'number', size: k.fill(big, 640), align: 'center', opacity: q });
    T.lit('AT LAMBEAU', 540, 500, { font: 'label', size: 80, align: 'center', track: .08, opacity: q * k.out(t, cue.lambeau - .1, .3) });
  }
  // step two: help
  q = fade(k, t, cue.step2 - .1, cue.twist + .3);
  if (q > 0) {
    const sw = k.measure(k.rank(2), { font: 'number', size: 120 }).width;
    T.lit(k.rank(2), 956, 300, { font: 'number', size: 120, align: 'right', opacity: q });
    T.paper('STEP', 956 - sw - 28, 300, { font: 'number', size: 120, align: 'right', opacity: q });
    T.paper('THEY NEED HELP', 956, 390, { font: 'label', size: 70, align: 'right', track: .04, opacity: q * k.out(t, cue.needhelp - .1, .3) });
  }
  q = fade(k, t, cue.sea2 - .1, E('step2'));
  if (q > 0) {
    T.paper('SEA VS LAR', 540, 300, { font: 'number', size: k.fill('SEA VS LAR', 640), align: 'center', opacity: q });
    T.lit(k.say('THEY MEET {} TIMES', k.stat('sea_lar_games_left')), 540, 400, { font: 'label', size: 66, align: 'center', track: .04, opacity: q * k.out(t, cue.twice - .1, .3) });
  }
  // lose
  q = fade(k, t, cue.somebody - .1, E('lose'));
  if (q > 0) {
    T.paper('SOMEBODY', 540, 290, { font: 'number', size: k.fill('SOMEBODY', 760), align: 'center', opacity: q });
    T.lit('HAS TO LOSE', 540, 400, { font: 'number', size: k.fill('HAS TO LOSE', 620), align: 'center', opacity: q * k.out(t, cue.lose - .1, .25) });
  }
  // table: running the table, the wins counting to eleven
  q = fade(k, t, cue.runs - .2, E('table'));
  if (q > 0) {
    const max = k.stat('gb_max_wins'), lost = k.stat('gb_max_losses'), passed = STOPS.filter((st) => walker(k, t) >= st.x).length;
    T.paper('RUN THE TABLE', 80, 270, { font: 'label', size: 76, track: .04, opacity: q });
    T.lit(k.say('{}-{}', max.at(wins.value + passed), lost), 80, 450, { font: 'number', size: 170, opacity: q });
  }
  // help: a loss for them is a win for Green Bay
  q = fade(k, t, cue.pwin - .15, E('help'));
  if (q > 0) T.ink('grn', '= A PACKERS WIN', 80, 1340, { font: 'number', size: 76, fit: 640, opacity: q });
  // close
  q = fade(k, t, cue.four2 - .1, cue.xmas + .1);
  if (q > 0) {
    const big = k.say('{} GAMES', games);
    T.paper(big, 80, 330, { font: 'number', size: k.fill(big, 700), opacity: q });
    T.lit('NO ROOM FOR ERROR', 84, 430, { font: 'label', size: 72, track: .04, fit: 820, opacity: q * k.out(t, cue.error - .1, .3) });
  }
  q = fade(k, t, cue.xmas - .1, cue.can - .1);
  if (q > 0) { T.lit('CHRISTMAS', 540, 300, { font: 'number', size: k.fill('CHRISTMAS', 700), align: 'center', opacity: q }); T.paper('IN CHICAGO', 540, 400, { font: 'label', size: 80, align: 'center', track: .1, opacity: q }); }
  q = k.out(t, cue.can - .05, .35);
  if (q > 0) {
    T.paper('CAN THEY', 540, 300, { font: 'number', size: k.fill('CAN THEY', 720), align: 'center', opacity: q });
    T.paper('DO IT?', 540, 470, { font: 'number', size: k.fill('DO IT?', 560), align: 'center', opacity: q });
    T.lit('DROP YOUR PREDICTION', 540, 570, { font: 'label', size: 60, align: 'center', track: .05, fit: 820, opacity: k.out(t, cue.drop - .1, .35) });
  }
}

/* The print: each ink as halftone dots at its own angle, a little off register, with the unevenness of a riso drum. */
const PRINT = `
float screen(vec2 p, float a, float ang, float cell){
  float c=cos(ang), s=sin(ang); vec2 q=vec2(c*p.x-s*p.y, s*p.x+c*p.y)/cell; vec2 f=fract(q)-.5; float r=sqrt(a)*.74;
  float dd=smoothstep(r+.09, r-.09, length(f)); return mix(dd, 1., smoothstep(.86,.97,a))*step(.015,a); }
float ink(sampler2D L, vec2 p, vec2 off, float ang){
  float a=at(L,p+off).a; float d=screen(p+off,a,ang,6.5);
  d*=.84+.16*n(p*.3+off*7.); d*=1.-.7*step(.975,h(floor(p/1.6)+off)); d*=1.-.25*smoothstep(.55,.8,fb(p*.008+off));
  return clamp(d,0.,1.); }
vec4 pixel(vec2 p){
  vec3 c=paper*(.95+.05*fb(p*.02))*(1.-.04*n(p*.6));
  float b=ink(blue,p,vec2(0.),.26), y=ink(yel,p,vec2(3.5,-2.5),0.), g=ink(grn,p,vec2(-2.5,3.),.79);
  c*=mix(vec3(1.),blueC,b); c*=mix(vec3(1.),yelC,y); c*=mix(vec3(1.),grnC,g);
  return vec4(c,1.);
}`;
