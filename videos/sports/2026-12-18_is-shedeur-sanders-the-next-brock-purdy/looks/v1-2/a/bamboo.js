/* The kung fu film. High up in a bamboo forest he stands on one leg on a bent stalk. The two he beat, a tiger and a falcon, fall away
   below him, and his footballs went straight through the bamboo: one for every touchdown. */
import { epic, fill, glow, grad, inside, line, oil, oval, poly, put, sprite } from './oil.js';
import { crane, limb } from './hero.js';

function stalk(g, r, x, top, bottom, w, tilt, [lit, main, dark, ring]) {
  const X = (y) => x + (bottom - y) * tilt; let y = bottom;
  while (y > top) { const y1 = Math.max(top, y - (w * 3.4 + 46) * (.85 + r() * .3)); fill(g, poly(X(y) - w / 2, y, X(y1) - w * .46, y1, X(y1) + w * .46, y1, X(y) + w / 2, y), grad(g, X(y) - w / 2, 0, X(y) + w / 2, 0, lit, [.16, lit], [.44, main], [1, dark])); line(g, `M${X(y1) - w * .52} ${y1}Q${X(y1)} ${y1 + w * .16} ${X(y1) + w * .52} ${y1}`, w * .13, ring); line(g, `M${X(y1) - w * .46} ${y1 - w * .13}Q${X(y1)} ${y1} ${X(y1) + w * .1} ${y1 - w * .05}`, w * .07, lit); y = y1; }
}
const leaf = (g, x, y, l, a, c) => { g.save(); g.translate(x, y); g.rotate(a); fill(g, `M0 0Q${l * .34} ${-l * .13} ${l} 0Q${l * .34} ${l * .11} 0 0Z`, c); g.restore(); };
const spray = (g, r, x, y, z, colors, n = 9) => { for (let i = 0; i < n; i++) leaf(g, x + (r() - .5) * 40 * z, y + (r() - .5) * 24 * z, (70 + r() * 60) * z, .2 + r() * 2.7, colors[Math.floor(r() * colors.length)]); };

/** Beaten: the tiger style, on his back in the air. 0, 0 is his belt. */
function tiger(g) {
  const A = '#f0a93c', B = '#a85a1c', body = new Path2D('M-14 -34C-50 -62 -96 -74 -122 -52C-128 -28 -110 -4 -84 12C-54 30 -18 34 6 26Z');
  limb(g, 4, 8, 78, 30, 27, 21, A, B); limb(g, 78, 30, 112, 92, 19, 12, A, B); fill(g, oval(118, 102, 17, 12, .9), '#2a140e'); limb(g, 0, -12, 64, -62, 28, 22, '#ffc05a', B); limb(g, 64, -62, 138, -84, 20, 13, '#ffc05a', B); fill(g, oval(150, -90, 18, 12, -.5), '#2a140e');
  limb(g, -98, -10, -120, 62, 18, 14, A, B); limb(g, -120, 62, -84, 112, 16, 18, A, B); limb(g, -84, 112, -76, 126, 8, 7, '#8a5436');
  fill(g, body, grad(g, -100, -60, -50, 40, '#ffc566', A, B)); fill(g, 'M-124 -44C-100 -30 -70 -20 -20 -22L-16 -2C-66 0 -104 -12 -122 -28Z', '#fff0d0');
  limb(g, -94, -50, -62, -122, 18, 14, '#ffc05a', B); limb(g, -62, -122, -6, -160, 16, 19, '#ffc05a', B); limb(g, -6, -160, 12, -172, 9, 7, '#8a5436');
  for (const [d, w] of [['M-50 -56L-38 -26', 8], ['M-74 8L-60 -16', 8], ['M-46 24L-38 2', 8], ['M22 -50L40 -20', 8], ['M44 -70L60 -38', 8], ['M92 -90L96 -62', 7], ['M112 -94L118 -68', 6], ['M28 2L22 30', 7], ['M56 10L50 42', 7], ['M74 58L104 46', 7], ['M-108 10L-134 22', 7], ['M-112 38L-136 46', 7], ['M-92 -84L-66 -76', 7], ['M-82 -108L-58 -98', 7], ['M-44 -154L-32 -126', 7], ['M-24 -166L-14 -138', 6]]) line(g, d, w, '#1c0d12');
  fill(g, 'M-20 -36L2 -34L10 28L-12 30Z', '#c22430'); line(g, 'M-4 26C6 60 30 70 26 108M-8 28C-12 56 4 84 -10 112', 9, '#c22430');
  g.save(); g.translate(-152, -50); g.rotate(-1.0); fill(g, oval(-20, -24, 12, 12), '#f0a93c'); fill(g, oval(22, -24, 12, 12), '#f0a93c'); fill(g, oval(0, 0, 33, 31), grad(g, -30, -20, 30, 20, '#ffc868', '#d07c28')); fill(g, oval(0, 12, 19, 14), '#fff0d0'); line(g, 'M0 -30L0 -14M-11 -28L-8 -16M11 -28L8 -16M-32 -4L-18 -2M-31 8L-20 7M32 -4L18 -2M31 8L20 7', 5, '#1c0d12'); line(g, 'M-15 -8L-6 0M-6 -8L-15 0M15 -8L6 0M6 -8L15 0', 3.6, '#1c0d12'); fill(g, 'M-5 5L5 5L0 11Z', '#7a2420'); line(g, 'M-8 17Q0 12 8 17', 3, '#1c0d12'); g.restore();
}
/** Beaten: the falcon style, with wings for sleeves. 0, 0 is his belt. */
function falcon(g) {
  const A = '#5b4a86', B = '#1f1738', R = '#d0293a', wing = (x, y, a, z, flip) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(flip ? -z : z, z); for (let i = 0; i < 8; i++) { g.save(); g.rotate(-.10 + i * .19); fill(g, `M0 -12C50 -20 ${150 - i * 9} -14 ${186 - i * 13} 4C${150 - i * 9} 16 50 14 0 12Z`, i % 2 ? grad(g, 0, 0, 180, 0, '#3a2c62', '#15102a') : grad(g, 0, 0, 180, 0, A, '#2a2048')); g.restore(); } fill(g, 'M-12 -18C30 -30 92 -24 120 -8C92 14 30 26 -10 22Z', grad(g, 0, 0, 110, 0, R, '#7a1428')); g.restore(); };
  limb(g, 4, 10, -44, 70, 25, 19, A, B); limb(g, -44, 70, -24, 134, 17, 11, A, B); fill(g, oval(-20, 146, 13, 17, .3), '#f2b440'); limb(g, 12, 8, 66, 62, 25, 19, A, B); limb(g, 66, 62, 122, 80, 17, 11, A, B); fill(g, oval(136, 86, 17, 12, .5), '#f2b440');
  wing(-18, -78, .74, 1, true); wing(48, -74, -.92, 1, false);
  fill(g, 'M-24 22C-34 -14 -42 -60 -26 -92C0 -108 44 -104 58 -82C58 -44 36 -8 30 24C12 34 -8 32 -24 22Z', grad(g, -34, -80, 50, 10, '#7a66ac', A, B)); fill(g, 'M-6 -98L14 -60L38 -96L26 -102L4 -104Z', '#fff0d0'); fill(g, 'M-28 6L34 6L34 24L-28 24Z', '#f2b440');
  g.save(); g.translate(16, -132); g.rotate(.42); fill(g, oval(0, 0, 31, 33), grad(g, -24, -24, 24, 24, '#f6ecd8', '#b8a890')); fill(g, 'M-31 -2C-34 -42 34 -42 31 -2C16 -16 -16 -16 -31 -2Z', '#2a2048'); fill(g, 'M8 -2C34 -6 44 12 30 28C28 16 18 14 8 14Z', '#f2b440'); line(g, 'M8 14C18 14 28 16 30 26', 3, '#8a4a14'); line(g, 'M-10 -5L0 3M0 -5L-10 3', 3.6, '#1c0d12'); g.restore();
}
/** A football on its way, nose to the left. */
export function ball(g, r = 30) { const z = r / 30; g.save(); g.scale(z, z); fill(g, 'M-48 0C-30 -30 30 -30 48 0C30 30 -30 30 -48 0Z', grad(g, -10, -26, 12, 26, '#e08a44', '#a24a1c', '#541f0c')); line(g, 'M-28 -18C-33 -6 -33 6 -28 18M28 -18C33 -6 33 6 28 18', 5, '#fff3da'); line(g, 'M-14 -9L14 -9M-9 -14L-9 -4M0 -14L0 -4M9 -14L9 -4', 3, '#fff3da'); g.restore(); }

const BEND = [[1080, 1640], [1050, 470], [600, 500], [60, 800]], on = (q) => { const u = 1 - q, b = [u * u * u, 3 * u * u * q, 3 * u * q * q, q * q * q]; return [0, 1].map((i) => BEND.reduce((v, p, j) => v + p[i] * b[j], 0)); };
export function prepare(k) {
  const s = { starts: k.stat('shedeur_last2_starts'), wins: k.stat('shedeur_last2_wins'), td: k.stat('shedeur_last2_td'), int: k.stat('shedeur_last2_int') };
  const plane = (w, h, paint) => k.canvas(w, h, paint, 1), r = k.rng(62);
  s.far = plane(1240, 1920, (g) => { for (let i = 0; i < 34; i++) { const w = 9 + r() * 15; stalk(g, r, r() * 1240, -10, 1930, w, (r() - .5) * .06, ['#f2ee9c', '#b4cc68', '#7fa552', '#6a9048']); } for (let i = 0; i < 46; i++) spray(g, r, r() * 1240, r() * 620, .8, ['#c9da78', '#9fc05c', '#86ad54'], 7); });
  s.mid = plane(1240, 1920, (g) => { for (const [x, w, a] of [[30, 34, .02], [150, 40, -.012], [262, 26, .03], [420, 30, .012], [560, 22, -.03], [700, 34, .02], [830, 28, -.02], [930, 42, .012], [1060, 32, -.02], [1170, 40, .02]]) stalk(g, r, x, -10, 1930, w, a, ['#f6f08a', '#7fae3c', '#1f5a3c', '#174a36']); for (let i = 0; i < 30; i++) { const x = r() * 1240, y = r() * r() * 520; spray(g, r, x, y, 1.15, ['#4f8f3a', '#7db547', '#2c6a3c', '#b9d45a'], 9); } });
  s.near = plane(1320, 1920, (g) => { for (const [x, w, a] of [[52, 92, .015], [1218, 108, -.02]]) stalk(g, r, x, -20, 1940, w, a, ['#4f8a4a', '#12403a', '#061c24', '#041418']); for (const [x, y, z] of [[110, 30, 3.4], [260, 60, 3.2], [420, 40, 3.0], [560, 20, 2.6], [90, 190, 2.6], [300, 170, 2.2], [450, 150, 2.0], [1120, 20, 2.8], [1250, 190, 2.4], [960, -30, 2.2], [760, -50, 1.9], [40, 1700, 2.8], [230, 1860, 2.8], [430, 1930, 2.5], [700, 1950, 2.5], [940, 1880, 2.7], [1160, 1760, 2.9], [1290, 1600, 2.4], [0, 1500, 2.2]]) spray(g, r, x, y, z, ['#0b2c2c', '#082028', '#174a3a', '#0e3832'], 11); });
  /* the stalk that carries him */
  s.bend = plane(1240, 1920, (g) => { g.translate(80, 0); const pts = Array.from({ length: 81 }, (_, i) => on(i / 80)), run = (w, c, dx = 0, dy = 0) => { for (let i = 0; i < 80; i++) line(g, `M${pts[i][0] + dx} ${pts[i][1] + dy}L${pts[i + 1][0] + dx} ${pts[i + 1][1] + dy}`, w * (1 - i / 105), c); }; run(42, '#123c34'); run(34, '#3f7d38', -2, -3); run(19, '#a3c84c', -5, -8); run(7, '#fbf6a8', -7, -13);
    for (let i = 5; i < 78; i += 7) { const [x, y] = pts[i], [a, b] = pts[i + 1], q = Math.atan2(b - y, a - x) + Math.PI / 2, w = 24 * (1 - i / 105); line(g, `M${x - Math.cos(q) * w} ${y - Math.sin(q) * w}L${x + Math.cos(q) * w} ${y + Math.sin(q) * w}`, 7, '#0f3a30'); } for (const q of [.80, .88, .95, 1]) { const [x, y] = on(q); spray(g, r, x, y + 10, 1.25, ['#5c9c3e', '#8fc24c', '#2c6a3c', '#d6e66a'], 10); } });
  const rims = [[-6, -8, '#fff6c0', 1, 1.6], [7, 8, '#123c44', .45, 5]];
  s.him = sprite(k, 360, 340, (g) => crane(g, 0), { size: 2.4, ox: 180, oy: 320, rims });
  s.tiger = sprite(k, 440, 400, tiger, { size: 1.8, ox: 220, oy: 200, rims }); s.falcon = sprite(k, 560, 480, falcon, { size: 1.8, ox: 280, oy: 260, rims: [[-6, -8, '#ffeeb0', .95, 1.8]] });
  s.ball = sprite(k, 120, 80, (g) => ball(g, 30), { size: 2.4, ox: 60, oy: 40, rims: [[-3, -5, '#fff2b8', .9, 1]] });
  return s;
}

const WOOD = `vec4 pixel(vec2 p){ vec2 q=p-vec2(560.,440.); float d=length(q*vec2(1.,.92)); vec3 c=mix(vec3(1.,.97,.70),vec3(.98,.86,.38),smoothstep(0.,300.,d)); c=mix(c,vec3(.50,.66,.24),smoothstep(200.,560.,d)); c=mix(c,vec3(.12,.38,.27),smoothstep(460.,900.,d)); c=mix(c,vec3(.03,.15,.17),smoothstep(800.,1400.,d));
  float f=fb(p*vec2(.006,.004)+3.); c*=.82+.36*f; c=mix(c,vec3(.16,.42,.38),smoothstep(1000.,1400.,p.y)*fb(p*vec2(.003,.008)+vec2(t*.05,0.))*.7); return vec4(c,1.); }`;
const SHAFTS = `vec4 pixel(vec2 p){ vec2 q=p-vec2(-60.,-420.); float a=atan(q.x,q.y), l=length(q), b=smoothstep(.46,.80,n(vec2(a*17.+t*.05,2.)))*.7+smoothstep(.5,.85,n(vec2(a*41.-t*.04,7.)))*.35; b*=smoothstep(2300.,500.,l)*smoothstep(1.35,.7,a); return vec4(vec3(1.,.93,.52)*b*much,0.); }`;

export function draw(k, t, s, t0) {
  const u = t - t0, d = Math.sin(u * .45), far = k.layer('bamboo-far'), mid = k.layer('bamboo-mid'), act = k.layer('bamboo-act'), near = k.layer('bamboo-near'), fine = k.layer('bamboo-fine');
  far.drawImage(s.far, -80 - d * 4, 0, 1240, 1920); k.mist(far, 560, 1350, '#23594c', .92); mid.drawImage(s.mid, -80 - d * 9, 0, 1240, 1920); k.mist(mid, 700, 1620, '#0c3034', .96);
  /* the passes: straight through the bamboo, one after the other */
  const balls = Array.from({ length: s.td.value }, (_, i) => [442 - i * 146, 466 + i * 62, -.40]);
  for (const [i, [x, y, a]] of balls.entries()) { act.save(); act.translate(x, y); act.rotate(a); const tail = 230; act.globalCompositeOperation = 'lighter'; fill(act, poly(30, -13, 30, 13, tail, 4, tail, -4), grad(act, 20, 0, tail, 0, 'rgba(255,214,110,.75)', 'rgba(255,214,110,0)')); act.restore();
    for (let j = 0; j < 12; j++) { const q = k.rng(i * 40 + j), w = q() * 6.28, l = 34 + q() * 52; line(act, `M${x + 34 + Math.cos(w) * 22} ${y - 8 + Math.sin(w) * 22}L${x + 34 + Math.cos(w) * l} ${y - 8 + Math.sin(w) * l}`, 6 - q() * 3, j % 2 ? '#f6f08a' : '#4a7a34'); } put(act, s.ball, x, y, 1.12, false, a - .1 + Math.sin(u * 9 + i) * .05); put(fine, s.ball, x, y, 1.12, false, a - .1 + Math.sin(u * 9 + i) * .05); }
  act.drawImage(s.bend, -80, Math.sin(u * 1.4) * 3, 1240, 1920);
  const [hx, hy] = on(.515), bob = Math.sin(u * 1.4) * 3; put(act, s.him, hx, hy - 16 + bob, 1.22); put(fine, s.him, hx, hy - 16 + bob, 1.22);
  const drop = u * 5; for (const [g, a] of [[act, 1], [fine, .7]]) { g.save(); g.globalAlpha = a; put(g, s.tiger, 258, 1204 + drop, 1.06, false, .12 + d * .03); put(g, s.falcon, 826, 1236 + drop, .96, false, .06 - d * .03); g.restore(); }
  const q = k.rng(8); for (let i = 0; i < 34; i++) { const x = (q() * 1180 + Math.sin(u + i) * 24) % 1140, y = (q() * 1900 + u * (40 + q() * 60)) % 1920; leaf(act, x, y, 22 + q() * 26, q() * 6 + u * (q() - .5) * 2, ['#f6ee88', '#c9dc5c', '#5c9c3e'][i % 3]); }
  near.drawImage(s.near, -120 - d * 22, 0, 1320, 1920);
  const type = k.layer('bamboo-type'), small = k.layer('bamboo-small'), gold = (h) => grad(type, 0, -h, 0, 0, '#fff6cc', [.45, '#ffd264'], [.64, '#f09a2c'], [1, '#ffd37a']);
  type.save(); type.scale(1, 1.06); k.text(type, k.say('{} WINS', s.wins), 516, 986 / 1.06, { font: 'number', size: k.fill(k.say('{} WINS', s.wins), 730), align: 'center', color: gold(250) }); type.restore();
  k.text(small, k.say('IN {} STARTS', s.starts), 516, 1082, { size: 100, align: 'center', color: '#fff1cf' });
  k.text(small, k.say('{} TOUCHDOWNS', s.td), 74, 244, { size: 118, fit: 430, color: '#ffc95a' }); k.text(small, k.say('{} INTERCEPTIONS', s.int), 74, 332, { size: 118, fit: 430, color: '#fff1cf' });
  return [oil(k, [k.pass(WOOD, {}, { to: 'bamboo wood', size: .5 }), far, k.pass(SHAFTS, { much: .40 }, { to: 'bamboo shafts', size: .5 }), mid, k.pass(SHAFTS, { much: .46 }, { to: 'bamboo shafts 2', size: .5 }), act, near], { fine, lean: 1.45, words: epic(k, 'bamboo-type', { to: [540, 420], deep: .085 }), notes: epic(k, 'bamboo-small', { to: [540, 420], deep: .03, near: '#5a1a14', far: '#1c1a14', cast: .7 }) })];
}
export const finish = { glow: .20, from: .86 };
