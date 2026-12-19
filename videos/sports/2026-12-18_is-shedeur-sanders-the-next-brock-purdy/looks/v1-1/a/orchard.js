/* A peach orchard at noon, from straight above: round trees in rows on red clay. The dog has run through it without a miss, and left one
   paw print for every pass in a row. The number lies on the ground between the trees, and throws a shadow like they do. */
import { C, box, fiber, lay, oval, paw, poly, sheet, words } from './paper.js';
import { above, gallop } from './dog.js';
const TRAIL = [[120, 1352], [300, 1268], [520, 1226], [740, 1206], [905, 1100], [940, 905], [905, 705], [810, 552], [660, 448], [470, 405]];

/** A point at q along the trail, with its direction. */
function along(q) {
  const n = TRAIL.length - 1, at = (u) => { const i = Math.min(n - 1, Math.max(0, Math.floor(u))), f = u - i, P = (j) => TRAIL[Math.min(n, Math.max(0, j))], [a, b, c, d] = [P(i - 1), P(i), P(i + 1), P(i + 2)]; return [0, 1].map((m) => .5 * (2 * b[m] + (c[m] - a[m]) * f + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * f * f + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * f ** 3)); };
  const [x, y] = at(q * n), [x1, y1] = at(Math.min(n, q * n + .05)), [x0, y0] = at(Math.max(0, q * n - .05)); return [x, y, Math.atan2(y1 - y0, x1 - x0)];
}
/** The same, with q as a share of the length, so steps are equally long. */
function walk() { const pts = Array.from({ length: 401 }, (_, i) => along(i / 400)), far = [0]; for (let i = 1; i < pts.length; i++) far.push(far[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return (q) => pts[Math.max(0, far.findIndex((d) => d >= q * far.at(-1)))]; }

const leaf = (p, x, y, l, q, color, lift = 4) => p.at(x, y, 1, () => { p.cut(`M0 0C${l * .28} ${-l * .32} ${l * .75} ${-l * .26} ${l} 0C${l * .75} ${l * .26} ${l * .28} ${l * .32} 0 0Z`, color, { lift, edge: .34, wide: 1.6 }); p.line(`M${l * .08} 0L${l * .9} 0`, 1.3, 'rgba(24,56,40,.36)'); }, q);
/** A peach: yellow where the sun is, red on the other side, with its cleft and one leaf. */
function peach(p, x, y, r) {
  p.cut(oval(x, y, r, r * .97), '#ff9a4a', { lift: 5, edge: .25, shade: [x - r * .8, y - r * .8, x + r * .8, y + r * .8, '#ffd879', '#ff9550', '#e0483c', '#a3213a'] });
  p.line(`M${x - r * .05} ${y - r * .86}C${x + r * .34} ${y - r * .5} ${x + r * .30} ${y - r * .1} ${x + r * .10} ${y + r * .22}`, Math.max(1.3, r * .11), 'rgba(150,26,40,.55)'); p.tint(oval(x - r * .42, y - r * .40, r * .20, r * .13, -.7), 'rgba(255,250,220,.75)'); leaf(p, x - r * .05, y - r * .80, r * 1.15, -2.5, '#8fb552', 3);
}

/** A tree from above: five rounds of leaves, each higher and lighter, with peaches between them. */
function tree(p, x, y, R) {
  const r = p.r, k = p.k, big = Math.sqrt(R / 130), fruit = [];
  for (let ring = 0; ring < 5; ring++) {
    const rr = R * [1, .83, .64, .44, .24][ring], n = Math.round([30, 26, 20, 14, 8][ring] * big), cx = x - ring * R * .04, cy = y - ring * R * .055, turn = r() * 6, color = ['#2b5839', '#3f7242', '#5b8c45', '#7ba650', '#a3c463'][ring], l = R * [.36, .34, .32, .29, .24][ring];
    p.cut(oval(cx, cy, rr * .80), k.blend(color, '#173430', .45), { lift: 13 - ring * 2, a: .55, edge: .2 });
    for (let i = 0; i < n; i++) { const a = turn + i / n * Math.PI * 2 + (r() - .5) * .22, d = rr - l * (.84 + r() * .22), lit = Math.max(0, -Math.cos(a) * .6 - Math.sin(a) * .8); leaf(p, cx + Math.cos(a) * d, cy + Math.sin(a) * d, l * (.86 + r() * .30), a + (r() - .5) * .55, k.blend(k.blend(color, '#eef09a', lit * .36), '#143438', (1 - lit) * .20), 5); }
    if (ring === 1 || ring === 2) for (let i = 0; i < (ring === 1 ? 6 : 3); i++) for (let tries = 0; tries < 12; tries++) { const a = r() * 6.3, d = rr * (.80 + r() * .16), q = [cx + Math.cos(a) * d, cy + Math.sin(a) * d]; if (fruit.some((o) => Math.hypot(o[0] - q[0], o[1] - q[1]) < R * .34)) continue; fruit.push(q); peach(p, ...q, R * .105 + r() * 2); break; }
  }
}
function basket(p, x, y, R, ball) {
  p.tint(oval(x + R * .42, y + R * .55, R * 1.12, R * 1.02), 'rgba(70,12,20,.35)'); p.cut(oval(x, y, R), '#c98a45', { lift: 8 }); p.cut(oval(x, y, R * .82), '#6a3c1e', { lift: 2 });
  for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2; p.line(`M${x + Math.cos(a) * R * .85} ${y + Math.sin(a) * R * .85}L${x + Math.cos(a + .1) * R * .98} ${y + Math.sin(a + .1) * R * .98}`, 3, 'rgba(90,44,20,.6)'); }
  for (const [a, d] of [[0, .5], [1.25, .52], [2.5, .5], [3.8, .52], [5, .5], [0, 0]]) peach(p, x + Math.cos(a) * R * d, y + Math.sin(a) * R * d, R * .29);
  if (ball) p.at(x + 2, y - 4, R / 44, () => { p.cut('M-40 0C-24 -27 24 -27 40 0C24 27 -24 27 -40 0Z', C.brown, { lift: 7, shade: [0, -20, 0, 20, 'rgba(255,190,130,.4)', 'rgba(40,10,20,.4)'] }); p.line('M-14 -2L14 -2M-9 -8L-9 4M0 -8L0 4M9 -8L9 4', 3, '#fff1d8'); p.line('M-25 -13Q-29 0 -25 13M25 -13Q29 0 25 13', 4, '#fff1d8'); }, -.5);
}

export function prepare(k) {
  const s = { streak: k.stat('shedeur_record_streak') }, go = walk(), n = s.streak.value, off = (x, y, far) => !Array.from({ length: 41 }, (_, j) => go(j / 40)).some(([a, b]) => Math.hypot(a - x, b - y) < far);

  /* the clay: ploughed along the rows, with a worn path where he ran */
  s.clay = sheet(k, 1240, 2080, (p, g) => {
    p.cut(box(-80, -80, 1240, 2080, 0), '#cf5a32', { lift: 0, fiber: 1, shade: [0, 0, 1080, 1920, 'rgba(255,196,120,.42)', 'rgba(255,150,90,.05)', 'rgba(120,20,40,.36)'] }); const r = p.r;
    for (let i = -8; i < 34; i++) { const x = i * 78 - 300; let d = ''; for (let y = -80; y <= 2000; y += 50) d += `${d ? 'L' : 'M'}${x + y * .36 + Math.sin(y * .011 + i) * 5} ${y}`; p.line(d, 17, 'rgba(120,26,24,.15)'); g.save(); g.translate(-6, -5); p.line(d, 5, 'rgba(255,206,150,.20)'); g.restore(); }
    let d = ''; for (let i = 0; i <= 60; i++) { const [x, y] = go(i / 60); d += `${d ? 'L' : 'M'}${x} ${y}`; } const road = `M-120 1440L${TRAIL[0][0]} ${TRAIL[0][1]}${d.slice(d.indexOf('L'))}L300 396`;
    g.save(); g.filter = 'blur(9px)'; p.line(road, 138, 'rgba(246,150,92,.62)'); p.line(road, 96, 'rgba(255,190,132,.50)'); g.restore();
    for (let i = 0; i < 420; i++) { const x = -80 + r() * 1240, y = -80 + r() * 2080, q = 1.6 + r() * r() * 7; p.tint(oval(x + 2, y + 2.5, q, q * .8), 'rgba(90,16,24,.35)'); p.tint(oval(x, y, q, q * .8), r() < .5 ? '#e88a56' : '#a83f26'); }
    for (let i = 0; i < 60; i++) { const x = -60 + r() * 1200, y = -60 + r() * 2020; if (!off(x, y, 96) || (x > 200 && x < 860 && y > 560 && y < 1150)) continue; for (let j = 0; j < 6; j++) leaf(p, x, y, 18 + r() * 14, -2.9 + j * .5, j % 2 ? '#8aa64e' : '#5d8641', 2); }
  }, { ox: 80, oy: 80, size: 1.1, seed: 51 });

  /* one print for every pass, pressed into the clay */
  s.steps = Array.from({ length: n }, (_, i) => { const [x, y, a] = go(.015 + i / (n - 1) * .80), m = i % 2 ? 1 : -1; return { x: x - Math.sin(a) * 20 * m, y: y + Math.cos(a) * 20 * m, a: a + Math.PI / 2 }; });
  s.print = sheet(k, 130, 130, (p, g) => { const d = paw(); g.save(); g.translate(2.8, 3.6); p.tint(d, 'rgba(255,222,172,.95)'); g.restore(); p.tint(d, '#80231d'); p.inside(d, () => { g.save(); g.filter = 'blur(6px)'; g.lineWidth = 13; g.strokeStyle = 'rgba(40,4,16,.8)'; g.translate(-3, -4); g.stroke(d); g.restore(); }); }, { ox: 65, oy: 60, size: 2, seed: 52 });

  /* the rows of trees. None stands on his path or on the number */
  const at = [[-30, 250, 168], [190, 70, 150], [500, 88, 150], [812, 92, 168], [1084, 318, 170], [-44, 640, 160], [62, 965, 150], [1130, 640, 112], [1100, 1330, 168], [790, 1452, 150], [500, 1570, 168], [180, 1660, 178], [870, 1790, 180], [-20, 1905, 150], [560, 1900, 150], [1130, 1640, 130]];
  s.shade = k.canvas(1240, 2080, (g) => { g.translate(80, 80); g.filter = 'blur(5px)'; for (const [x, y, R] of at) { g.fillStyle = 'rgba(86,12,30,.46)'; g.beginPath(); g.ellipse(x + R * .40, y + R * .58, R * 1.10, R * .94, .9, 0, 7); g.fill(); } }, 1);
  s.trees = [at.filter((_, i) => i % 2 === 0), at.filter((_, i) => i % 2)].map((list, i) => sheet(k, 1240, 2080, (p) => { for (const [x, y, R] of list) tree(p, x, y, R); }, { ox: 80, oy: 80, size: 1.1, seed: 60 + i }));

  /* what the pickers left */
  s.things = sheet(k, 1240, 2080, (p, g) => {
    basket(p, 196, 578, 52, false); basket(p, 152, 1148, 44, false); basket(p, 640, 1336, 48, true);
    p.at(946, 1268, .92, () => { g.save(); g.translate(22, 30); g.globalAlpha = .34; for (const x of [-24, 24]) p.line(`M${x} -120L${x * 1.5} 120`, 9, '#560c1e'); g.restore(); for (let i = 0; i < 7; i++) p.cut(box(-27 - i * 1.6, -96 + i * 32, 54 + i * 3.2, 9, 3), '#e2b673', { lift: 4 }); for (const x of [-24, 24]) p.cut(poly(x - 6, -122, x + 6, -122, x * 1.5 + 6, 122, x * 1.5 - 6, 122), '#f0cb8d', { lift: 6 }); }, 1.15);
    for (const [x, y] of [[270, 520], [290, 640], [118, 1226], [722, 1316], [560, 1398], [400, 1340], [990, 560]]) peach(p, x, y, 14);
  }, { ox: 80, oy: 80, size: 1.1, seed: 62 });

  s.dog = sheet(k, 280, 520, (p) => above(p), { ox: 140, oy: 260, size: 1.7, seed: 63 });
  s.cast = k.canvas(560, 300, (g) => { g.translate(290, 240); g.fillStyle = '#4e0a1e'; g.fill(gallop()); }, 1.2);

  /* branches right under the lens, out of focus */
  s.near = k.canvas(900, 900, (g) => {
    const r = k.rng(64), spray = (x0, y0, a0, far, blur, tones) => { g.filter = `blur(${blur}px)`; g.lineCap = 'round'; let x = x0, y = y0, a = a0; const pts = []; for (let i = 0; i < 12; i++) { pts.push([x, y, a]); const w = 26 - i * 1.9; g.strokeStyle = '#17121f'; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); a += (r() - .5) * .22; x += Math.cos(a) * far / 12; y += Math.sin(a) * far / 12; g.lineTo(x, y); g.stroke(); }
      pts.slice(1).forEach(([px, py, q], i) => { for (const m of [-1, 1, -1, 1]) { const l = (150 - i * 5) * (.7 + r() * .5); g.fillStyle = tones[r() * tones.length | 0]; g.save(); g.translate(px, py); g.rotate(q + m * (.5 + r() * .7)); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(l * .3, -l * .26, l * .72, -l * .22, l, 0); g.bezierCurveTo(l * .72, l * .22, l * .3, l * .26, 0, 0); g.fill(); g.restore(); } }); };
    spray(900, 820, -2.75, 640, 6, ['#0f2427', '#16302f', '#0c1a24', '#1d3b33']); spray(900, 560, -2.35, 360, 9, ['#0c1a24', '#122a2c']);
  }, 1);
  return s;
}

export function draw(k, t, s, t0) {
  const u = t - t0, d = Math.sin(u * .45) * 8, g = k.layer('orch-ground'), m = k.layer('orch-mid'), h = k.layer('orch-high'), [hx, hy, ha] = [352, 388, -3.0], Z = .80;
  lay(k, g, s.clay, -80 + d * .4, -80); for (const e of s.steps) { g.save(); g.translate(e.x + d * .4, e.y); g.rotate(e.a); g.drawImage(s.print, -65 * .88, -60 * .88, 130 * .88, 130 * .88); g.restore(); }
  g.drawImage(s.shade, -80 + d * .4, -80, 1240, 2080); lay(k, g, s.things, -80 + d * .5, -80);
  /* the number stands on the ground, as high as the trees */
  const x = 520 + d * .7; m.save(); m.shadowColor = 'rgba(86,12,30,.62)'; m.shadowBlur = 14 * k.scale; m.shadowOffsetX = 38 * k.scale; m.shadowOffsetY = 52 * k.scale; k.text(m, s.streak.show(), x, 996, { font: 'number', size: 530, align: 'center', color: C.cream, edge: '#e2aa62', edgeWidth: 9 }); m.restore();
  words(k, m, 'STRAIGHT COMPLETIONS', x, 1074, { size: 76, fit: 600, color: C.cream, edge: '#6a1c1a', edgeWidth: 8, lift: 7 }); words(k, m, 'A BROWNS RECORD', x, 1140, { size: 60, fit: 480, color: '#ffd27a', edge: '#6a1c1a', edgeWidth: 7, lift: 6 }); fiber(k, m, .6);
  h.save(); h.globalAlpha = .62; h.filter = k.blur(2); h.translate(hx + 62, hy + 146); h.rotate(-.04); h.scale(-1.02, 1.02); h.drawImage(s.cast, -290, -150, 560, 300); h.restore();
  h.save(); h.translate(hx, hy); h.rotate(ha + Math.PI / 2); lay(k, h, s.dog, -140 * Z, -260 * Z, { z: Z, lift: 9, a: .4 }); h.restore();
  const top = k.layer('orch-top'); s.trees.forEach((c, i) => lay(k, top, c, -80 + d * (1 + i * .25), -80, { lift: 10, a: .45 }));
  const lens = k.layer('orch-lens'); lens.drawImage(s.near, 250 - d * 4, 1130, 900, 900); lens.save(); lens.translate(250 - d * 3, 330); lens.rotate(Math.PI); lens.drawImage(s.near, -350 + 0, -190, 620, 620); lens.restore();
  const sun = k.pass(`vec4 pixel(vec2 p){ float q=dot(p-vec2(540.,900.),normalize(vec2(-.55,-.83)))/1100.; float c=smoothstep(.52,.74,fb(p*vec2(.0021,.0016)+vec2(t*.03,0.)))*.16; return vec4(vec3(1.,.86,.55)*max(q,0.)*.22,max(-q,0.)*.30+c); }`, {}, { to: 'orch-sun', size: .5 });
  return ['orch-ground', 'orch-mid', 'orch-high', 'orch-top', sun, 'orch-lens'];
}
export const finish = { glow: .08, from: .9, vignette: .22 };
