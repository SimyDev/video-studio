/* 5. The adventure film. He holds his torch up in an old tomb, and finds out that this has happened before: two quarterbacks are painted on the wall. */
import { fill, glow, grad, line, oval, poly, put, sprite, streak } from './oil.js';
import { GOLD, SILVER, ball, helmet, limb, man } from './hero.js';

/** A quarterback the way they painted kings: flat, from the side, with an outline. Facing right. */
function king(g, main, deep, h) {
  const skin = ['#b5703c', '#8a4a24'], cloth = ['#f6e8c4', '#d8bf8c'];
  limb(g, -10, -112, -46, -56, 17, 13, ...skin); limb(g, -46, -56, -62, -6, 12, 9, ...skin); fill(g, 'M-70 -12L-34 -8L-32 2L-72 2Z', skin[1]); limb(g, 12, -112, 40, -58, 17, 13, ...skin); limb(g, 40, -58, 42, -6, 12, 9, ...skin); fill(g, 'M32 -12L72 -8L76 2L30 2Z', skin[1]);
  limb(g, 26, -188, 78, -176, 11, 9, ...skin); limb(g, 78, -176, 116, -196, 9, 7, ...skin);
  fill(g, 'M-42 -204C-20 -214 22 -214 42 -204L26 -120L-26 -120Z', skin[0]); fill(g, 'M-30 -128L30 -128L52 -58L-18 -50Z', cloth[0]); for (let i = 0; i < 5; i++) line(g, `M${-18 + i * 10} -124L${-8 + i * 13} -56`, 3, cloth[1]); fill(g, 'M-32 -134L32 -134L33 -120L-33 -120Z', main); fill(g, 'M2 -120L18 -120L26 -52L10 -50Z', main);
  fill(g, 'M-44 -206C-20 -196 20 -196 44 -206C42 -176 24 -164 0 -162C-24 -164 -42 -176 -44 -206Z', main); line(g, 'M-38 -196C-20 -178 20 -178 38 -196', 5, '#f2c860'); line(g, 'M-30 -186C-14 -170 14 -170 30 -186', 4, deep);
  limb(g, -34, -196, -74, -232, 11, 9, ...skin); limb(g, -74, -232, -58, -276, 9, 7, ...skin); g.save(); g.translate(-50, -296); g.rotate(-.5); g.scale(.95, .95); ball(g, 26); g.restore();
  helmet(g, 4, -240, 30, 0, '#8a4a24', h);
}
/** A sign for the bands: a ball, a goal post, an eye, a bird, waves, a whistle. */
const sign = (g, n, x, y, z, c) => { g.save(); g.translate(x, y); g.scale(z, z); const L = (d, w = 6) => line(g, d, w, c); [() => { fill(g, 'M-24 0C-14 -16 14 -16 24 0C14 16 -14 16 -24 0Z', c); L('M-8 0L8 0', 3); }, () => L('M0 24L0 4M-18 4L18 4M-18 4L-18 -24M18 4L18 -24'), () => { L('M-24 0C-12 -16 12 -16 24 0C12 12 -12 12 -24 0ZM-4 10L-10 26'); fill(g, oval(0, -2, 7, 7), c); }, () => { fill(g, 'M-20 10C-18 -14 4 -18 10 -22L24 -16L12 -10C14 4 2 14 -20 10Z', c); L('M-4 12L-4 24M4 12L4 24', 4); }, () => L('M-24 -8L-12 4L0 -8L12 4L24 -8M-24 8L-12 20L0 8L12 20L24 8', 5), () => { fill(g, oval(-4, 4, 14, 14), c); fill(g, poly(0, -10, 24, -10, 24, 0, 0, 0), c); }][n % 6](); g.restore(); };

export function prepare(k) {
  const s = {}, r = k.rng(1300);
  s.wall = k.canvas(1240, 1920, (g) => { g.translate(80, 0); fill(g, poly(-80, 0, 1160, 0, 1160, 1920, -80, 1920), grad(g, 0, 0, 0, 1400, '#c9904a', '#e0ac62', '#b87a3c'));
    for (let y = 0, j = 0; y < 1300; y += 108, j++) for (let x = -80 - (j % 2) * 90; x < 1160; x += 190) { fill(g, poly(x + 3, y + 3, x + 187, y + 3, x + 187, y + 105, x + 3, y + 105), ['#d8a258', '#c98f48', '#e6b46c', '#be8440'][Math.floor(r() * 4)]); line(g, `M${x} ${y + 106}L${x + 190} ${y + 106}`, 5, '#7a4a22'); line(g, `M${x + 188} ${y}L${x + 188} ${y + 106}`, 5, '#7a4a22'); }
    const band = (y, h, c, n) => { fill(g, poly(-80, y, 1160, y, 1160, y + h, -80, y + h), c); for (const e of [y, y + h]) line(g, `M-80 ${e}L1160 ${e}`, 9, '#a83820'); for (let i = 0; i < 18; i++) sign(g, (i * 5 + n) % 6, -40 + i * 70, y + h / 2, h / 78, ['#1f4a6a', '#a83820', '#3a2414', '#1f6a5a'][(i + n) % 4]); };
    fill(g, poly(-80, 540, 1160, 540, 1160, 1128, -80, 1128), 'rgba(246,220,160,.62)'); band(536, 62, '#f2d698', 0); band(1128, 78, '#f2d698', 2);
    /* the sun between them, which is a ball */
    const X = 540, Y = 812; for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; fill(g, poly(X + Math.cos(a - .05) * 96, Y + Math.sin(a - .05) * 96, X + Math.cos(a) * (i % 2 ? 150 : 182), Y + Math.sin(a) * (i % 2 ? 150 : 182), X + Math.cos(a + .05) * 96, Y + Math.sin(a + .05) * 96), i % 2 ? '#a83820' : '#e8a030'); } fill(g, oval(X, Y, 92, 92), '#f2c860'); g.save(); g.translate(X, Y); g.rotate(-.5); ball(g, 40); g.restore(); line(g, oval(X, Y, 92, 92), 8, '#a83820');
    g.save(); g.translate(214, 1112); g.scale(1.74, 1.74); king(g, '#1f3a78', '#0e1c42', SILVER); g.restore(); g.save(); g.translate(866, 1112); g.scale(-1.74, 1.74); king(g, '#b8241f', '#5a0e10', GOLD); g.restore();
    /* what time did to it */
    for (let i = 0; i < 60; i++) { const x = r() * 1200 - 60, y = 60 + r() * 1150, w = 10 + r() * 44; fill(g, poly(x, y, x + w, y - w * .3, x + w * 1.2, y + w * .4, x + w * .3, y + w * .7), i % 3 ? 'rgba(122,74,34,.35)' : 'rgba(250,224,170,.4)'); }
    fill(g, poly(-80, 1206, 1160, 1206, 1160, 1920, -80, 1920), grad(g, 0, 1206, 0, 1500, '#6a3c1e', '#a8682e', '#5a3018')); for (let i = 0; i < 150; i++) { const x = r() * 1240 - 80, y = 1220 + r() * 640, w = 40 + r() * 130; const bow = 5 + r() * 5; streak(g, x, y, w * 1.2, 7, i % 2 ? 'rgba(240,180,100,.4)' : 'rgba(50,24,14,.4)', bow); } });
  s.near = k.canvas(1320, 1920, (g) => { g.translate(120, 0); for (const [x, w, m] of [[-120, 190, 1], [1010, 190, -1]]) { fill(g, poly(x, 0, x + w, 0, x + w, 1920, x, 1920), grad(g, m > 0 ? x : x + w, 0, m > 0 ? x + w : x, 0, '#0c0608', '#24120c', [.8, '#4a2614'], [1, '#e08a3a'])); for (let y = 120; y < 1900; y += 170) { line(g, `M${x} ${y}L${x + w} ${y}`, 12, '#0c0608'); for (let i = 0; i < 3; i++) sign(g, (i + y) % 6, x + 40 + i * 58, y + 85, .9, '#6a3418'); } } });
  s.him = sprite(k, 300, 420, (g) => { man(g, { behind: true, arms: [[[-58, -164], [-62, -112]], [[62, -216], [70, -286]]], legs: [[[-22, -60], [-28, 0]], [[22, -60], [30, 0]]] }, { coat: ['#c08a4a', '#5a3418'], leg: ['#8a6a3c', '#4a3018'], belt: '#3a1a0c' }); line(g, 'M-30 -198L34 -112', 9, '#3a1a0c'); fill(g, poly(22, -116, 56, -116, 58, -76, 22, -76), '#5a2c14'); line(g, 'M70 -270L74 -340', 13, '#4a2412'); }, { size: 2.2, ox: 130, oy: 400, rims: [[6, -7, '#ffe09a', 1, 2], [-7, -3, '#ff9a3c', .8, 2]] });
  return s;
}

const DARK = `vec4 pixel(vec2 p){ float d=length((p-src)*vec2(1.,.94)), w=fb(vec2(atan(p.y-src.y,p.x-src.x)*2.2,t*1.6))*.12, a=smoothstep(reach*.30,reach,d*(1.+w)); a=mix(a,1.,smoothstep(1.,0.,open)*.8); vec3 c=vec3(.045,.016,.030); vec4 o=vec4(c*a*.96,a*.96); o.rgb+=vec3(1.,.48,.14)*exp(-d/(reach*.32))*.20*open; return o; }`;

export function draw(c, s) {
  const { k, t, u, cue, cam } = c, back = c.L('back'), mid = c.L('mid'), near = c.L('near'), fine = c.L('fine');
  cam.cy = 820; cam.z = 1 + .03 * k.ease(t, c.start - .3, c.end + .4); const open = k.out(t, cue.seen - .22, .7), lift = k.out(t, cue.seen - .25, .6), hx = 540, hy = 1372, fx = hx + 88, fy = hy - 410 - 24 * lift, flick = 1 + .05 * Math.sin(t * 17) + .04 * Math.sin(t * 29 + 1);
  c.view(back, 1, (g) => g.drawImage(s.wall, -80, 0, 1240, 1920));
  for (const [g, all] of [[mid, true], [fine, false]]) c.view(g, 1.25, () => { if (all) glow(g, fx, fy, 420 * flick, '255,160,60', .6); put(g, s.him, hx, hy + 10 - 10 * lift, 1.18);
    if (all) { /* the flame */ for (const [w, h, col] of [[44, 120, '#f0641c'], [31, 92, '#ffb030'], [17, 60, '#fff2b0']]) { const q = Math.sin(t * 14 + w) * 12; fill(g, `M${fx - w} ${fy + 6}C${fx - w * 1.2} ${fy - h * .4} ${fx - 8 + q * .4} ${fy - h * .6} ${fx + q} ${fy - h * flick}C${fx + 12} ${fy - h * .5} ${fx + w * 1.2} ${fy - h * .4} ${fx + w} ${fy + 6}C${fx + w * .5} ${fy + 24} ${fx - w * .5} ${fy + 24} ${fx - w} ${fy + 6}Z`, col); } const q = k.rng(6); for (let i = 0; i < 24; i++) { const a = (q() + u * (.5 + q() * .4)) % 1; fill(g, oval(fx + (q() - .5) * 60 + Math.sin(t * 4 + i) * 22 * a, fy - 60 - a * 420, 4 * (1 - a) + 1, 4 * (1 - a) + 1), `rgba(255,${170 + 60 * (1 - a) | 0},80,${1 - a})`); } } });
  c.view(near, 2.2, (g) => g.drawImage(s.near, -120, 0, 1320, 1920));
  c.title('SEEN THIS', 514, 316, { at: cue.seen - .06, fit: 600, size: 260 }); c.title('BEFORE?', 514, 498, { at: cue.before - .06, fit: 600, size: 260, hit: cue.before }); c.note('KIND OF', 944, 1326, { at: cue.kind, size: 150, align: 'right', face: 'gold' });
  return { layers: ['back', c.P('dark', DARK, { src: [fx, fy], reach: (420 + 620 * open) * flick, open: .25 + .75 * open }), 'mid', 'near'], fine: 'fine', lean: .2, epic: { to: [540, 900], deep: .06, near: '#7a2416', far: '#200a0c' }, finish: { glow: .30, from: .76, vignette: .36 } };
}
