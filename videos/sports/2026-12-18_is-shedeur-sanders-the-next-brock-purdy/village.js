/* 20. Home. It snows, and every house in the street has the same thing on: him. The volcano was on the TV in the first one. */
import { fill, glow, grad, line, oval, poly, put, round, sprite } from './oil.js';
import { helmet, man } from './hero.js';
import { fir } from './cliff.js';
/** The TV in the near house: the camera comes out of it. */
export const TV = [148, 868, 196, 236];

/** A house with snow on its roof, and the TV in its pane. 0, 0 is at the bottom in the middle. */
function house(k, g, i, r) {
  const W = ['#7a3a44', '#3a5a7a', '#8a6a4a', '#4a6a5a', '#6a4a7a', '#9a5a3a'][i % 6], D = k.blend(W, '#0a1030', .6), L = k.blend(W, '#8ab0f0', .35), w = 150 + (i * 37) % 40, h = 190 + (i * 53) % 50;
  fill(g, poly(-w, 0, w, 0, w, -h, -w, -h), grad(g, -w, 0, w, 0, L, W, D)); for (let y = -h + 18; y < 0; y += 20) line(g, `M${-w} ${y}L${w} ${y}`, 3, 'rgba(10,14,44,.35)');
  fill(g, `M${-w - 34} ${-h + 6}L${-w * .1} ${-h - 150}L${w + 34} ${-h + 6}Z`, '#1c2450'); fill(g, `M${-w - 40} ${-h + 10}L${-w * .1} ${-h - 166}L${w + 40} ${-h + 10}C${w * .8} ${-h - 10} ${w * .6} ${-h - 34} ${w * .46} ${-h - 46}C${w * .3} ${-h - 50} ${w * .1} ${-h - 84} ${-w * .1} ${-h - 108}C${-w * .4} ${-h - 70} ${-w * .7} ${-h - 26} ${-w - 40} ${-h + 10}Z`, grad(g, -w, 0, w, 0, '#f4f8ff', '#a8c0f0', '#5a78c0')); fill(g, poly(w * .4, -h - 70, w * .62, -h - 46, w * .62, -h - 136, w * .4, -h - 136), '#5a2c3c'); fill(g, poly(w * .36, -h - 136, w * .66, -h - 136, w * .66, -h - 150, w * .36, -h - 150), '#f4f8ff');
  /* the door, with a wreath */
  fill(g, poly(w * .42, 0, w * .80, 0, w * .80, -128, w * .42, -128), '#2a1024'); line(g, oval(w * .61, -84, 17, 17), 8, '#3a8a4a'); fill(g, oval(w * .61, -66, 6, 6), '#f04a3a');
  /* the big pane: a dark room and a TV with him on it */
  const x0 = -w * .84, x1 = w * .28, y0 = -h * .80, y1 = -h * .20, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2; fill(g, poly(x0 - 8, y0 - 8, x1 + 8, y0 - 8, x1 + 8, y1 + 8, x0 - 8, y1 + 8), '#f4f0e8'); fill(g, poly(x0, y0, x1, y0, x1, y1, x0, y1), round(g, cx, cy, 130, '#ff9a3c', [.5, '#c8501c'], '#5a1c24')); fill(g, poly(cx - 44, cy - 36, cx + 44, cy - 36, cx + 44, cy + 34, cx - 44, cy + 34), '#1c0c14'); fill(g, poly(cx - 38, cy - 30, cx + 38, cy - 30, cx + 38, cy + 28, cx - 38, cy + 28), '#fff0b0'); helmet(g, cx - 2, cy + 2, 21, 0); fill(g, poly(x0 - 14, y1 + 8, x1 + 14, y1 + 8, x1 + 10, y1 + 20, x0 - 10, y1 + 20), '#f4f8ff');
  for (let j = 0; j <= 12; j++) { const q = j / 12, X = -w - 34 + q * (2 * w + 68), top = q < .45 ? -h + 12 - 150 * (q / .45) : -h + 12 - 150 * (1 - (q - .45) / .55); fill(g, oval(X, top + 10, 6.5, 6.5), ['#ff5a4a', '#ffd84a', '#5ae08a', '#5ab0ff'][(j + i) % 4]); }
}

export function prepare(k) {
  const s = {}, r = k.rng(25);
  const houses = Array.from({ length: 6 }, (_, i) => sprite(k, 460, 470, (g) => house(k, g, i, r), { size: 1.6, ox: 230, oy: 440 }));
  /* where they stand, up the hill, the far ones first */
  s.at = [[560, 640, .26], [690, 632, .25], [430, 668, .30], [820, 654, .30], [300, 706, .37], [950, 700, .38], [600, 706, .34], [760, 742, .42], [1060, 790, .54], [470, 768, .46], [660, 838, .58], [900, 900, .74], [1080, 1060, 1.02]];
  s.hill = k.canvas(1240, 1920, (g) => { g.translate(80, 0); /* the hill, the street that winds up, the houses */
    fill(g, 'M-80 700C60 620 240 560 420 566C620 560 860 560 1160 660L1160 1920L-80 1920Z', grad(g, 0, 560, 0, 1800, '#a8c4f4', [.2, '#7a9ae0'], [.5, '#4a68b8'], [1, '#141f54'])); for (let i = 0; i < 60; i++) fir(g, r, k, r() * 1240 - 80, 640 + r() * 30 - 40 * Math.sin(r() * 3), 60 + r() * 46, '#101c48', '#c0d4ff', 1);
    const road = [[610, 610, 10], [500, 690, 18], [640, 780, 34], [560, 900, 62], [760, 1060, 110], [700, 1300, 190], [620, 1920, 360]]; for (const [o, c] of [[1.25, '#c0d4fa'], [1, '#5a74c0'], [.7, '#7a96dc']]) { let a = '', b = ''; for (let i = 0; i < road.length - 1; i++) for (let q = 0; q < 1; q += .1) { const e = q * q * (3 - 2 * q), [x0, y0, w0] = road[i], [x1, y1, w1] = road[i + 1], x = x0 + (x1 - x0) * e, y = y0 + (y1 - y0) * q, w = (w0 + (w1 - w0) * q) * o; a += `${a ? 'L' : 'M'}${x - w} ${y}`; b = `L${x + w} ${y}${b}`; } fill(g, `${a}${b}Z`, c); }
    for (let i = 0; i < 240; i++) { const y = 640 + r() ** .8 * 1200, z = (y - 560) / 700, x = r() * 1240 - 80; line(g, `M${x} ${y}q${40 * z} ${-10 * z} ${90 * z} 0`, 2 + 6 * z, i % 2 ? 'rgba(230,240,255,.35)' : 'rgba(24,36,96,.25)'); }
    for (const [i, [x, y, z]] of s.at.entries()) { fill(g, oval(x, y, 230 * z, 26 * z), '#dce8ff'); put(g, houses[(i * 5 + 1) % 6], x, y, z, i % 3 === 1 && i !== 12); if (i % 2) fir(g, r, k, x - 250 * z, y + 10, 260 * z, '#0e1a40', '#b0c8ff', 1); }
    /* the lamps in the street */
    for (const [x, y, z] of [[520, 900, .5], [640, 1010, .7], [560, 720, .3]]) { line(g, `M${x} ${y}L${x} ${y - 230 * z}`, 12 * z, '#0c1434'); fill(g, oval(x, y - 246 * z, 20 * z, 24 * z), '#ffe8a8'); } });
  /* the near house, on the left, with the TV the film was on */
  s.home = k.canvas(1240, 1300, (g) => { g.translate(120, -520); const [x, y, w, h] = TV; fill(g, poly(-120, 640, 470, 780, 470, 1340, -120, 1420), grad(g, -120, 0, 470, 0, '#3a2440', '#7a3a44', '#a84c44')); for (let i = 0; i < 16; i++) line(g, `M-120 ${664 + i * 50}L470 ${800 + i * 36}`, 5, 'rgba(20,8,36,.4)');
    fill(g, 'M-120 560L130 530L560 780L540 826L470 800L-120 676Z', grad(g, 0, 540, 200, 830, '#f8fbff', '#a8c0f4', '#4a68b8')); for (let i = 0; i < 12; i++) { const X = -90 + i * 52, Y = 690 + i * 11.5; line(g, `M${X} ${Y}q4 20 0 ${26 + (i * 17) % 30}`, 9, '#e8f2ff'); fill(g, oval(X + 24, Y + 18, 10, 11), ['#ff5a4a', '#ffd84a', '#5ae08a', '#5ab0ff'][i % 4]); }
    /* the room */
    fill(g, poly(52, 822, 430, 842, 430, 1162, 52, 1176), '#f6f0e4'); fill(g, poly(70, 840, 414, 858, 414, 1146, 70, 1158), round(g, x + w / 2, y + h / 2, 300, '#f0843c', [.5, '#8a3424'], '#3a1226')); fill(g, poly(380, 900, 414, 902, 414, 1146, 380, 1146), '#3a7a4a'); for (const [X, Y] of [[392, 930], [404, 980], [390, 1040], [402, 1096]]) fill(g, oval(X, Y, 7, 7), '#ffd84a');
    /* the set */
    fill(g, poly(x - 22, y - 20, x + w + 22, y - 20, x + w + 22, y + h + 22, x - 22, y + h + 22), '#2a1018'); line(g, `M${x - 22} ${y - 20}L${x + w + 22} ${y - 20}`, 6, '#c8743c'); fill(g, poly(x, y, x + w, y, x + w, y + h, x, y + h), '#14060c'); line(g, `M${x + w / 2} ${y - 20}L${x + 40} ${y - 58}M${x + w / 2} ${y - 20}L${x + w - 30} ${y - 60}`, 5, '#1c0a14');
    /* snow on the sill, and a drift */
    fill(g, 'M36 1180C120 1150 360 1148 446 1168L446 1190L36 1204Z', '#f4f8ff'); fill(g, 'M-120 1380C60 1290 260 1330 420 1306C540 1300 620 1370 660 1480C710 1600 800 1720 1000 1840L-120 1840Z', grad(g, 0, 1300, 0, 1700, '#c8dcff', '#6a88d4', '#1c2a68')); }, 1.4);
  s.him = sprite(k, 360, 360, (g) => { man(g, { behind: true, neck: [0, -206], hip: [0, -112], arms: [[[-56, -160], [-44, -110]], [[56, -160], [46, -110]]], legs: [[[-18, -58], [-22, 0]], [[18, -58], [24, 0]]] }, { coat: ['#4a5aa0', '#1c2450'], leg: ['#3a3450', '#14122c'], boot: '#2a1420', hem: 46, skin: '#5b3320' }); fill(g, 'M-34 -216C-14 -202 14 -202 34 -216L36 -196C14 -184 -14 -184 -36 -196Z', '#f0641c'); fill(g, 'M12 -198L36 -200L48 -96L22 -92Z', grad(g, 0, -200, 0, -90, '#ff9a4a', '#c04414')); line(g, 'M24 -96L22 -82M34 -97L34 -82M44 -98L46 -84', 5, '#ff9a4a'); }, { size: 2, ox: 180, oy: 345, rims: [[-8, -2, '#ffb860', 1, 1.8], [6, -5, '#b8d0ff', .8, 2]] });
  s.near = k.canvas(1320, 1920, (g) => { g.translate(120, 0); fir(g, r, k, 1130, 2010, 900, '#080f2c', '#9ab8f4', 1); fir(g, r, k, -70, 2040, 560, '#080f2c', '#9ab8f4', 1); fill(g, 'M-120 1800C200 1740 600 1790 1200 1730L1200 1920L-120 1920Z', '#0c1640'); });
  return s;
}

const NIGHT = `vec4 pixel(vec2 p){ float y=p.y/640.; vec3 c=mix(vec3(.035,.06,.20),vec3(.20,.32,.66),smoothstep(0.,1.1,y)); float f=fb(vec2(p.x*.0028+t*.02,p.y*.006)), g=fb(vec2(p.x*.008-t*.03,p.y*.015)); c=mix(c,vec3(.34,.44,.76),smoothstep(.46,.74,f*.7+g*.34)*.55); vec2 q=floor(p/30.), v=fract(p/30.)-.5; float a=h(q+9.); c+=vec3(1.,.95,.8)*step(.90,a)*smoothstep(.20,.02,length(v-(vec2(h(q+1.),h(q+2.))-.5)*.6))*(.4+.4*sin(t*3.+a*80.))*smoothstep(620.,200.,p.y); c+=vec3(1.,.50,.16)*exp(-max(660.-p.y,0.)/90.)*.14; return vec4(c,1.); }`;

export function draw(c, s) {
  const { k, t, u, cue, cam } = c, back = c.L('back'), mid = c.L('mid'), near = c.L('near'), fine = c.L('fine'), flick = (i) => .75 + .25 * Math.sin(t * 7 + i * 2.1) * Math.sin(t * 3.1 + i), [x, y, w, h] = TV;
  cam.cx = x + w / 2; cam.cy = y + h / 2; cam.z = 1.05 - .05 * k.ease(t, c.start, c.end - .2);
  c.view(back, .8, (g) => { g.drawImage(s.hill, -80, 0, 1240, 1920); for (const [i, [X, Y, z]] of s.at.entries()) { glow(g, X - (i % 3 === 1 ? -44 : 44) * z, Y - 100 * z, 210 * z, '255,140,50', .75 * flick(i)); glow(g, X, Y + 16 * z, 200 * z, '255,140,60', .4 * flick(i), .3); } for (const [X, Y, z] of [[520, 777, .5], [640, 838, .7], [560, 646, .3]]) glow(g, X, Y, 190 * z, '255,220,140', .8); });
  const screen = (g) => { /* him on the mountain, as it just was */ g.save(); const p = new Path2D(); p.rect(x, y, w, h); g.clip(p); fill(g, poly(x, y, x + w, y, x + w, y + h, x, y + h), grad(g, 0, y, 0, y + h, '#8a1c14', '#f0641c', '#ffc040')); glow(g, x + w * .6, y + 70, 110, '255,220,120', .7 + .3 * flick(0)); fill(g, poly(x - 10, y + h - 50, x + w * .46, y + 78, x + w * .74, y + 76, x + w + 30, y + h - 40, x + w + 30, y + h + 10, x - 10, y + h + 10), '#4a1420'); helmet(g, x + w / 2 - 4, y + h * .60 + 3 * Math.sin(t * 4), 62, 0); g.globalAlpha = .18; for (let i = 0; i < h; i += 12) fill(g, poly(x, y + i, x + w, y + i, x + w, y + i + 4, x, y + i + 4), '#14060c'); g.restore(); };
  c.view(mid, 1, (g) => { g.drawImage(s.home, -120, 520, 1240, 1300); screen(g); glow(g, x + w / 2, y + h / 2, 330, '255,150,60', .42 * flick(1)); glow(g, 330, 1330, 380, '255,160,70', .65 * flick(1), .34); g.save(); g.globalAlpha = .55; fill(g, 'M520 1372L600 1372L800 1450L690 1462Z', '#101c50'); g.restore(); });
  for (const g of [mid, fine]) c.view(g, 1, () => put(g, s.him, 566, 1376, 1.42, false, .012 * Math.sin(u * 2.4))); c.view(fine, 1, (g) => helmet(g, x + w / 2 - 4, y + h * .60 + 3 * Math.sin(t * 4), 62, 0));
  c.view(near, 1.9, (g) => g.drawImage(s.near, -120, 0, 1320, 1920)); const r = k.rng(12); for (let i = 0; i < 190; i++) { const z = .3 + r() ** 2 * 1.3, X = r() * 1180 - 50, Y = ((r() * 2000 + t * (110 + 190 * z)) % 2000) - 40; fill(near, oval(X + Math.sin(t * 1.4 + i) * 26 * z, Y, 4.6 * z + 1, 5.4 * z + 1), z > 1 ? '#f4f8ff' : 'rgba(220,232,255,.8)'); }
  c.title('NEXT PURDY?', 512, 356, { at: cue.tell - .05, fit: 820, size: 300, hit: cue.tell + .3 }); c.note('TELL ME IN THE COMMENTS', 512, 462, { at: cue.comments - .12, size: 110, fit: 760 });
  return { layers: [c.P('night', NIGHT), 'back', 'mid', 'near'], fine: 'fine', lean: .3, epic: { to: [400, 900], deep: .06 }, finish: { glow: .30, from: .80, vignette: .28 } };
}
