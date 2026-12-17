/* The flyover. One LA freeway at dusk, and every shot is another place on it or another view of it.
   The jam is the season: a hundred cars, and only as many as the playoff odds, in sol gold, get away up the flyover ramp.
   hook, odds   the still: high behind the jam. At first all of it is gold and moving (the favourites); at "Now" it brakes and
                turns blue, and only the gold few climb the ramp
   record       downtown seen from the freeway: one tower for every game, lit for the wins, dark for the losses
   streak       a boulevard of signals: one for each of the last games, green for the wins in a row, red for the losses
   sf           the message sign over the freeway: the score, and then cones that close lane after lane: no room for error
   race         from high up, the race for the last spot: Seattle in the playoff lane, the Rams a game back, Green Bay behind them
   tiebreak     side by side and tied, under a billboard with the game they won against Green Bay
   nacua        a guide sign with the receiver's numbers, and the gold car that pulls over with its flashers on
   sweeney      close on the car on the shoulder, and the tow truck that comes for it
   seattle      under the signs for the games that are left: Dallas, then Seattle twice
   sweep        straight down on the fork in the road: win both and pass Seattle, lose one and join the jam
   close        far above the flyover: the odds again, and the question */
import { W, H, rig, proj, poly, BLUES, GOLDS, rampPath, halo, car, city, backdrop, road, sign, gantry, signal, cone, lamp } from './street.js';

const CARS = 100, LR = 162, LANES = [-9, -5.4, -1.8, 1.8];
const RIG = { A: rig(-1.5, 24, 0, 900, 760), close: rig(-1.5, 46, -30, 720, 760), sf: rig(0, 3, 0, 1250, 760), race: rig(0, 20, 0, 360, 1400), low: rig(0, 5, 0, 980, 850) };
const INK = '#fff6e2', GOLD = '#ffa300', SUN = '#ffc21a', NAVY = '#07123d', RED = '#ff5a4a', GREEN = '#5dffb0';
const SEA = { body: '#123a7a', roof: '#78d64b' }, GB = { body: '#1d4a2c', roof: '#ffc72c' };

/* ---------- what stays: painted once ---------- */
/* Downtown, close: one tower per game. The same tower twice, with its windows lit and dark. */
function tower(k, seed, w, h, kind, lit) {
  return k.canvas(w + 2, h + 90, (g) => {
    const r = k.rng(seed), top = 90, body = lit ? '#2c3a86' : '#18204e';
    g.fillStyle = k.ramp(g, 0, 0, w, 0, [[0, k.blend(body, '#000010', .35)], [.65, body], [1, k.blend(body, '#ffb070', lit ? .32 : .12)]]); g.fillRect(0, top, w, h);
    g.fillStyle = k.blend(body, '#000010', .2);
    if (kind < .33) { g.beginPath(); g.moveTo(0, top); g.lineTo(w / 2, top - 70); g.lineTo(w, top); g.fill(); }
    else if (kind < .66) { g.fillRect(w * .12, top - 22, w * .76, 22); g.fillRect(w * .3, top - 40, w * .4, 18); g.fillRect(w / 2 - 1.5, top - 86, 3, 46); }
    else { g.fillRect(0, top - 10, w, 10); g.fillRect(w * .7, top - 60, 3, 50); }
    g.fillStyle = k.alpha('#ffb860', lit ? .75 : .3); g.fillRect(w - 2.5, top, 2.5, h);
    for (let y = top + 12; y < top + h - 8; y += 10) for (let x = 5; x < w - 7; x += 8) {
      const q = r(), tone = r();
      if (lit ? q < .64 : q < .04) { g.fillStyle = lit ? k.blend('#ffa82e', '#fff1c4', tone * .75) : k.alpha('#9fb4ff', .35); } else g.fillStyle = k.alpha('#000010', .3);
      g.fillRect(x, y, 4.5, 6);
    }
    k.stipple(g, k.rng(seed + 9), 9000, () => [.3, '#000010', .25]);
  }, 2);
}
function skylineTowers(k, n) {
  const r = k.rng(31), out = [], span = 900, gap = 7, w0 = (span - gap * (n - 1)) / n;
  for (let i = 0; i < n; i++) {
    const w = w0 * (.82 + r() * .3), mid = 1 - Math.abs(i - (n - 1) / 2) / n, h = 260 + 340 * mid * (.6 + r() * .5), kind = r(), x = 90 + i * (w0 + gap) + (w0 - w) / 2;
    out.push({ x, w, h, lit: tower(k, 40 + i, w, h, kind, true), dark: tower(k, 40 + i, w, h, kind, false) });
  }
  return out;
}
/* The hills behind downtown and the plain in front of it, for the record. */
const ridge = (k) => k.canvas(W, H, (g) => {
  const r = k.rng(21), HZ = 1330;
  k.land(g, (x) => HZ - 300 + k.hill(x * 1.2, 5, 60), 0, W, HZ + 2, '#6a6aa8');
  k.land(g, (x) => HZ - 170 + k.hill(x * 1.8, 9, 40), 0, W, HZ + 2, '#4a4f96');
  g.fillStyle = k.ramp(g, 0, HZ, 0, H, [[0, '#1a2460'], [.1, '#0e1640'], [1, '#050920']]); g.fillRect(0, HZ, W, H - HZ);
  for (let y = HZ + 4, i = 0; y < H; y += 6 + i * 1.4, i++) for (let x = r() * 30; x < W; x += 10 + r() * 30 + i * 2) if (r() < .6) { g.fillStyle = k.alpha(r() < .8 ? '#ffc070' : '#dfe8ff', .3 + r() * .5); const s = 1 + i * .12; g.fillRect(x, y, s * 1.4, s); }
  g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = k.ramp(g, 0, HZ - 320, 0, HZ + 80, [[0, 'rgba(255,170,110,0)'], [.7, 'rgba(255,170,110,.45)'], [1, 'rgba(255,170,110,0)']]); g.fillRect(0, HZ - 320, W, 400); g.restore();
  k.stipple(g, k.rng(22), 50000, (x, y) => [y > HZ - 330 ? .35 : 0, '#000010', .25]);
}, 1);
/* The city from straight above, for the fork: blocks on a grid turned a little, with the street lights between them. */
const plan = (k) => k.canvas(W, H, (g) => {
  const r = k.rng(51); g.fillStyle = '#080f32'; g.fillRect(0, 0, W, H);
  g.save(); g.translate(540, 960); g.rotate(.16);
  for (let x = -1300; x < 1300; x += 130) for (let y = -1500; y < 1500; y += 130) {
    g.fillStyle = '#0c1540'; g.fillRect(x + 10, y + 10, 110, 110);
    for (let n = 0; n < 4; n++) { const w = 24 + r() * 40, h = 24 + r() * 40, bx = x + 14 + r() * (100 - w), by = y + 14 + r() * (100 - h); g.fillStyle = k.blend('#141f58', '#2c3a86', r() * .6); g.fillRect(bx, by, w, h); g.fillStyle = k.alpha('#ffb860', .35); g.fillRect(bx + w - 2, by, 2, h); g.fillStyle = 'rgba(0,0,16,.45)'; g.fillRect(bx - 5, by + 4, 5, h); }
    for (let i = 0; i < 9; i++) { g.fillStyle = k.alpha(r() < .8 ? '#ffc070' : '#dfe8ff', .4 + r() * .5); g.fillRect(x + 3 + r() * 4, y + r() * 130, 2.4, 2.4); g.fillRect(x + r() * 130, y + 3 + r() * 4, 2.4, 2.4); }
  }
  g.restore(); k.stipple(g, k.rng(52), 80000, () => [.4, '#000010', .3]);
}, 1);
/* The two ways out of the fork, as points along them with how far along each one is. side is -1 for the left, 1 for the right. */
function route(side) {
  const pts = [], X = 540 + side * 340, cub = (a, b, c, d, u) => (1 - u) ** 3 * a + 3 * (1 - u) ** 2 * u * b + 3 * (1 - u) * u * u * c + u ** 3 * d;
  for (let y = 2080; y > 1180; y -= 10) pts.push([540, y]);
  for (let u = 0; u <= 1.0001; u += .02) pts.push([cub(540, 540, X, X, u), cub(1180, 930, 880, 560, u)]);
  for (let y = 550; y > -260; y -= 10) pts.push([X, y]);
  let len = 0; const out = pts.map((p, i) => { if (i) len += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]); return { x: p[0], y: p[1], len }; });
  const fork = out.find((p) => p.y <= 1180).len;
  return { pts: out, fork, at(d) { const j = Math.max(1, out.findIndex((p) => p.len >= d)), a = out[j - 1], b = out[j] ?? out[out.length - 1], u = (d - a.len) / Math.max(1e-6, b.len - a.len); return { x: k1(a.x, b.x, u), y: k1(a.y, b.y, u), ang: Math.atan2(b.y - a.y, b.x - a.x) }; } };
}
const k1 = (a, b, u) => a + (b - a) * Math.max(0, Math.min(1, u));

export function setup(k) {
  const st = (id) => k.stat(id), s = {
    odds: st('rams_playoff_odds'), wins: st('rams_wins'), losses: st('rams_losses'), streakW: st('rams_win_streak_nov'), streakL: st('rams_losing_streak'),
    sf: st('sf_score_wk14'), lar: st('rams_score_wk14'), seaW: st('seahawks_wins'), seaL: st('seahawks_losses'), gbW: st('packers_wins'), gbL: st('packers_losses'), back: st('rams_games_back'),
    r26: st('rams_score_vs_gb'), g13: st('gb_score_vs_rams'), games: st('nacua_games'), rec: st('nacua_rec'), yds: st('nacua_yds'), td: st('nacua_td'), vsSea: st('rams_games_left_vs_sea'),
  };
  s.ramp = rampPath();
  s.bg = { A: city(k, RIG.A, { road: true }), close: city(k, RIG.close, { road: true }), sf: city(k, RIG.sf), race: city(k, RIG.race), low: city(k, RIG.low) };
  s.towers = skylineTowers(k, s.wins.value + s.losses.value); s.ridge = ridge(k); s.plan = plan(k); s.left = route(-1); s.right = route(1);
  return s;
}

/* ---------- small things used in several shots ---------- */
const stay = (k, t, a, b, len = .4) => k.out(t, a, len) * (1 - k.leave(t, b, len));
/* Words on a sign: u and v are metres from its top left corner, size is in metres too. */
const on = (k, g, r, words, u, v, size, o = {}) => r && k.text(g, words, r.x + u * r.s, r.y + v * r.s, { size: size * r.s, ...o });
/* A team's tag: its place in the standings in a disc, its name and its record. */
function tag(k, g, x, y, rank, name, rec, col, q, align = 'left') {
  if (q <= .01) return; const R = 30, cx = align === 'left' ? x + R : x - R, tx = align === 'left' ? x + 2 * R + 14 : x - 2 * R - 14;
  g.save(); g.globalAlpha = q; g.fillStyle = NAVY; g.beginPath(); g.arc(cx, y - 2, R + 5, 0, Math.PI * 2); g.fill(); g.fillStyle = col; g.beginPath(); g.arc(cx, y - 2, R, 0, Math.PI * 2); g.fill(); g.restore();
  k.text(g, rank, cx, y + 14, { font: 'number', size: 48, align: 'center', color: NAVY, opacity: q });
  k.text(g, name, tx, y - 6, { font: 'number', size: 54, align, color: INK, edge: NAVY, edgeWidth: 5, opacity: q });
  k.text(g, rec, tx, y + 36, { font: 'label', size: 36, align, color: col, edge: NAVY, edgeWidth: 5, opacity: q });
}
/* A wall along the road at X, as high as h. */
function wall(g, c, X, h, z0, z1, face, top) {
  const P = proj(c); z0 = Math.max(z0, c.z + .6); poly(g, [P(X, z1, 0), P(X, z0, 0), P(X, z0, h), P(X, z1, h)], face); poly(g, [P(X, z1, h), P(X, z0, h), P(X, z0, h + .12), P(X, z1, h + .12)], top);
}
/* The freeway for the low shots: four lanes, a shoulder on the right, the median wall, the guardrail and the lamps. */
function freeway(k, L, c, items) {
  const g = L.road, z0 = c.z + .6, z1 = c.z + 420;
  road(k, g, c, -9.6, 5.4, z0, z1, [], '#1c2350'); road(k, g, c, 5.4, 9.8, z0, z1, [], '#252c5c');
  road(k, g, c, 0, 0, z0, z1, [[-9.2, 'solid', '#e8d27a'], [-5.4, 'dash', '#c8cce8'], [-1.8, 'dash', '#c8cce8'], [1.8, 'dash', '#c8cce8'], [5.4, 'solid', '#e8e8f0']], 'rgba(0,0,0,0)');
  wall(g, c, -9.7, 1.1, z0, z1, '#3a4278', '#8a8ec0'); wall(g, c, 10, .8, z0, z1, '#2a3168', '#8a8ec0');
  for (let Z = Math.ceil((c.z + 2) / 30) * 30; Z < c.z + 330; Z += 30) items.push({ z: Z, go: () => lamp(k, g, L.glow, c, 11, Z, -1) });
}
const draw3d = (items) => items.sort((a, b) => b.z - a.z).forEach((o) => o.go());

/* ---------- the shots ---------- */
/* The still's view: the jam, the ramp and the gold that gets away. hook: everything gold and moving until "Now". */
function jam(k, t, s, L, c, gold = 0) {
  const { cue } = k, { odds, ramp } = s, items = [], free = Math.round(odds.value * CARS / 100), stuck = CARS - free, r = k.rng(11), rg = k.rng(12);
  const a = cue.now - .25, b = cue.now + 1.1, u = k.clamp((t - a) / (b - a), 0, 1), drive = 14 * (t < a ? t : a + (b - a) * (u - u ** 3 + u ** 4 / 2)) + t * .3;
  const brake = .45 + .55 * k.ease(t, cue.now - .1, cue.now + .5);
  for (let i = 0; i < stuck; i++) {                                     // the jam: fast until "Now", then a crawl
    const lane = i % 4, n = Math.floor(i / 4), base = 20 + n * 7.6 + r() * 1.8 + (lane % 2) * 3.4, blue = BLUES[Math.floor(r() * BLUES.length)], dx = (r() - .5) * .3, yellow = GOLDS[Math.floor(rg() * GOLDS.length)];
    const Z = 12 + (((base - 12 + drive) % LR) + LR) % LR, q = gold * (1 - k.ease(t, cue.now + .05 + n * .025, cue.now + .6 + n * .025)), body = k.blend(blue, yellow, q);
    items.push({ z: Z, go: () => car(k, L.road, L.glow, c, LANES[lane] + dx, Z, 0, 0, 1, body, { brake }) });
  }
  const end = ramp[ramp.length - 1].len;
  for (let i = 0; i < free; i++) {                                      // the few that get away, gold, moving
    const d = ((i + .35) / free * end * .94 + t * 6) % (end * .97), j = ramp.findIndex((p) => p.len >= d), p = ramp[Math.max(0, j)];
    items.push({ z: p.Z + .5, go: () => car(k, L.road, L.glow, c, p.X, p.Z, p.Y, p.hx, p.hz, i % 3 ? GOLD : SUN, { beam: 1 }) });
  }
  const P = proj(c);
  for (let i = 0; i < ramp.length - 1; i++) {                           // the ramp, in pieces, so it sorts with the cars
    const A = ramp[i], B = ramp[i + 1], e = (p, sd) => [p.X + p.hz * 4 * sd, p.Z - p.hx * 4 * sd];
    const [al, bl, ar, br] = [e(A, -1), e(B, -1), e(A, 1), e(B, 1)];
    items.push({ z: (A.Z + B.Z) / 2 + .8, go: () => {
      for (const [p, q] of [[al, bl], [ar, br]]) poly(L.road, [P(p[0], p[1], A.Y), P(q[0], q[1], B.Y), P(q[0], q[1], B.Y - 1.7), P(p[0], p[1], A.Y - 1.7)], '#24306a');
      poly(L.road, [P(al[0], al[1], A.Y), P(bl[0], bl[1], B.Y), P(br[0], br[1], B.Y), P(ar[0], ar[1], A.Y)], '#2a3264');
      for (const [p, q] of [[al, bl], [ar, br]]) poly(L.road, [P(p[0], p[1], A.Y + .9), P(q[0], q[1], B.Y + .9), P(q[0], q[1], B.Y), P(p[0], p[1], A.Y)], k.alpha('#c8c4e0', .9));
      poly(L.road, [P(ar[0], ar[1], A.Y + .9), P(br[0], br[1], B.Y + .9), P(br[0], br[1], B.Y + .75), P(ar[0], ar[1], A.Y + .75)], '#ffcf8a');
    } });
    if (i % 4 === 0 && A.Y > 2.6) items.push({ z: A.Z + .2, go: () => { const [x0, y0] = P(A.X - .8, A.Z, 0), [x1] = P(A.X + .8, A.Z, 0), [, y1] = P(A.X, A.Z, A.Y - 1.7); L.road.fillStyle = k.ramp(L.road, x0, 0, x1, 0, [[0, '#4a5090'], [.4, '#6a6aa8'], [1, '#1e2658']]); L.road.fillRect(x0, y1, x1 - x0, y0 - y1); } });
  }
  draw3d(items);
}

const SHOT = {
  hook(k, t, s, L) { return SHOT.odds(k, t, s, L); },
  odds(k, t, s, L) {
    const { cue } = k, c = RIG.A, type = L.type;
    backdrop(L.far, s.bg.A, c); jam(k, t, s, L, c, 1);
    k.text(type, 'RAMS', 520, 470, { font: 'number', size: 330, align: 'center', color: GOLD, track: .04 });
    k.text(type, 'ANY ROAD TO THE PLAYOFFS?', 520, 552, { font: 'label', size: 50, align: 'center', color: '#fff2dc', track: .06, fit: 820 });
    const fav = k.out(t, cue.super - .2, .4) * (1 - k.leave(t, cue.now - .2, .4)), up = -40 * k.leave(t, cue.now - .2, .4);
    k.text(type, 'PRESEASON', 955, 650 + up, { font: 'label', size: 40, align: 'right', color: SUN, track: .14, edge: NAVY, edgeWidth: 4, opacity: fav });
    k.text(type, 'SUPER BOWL', 955, 752 + up, { font: 'number', size: 116, align: 'right', color: '#ffffff', edge: NAVY, opacity: fav });
    k.text(type, 'FAVORITES', 955, 856 + up, { font: 'number', size: 116, align: 'right', color: '#ffffff', edge: NAVY, opacity: fav });
    const q = k.out(t, cue.pct - .15, .7);
    if (q > 0) { k.text(type, k.say('{}%', s.odds.show(q)), 955, 760, { font: 'number', size: 190, align: 'right', color: '#ffffff', edge: NAVY }); k.text(type, 'chance to make the playoffs', 955, 812, { font: 'label', size: 40, align: 'right', color: '#ffffff', edge: NAVY, opacity: k.out(t, cue.pct + .2, .4) }); }
    return { hz: c.hz, sun: 760 };
  },
  record(k, t, s, L) {
    const { cue } = k, a = k.start('record'), e = k.end('record'), z = 1 + .07 * k.ease(t, a, e + .5), hz = 1330, type = L.type;
    backdrop(L.far, s.ridge, { hz }, z);
    s.towers.forEach((w, i) => {                                         // one tower per game: lit for a win
      const x = 540 + (w.x - 540) * z, top = hz - (w.h + 90) * z, lit = i < s.wins.value ? k.out(t, cue.la - .1 + i * .07, .25) : 0;
      L.far.drawImage(w.dark, x, top, w.lit.w * z, w.lit.h * z);
      if (lit > 0) { L.far.save(); L.far.globalAlpha = lit; L.far.drawImage(w.lit, x, top, w.lit.w * z, w.lit.h * z); L.far.restore(); halo(k, L.glow, x + w.w * z / 2, hz - w.h * z * .5, w.h * z * .55, '255,170,80', .12 * lit); }
    });
    const g = L.road;                                                    // the freeway in front, on its deck, with its traffic
    g.fillStyle = '#0c1238'; g.fillRect(0, 1338, W, 50); g.fillStyle = '#2a3168'; g.fillRect(0, 1330, W, 10); g.fillStyle = k.alpha('#ffcf8a', .6); g.fillRect(0, 1330, W, 2);
    for (let x = -40; x < W; x += 190) { g.fillStyle = k.ramp(g, x, 0, x + 30, 0, [[0, '#3a4278'], [1, '#141a44']]); g.fillRect(x, 1388, 30, H - 1388); }
    for (let i = 0; i < 26; i++) {
      const x1 = ((i * 97 + t * 240) % 1300) - 110, x2 = W + 110 - ((i * 83 + t * 210) % 1300);
      g.fillStyle = '#fff4d8'; g.fillRect(x1, 1352, 7, 4); halo(k, L.glow, x1 + 4, 1354, 16, '255,236,200', .45);
      g.fillStyle = '#ff3b30'; g.fillRect(x2, 1370, 6, 4); halo(k, L.glow, x2 + 3, 1372, 13, '255,50,30', .4);
    }
    const p = k.pop(t, cue.la - .1, .5), r = k.pop(t, cue.rec - .12, .5);
    k.text(type, 'LA', 540, 330, { font: 'number', size: 150 * Math.max(p, .01), align: 'center', color: GOLD, track: .1, edge: NAVY, opacity: k.sat(p * 2) });
    k.text(type, k.say('{}-{}', s.wins, s.losses), 540, 640, { font: 'number', size: 330 * Math.max(r, .01), align: 'center', color: '#ffffff', edge: NAVY, edgeWidth: 8, opacity: k.sat(r * 2) });
    const n = s.wins.value, mid = (i, j) => 540 + ((s.towers[i].x + s.towers[j].x + s.towers[j].w) / 2 - 540) * z, lab = k.out(t, cue.rec + .15, .4);
    k.text(type, k.say('{} WINS', s.wins), mid(0, n - 1), 1290, { font: 'number', size: 64, align: 'center', color: SUN, edge: NAVY, edgeWidth: 5, opacity: lab });
    k.text(type, k.say('{} LOSSES', s.losses), mid(n, s.towers.length - 1), 1290, { font: 'number', size: 64, align: 'center', color: '#b8c4ea', edge: NAVY, edgeWidth: 5, opacity: lab });
    return { hz, sun: 820 };
  },
  streak(k, t, s, L) {
    const { cue } = k, a = k.start('streak'), e = k.end('streak'), c = { ...RIG.low, x: 1.8, z: 9 * k.ease(t, a - .4, e + .6) }, items = [], type = L.type;
    backdrop(L.far, s.bg.low, c); const P = proj(c), g = L.road, z0 = c.z + .6, z1 = c.z + 420;
    road(k, g, c, -7.6, 7.6, z0, z1, [[-.15, 'solid', '#e8d27a'], [.15, 'solid', '#e8d27a'], [-3.8, 'dash', '#c8cce8'], [3.8, 'dash', '#c8cce8'], [7.3, 'solid', '#e8e8f0'], [-7.3, 'solid', '#e8e8f0']]);
    wall(g, c, 8, .3, z0, z1, '#2a3168', '#8a8ec0'); wall(g, c, -8, .3, z0, z1, '#2a3168', '#8a8ec0');
    for (let Z = Math.ceil((c.z + 2) / 24) * 24; Z < c.z + 300; Z += 24) items.push({ z: Z, go: () => lamp(k, g, L.glow, c, -9.5, Z, 1) });
    const w = s.streakW.value, n = w + s.streakL.value;
    for (let i = 0; i < n; i++) {                                        // a signal for each game: green for the wins, red for the losses
      const Z = 22 + i * 7.5, green = i < w ? k.out(t, cue.five - .2 + i * .09, .25) : 0, red = i >= w ? k.out(t, cue.two - .1 + (i - w) * .22, .25) : 0;
      items.push({ z: Z, go: () => {
        const [px, py] = P(9.2, Z, 0), [, ty] = P(9.2, Z, 11.6), [ax] = P(3, Z, 11.6), sc = c.f / (Z - c.z);
        g.fillStyle = '#2a3168'; g.fillRect(px - .16 * sc, ty, .32 * sc, py - ty); g.fillRect(ax, ty - .1 * sc, px - ax, .22 * sc); g.fillStyle = k.alpha('#ffcf8a', .4); g.fillRect(ax, ty - .1 * sc, px - ax, Math.max(1, .04 * sc));
        signal(k, g, L.glow, c, 3.4, Z, 11.5 - 2.9, red, 0, green, 1.5);
        if (green + red > .02) { const [gx, gy] = P(3.4, Z, 0); L.glow.save(); L.glow.translate(gx, gy); L.glow.scale(1, .2); halo(k, L.glow, 0, 0, 5 * sc, green ? '60,255,170' : '255,60,40', .22 * (green + red)); L.glow.restore(); }
      } });
    }
    draw3d(items);
    const q1 = k.pop(t, cue.five - .15, .5), q2 = k.pop(t, cue.lost - .1, .5);
    if (q1 > 0) { const wide = k.text(type, s.streakW.show(), 80, 470, { font: 'number', size: 250 * q1, color: GREEN, edge: NAVY, edgeWidth: 7 }); k.text(type, 'STRAIGHT', 100 + wide, 375, { font: 'number', size: 78, color: INK, edge: NAVY, opacity: k.sat(q1) }); k.text(type, 'WINS', 100 + wide, 462, { font: 'number', size: 78, color: GREEN, edge: NAVY, opacity: k.sat(q1) }); }
    if (q2 > 0) { const wide = k.text(type, s.streakL.show(), 80, 760, { font: 'number', size: 250 * q2, color: RED, edge: NAVY, edgeWidth: 7 }); k.text(type, 'THEN', 100 + wide, 665, { font: 'number', size: 78, color: INK, edge: NAVY, opacity: k.sat(q2) }); k.text(type, 'LOSSES', 100 + wide, 752, { font: 'number', size: 78, color: RED, edge: NAVY, opacity: k.sat(q2) }); }
    return { hz: c.hz, sun: 640 };
  },
  sf(k, t, s, L) {
    const { cue } = k, a = k.start('sf'), e = k.end('sf'), c = { ...RIG.sf, z: 1.4 * k.ease(t, a, e) }, items = [], g = L.road, led = k.layer('led');
    backdrop(L.far, s.bg.sf, c); const z0 = c.z + .6, z1 = c.z + 420;
    road(k, g, c, -9.4, 9.6, z0, z1, [[-7.4, 'solid', '#e8d27a'], [-3.7, 'dash', '#c8cce8'], [0, 'dash', '#c8cce8'], [3.7, 'dash', '#c8cce8'], [7.4, 'solid', '#e8e8f0']]);
    wall(g, c, -9.5, 1.1, z0, z1, '#3a4278', '#8a8ec0'); wall(g, c, 9.8, .8, z0, z1, '#2a3168', '#8a8ec0');
    for (let Z = 30; Z < c.z + 330; Z += 30) items.push({ z: Z, go: () => lamp(k, g, L.glow, c, 11, Z, -1) });
    const shut = (j) => cue.losing + .1 + j * .45;                        // when each of the three left lanes closes
    for (let j = 0; j < 4; j++) for (let m = 0; m < 6; m++) {             // traffic, driving away
      const Z = c.z + 9 + ((m * 21 + j * 7.3 + t * 10) % 126), born = t - (Z - c.z - 9) / 10;
      if (j < 3 && born > shut(j)) continue;
      items.push({ z: Z, go: () => car(k, g, L.glow, c, -5.55 + j * 3.7, Z, 0, 0, 1, BLUES[(m + j * 2) % BLUES.length]) });
    }
    const cones = []; for (let i = 0; i <= 8; i++) cones.push([k.mix(-7.2, 3.7, i / 8), 7 + i * 2.6]); for (let Z = 30.4; Z < 150; Z += 4) cones.push([3.7, Z]);
    cones.forEach(([X, Z], i) => { const q = k.pop(t, cue.losing + .05 + i * .1, .35) * 1.6; items.push({ z: Z, go: () => cone(k, g, c, X, Z, q) }); });
    let r = null; items.push({ z: 14, go: () => { gantry(k, g, c, -9.9, 9.9, 12.8, 14.2); r = sign(k, g, c, -7.5, 7.5, 10, 16.5, 14, '#06070c', { rim: '#2a2e3a', round: .25 }); } });
    draw3d(items);
    if (r) {                                                              // the message sign: its words go through the LED pass
      led.fillStyle = 'rgba(255,140,40,.1)'; led.fillRect(r.x + .5 * r.s, r.y + .5 * r.s, r.w - r.s, r.h - r.s);
      const amber = { font: 'number', color: '#ffb347', align: 'center' }, swap = cue.room - .25;
      if (t < cue.francisco - .2) on(k, led, r, 'SUNDAY', 7.5, 4.3, 2.6, amber);
      else if (t < swap) {
        const q = k.out(t, cue.francisco - .1, .9);
        on(k, led, r, k.say('SF {}', s.sf.show(q)), 3.75, 3.6, 2.5, amber); on(k, led, r, k.say('LAR {}', s.lar.show(q)), 11.25, 3.6, 2.5, amber);
        on(k, led, r, 'FINAL', 7.5, 5.6, 1.25, { ...amber, track: .3 });
      } else if ((t - swap) > .45 || Math.floor((t - swap) * 10) % 2 === 1) {
        on(k, led, r, 'NO ROOM', 7.5, 3.0, 2.2, amber); on(k, led, r, 'FOR ERROR', 7.5, 5.7, 2.2, amber);
      }
    }
    return { hz: c.hz, sun: 700, led: true };
  },
  race(k, t, s, L) {
    const { cue } = k, a = k.start('race'), v = 7, c = { ...RIG.race, z: v * (t - a) }, items = [], g = L.road, type = L.type, z0 = c.z + .6, z1 = c.z + 600;
    backdrop(L.far, s.bg.race, c); const P = proj(c);
    road(k, g, c, -7.6, 7.6, z0, z1, [], '#1c2350'); road(k, g, c, 3.7, 7.6, z0, z1, [], '#2a2a5a');
    road(k, g, c, 0, 0, z0, z1, [[-7.3, 'solid', '#e8e8f0'], [-3.7, 'dash', '#c8cce8'], [0, 'dash', '#c8cce8'], [3.5, 'solid', SUN], [3.9, 'solid', SUN], [7.3, 'solid', '#e8e8f0']], 'rgba(0,0,0,0)');
    wall(g, c, -8, 1, z0, z1, '#3a4278', '#8a8ec0'); wall(g, c, 8, 1, z0, z1, '#2a3168', '#8a8ec0');
    for (let Z = Math.ceil((c.z + 20) / 36) * 36; Z < c.z + 500; Z += 36) items.push({ z: Z, go: () => lamp(k, g, L.glow, c, 9.4, Z, -1, 9) });
    for (let m = 0; m < 10; m++) {                                        // the rest of the league, slower, in the other lanes
      const d = 24 + (((m * 37 - (t - a) * 3) % 220) + 220) % 220, lane = m % 2 ? -5.55 : -1.85;
      items.push({ z: c.z + d, go: () => car(k, g, L.glow, c, lane, c.z + d, 0, 0, 1, BLUES[m % BLUES.length], { size: 1.15 }) });
    }
    const gap = 9, dSea = 44 + .4 * Math.sin(t * 1.3), dRams = dSea - gap * s.back.value + .3 * Math.sin(t * 1.7 + 1);
    const lunge = 1.6 * k.out(t, cue.chasing - .2, .35) * (1 - k.out(t, cue.cake + .35, .6)), dGb = k.mix(8, dRams - 6.8, k.out(t, cue.green - .2, 1.1)) + lunge;
    items.push({ z: c.z + dSea, go: () => car(k, g, L.glow, c, 5.6, c.z + dSea, 0, 0, 1, SEA.body, { roof: SEA.roof, size: 1.25 }) });
    items.push({ z: c.z + dRams, go: () => car(k, g, L.glow, c, 1.85, c.z + dRams, 0, 0, 1, GOLD, { size: 1.25 }) });
    if (t > cue.green - .4) items.push({ z: c.z + dGb, go: () => car(k, g, L.glow, c, 1.85, c.z + dGb, 0, 0, 1, GB.body, { roof: GB.roof, size: 1.25, beam: .6 + 1.4 * k.hit(t, cue.cake - .05, 4) }) });
    const tick = (d, q) => { const [x0, y0] = P(-7.3, c.z + d), [x1] = P(7.3, c.z + d); g.fillStyle = k.alpha(SUN, .85 * q); g.fillRect(x0, y0 - 2, (x1 - x0) * q, 4); };
    const bq = k.out(t, cue.behind - .3, .5); if (bq > 0) { tick(dSea + 5.75, bq); tick(dRams + 5.75, bq); }
    draw3d(items);
    const [sx, sy] = P(5.6, c.z + dSea + 3), [rx, ry] = P(1.85, c.z + dRams + 3), [, gy] = P(1.85, c.z + dGb + 3), [, ty] = P(0, c.z + dSea + 5.75), [, by] = P(0, c.z + dRams + 5.75);
    k.text(type, 'THE WILD CARD RACE', 540, 290, { font: 'number', size: 104, align: 'center', color: INK, edge: NAVY, track: .03, opacity: k.out(t, a + .1, .5) });
    const lane = k.out(t, cue.wild - .2, .5), [lx, lly] = P(5.6, c.z + 92);
    k.text(type, 'PLAYOFF LANE', lx, lly - 14, { font: 'label', size: 34, align: 'center', color: SUN, edge: NAVY, edgeWidth: 4, opacity: lane, track: .08 });
    tag(k, type, sx - 60, sy - 95, k.rank(7), 'SEATTLE', k.say('{}-{}', s.seaW, s.seaL), '#78d64b', k.out(t, cue.seattle - .1, .4));
    tag(k, type, rx - 95, ry + 30, k.rank(8), 'RAMS', bq > .5 ? k.say('{} GAME BACK', s.back) : '', SUN, k.out(t, cue.rams - .1, .4), 'right');
    tag(k, type, rx - 95, gy + 10, k.rank(9), 'PACKERS', k.say('{}-{}', s.gbW, s.gbL), GB.roof, k.out(t, cue.green - .05, .4), 'right');
    return { hz: c.hz, sun: 760 };
  },
  tiebreak(k, t, s, L) {
    const { cue } = k, a = k.start('tiebreak'), e = k.end('tiebreak'), z = 1 + .05 * k.ease(t, a, e), c = { ...RIG.low, f: 850 * z }, g = L.road, type = L.type, P = proj(c);
    backdrop(L.far, s.bg.low, c, z);
    const b = sign(k, g, c, -15, 15, 9.5, 26, 40, '#0d1f5c', { rim: SUN, round: .2 });         // the billboard, on its posts, lit from below
    for (const X of [-8, 8]) { const [x0, y0] = P(X - .5, 40, 0), [x1, y1] = P(X + .5, 40, 9.5); g.fillStyle = '#1a2050'; g.fillRect(x0, y1, x1 - x0, y0 - y1); }
    const lit = k.out(t, a, .5) * (.92 + .08 * Math.sin(t * 23) * k.hit(t, a, 3));
    for (const X of [-10, 0, 10]) { const [x, y] = P(X, 40, 9.2); halo(k, L.glow, x, y - 60, 220, '255,200,120', .16 * lit); }
    poly(g, [P(-60, 20.4), P(60, 20.4), P(60, 9.4), P(-60, 9.4)], '#1c2350');                    // the freeway, across the picture
    for (const [Z, col] of [[9.8, '#e8e8f0'], [20, '#e8d27a']]) poly(g, [P(-60, Z + .15), P(60, Z + .15), P(60, Z - .15), P(-60, Z - .15)], col);
    for (let X = -60; X < 60; X += 12) poly(g, [P(X, 15), P(X + 3.6, 15), P(X + 3.6, 14.7), P(X, 14.7)], '#c8cce8');
    poly(g, [P(-60, 20.5, 1), P(60, 20.5, 1), P(60, 20.5, 0), P(-60, 20.5, 0)], '#3a4278');
    g.fillStyle = k.ramp(g, 0, 1290, 0, H, [[0, '#101846'], [1, '#04071c']]); g.fillRect(0, P(0, 9.4)[1], W, H);
    const r = k.rng(71); for (let i = 0; i < 26; i++) { const x = r() * W, y = 1480 + r() * 440, rad = 60 + r() * 110; g.fillStyle = k.blend('#050920', '#0d1440', r()); g.beginPath(); g.ellipse(x + Math.sin(t * .8 + i) * 3, y, rad, rad * .6, 0, 0, Math.PI * 2); g.fill(); }
    const crawl = -2.2 + .55 * (t - (a + e) / 2), ahead = 2.6;                                   // tied at 7-6, and the Rams a nose ahead
    car(k, g, L.glow, c, crawl - ahead + .3, 17.4, 0, 1, 0, GB.body, { roof: GB.roof, size: 1.05 });
    car(k, g, L.glow, c, crawl + .3, 12.2, 0, 1, 0, GOLD, { size: 1.05 });
    if (b) {
      const q = k.out(t, cue.score - .15, .7), hd = k.out(t, cue.score - .3, .3);
      on(k, type, b, 'RAMS VS PACKERS', 15, 2.6, 1.5, { font: 'label', align: 'center', color: '#b8c4ea', track: .12, opacity: k.out(t, a + .2, .4) * (1 - k.out(t, cue.thanks - .2, .3)) });
      on(k, type, b, 'THANKSGIVING WEEK', 15, 2.6, 1.5, { font: 'label', align: 'center', color: '#b8c4ea', track: .12, opacity: k.out(t, cue.thanks - .2, .3) });
      on(k, type, b, k.say('LAR {}', s.r26.show(q)), 7.6, 10.6, 6.2, { font: 'number', align: 'center', color: GOLD, opacity: hd });
      on(k, type, b, k.say('GB {}', s.g13.show(q)), 22.4, 10.6, 6.2, { font: 'number', align: 'center', color: INK, opacity: hd });
      on(k, type, b, 'FINAL', 15, 14.1, 1.5, { font: 'label', align: 'center', color: SUN, track: .3, opacity: hd });
    }
    const top = k.pop(t, cue.tiebreaker - .15, .5);
    k.text(type, 'RAMS OWN THE', 540, 300, { font: 'label', size: 54, align: 'center', color: INK, edge: NAVY, edgeWidth: 5, track: .1, opacity: k.out(t, cue.flip, .4) });
    k.text(type, 'TIEBREAKER', 540, 470, { font: 'number', size: 190 * Math.max(.01, top), align: 'center', color: GOLD, edge: NAVY, edgeWidth: 7, opacity: k.sat(top * 2) });
    const tg = k.out(t, cue.packers - .1, .4), [gx, gyy] = P(crawl - ahead + 2.7, 17.4, 2.2), [rx, ry] = P(crawl + 2.7, 12.2, 0);
    k.text(type, k.say('PACKERS {}-{}', s.gbW, s.gbL), gx, gyy - 6, { font: 'number', size: 50, align: 'center', color: GB.roof, edge: NAVY, edgeWidth: 5, opacity: tg });
    k.text(type, k.say('RAMS {}-{}', s.wins, s.losses), rx, ry + 44, { font: 'number', size: 48, align: 'center', color: SUN, edge: NAVY, edgeWidth: 5, opacity: tg });
    return { hz: c.hz, sun: 840 };
  },
  nacua(k, t, s, L) {
    const { cue } = k, a = k.start('nacua'), e = k.end('nacua'), c = { ...RIG.low, z: 2.2 * k.ease(t, a, e) }, items = [], g = L.road, type = L.type;
    backdrop(L.far, s.bg.low, c); freeway(k, L, c, items);
    for (let m = 0; m < 6; m++) { const Z = c.z + 3 + ((m * 29 + t * 8) % 170), lane = [-7.3, -3.6, 0][m % 3]; items.push({ z: Z, go: () => car(k, g, L.glow, c, lane, Z, 0, 0, 1, BLUES[m % BLUES.length]) }); }
    const pull = k.ease(t, cue.hurts - .1, cue.knee + .7), stop = 26, Zc = k.mix(c.z + 13 + .4 * Math.sin(t * 1.4), stop, pull), Xc = k.mix(3.6, 7.6, k.ease(t, cue.hurts - .1, cue.knee + .2));
    const turn = .32 * Math.sin(Math.PI * k.ease(t, cue.hurts - .1, cue.knee + .2)), blink = t > cue.knee ? (Math.floor((t - cue.knee) * 2.4) % 2 === 0 ? 1 : 0) : undefined;
    items.push({ z: Zc, go: () => car(k, g, L.glow, c, Xc, Zc, 0, turn, Math.sqrt(1 - turn * turn), GOLD, { hazard: blink, brake: 1 + pull }) });
    let r = null, plate = null; const drop = k.out(t, cue.out - .15, .5);
    items.push({ z: 20, go: () => {
      gantry(k, g, c, -10, 10, 13.2, 20.3); r = sign(k, g, c, -8.5, 8.5, 7.5, 17.5, 20, '#0b3a9e');
      if (drop > 0) plate = sign(k, g, c, -6.5, 6.5, 7.5 - 2.1 * drop, 7.4, 19.9, '#ff7a1a', { rim: NAVY, round: .2 });
    } });
    draw3d(items);
    if (r) {                                                              // the guide sign: his season, like the next exits and their miles
      const row = (name, value, v, at) => { const q = k.out(t, at - .15, .45); on(k, type, r, name, 1.1, v, 1.15, { font: 'label', color: INK, track: .04, opacity: q }); on(k, type, r, value, 15.9, v, 1.35, { font: 'number', align: 'right', color: INK, opacity: q }); };
      on(k, type, r, 'BEST RECEIVER', 8.5, 1.55, .85, { font: 'label', align: 'center', color: SUN, track: .2, opacity: k.out(t, cue.receiver - .3, .4) });
      on(k, type, r, 'PUKA NACUA', 8.5, 3.35, 1.75, { font: 'number', align: 'center', color: INK, track: .04, opacity: k.out(t, cue.puka - .15, .4) });
      if (k.out(t, cue.puka, .4) > 0) { type.fillStyle = k.alpha(INK, .7 * k.out(t, cue.puka, .4)); type.fillRect(r.x + .9 * r.s, r.y + 3.9 * r.s, r.w - 1.8 * r.s, Math.max(1, .08 * r.s)); }
      row('CATCHES', s.rec.show(k.out(t, cue.catches - .1, .7)), 5.35, cue.catches);
      row('GAMES', s.games.show(), 6.75, cue.games7);
      row('YARDS', s.yds.show(k.out(t, cue.yards - .1, .8)), 8.15, cue.yards);
      row('TOUCHDOWNS', s.td.show(), 9.5, cue.yards + .5);
    }
    if (plate) k.text(type, 'OUT FOR THE SEASON', plate.cx, plate.y + plate.h * .7, { font: 'number', size: plate.s * 1.3, align: 'center', color: NAVY, fit: plate.w * .9 });
    return { hz: c.hz, sun: 760 };
  },
  sweeney(k, t, s, L) {
    const a = k.start('sweeney'), e = k.end('sweeney'), u = k.ease(t, a, e + .3), c = { ...RIG.low, x: 4.2 + .7 * u, y: 2.6, z: 19 - .8 * u, f: 980 }, items = [], g = L.road, P = proj(c);
    backdrop(L.far, s.bg.low, c, 1.08); freeway(k, L, c, items);
    const blink = Math.floor((t - k.cue.knee) * 2.4) % 2 === 0 ? 1 : 0, beacon = Math.floor(t * 5) % 2;
    items.push({ z: 26, go: () => car(k, g, L.glow, c, 7.6, 26, 0, 0, 1, GOLD, { hazard: blink }) });
    const Zt = k.mix(46, 31.5, k.ease(t, a + .1, k.cue.tweeted + .4));                         // the tow truck, backing up to it
    items.push({ z: Zt, go: () => {
      car(k, g, L.glow, c, 7.4, Zt, 0, 0, 1, '#d9d4c4', { size: 1.45, hazard: 0, brake: .2 });
      for (const [b, on1] of [[-.5, beacon], [.5, 1 - beacon]]) { const [x, y] = P(7.4 + b * 1.45, Zt + 2.4 * 1.45, 1.5 * 1.45); g.fillStyle = on1 ? '#ffb020' : '#5a3a10'; g.fillRect(x - 6, y - 5, 12, 7); if (on1) halo(k, L.glow, x, y, 160, '255,170,40', .55); }
    } });
    for (const [X, Z] of [[6.6, 24.2], [6.1, 25.4]]) { const fl = .7 + .3 * Math.sin(t * 31 + X * 7); items.push({ z: Z, go: () => { const [x, y] = P(X, Z, .05); g.fillStyle = '#ff5030'; g.fillRect(x - 3, y - 3, 6, 4); halo(k, L.glow, x, y, 110 * fl, '255,70,40', .5 * fl); } }); }
    draw3d(items);
    return { hz: c.hz, sun: 700 };
  },
  seattle(k, t, s, L) {
    const { cue } = k, a = k.start('seattle'), z = 30 * k.ease(t, cue.dallas - .6, cue.twice - .1) + 15 * k.ease(t, cue.twice - .1, cue.final + .2) + .3 * (t - a);
    const c = { ...RIG.low, x: 1.8, z }, items = [], g = L.road, type = L.type;
    backdrop(L.far, s.bg.low, c); freeway(k, L, c, items);
    for (let m = 0; m < 5; m++) { const Z = c.z + 6 + ((m * 31 + (t - a) * 4) % 150), lane = [-7.3, -3.6][m % 2]; items.push({ z: Z, go: () => car(k, g, L.glow, c, lane, Z, 0, 0, 1, BLUES[m % BLUES.length]) }); }
    const ahead = k.out(t, cue.against - .3, 1.6), Zs = c.z + k.mix(2, 23, ahead), Zr = c.z + k.mix(-4, 12.5, k.out(t, cue.team - .3, 1.6));
    if (ahead > 0) items.push({ z: Zs, go: () => car(k, g, L.glow, c, 3.6, Zs, 0, 0, 1, SEA.body, { roof: SEA.roof, size: 1.1 }) });
    if (Zr > c.z + 1.5) items.push({ z: Zr, go: () => car(k, g, L.glow, c, 3.6, Zr, 0, 0, 1, GOLD, { size: 1.1, beam: .8 }) });
    let r1 = null, r2 = null, r3 = null;
    items.push({ z: 30, go: () => { gantry(k, g, c, -10, 10, 13, 30.3); r1 = sign(k, g, c, -4.2, 7.8, 9, 14.4, 30, '#0b3a9e'); } });
    items.push({ z: 70, go: () => { gantry(k, g, c, -10, 10, 13.6, 70.3); r2 = sign(k, g, c, -6.8, 1.2, 9, 15, 70, GOLD, { rim: NAVY }); r3 = sign(k, g, c, 2.4, 10.4, 9, 15, 70, GOLD, { rim: NAVY }); } });
    draw3d(items);
    on(k, type, r1, 'DALLAS', 6, 2.9, 2.2, { font: 'number', align: 'center', color: INK });
    on(k, type, r1, 'THIS SUNDAY', 6, 4.4, .95, { font: 'label', align: 'center', color: SUN, track: .12 });
    const s2 = k.out(t, cue.christmas - .25, .4), s3 = k.out(t, cue.final - .25, .4);
    on(k, type, r2, '@ SEATTLE', 4, 2.6, 1.9, { font: 'number', align: 'center', color: NAVY });
    on(k, type, r2, 'CHRISTMAS NIGHT', 4, 4.3, .82, { font: 'label', align: 'center', color: NAVY, track: .06, opacity: .35 + .65 * s2 });
    on(k, type, r3, 'SEATTLE', 4, 2.6, 1.9, { font: 'number', align: 'center', color: NAVY });
    on(k, type, r3, 'FINAL WEEK · HOME', 4, 4.3, .82, { font: 'label', align: 'center', color: NAVY, track: .06, opacity: .35 + .65 * s3 });
    if (r2 && s2 > 0) { L.glow.fillStyle = `rgba(255,190,90,${.25 * s2 * (1 - s3 * .6)})`; L.glow.fillRect(r2.x, r2.y, r2.w, r2.h); }
    if (r3 && s3 > 0) { L.glow.fillStyle = `rgba(255,190,90,${.25 * s3})`; L.glow.fillRect(r3.x, r3.y, r3.w, r3.h); }
    const big = k.pop(t, cue.twice - .1, .5);
    if (big > 0) { k.text(type, s.vsSea.show(), 540, 470, { font: 'number', size: 330 * big, align: 'center', color: GOLD, edge: NAVY, edgeWidth: 8 }); k.text(type, 'GAMES LEFT VS SEATTLE', 540, 548, { font: 'label', size: 48, align: 'center', color: INK, edge: NAVY, edgeWidth: 5, track: .06, opacity: k.sat(big) }); }
    const ch = k.out(t, cue.against - .1, .4); k.text(type, 'THE TEAM THEY ARE CHASING', 540, 1240, { font: 'label', size: 40, align: 'center', color: '#78d64b', edge: NAVY, edgeWidth: 5, track: .06, opacity: ch });
    return { hz: c.hz, sun: 760 };
  },
  sweep(k, t, s, L) {
    const { cue } = k, a = k.start('sweep'), e = k.end('sweep'), z = 1 + .06 * k.ease(t, a, e), g = L.road, gl = L.glow, type = L.type, { left, right } = s;
    L.far.drawImage(s.plan, 540 * (1 - z), 960 * (1 - z), W * z, H * z);
    for (const l of [g, gl]) { l.save(); l.translate(540, 960); l.scale(z, z); l.translate(-540, -960); }
    const path = (rt) => { const p = new Path2D(); rt.pts.forEach((q, i) => (i ? p.lineTo(q.x, q.y) : p.moveTo(q.x, q.y))); return p; };
    const pl = path(left), pr = path(right);
    const lit = k.out(t, cue.win - .2, .6), dim = k.out(t, cue.lose - .2, .6);
    for (const [p, wide, col] of [[pr, 190, '#050820'], [pl, 190, '#050820']]) { g.save(); g.translate(14, 18); g.lineWidth = wide; g.strokeStyle = col; g.lineJoin = 'round'; g.stroke(p); g.restore(); }   // the shadows: the left way is the flyover, high up
    for (const [p, wide, col, edge] of [[pr, 150, '#1c2350', '#8a8ec0'], [pl, 150, k.blend('#232a62', '#3a3a6a', lit), k.blend('#8a8ec0', SUN, lit)]]) {
      g.lineJoin = 'round'; g.lineWidth = wide + 14; g.strokeStyle = edge; g.stroke(p); g.lineWidth = wide; g.strokeStyle = col; g.stroke(p);
      g.save(); g.setLineDash([36, 54]); g.lineDashOffset = 90 * t; g.lineWidth = 4; g.strokeStyle = '#c8cce8'; g.stroke(p); g.restore();
    }
    for (let d = left.fork + 80; d < left.pts[left.pts.length - 1].len; d += 70) { const p = left.at(d); for (const sd of [-1, 1]) { const x = p.x + Math.cos(p.ang + Math.PI / 2) * 82 * sd, y = p.y + Math.sin(p.ang + Math.PI / 2) * 82 * sd; halo(k, gl, x, y, 26, '255,190,90', .5 * (.35 + .65 * lit)); } }
    const top = (rt, d, body, o = {}) => {                               // a car seen from straight above
      const p = rt.at(d); g.save(); g.globalAlpha = o.alpha ?? 1; g.translate(p.x, p.y); g.rotate(p.ang + Math.PI / 2);
      g.fillStyle = 'rgba(2,4,18,.55)'; g.beginPath(); g.roundRect(-22, -46, 52, 104, 12); g.fill();
      g.fillStyle = k.ramp(g, -27, 0, 27, 0, [[0, k.blend(body, '#02061a', .35)], [.6, body], [1, k.blend(body, '#ffd9a0', .2)]]); g.beginPath(); g.roundRect(-27, -54, 54, 108, 13); g.fill();
      g.fillStyle = '#0a1236'; g.beginPath(); g.roundRect(-21, -24, 42, 50, 8); g.fill();
      g.fillStyle = k.blend(o.roof ?? body, '#fff0d0', .2); g.beginPath(); g.roundRect(-18, -14, 36, 30, 6); g.fill();
      g.fillStyle = '#ff3b30'; g.fillRect(-22, 50, 12, 4); g.fillRect(10, 50, 12, 4); g.restore();
      if ((o.alpha ?? 1) > .2) { const back = [p.x - Math.cos(p.ang) * 52, p.y - Math.sin(p.ang) * 52]; halo(k, gl, back[0], back[1], 46, '255,50,30', .35 * (o.alpha ?? 1)); if (o.beam) { const f = [p.x + Math.cos(p.ang) * 56, p.y + Math.sin(p.ang) * 56], f2 = [p.x + Math.cos(p.ang) * 260, p.y + Math.sin(p.ang) * 260]; gl.fillStyle = k.ramp(gl, f[0], f[1], f2[0], f2[1], [[0, `rgba(255,214,140,${.45 * o.alpha})`], [1, 'rgba(255,214,140,0)']]); gl.beginPath(); const nx = -Math.sin(p.ang), ny = Math.cos(p.ang); gl.moveTo(f[0] + nx * 22, f[1] + ny * 22); gl.lineTo(f2[0] + nx * 80, f2[1] + ny * 80); gl.lineTo(f2[0] - nx * 80, f2[1] - ny * 80); gl.lineTo(f[0] - nx * 22, f[1] - ny * 22); gl.fill(); } }
    };
    const endR = right.pts[right.pts.length - 1].len;
    for (let d = right.fork + 430, m = 0; d < endR; d += 124, m++) top(right, d, BLUES[m % BLUES.length]);      // the jam on the way of a split
    const Ls = left.fork + 220 + 60 * (t - a), Lr = left.fork - 760 + 60 * (t - a) + 500 * k.ease(t, a, cue.win + .2) + 880 * k.ease(t, cue.jump - .4, cue.past + .7);
    top(left, Ls, SEA.body, { roof: SEA.roof, beam: 1, alpha: 1 });
    top(left, Lr, GOLD, { beam: 1, alpha: 1 - .45 * dim });
    const gq = k.out(t, cue.lose - .3, .4); if (gq > 0) top(right, right.fork - 300 + 680 * k.ease(t, cue.lose - .3, cue.lose + 1.7), GOLD, { beam: 1, alpha: .95 * gq });
    for (const l of [g, gl]) l.restore();
    const wq = k.out(t, cue.win - .15, .4), pq = k.out(t, cue.past - .1, .4), lq = k.out(t, cue.lose - .15, .4), uq = k.out(t, cue.luck - .15, .4);
    k.text(type, 'THE WHOLE SEASON', 540, 1250, { font: 'number', size: 84, align: 'center', color: INK, edge: NAVY, edgeWidth: 6, opacity: k.out(t, cue.whole - .2, .4) });
    k.text(type, 'WIN BOTH', 330, 760, { font: 'number', size: 92, color: SUN, edge: NAVY, edgeWidth: 6, opacity: wq });
    k.text(type, 'PASS SEATTLE', 332, 820, { font: 'label', size: 42, color: INK, edge: NAVY, edgeWidth: 5, track: .06, opacity: pq });
    k.text(type, 'LOSE EITHER', 750, 980, { font: 'number', size: 92, align: 'right', color: '#b8c4ea', edge: NAVY, edgeWidth: 6, opacity: lq });
    k.text(type, 'NEED LUCK', 748, 1040, { font: 'label', size: 42, align: 'right', color: INK, edge: NAVY, edgeWidth: 5, track: .06, opacity: uq });
    return { top: true };
  },
  close(k, t, s, L) {
    const { cue } = k, a = k.start('close'), e = k.end('close'), z = 1 + .06 * k.ease(t, a, e + 1), c = { ...RIG.close, f: 760 * z }, type = L.type;
    backdrop(L.far, s.bg.close, c, z); jam(k, t, s, L, c, 0);
    const q = k.out(t, cue.pct2 - .15, .7);
    k.text(type, k.say('{}%', s.odds.show(q)), 540, 470, { font: 'number', size: 310, align: 'center', color: GOLD, edge: NAVY, edgeWidth: 8, opacity: k.out(t, cue.pct2 - .25, .3) });
    k.text(type, 'chance at the playoffs', 540, 545, { font: 'label', size: 52, align: 'center', color: INK, edge: NAVY, edgeWidth: 5, opacity: k.out(t, cue.pct2 + .3, .4) });
    const sw = k.pop(t, cue.sweeping - .15, .5);
    k.text(type, 'SWEEP OR DONE?', 540, 690, { font: 'number', size: 124 * Math.max(.01, sw), align: 'center', color: '#ffffff', edge: NAVY, edgeWidth: 7, opacity: k.sat(sw * 2) });
    return { hz: c.hz, sun: 760 };
  },
};

const SKY = `
vec4 pixel(vec2 p){
  float q=clamp(p.y/hz,0.,1.);
  vec3 c=mix(vec3(.02,.05,.20),vec3(.06,.16,.48),smoothstep(0.,.55,q)); c=mix(c,vec3(.55,.42,.62),smoothstep(.55,.85,q)); c=mix(c,vec3(1.,.66,.25),smoothstep(.8,1.,q));
  c+=vec3(1.,.6,.2)*exp(-length((p-vec2(sun,hz-10.))*vec2(.6,2.2))/260.)*.7;
  float cl=fb(vec2(p.x*.0022+t*.03,p.y*.016)); c=mix(c,mix(vec3(.18,.18,.45),vec3(1.,.55,.35),smoothstep(.45,.95,q)),smoothstep(.56,.8,cl)*.55*smoothstep(.25,.75,q));
  vec2 g=floor(p/5.); c+=step(.997,h(g))*(1.-q)*(1.-q)*.8*(.75+.25*sin(t*3.+h(g+2.)*30.))*smoothstep(.5,.1,length(fract(p/5.)-.5));
  c=over(c,at(far,p)); c=over(c,at(road,p)); c+=at(glow,p).rgb; return vec4(c,1.); }`;
const TOP = `vec4 pixel(vec2 p){ vec3 c=vec3(.03,.05,.16); c=over(c,at(far,p)); c=over(c,at(road,p)); c+=at(glow,p).rgb; return vec4(c,1.); }`;
const LED = `vec4 pixel(vec2 p){ vec2 q=floor(p/pitch)*pitch+pitch*.5; vec4 a=at(led,q); float m=smoothstep(1.,.5,length(p-q)/(pitch*.5)); return vec4(a.rgb*m*1.25,a.a*m); }`;

export function draw(k, t, s) {
  const name = k.at(t).name, L = { far: k.layer('far'), road: k.layer('road'), glow: k.layer('glow'), type: k.layer('type') };
  L.glow.globalCompositeOperation = 'lighter';
  const v = SHOT[name](k, t, s, L);
  const view = v.top ? k.pass(TOP, { far: L.far, road: L.road, glow: L.glow }, { to: 'scene' }) : k.pass(SKY, { far: L.far, road: L.road, glow: L.glow, hz: v.hz, sun: v.sun }, { to: 'scene' });
  const layers = [view]; if (v.led) layers.push(k.pass(LED, { led: k.layer('led'), pitch: 7 }, { to: 'board' }));
  k.finish([...layers, L.type], { print: .3, paper: .2, grain: .03, vignette: .32, glow: .35, from: .72 });
}
