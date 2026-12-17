/* Last light. A cut-paper diorama of the Pacific at dusk, lit by a lamp from above, so every sheet throws a soft shadow down on
   the one behind it. Rings of coloured paper around a paper sun that has sunk into the sea: the slice of it still above the water
   is the playoff odds, measured as area. Scalloped paper waves, a lifeguard tower on the beach, gulls.
   Room for the camera: down to the waterline, along the beach to the tower, or out over the waves into the sun. */
const W = 1080, H = 1920, HZ = 1030, SX = 540, SR = 236;
const HALO = [[2100, '#121031'], [1640, '#1c1846'], [1330, '#2f1e58'], [1090, '#4a2464'], [890, '#6a2c6a'], [720, '#8c366b'], [575, '#ad426a'], [450, '#cc5265'], [340, '#e2685e']];
const SEA = [[0, 0, 0, '#c98a9c'], [44, 7, .034, '#a26a90'], [96, 11, .026, '#7d5288'], [160, 16, .019, '#5c407c'], [238, 23, .014, '#40326e'], [330, 31, .010, '#2c255e']];

/* How high the top of the sun stands over the water when q of its disc is above it: the area of a slice of a circle. */
function above(q) {
  let lo = 0, hi = 2 * SR;
  for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2, d = SR - m, part = (SR * SR * Math.acos(d / SR) - d * Math.sqrt(SR * SR - d * d)) / (Math.PI * SR * SR); if (part < q) lo = m; else hi = m; }
  return lo;
}

/* One sheet of paper: its shadow on what is behind, the sheet, and the lamp catching its upper edge. */
function sheet(k, g, s, path, fill, { depth = 10, rim = '#ffe2b8', rimA = .45, dx = 0, dy = 3, dark = .5 } = {}) {
  g.save(); g.filter = `blur(${depth * .8 * s}px)`; g.translate(depth * .15, depth * .75); g.fillStyle = `rgba(22,8,38,${dark})`; g.fill(path); g.restore();
  g.fillStyle = fill; g.fill(path);
  g.save(); g.clip(path); g.translate(dx, dy); g.lineWidth = 3.5; g.strokeStyle = k.alpha(rim, rimA); g.stroke(path); g.restore();
}
const disc = (x, y, r) => { const p = new Path2D(); p.arc(x, y, r, 0, Math.PI * 2); return p; };
/* A ring cut by hand: never quite round. */
const cut = (x, y, r, seed) => { const p = new Path2D(); for (let a = 0; a <= Math.PI * 2 + .001; a += .01) { const q = r * (1 + .007 * Math.sin(a * 5 + seed) + .004 * Math.sin(a * 13 + seed * 3) + .002 * Math.sin(a * 41 + seed)); a ? p.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q) : p.moveTo(x + q, y); } p.closePath(); return p; };
/* A cloud's outline in one piece: a flat bottom, and bumps along its top. */
function puff(x, y, w, h, r) {
  const p = new Path2D(), n = 3 + Math.floor(r() * 3); p.moveTo(x + h / 2, y + h);
  p.arc(x + h / 2, y + h / 2, h / 2, Math.PI / 2, Math.PI * 1.5);
  let at = x + h / 2; for (let i = 0; i < n; i++) { const span = (w - h) / n, top = y - h * (.2 + r() * 1.1) * (1 - Math.abs(i - n / 2) / n); p.quadraticCurveTo(at + span * .5, top - h * .5, at + span, y + (i === n - 1 ? 0 : h * .1)); at += span; }
  p.arc(x + w - h / 2, y + h / 2, h / 2, -Math.PI / 2, Math.PI / 2); p.closePath(); return p;
}
/* A wave's top edge: scallops, as if cut with small scissors, from x0 to x1, and down to the bottom of the frame. */
function wave(base, amp, f, seed, x0 = -160, x1 = W + 160) {
  const p = new Path2D(); p.moveTo(x0, H + 40);
  for (let x = x0; x <= x1; x += 4) p.lineTo(x, base - amp * Math.abs(Math.sin(x * f + seed)) * (.75 + .25 * Math.sin(x * f * .31 + seed * 2)));
  p.lineTo(x1, H + 40); p.closePath(); return p;
}
/* Fibres in the paper, only where something is painted. */
const fibre = (k, g, seed, n) => k.stipple(g, k.rng(seed), n, (x, y) => [.5, (x * 7 + y * 3) % 2 > 1 ? '#fff4e0' : '#140a24', .07]);

function sky(k, cy) {
  return k.canvas(W, H, (g) => {
    g.fillStyle = HALO[0][1]; g.fillRect(0, 0, W, H);
    const r = k.rng(2);
    HALO.forEach(([rr, c], i) => { if (i) sheet(k, g, 1, cut(SX, cy, rr, i * 2.1), c, { depth: 16 - i, rimA: .1 + i * .035 }); });
    for (let i = 0; i < 160; i++) { const x = r() * W, y = r() * 700, big = r() < .15; if (Math.hypot(x - SX, y - cy) < 1180) continue; g.fillStyle = k.alpha('#ffe9c8', .45 + r() * .55); g.beginPath(); g.arc(x, y, big ? 2.8 : 1.5, 0, 7); g.fill(); }   // pricked through the paper
    g.save(); g.filter = 'blur(30px)'; g.fillStyle = k.alpha('#ffb860', .35); g.beginPath(); g.arc(SX, cy, SR * 1.15, 0, 7); g.fill(); g.restore();
    sheet(k, g, 1, cut(SX, cy, SR, 9), '#ffc95e', { depth: 14, rim: '#fff6da', rimA: .9, dark: .45 });
    sheet(k, g, 1, cut(SX, cy, SR * .8, 4), '#ffdf8e', { depth: 6, rim: '#fffbea', rimA: .7, dark: .2 });
    sheet(k, g, 1, cut(SX, cy, SR * .58, 7), '#fff0c2', { depth: 4, rim: '#ffffff', rimA: .6, dark: .14 });
    fibre(k, g, 4, 140000);
  }, 1);
}
/* Long clouds of paper, lit along their tops. */
function clouds(k) {
  return k.canvas(W + 300, 1000, (g) => {                 // drawn 150 to the left, so it can drift
    const one = (x, y, w, h, seed, c) => sheet(k, g, 1, puff(x, y, w, h, k.rng(seed)), c, { depth: 9, rim: '#ffd9b8', rimA: .7 });
    one(60, 590, 420, 40, 3, '#7a3a6c'); one(960, 640, 520, 36, 5, '#9a4870'); one(40, 930, 360, 30, 7, '#c4606a'); one(1030, 955, 380, 26, 9, '#d8705f');
    fibre(k, g, 12, 30000);
  }, 1);
}
/* The sea: scalloped bands of paper, each with the sun's road on it in gold slivers. One canvas a band, so they can sway apart. */
function sea(k) {
  return SEA.map(([down, amp, f, color], i) => k.canvas(W + 320, H, (g) => {
    g.translate(160, 0); const base = HZ + down, p = i ? wave(base, amp, f, i * 1.7) : (() => { const q = new Path2D(); q.rect(-160, HZ, W + 320, H); return q; })();
    sheet(k, g, 1, p, color, { depth: 6 + i * 2, rim: '#ffd9b0', rimA: .5 - i * .05, dark: .55 });
    g.save(); g.clip(p); const r = k.rng(40 + i);
    for (let j = 0; j < 3 + i; j++) {                                      // the road of light: wider toward us, and broken
      const y = base + 10 + j * (8 + i * 4) + r() * 6, w = (70 + i * 46) * (1 - j * .12) * (.7 + r() * .5), x = SX + (r() - .5) * (20 + i * 26), hh = 4 + i * 1.4;
      g.fillStyle = j % 2 ? '#ffcf7a' : '#ffe3a6'; g.beginPath(); g.moveTo(x - w / 2, y); g.quadraticCurveTo(x, y - hh * 1.6, x + w / 2, y); g.quadraticCurveTo(x, y + hh, x - w / 2, y); g.fill();
    }
    g.restore(); fibre(k, g, 50 + i, 26000);
  }, 1));
}
/* The beach: dunes of dark paper, the sun behind them. */
function beach(k) {
  return k.canvas(W, H, (g) => {
    const dune = (base, amp, seed, c) => { const p = new Path2D(); p.moveTo(-20, H + 40); for (let x = -20; x <= W + 20; x += 6) p.lineTo(x, base + k.hill(x * 1.6, seed, amp)); p.lineTo(W + 20, H + 40); p.closePath(); sheet(k, g, 1, p, c, { depth: 14, rim: '#f2a27a', rimA: .55, dark: .6 }); };
    dune(1360, 20, 2, '#4a2c52'); dune(1470, 28, 5, '#36203f'); dune(1660, 38, 9, '#24152c');
    fibre(k, g, 60, 50000);
  }, 1);
}
/* The lifeguard tower, on stilts, with its ramp down to the sand. Dark paper, the sun catching its right edges. */
function tower(k) {
  return k.canvas(560, 560, (g) => {
    g.translate(200, 520);
    const p = new Path2D(), quad = (a, b, c, d) => { p.moveTo(...a); p.lineTo(...b); p.lineTo(...c); p.lineTo(...d); p.closePath(); };
    for (const [x, w] of [[-122, 20], [102, 20], [-72, 14], [58, 14]]) quad([x, -236], [x + w, -236], [x + w * 1.4 + (x < 0 ? -18 : 18), 0], [x + (x < 0 ? -18 : 18), 0]);
    quad([-126, -150], [120, -60], [122, -50], [-124, -140]); quad([-124, -64], [120, -150], [122, -140], [-122, -54]);
    p.rect(-158, -248, 316, 16);                                                            // the deck
    for (let x = -152; x <= 150; x += 38) p.rect(x, -300, 6, 54); p.rect(-158, -304, 316, 8); // the rail
    p.rect(-104, -372, 208, 126);                                                           // the hut
    quad([-138, -372], [138, -372], [112, -420], [-112, -420]);                              // the roof
    quad([150, -246], [176, -246], [356, 0], [322, 0]); quad([160, -300], [166, -300], [356, -52], [350, -46]);   // the ramp and its rail
    sheet(k, g, 2, p, '#24142c', { depth: 16, rim: '#ffb27a', rimA: .55, dx: -2.5, dy: 2.5, dark: .55 });
    const win = new Path2D(); win.rect(-70, -350, 140, 62); g.fillStyle = '#f39a58'; g.fill(win); g.fillStyle = '#ffcf7a'; g.fillRect(-70, -350, 140, 10);
    g.fillStyle = '#24142c'; g.fillRect(-4, -350, 8, 62);
    fibre(k, g, 70, 12000);
  }, 2);
}
/* Grass at the very front, dark, on the edges. */
function grass(k) {
  return k.canvas(W, 520, (g) => {
    const r = k.rng(80), p = new Path2D();
    for (let i = 0; i < 46; i++) { const left = i < 22, x = left ? r() * 220 - 40 : 860 + r() * 240, hh = 140 + r() * 280, lean = (left ? -1 : 1) * (20 + r() * 50); p.moveTo(x - 8, 540); p.quadraticCurveTo(x + lean * .3, 520 - hh * .6, x + lean, 520 - hh); p.quadraticCurveTo(x + lean * .3 + 4, 520 - hh * .6, x + 8, 540); p.closePath(); }
    sheet(k, g, 1, p, '#140a1a', { depth: 12, rim: '#f2a27a', rimA: .22, dark: .6 });
  }, 1);
}

export function setup(k) {
  const odds = k.stat('rams_playoff_odds'), cy = HZ - above(odds.value / 100) + SR;
  return { odds, cy, sky: sky(k, cy), clouds: clouds(k), sea: sea(k), beach: beach(k), tower: tower(k), grass: grass(k) };
}

const LIGHT = `
vec4 pixel(vec2 p){
  vec3 c=base; c=over(c,at(back,p)); c=over(c,at(waves,p)); c=over(c,at(front,p));
  float d=length((p-vec2(sx,hz-30.))*vec2(.75,1.5)); c+=vec3(1.,.58,.30)*exp(-d/380.)*.20;            /* the lamp behind the sun */
  c+=vec3(1.,.8,.5)*smoothstep(.82,.98,n(vec2(p.x*.02+t*.6,p.y*.4)))*exp(-abs(p.x-sx)/120.)*step(hz,p.y)*step(p.y,hz+300.)*.25;   /* glints on the water */
  float s=0.; for(int i=0;i<9;i++){ vec2 o=vec2(float(i%3)-1.,float(i/3)-1.)*6.; s+=at(type,p-vec2(5.,13.)+o).a; } s/=9.;
  c*=1.-.55*s; c=over(c,at(type,p)); return vec4(over(c,at(ink,p)),1.); }`;

export function draw(k, t, s) {
  const { odds } = s, back = k.layer('back'), waves = k.layer('waves'), front = k.layer('front'), type = k.layer('type');
  back.drawImage(s.sky, 0, 0, W, H);
  back.drawImage(s.clouds, -150 + 18 * Math.sin(t * .25), 0, s.clouds.w, s.clouds.h);
  for (let i = 0; i < 6; i++) {                                                        // gulls, paper ticks, drifting over the water
    const r = k.rng(20 + i), x = (i % 2 ? 700 : 90) + r() * 230 + t * (10 + r() * 8), y = 760 + r() * 150 + 5 * Math.sin(t * 1.8 + i), f = Math.sin(t * 6 + i * 2) * 8, z = 13 + r() * 10;
    back.strokeStyle = '#2a1636'; back.lineWidth = 4; back.lineCap = 'round'; back.beginPath(); back.moveTo(x - z, y - f); back.quadraticCurveTo(x - z / 2, y - 6, x, y); back.quadraticCurveTo(x + z / 2, y - 6, x + z, y - f); back.stroke();
  }
  s.sea.forEach((c, i) => waves.drawImage(c, -160 + Math.sin(t * (.8 + i * .13) + i * 1.3) * (2 + i * 4), Math.sin(t * 1.1 + i) * i * .8, c.w, c.h));
  /* the rest of the sun, under the water: the cut line of the paper, so the slice above it can be read as a part of the whole */
  const sunk = k.out(t, .3, 1.2); waves.save(); waves.beginPath(); waves.rect(0, HZ + 3, W, H); waves.clip();
  waves.setLineDash([14, 12]); waves.lineDashOffset = -t * 6; waves.lineWidth = 3.5; waves.strokeStyle = k.alpha('#ffe2a8', .7 * sunk); waves.beginPath(); waves.arc(SX, s.cy, SR, 0, Math.PI * 2); waves.stroke(); waves.restore();
  front.drawImage(s.beach, 0, 0, W, H);
  front.save(); front.translate(930 + 200 * .8, 1420 - 520 * .8); front.scale(-1, 1); front.drawImage(s.tower, 0, 0, s.tower.w * .8, s.tower.h * .8); front.restore();   // on the right, its ramp down toward us
  front.drawImage(s.grass, 0, 1420 + 3 * Math.sin(t * .9), W, s.grass.h);

  k.text(type, 'RAMS', 510, 452, { font: 'number', size: k.fill('RAMS', 700), align: 'center', color: '#fff1d6', track: .03 });
  k.text(type, 'SUNSET ON THE SEASON?', 510, 540, { font: 'label', size: 54, align: 'center', color: '#ffcf8a', track: .06, fit: 820 });
  k.text(type, k.say('{}%', odds), 510, HZ - above(odds.value / 100) - 40, { font: 'number', size: 200, align: 'center', color: '#fff6dc' });
  const rib = new Path2D(), y0 = HZ + 120, x0 = 170, x1 = 770; rib.moveTo(x0 - 26, y0); rib.lineTo(x1 + 26, y0); rib.lineTo(x1 + 6, y0 + 36); rib.lineTo(x1 + 26, y0 + 72); rib.lineTo(x0 - 26, y0 + 72); rib.lineTo(x0 - 6, y0 + 36); rib.closePath();
  front.save(); front.translate(0, 2 * Math.sin(t * 1.2)); sheet(k, front, k.scale, rib, '#f6e7c8', { depth: 10, rim: '#ffffff', rimA: .8, dark: .6 }); front.restore();     // a paper ribbon on the water
  const ink = k.layer('ink');                                                          // printed on the ribbon: no shadow of its own
  k.text(ink, 'chance to make the playoffs', (x0 + x1) / 2, y0 + 51, { font: 'label', size: 40, align: 'center', color: '#3a2450', track: .02, fit: x1 - x0 - 20 });
  const view = k.pass(LIGHT, { base: '#1b1844', back, waves, front, type, ink, sx: SX, hz: HZ }, { to: 'scene' });
  k.finish([view], { print: .35, paper: .55, grain: .028, vignette: .3, glow: .22, from: .8 });
}
