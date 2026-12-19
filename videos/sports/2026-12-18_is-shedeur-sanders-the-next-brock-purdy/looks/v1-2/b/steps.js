/* The premiere. The red carpet runs up the steps of a palace from side to side, with one guest on it for every player who was picked before
   him. He stands at the very bottom, in front, and all the cameras are on him. */
import { C, INK, block, box, burst, fill, grad, group, hatch, inside, limb, line, oval, page, poly, put, shape, sprite, way, zap } from './ink.js';
import { shrug } from './hero.js';
const VX = 716, VY = 318, DEEP = 704;
/** A spot on the steps: a is how far to the side, z how near (1 is the lowest row). */
const spot = (a, z) => [VX + a * z, VY + DEEP * z];
const ROWS = 11, SHRINK = .874, LEFT = -296, RIGHT = 318;

function gent(g, coat, hair, skin) {
  group(g, [[limb(-12, -122, -15, -8, 14, 10), INK], [limb(12, -122, 16, -8, 14, 10), INK]], 2); group(g, [[limb(-35, -188, -42, -112, 12, 9), coat], [limb(35, -188, 42, -112, 12, 9), coat]], 3);
  shape(g, 'M-41 -190C-33 -207 -14 -209 0 -209C14 -209 33 -207 41 -190C43 -160 34 -140 35 -102L-35 -102C-34 -140 -43 -160 -41 -190Z', coat, { w: 5, lines: [[-44, -210, 44, 110], { gap: 9, w: 2.4, a: -.9, fade: [-40, 0, -6, 0] }] }); line(g, 'M0 -204L0 -104', 3); shape(g, oval(0, -232, 18, 22), skin, { w: 5 }); fill(g, 'M-19 -230C-22 -260 22 -260 19 -230C16 -218 -16 -218 -19 -230Z', hair);
}
function lady(g, gown, hair, skin) {
  shape(g, 'M-20 -190C-24 -160 -14 -146 -18 -130C-34 -84 -46 -30 -66 0C-30 9 34 9 68 0C46 -30 34 -84 18 -130C14 -146 24 -160 20 -190Z', gown, { w: 5, lines: [[-70, -150, 70, 160], { gap: 11, w: 2.4, a: 1.9, fade: [-60, 0, 0, 0] }] }); line(g, 'M6 -120C12 -80 20 -40 30 -6', 2.6);
  group(g, [[limb(-24, -188, -34, -142, 8, 6), skin], [limb(-34, -142, -25, -106, 6, 5), skin], [limb(24, -188, 34, -142, 8, 6), skin], [limb(34, -142, 25, -106, 6, 5), skin]], 3); shape(g, 'M-28 -192C-20 -204 20 -204 28 -192C24 -170 10 -156 0 -150C-10 -156 -24 -170 -28 -192Z', skin, { w: 4 }); fill(g, 'M-7 -216L7 -216L8 -198L-8 -198Z', skin); shape(g, oval(0, -252, 12, 11), hair, { w: 4 }); shape(g, oval(0, -230, 18, 20), hair, { w: 4 });
}
/** A photographer from behind. */
function snapper(g, cap) {
  const D = '#33265c', E = '#453578', L = '#8f7cc8';
  for (const m of [-1, 1]) group(g, [[limb(m * 100, -162, m * 134, -236, 28, 22), D], [limb(m * 134, -236, m * 70, -306, 20, 15), D]], 2.4, L);
  shape(g, 'M-146 320L-146 20C-146 -118 -118 -182 -64 -204C-30 -216 30 -216 64 -204C118 -182 146 -118 146 20L146 320Z', D, { w: 4, ink: L, lines: [[-150, -220, 190, 250], { gap: 13, w: 2.6, a: -.9, c: '#6a58a4', fade: [-130, 0, 30, 0] }] }); line(g, 'M66 -202C40 -150 22 -80 18 20', 12, INK); line(g, 'M74 -198C48 -148 30 -80 26 20', 2.6, L);
  shape(g, box(-58, -334, 116, 62, 8), INK, { w: 4, ink: L }); shape(g, poly(-36, -356, 36, -356, 46, -398, -46, -398), INK, { w: 4, ink: L }); line(g, 'M0 -354L0 -334', 10, L); shape(g, oval(0, -254, 46, 56), E, { w: 4, ink: L }); if (cap) { shape(g, 'M-48 -258C-52 -326 52 -326 48 -258C26 -248 -26 -248 -48 -258Z', C.teal, { w: 4, ink: INK }); line(g, 'M-20 -262C-12 -274 12 -274 20 -262', 4); } else shape(g, 'M-49 -246C-58 -330 58 -330 49 -246C38 -216 -38 -216 -49 -246Z', '#1b1330', { w: 4, ink: L });
}

export function prepare(k) {
  const pick = k.stat('shedeur_draft_pick'), ahead = pick.value - 1, r = k.rng(77), s = { pick };
  const GOWNS = [C.teal, C.mustard, C.white, C.violet, '#f08ab0', C.lime, C.aqua], COATS = ['#4a3a80', '#5a4a96', C.white, '#3a2a63', '#2f6a8a'], HAIR = [INK, '#7a3a1c', '#e8b04a', '#3a1c18', '#b85a2a'], SKIN = ['#b9744a', '#f2c096', '#7a4a30', '#dfa070'];
  s.cast = Array.from({ length: 14 }, (_, i) => sprite(k, 150, 290, (g) => (i % 2 ? lady(g, GOWNS[(i >> 1) % 7], HAIR[(i * 3) % 5], SKIN[i % 4]) : gent(g, COATS[(i >> 1) % 5], HAIR[(i * 3) % 5], SKIN[(i + 1) % 4])), { size: 1.4, ox: 75, oy: 276 }));
  /* the way up: from side to side, and a little higher with every turn */
  const at = (q) => { const n = Math.floor(q), f = q - n, e = k.clamp((f - .86) / .14, 0, 1), z = SHRINK ** (n + e * e * (3 - 2 * e)), u = Math.min(1, f / .93), a = n % 2 ? k.mix(RIGHT, LEFT, u) : k.mix(LEFT, RIGHT, u); return [...spot(a, z), z]; };
  const N = 3000, pts = Array.from({ length: N + 1 }, (_, i) => at(i / N * (ROWS - .02))), run = [0]; for (let i = 1; i <= N; i++) run.push(run[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]) / pts[i][2]);
  s.line = []; for (let n = 0, i = 0; n < ahead; n++) { const d = run[N] * (n + .4) / ahead; while (run[i] < d) i++; const b = s.line[n - 1]?.[4], c = s.line[n - 2]?.[4], odd = n > 1 && b % 2 === c % 2 ? 1 - b % 2 : Math.floor(r() * 2); s.line.push([...pts[i], r() < .5, (((b >> 1) + 1 + Math.floor(r() * 5)) || 0) % 7 * 2 + odd, r()]); }

  s.town = k.canvas(1240, 760, (g) => { g.translate(80, 0); const q = k.rng(12);
    for (const [c, low, high, base] of [['#c9b6ea', 110, 190, 640], ['#a48fd6', 50, 130, 640]]) for (let x = -80; x < 1160;) { const w = 44 + q() * 70, h = low + q() * high, y = base - h; shape(g, poly(x, 760, x, y, x + w, y, x + w, 760), c, { w: 2.6, lines: [[x, y, w * .4, h], { gap: 8, w: 1.6, a: -.9, c: '#7a62b4' }] }); for (let a = y + 16; a < base; a += 20) for (let b = x + w * .46; b < x + w - 9; b += 13) if (q() < .62) fill(g, box(b, a, 6, 10), q() < .4 ? C.mustard : '#f4ecff'); if (q() < .35) line(g, `M${x + w / 2} ${y}L${x + w / 2} ${y - 40}`, 2.6); x += w + q() * 6; }
    /* the palace at the top of the steps */
    const X = VX, T = (w, y0, y1, c, o) => shape(g, poly(X - w, y1, X - w, y0, X + w, y0, X + w, y1), c, o); const side = (w, y0, h) => ({ w: 3, lines: [[X - w, y0, w * .7, h], { gap: 7, w: 1.6, a: -.9, fade: [X - w, 0, X - w * .3, 0] }] });
    line(g, `M${X} 236L${X} 290`, 3.4); shape(g, `M${X} 238L${X + 44} 248L${X} 262Z`, C.orange, { w: 2.6 }); shape(g, `M${X - 46} 330C${X - 46} 276 ${X + 46} 276 ${X + 46} 330Z`, C.teal, side(46, 280, 50)); line(g, `M${X - 18} 328C${X - 18} 300 ${X - 8} 288 ${X} 284M${X + 18} 328C${X + 18} 300 ${X + 8} 288 ${X} 284`, 2);
    T(64, 328, 360, C.cream, side(64, 328, 32)); T(118, 358, 404, C.sand, side(118, 358, 46)); T(166, 402, 508, C.cream, side(166, 402, 106)); for (const m of [-1, 1]) { shape(g, `M${X + m * 142 - 24} 404C${X + m * 142 - 24} 374 ${X + m * 142 + 24} 374 ${X + m * 142 + 24} 404Z`, C.teal, { w: 2.6 }); line(g, `M${X + m * 142} 380L${X + m * 142} 356`, 2.6); }
    for (let i = 0; i < 8; i++) { const x = X - 150 + i * 42.8; if (Math.abs(x - X) < 30) continue; shape(g, box(x - 7, 420, 14, 88), C.white, { w: 2.4 }); line(g, `M${x - 9} 420L${x + 9} 420`, 4); } shape(g, `M${X - 28} 510L${X - 28} 450C${X - 28} 420 ${X + 28} 420 ${X + 28} 450L${X + 28} 510Z`, C.mustard, { w: 3 }); for (let i = 0; i < 9; i++) shape(g, oval(X - 100 + i * 25, 381, 5), C.mustard, { w: 1.6 }); }, 1.3);

  s.steps = k.canvas(1240, 1920, (g) => { g.translate(80, 0); const L = -660, R = 470, q = k.rng(3);
    /* the slope beside the steps, with round trees */
    shape(g, way([[-90, 1920], [-90, 700], [180, 640], [420, 560], [560, 500], [VX + 80, 486], [900, 520], [1170, 600], [1170, 1920]]), C.lime, { w: 4, dark: [poly(-90, 760, 380, 600, 560, 520, 400, 1400, -90, 1400), '#9cc84a'] });
    for (const [x, y, z] of [[486, 560, .42], [438, 590, .5], [380, 626, .62], [312, 664, .78], [228, 712, .96], [112, 762, 1.2], [930, 552, .44], [978, 586, .54], [1034, 630, .7], [1096, 690, .92]]) { line(g, `M${x} ${y}L${x} ${y - 50 * z}`, 9 * z); shape(g, oval(x, y - 92 * z, 52 * z, 56 * z), C.leaf, { w: 3.6 * z + .6, lines: [[x - 60 * z, y - 150 * z, 80 * z, 120 * z], { gap: 9 * z + 2, w: 2, a: -.8, fade: [x - 40 * z, 0, x + 10 * z, 0] }] }); }
    /* the steps */
    const A = spot(L, .262), B = spot(R, .262), D = spot(R, 2.2), E = spot(L, 2.2), all = way([A, B, D, E]); shape(g, all, C.cream, { w: 4 }); inside(g, all, () => { for (let z = .262; z < 2.2; z *= 1.034) { const y = VY + DEEP * z, h = DEEP * z * .034; fill(g, poly(-100, y, 1200, y, 1200, y + h * .46, -100, y + h * .46), '#ead2a8'); line(g, `M-100 ${y}L1200 ${y}`, .8 + z * 1.3, '#8a6f78'); } hatch(g, poly(...A, ...spot(L * .62, .262), ...spot(L * .62, 2.2), ...E), [-100, 480, 700, 1500], { gap: 17, w: 2, a: -.9, c: '#b79a94' }); });
    /* the carpet */
    const W = 46, up = [], down = []; for (let i = 0; i <= N; i += 6) { const [x, y, z] = pts[i]; up.push([x, y - W * .40 * z]); down.push([x, y + W * .55 * z]); } for (let n = ROWS - 1; n >= 0; n--) { const part = Array.from({ length: 121 }, (_, i) => at(n + i / 121)), z = part[0][2], band = way([...part.map(([x, y, e]) => [x - 26 * e * (n % 2 ? -1 : 1) * 0, y - 24 * e]), ...part.reverse().map(([x, y, e]) => [x, y + 20 * e])]); band.closePath(); shape(g, band, C.coral, { w: 1.4 + 2.6 * z }); inside(g, band, () => { for (let e = .26; e < 1.3; e *= 1.034) line(g, `M-100 ${VY + DEEP * e}L1200 ${VY + DEEP * e}`, 1 + e, '#b8283c'); }); }
    const [x0, y0] = pts[0]; const lead = `M${x0 + 4} ${y0 - 24}C${x0 - 120} ${y0 - 22} 190 1080 110 1360L450 1360C470 1200 410 1066 ${x0 + 4} ${y0 + 20}`; shape(g, lead, C.coral, { w: 4 }); hatch(g, `${lead}Z`, [100, 980, 330, 380], { gap: 11, w: 2, a: -.9, c: '#b8283c', fade: [120, 0, 330, 0] });
    for (const m of [L, R]) for (let z = .27; z < 1.5; z *= 1.155) { const [x, y] = spot(m, z); shape(g, box(x - 11 * z, y - 92 * z, 22 * z, 96 * z), C.white, { w: 1 + 2.4 * z }); shape(g, oval(x, y - 112 * z, 22 * z), C.mustard, { w: 1 + 2.4 * z }); } }, 1.3);
  s.floor = k.canvas(1240, 700, (g) => { g.translate(80, -1230); fill(g, poly(-90, 1290, 1170, 1290, 1170, 1930, -90, 1930), '#cbb8ee'); line(g, 'M-90 1290L1170 1290', 4); for (let i = -14; i < 26; i++) line(g, `M${540 + (i * 100 - 540) * .9} 1290L${540 + (i * 100 - 540) * 2.3} 1930`, 2, '#8f7cc8'); for (let j = 0, y = 1290; y < 1930; j++, y += 26 + j * 13) line(g, `M-90 ${y}L1170 ${y}`, 2, '#8f7cc8'); }, 1.2);
  s.him = sprite(k, 330, 320, shrug, { size: 4.4, ox: 150, oy: 300 }); s.men = [true, false].map((c) => sprite(k, 380, 720, (g) => snapper(g, c), { size: 1.5, ox: 190, oy: 420 }));
  s.paddle = sprite(k, 340, 300, (g) => { shape(g, box(-9, -60, 18, 130, 7), C.sand, { w: 4 }); shape(g, box(-124, -240, 248, 184, 26), C.mustard, { w: 6, lines: [[-124, -240, 120, 184], { gap: 11, w: 2, a: -.9, c: '#c98a1c', fade: [-122, 0, -50, 0] }] }); line(g, box(-112, -228, 224, 160, 18), 3); }, { size: 2, ox: 170, oy: 270 });
  s.plane = sprite(k, 260, 160, (g) => { shape(g, 'M-96 -10C-80 -34 -20 -38 40 -32C76 -28 96 -14 98 0C90 16 30 22 -20 18C-60 14 -92 4 -96 -10Z', C.coral, { w: 4, lines: [[-96, -4, 190, 30], { gap: 7, w: 1.8, a: -.9 }] }); shape(g, 'M66 -26L112 -62L120 -58L100 -10Z', C.mustard, { w: 4 }); shape(g, 'M-34 -62L46 -62L52 -52L-40 -52Z', C.mustard, { w: 4 }); line(g, 'M-24 -52L-18 -30M34 -52L28 -32', 4); shape(g, 'M-44 2L48 2L54 14L-50 14Z', C.mustard, { w: 4 }); shape(g, oval(4, -38, 13, 12), C.orange, { w: 3.4 }); line(g, 'M-10 16L-16 40M18 16L22 40', 4); shape(g, oval(-18, 44, 11), INK); shape(g, oval(24, 44, 11), INK); line(g, 'M-100 -46L-100 26', 5, '#8f7cc8'); }, { size: 2, ox: 130, oy: 90 });
  return s;
}

const SKY = `vec4 pixel(vec2 p){ float y=p.y/620.; vec3 c=mix(vec3(.23,.62,.70),vec3(.62,.87,.84),smoothstep(0.,.55,y)); c=mix(c,vec3(1.,.83,.62),smoothstep(.42,1.,y)); return vec4(c,1.); }`;
export function draw(k, t, s, t0) {
  const u = t - t0, d = Math.sin(u * .4), back = k.layer('steps-back'), mid = k.layer('steps-mid'), front = k.layer('steps-front'), r = k.rng(21);
  /* the searchlights, and clouds that they light */
  for (const [x, a, w] of [[560, -.62, 60], [640, -.24, 46], [800, .20, 50], [880, .56, 64]]) { const q = a + Math.sin(u * .6 + x) * .03, X = x + Math.sin(q) * 900, Y = 470 - Math.cos(q) * 900, e = poly(x - 6, 470, X - w * 1.6, Y, X + w * 1.6, Y, x + 6, 470); fill(back, e, 'rgba(255,250,214,.62)'); line(back, `M${x - 6} 470L${X - w * 1.6} ${Y}M${x + 6} 470L${X + w * 1.6} ${Y}`, 2, '#7fa8b0'); }
  for (const [x, y, z] of [[90, 372, 1], [1010, 356, .9], [330, 96, .8], [900, 80, .9]]) { const X = x + u * 5; shape(back, `M${X - 110 * z} ${y}C${X - 120 * z} ${y - 34 * z} ${X - 70 * z} ${y - 44 * z} ${X - 56 * z} ${y - 34 * z}C${X - 40 * z} ${y - 74 * z} ${X + 20 * z} ${y - 70 * z} ${X + 30 * z} ${y - 40 * z}C${X + 60 * z} ${y - 60 * z} ${X + 110 * z} ${y - 40 * z} ${X + 104 * z} ${y}Z`, C.white, { w: 3, lines: [[X - 110 * z, y - 26 * z, 214 * z, 26 * z], { gap: 8, w: 1.6, a: 0, c: '#8fb8c0' }] }); }
  back.drawImage(s.town, -80 - d * 3, 0, s.town.w, s.town.h); mid.drawImage(s.steps, -80 - d * 6, 0, 1240, 1920);
  for (const [x, y, z, flip, who, q] of [...s.line].reverse()) put(mid, s.cast[who], x - d * 6, y + 4 * z + Math.sin(u * 2 + q * 9) * z * 1.4, z * 128 / 262, flip);
  /* the plane with the question */
  const px = 812 + u * 8, py = 214 + Math.sin(u * 1.6) * 5, wave = (x) => Math.sin(x * .011 - u * 3) * 7, top = [], low = []; for (let x = 60; x <= 690; x += 15) { top.push([x, py - 44 + wave(x)]); low.unshift([x, py + 44 + wave(x)]); } line(front, `M690 ${py - 40 + wave(690)}L${px - 84} ${py - 10}L690 ${py + 40 + wave(690)}`, 3); const flag = way([...top, ...low, [94, py + wave(60)]]); flag.closePath(); shape(front, flag, C.white, { w: 4 }); put(front, s.plane, px + 14, py, .84, true);
  /* him, with the cameras all around */
  front.drawImage(s.floor, -80 - d * 12, 1230, 1240, 700); const him = [380 - d * 12, 1292], z = 2.3, hand = [him[0] - 96 * z, him[1] - 222 * z], tip = .07 + Math.sin(u * 1.8) * .015, crew = [[1046, 1600, .70, 1], [44, 1800, .84, 0], [318, 1985, .94, 1], [664, 2000, .94, 0], [968, 1965, 1.02, 1]].map(([x, y, m, who]) => [x - d * 26, y, m, who, who || k.rng(x + Math.floor(u * 5))() < .6, x + Math.floor(u * 5)]); for (const [X, y, m, , on] of crew) if (on) fill(front, oval(X, y - 378 * m, 150 * m), 'rgba(255,252,226,.6)'); zap(front, k.rng(6), him[0] - 210, him[1] - 150, 130, 320, 22, u); put(front, s.paddle, ...hand, .92, false, tip); put(front, s.him, him[0], him[1], z);
  const near = k.layer('steps-near'); for (const [X, y, m, who, on, seed] of crew) { put(near, s.men[who], X, y, m); if (on) burst(near, k.rng(seed), X, y - 380 * m, 82 * m, '#fffbe2', 3.4); }
  const type = k.layer('steps-type'), small = k.layer('steps-small'); type.save(); type.scale(1, 1.46); k.text(type, 'SHEDEUR', 500, 1336 / 1.46, { font: 'number', size: k.fill('SHEDEUR', 850), align: 'center', color: C.orange }); type.restore();
  k.text(small, 'IS HE THE NEXT PURDY?', 384, py + 22 + wave(380), { size: 72, fit: 540, align: 'center', color: INK });
  small.save(); small.translate(...hand); small.rotate(tip); k.text(small, k.say('{}TH', s.pick), 0, -142, { font: 'number', size: 80, fit: 190, align: 'center', color: INK }); k.text(small, 'PICK', 0, -76, { size: 58, align: 'center', color: INK }); small.restore();
  return [page(k, [k.pass(SKY, {}, { to: 'steps sky', size: .5 }), back, mid, front, block(k, 'steps-type', { run: [22, -26] }), near, small])];
}
