/* 14. The safari film. One lion in an orange helmet on a rock, and every jeep in the country around him. */
import { fill, glow, grad, line, oval, poly, put, round, sprite } from './oil.js';
import { helmet, limb } from './hero.js';

/** The lion, sitting up on his rock, looking to the right. 0, 0 is between his front paws. */
function lion(g) {
  const A = '#ffd68a', M = '#e8a040', B = '#8a4a1c';
  line(g, 'M-196 -40C-270 -20 -300 -70 -280 -120', 15, M); fill(g, oval(-280, -130, 19, 25, .3), '#5a2410');
  fill(g, 'M-40 -270C-110 -250 -180 -170 -206 -80C-216 -40 -206 -6 -180 0L-60 4L20 -60Z', grad(g, -180, -240, -40, 0, A, M, B)); fill(g, 'M-204 -64C-196 -120 -120 -130 -96 -70C-84 -30 -90 0 -96 4L-190 4C-212 -10 -210 -40 -204 -64Z', grad(g, -200, -110, -90, 0, A, M, B)); fill(g, 'M-130 -14L-50 -14C-30 -14 -26 4 -40 6L-128 6Z', A);
  limb(g, -30, -170, -22, -20, 36, 22, M, B); fill(g, oval(-12, -6, 34, 14), M); limb(g, 22, -180, 30, -20, 38, 24, A, M); fill(g, oval(42, -6, 37, 15), A); line(g, 'M34 -8L34 4M48 -10L48 4', 4, B);
  /* the mane */
  for (const [R, n, long, cy, colors] of [[104, 26, 72, -252, ['#3a160c', '#5a2410', '#4a1c0e']], [82, 24, 66, -262, ['#8a3a14', '#6a2c10', '#a84c18']], [58, 22, 60, -276, ['#c2601c', '#e08a34', '#a84c18']]]) for (let i = 0; i < n; i++) { const a = (i + (R % 3) * .3) / n * Math.PI * 2, c = Math.cos(a), q = Math.sin(a), L = R + long * (.78 + .22 * Math.sin(i * 2.7)), w = R * 3.6 / n + 5, x = 16, y = cy, b = a + .16; fill(g, `M${x + c * 26 - q * w} ${y + q * 26 + c * w}Q${x + c * R - q * w * 1.5} ${y + q * R + c * w * 1.5} ${x + Math.cos(b) * L} ${y + Math.sin(b) * L}Q${x + c * R + q * w * 1.1} ${y + q * R - c * w * 1.1} ${x + c * 26 + q * w} ${y + q * 26 - c * w}Z`, colors[i % 3]); }
  /* his face, under the helmet */
  fill(g, 'M10 -300C60 -310 104 -290 122 -262C130 -246 122 -226 100 -222C70 -214 30 -220 12 -240Z', grad(g, 10, -300, 110, -220, '#ffe2a0', M)); fill(g, 'M74 -262C100 -268 128 -260 128 -246C124 -226 96 -220 76 -228Z', '#fff2d0'); fill(g, 'M106 -272C122 -274 134 -266 130 -256C122 -252 110 -254 106 -272Z', '#3a160c'); line(g, 'M118 -254C116 -240 104 -234 92 -236', 5, '#5a2410'); fill(g, oval(78, -278, 9, 8), '#2a0e08'); fill(g, oval(80, -280, 3, 3), '#fff6d8');
  g.save(); g.translate(34, -306); g.rotate(-.04); g.scale(2.3, 2.3); helmet(g, 0, 0, 28, 0, 'rgba(0,0,0,0)'); g.restore();
}
/** A jeep. From the front, or from behind with people standing in it. */
function jeep(g, behind, n, r) {
  fill(g, oval(0, 4, 150, 17), 'rgba(80,40,10,.5)'); for (const x of [-104, 104]) fill(g, poly(x - 26, -62, x + 26, -62, x + 24, 4, x - 24, 4), '#1c120c'); const C = behind ? ['#8a8450', '#4a4426', '#241e12'] : ['#e8dca0', '#a89a5a', '#5a4e2a'];
  for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 74, h = 150 + (i * 37) % 30, c = [['#f2e4c0', '#a88a5a'], ['#c8684a', '#6a2c1c'], ['#7a9ab0', '#34506a'], ['#d8b050', '#8a6020']][(i + n) % 4]; fill(g, `M${x - 34} -100C${x - 36} ${-h} ${x - 14} ${-h - 6} ${x} ${-h - 6}C${x + 14} ${-h - 6} ${x + 36} ${-h} ${x + 34} -100Z`, grad(g, x - 34, 0, x + 34, 0, ...c)); fill(g, oval(x, -h - 26, 17, 20), '#8a5436'); fill(g, `M${x - 36} ${-h - 34}C${x - 16} ${-h - 42} ${x + 16} ${-h - 42} ${x + 36} ${-h - 34}C${x + 20} ${-h - 26} ${x - 20} ${-h - 26} ${x - 36} ${-h - 34}ZM${x - 19} ${-h - 36}C${x - 18} ${-h - 62} ${x + 18} ${-h - 62} ${x + 19} ${-h - 36}Z`, '#f0dca8'); if (!behind) { fill(g, poly(x - 15, -h - 22, x + 15, -h - 22, x + 15, -h - 2, x - 15, -h - 2), '#1c120c'); fill(g, oval(x, -h - 12, 8, 8), '#8ab0c8'); } else { limb(g, x - 28, -h + 12, x - 18, -h - 40, 9, 8, c[1]); limb(g, x + 28, -h + 12, x + 18, -h - 40, 9, 8, c[1]); } }
  fill(g, 'M-132 -104L132 -104L136 -34L-136 -34Z', grad(g, 0, -106, 0, -30, ...C)); if (behind) { fill(g, oval(0, -66, 36, 36), '#14100a'); fill(g, oval(0, -66, 15, 15), '#8a8450'); for (const x of [-108, 108]) fill(g, oval(x, -84, 11, 9), '#d0301c'); } else { for (let x = -50; x <= 50; x += 17) line(g, `M${x} -92L${x} -48`, 7, '#3a3018'); for (const x of [-96, 96]) { fill(g, oval(x, -72, 21, 21), '#fff8d8'); line(g, oval(x, -72, 21, 21), 5, '#5a4e2a'); } } line(g, 'M-138 -32L138 -32', 12, behind ? '#2a2414' : '#f2e8b8');
}
/** Where they are: around him, the far ones first. */
const RING = [[220, 720, .50, 0, 2], [392, 694, .46, 0, 3], [560, 686, .45, 0, 2], [724, 696, .47, 0, 3], [880, 722, .52, 0, 2], [80, 806, .64, 0, 3], [1012, 812, .65, 0, 3], [36, 968, .86, 0, 2], [1052, 980, .88, 0, 2], [150, 1440, 1.5, 1, 2], [900, 1460, 1.55, 1, 3], [520, 1560, 1.7, 1, 3]];

export function prepare(k) {
  const s = { pick: k.stat('shedeur_draft_pick') }, r = k.rng(88);
  s.land = k.canvas(1240, 1920, (g) => { g.translate(80, 0); /* the mountain, the trees on the horizon, the grass */
    fill(g, 'M120 560C260 520 380 420 470 400L640 396C740 420 860 520 1010 560Z', grad(g, 0, 396, 0, 560, '#b8a0c0', '#e8b08a')); fill(g, 'M446 408L470 398L640 394L672 408C650 424 640 412 622 432C600 418 590 436 566 420C544 440 520 418 500 430C484 418 466 424 446 408Z', '#fffaf0');
    fill(g, poly(-80, 548, 1160, 548, 1160, 1920, -80, 1920), grad(g, 0, 548, 0, 1700, '#f6d078', [.12, '#e8b04a'], [.45, '#d8943a'], [1, '#7a4418']));
    for (const [x, y, z] of [[60, 566, .6], [210, 560, .46], [860, 562, .5], [1010, 574, .7], [330, 556, .34], [740, 556, .32]]) { line(g, `M${x} ${y}L${x - 5 * z} ${y - 92 * z}M${x - 4 * z} ${y - 60 * z}L${x - 50 * z} ${y - 110 * z}M${x - 4 * z} ${y - 60 * z}L${x + 46 * z} ${y - 110 * z}`, 12 * z, '#5a3018'); for (let i = 0; i < 12; i++) fill(g, oval(x + (r() - .5) * 190 * z, y - (112 + r() * 26) * z, 46 * z, 15 * z), ['#4a5a24', '#7a7a2c', '#2c3c1c'][i % 3]); }
    for (let i = 0; i < 700; i++) { const y = 560 + r() ** 1.3 * 1300, z = (y - 480) / 600, x = r() * 1240 - 80; line(g, `M${x} ${y}l${(r() - .5) * 22 * z} ${-12 - 30 * z * r()}`, 2 + 3.4 * z, ['#fff0b0', '#b8702c', '#f2c860', '#8a4e1c'][i % 4]); }
    /* the tracks that lead to him */
    for (const a of [-.9, -.4, .5, 1.0, 2.2, 2.8, 3.6, 4.2]) for (const o of [-13, 13]) { const X = 540 + Math.cos(a) * 640, Yy = 980 + Math.sin(a) * 560; line(g, `M${540 + Math.cos(a) * 280 + o} ${990 + Math.sin(a) * 120}Q${540 + Math.cos(a) * 460} ${990 + Math.sin(a) * 250} ${X + o * 2} ${Yy}`, 9, 'rgba(120,66,24,.45)'); }
    /* his rock */
    fill(g, oval(560, 1106, 310, 60), 'rgba(90,40,14,.55)'); fill(g, 'M250 1104C262 1010 330 960 420 944L690 936C780 950 846 1010 862 1096C780 1136 330 1140 250 1104Z', grad(g, 260, 940, 860, 1120, '#fff0c8', [.3, '#d8a068'], [.7, '#8a5436'], '#4a2818')); fill(g, 'M420 944L690 936C720 946 700 966 660 970L440 976C410 970 400 954 420 944Z', '#fff6d8'); for (const d of ['M330 1010L380 1120', 'M520 984L500 1124', 'M690 976L730 1120', 'M790 1020L770 1100']) line(g, d, 9, '#5a3020'); });
  s.lion = sprite(k, 560, 470, lion, { size: 1.8, ox: 320, oy: 440, rims: [[-7, -7, '#fffbe0', 1, 2], [7, 6, '#5a1c10', .4, 4]] });
  s.jeeps = [0, 1].map((b) => [2, 3].map((n) => sprite(k, 340, 280, (g) => jeep(g, !!b, n, r), { size: b ? 1.5 : 1.2, ox: 170, oy: 262, rims: b ? [[0, 7, '#f2c060', .7, 3]] : [[-4, -6, '#fffbe0', .8, 1.6]] })));
  s.near = k.canvas(1320, 800, (g) => { g.translate(120, 0); for (let i = 0; i < 240; i++) { const x = -110 + r() * 1300, l = 120 + r() * 330 * (.45 + Math.abs(x - 540) / 640); line(g, `M${x} 820Q${x + 8} ${800 - l * .6} ${x + (r() - .5) * 130} ${806 - l}`, 9, ['#3a1c0c', '#5a2c10', '#8a4a1a', '#24100a'][i % 4]); } });
  return s;
}

const NOON = `vec4 pixel(vec2 p){ float y=p.y/560.; vec3 c=mix(vec3(.98,.66,.30),vec3(1.,.90,.60),smoothstep(0.,1.,y)); float d=length(p-vec2(820.,210.)); c=mix(c,vec3(1.,.99,.86),smoothstep(92.,72.,d)); c+=vec3(1.,.80,.40)*exp(-d/220.)*.45; float f=fb(vec2(p.x*.0022+t*.012,p.y*.012)), m=smoothstep(.50,.72,f); c=mix(c,vec3(.98,.52,.30),m*.6); return vec4(c,1.); }`;

export function draw(c, s) {
  const { k, t, u, cue, cam } = c, back = c.L('back'), mid = c.L('mid'), near = c.L('near'), fine = c.L('fine'), big = k.out(t, cue.biggest - .12, .5);
  cam.cy = 900; cam.z = 1.04 - .04 * k.ease(t, c.start - .3, cue.draft); c.view(back, 1, (g) => g.drawImage(s.land, -80, 0, 1240, 1920));
  const roll = (i) => (1 - k.out(t, c.start - .34 + i * .05, .9)), beat = Math.floor(t * 11);
  for (const [i, [x, y, z, b, n]] of RING.entries()) { const g = b ? near : mid, a = Math.atan2(y - 950, x - 540), o = roll(i) * 130 * z; c.view(g, b ? 1.5 : 1, () => { const X = x + Math.cos(a) * o * 1.6, Yy = y + Math.sin(a) * o * .4 + Math.sin(u * 14 + i) * 1.4 * z; for (let j = 0; j < 4; j++) fill(g, oval(X + (j - 1.5) * 90 * z, Yy - 4 - j * 2, 70 * z, 22 * z), `rgba(255,226,160,${.10 + .4 * roll(i)})`); put(g, s.jeeps[b][n - 2], X, Yy, z); });
    if (!b) c.view(mid, 1, (q) => { for (let j = 0; j < n; j++) if (k.rng(i * 31 + j * 7 + beat)() < .10 + .34 * big) { const fx = x + (j - (n - 1) / 2) * 74 * z, fy = y - 172 * z; glow(q, fx, fy, 150 * z + 20, '255,250,226', .95); glow(q, fx, fy, 34 * z + 6, '255,255,255', 1); } }); }
  for (const g of [mid, fine]) c.view(g, 1, () => { if (g === mid) glow(g, 570, 780, 420, '255,236,160', .35 + .2 * big); put(g, s.lion, 556, 966, .96 + .06 * big + .05 * k.hit(t, cue.biggest, 5), false, .008 * Math.sin(u * 2)); });
  c.view(near, 2.4, (g) => g.drawImage(s.near, -120, 1240, 1320, 800));
  c.note('THE', 514, 238, { at: cue.biggest - .30, size: 100 }); c.title('BIGGEST NAME', 514, 432, { at: cue.biggest - .06, fit: 868, size: 300, hit: cue.biggest + .1 }); c.note('IN THE DRAFT', 514, 522, { at: cue.draft - .22, size: 104 }); c.title(c.say('PICK {}', s.pick), 552, 1092, { at: cue.biggest + .34, size: 150, sy: 1 });
  return { layers: [c.P('noon', NOON), 'back', 'mid', 'near'], fine: 'fine', lean: .05, epic: { to: [540, 900], deep: .075 }, finish: { glow: .18, from: .92, vignette: .2 } };
}
