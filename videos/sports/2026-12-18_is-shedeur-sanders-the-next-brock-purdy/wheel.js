/* 2. The fairground film. A giant wheel at blue hour with a hundred lamps on its rim, one for every hundredth of his passes. He throws, and where
   his passes arrive the lamps come on. The ones that stay dark are the rest. (Since v4, in place of the umbrellas.) */
import { box, fill, glow, grad, inside, line, oval, poly, put, round, shade, sprite, streak } from './oil.js';
import { ball, limb, man } from './hero.js';
const ALL = 100, HUB = [510, 600], RIM = 362, HZ = 1160, FEET = [236, 1316], BIG = 1.5, FLY = .5, unit = (x) => Math.min(1, Math.max(0, x));
const PINK = ['#ffc2cc', '#f0688a', '#8e2456'], TEAL = ['#b8f6e6', '#2fb0ac', '#0e4c62'], CREAM = ['#fffaf0', '#f4d9a8', '#a8744c'], RED = ['#ffb49a', '#e2443c', '#7c1430'], SUN = ['#fff6c8', '#ffc23e', '#b8640f'];

/** A balloon on a string. */
export function balloon(g, x, y, r, [a, b, c]) {
  fill(g, `M${x - r} ${y}C${x - r} ${y - r * 1.5} ${x + r} ${y - r * 1.5} ${x + r} ${y}C${x + r} ${y + r * .72} ${x + r * .3} ${y + r * 1.1} ${x} ${y + r * 1.24}C${x - r * .3} ${y + r * 1.1} ${x - r} ${y + r * .72} ${x - r} ${y}Z`, round(g, x - r * .34, y - r * .5, r * 1.9, a, [.42, b], c));
  fill(g, poly(x, y + r * 1.18, x + r * .13, y + r * 1.38, x - r * .13, y + r * 1.38), c); fill(g, oval(x - r * .42, y - r * .56, r * .15, r * .27, .5), 'rgba(255,255,255,.75)');
}
/** A striped tent with a pointed roof. 0, 0 is the middle of its floor. */
function tent(g, w, h, [a, b, c], wall, flag) {
  const e = -h * .46, n = 10, top = (q) => `M0 ${-h}Q${(q - .5) * w * .34} ${-h * .62} ${(q - .5) * w * 1.1} ${e}`; fill(g, poly(-w * .46, e, w * .46, e, w * .48, 0, -w * .48, 0), grad(g, -w / 2, 0, w / 2, 0, wall[1], wall[0], wall[1], wall[2]));
  for (let i = 0; i < n; i += 2) { const x = -w * .46 + i * w * .092; fill(g, poly(x, e, x + w * .092, e, x + w * .096, 0, x - w * .002, 0), grad(g, 0, e, 0, 0, b, c)); }
  fill(g, `M${-w * .10} 0L${-w * .02} ${e * .92}L${w * .02} ${e * .92}L${w * .10} 0Z`, grad(g, 0, e, 0, 0, '#ffb84a', '#fff0b0')); fill(g, `M${-w * .10} 0Q${-w * .10} ${e * .4} 0 ${e * .95}L${-w * .17} ${e * .95}L${-w * .15} 0Z`, c);
  for (let i = 0; i < n; i++) { const p = i / n, q = (i + 1) / n, d = new Path2D(top(p)); d.lineTo((q - .5) * w * 1.1, e); d.quadraticCurveTo((q - .5) * w * .34, -h * .62, 0, -h); d.closePath(); const m = Math.abs(p - .35); fill(g, d, i % 2 ? grad(g, 0, -h, 0, e, wall[0], m > .3 ? wall[2] : wall[1]) : grad(g, 0, -h, 0, e, a, m > .3 ? c : b)); fill(g, `M${(p - .5) * w * 1.1} ${e - 1}L${(q - .5) * w * 1.1} ${e - 1}Q${(q - .5) * w * 1.1} ${e + h * .085} ${((p + q) / 2 - .5) * w * 1.1} ${e + h * .085}Q${(p - .5) * w * 1.1} ${e + h * .085} ${(p - .5) * w * 1.1} ${e - 1}Z`, i % 2 ? wall[1] : c); }
  line(g, `M0 ${-h}L0 ${-h * 1.2}`, 4, '#3a1c3c'); fill(g, poly(0, -h * 1.2, w * .15, -h * 1.15, 0, -h * 1.1), flag);
}
/** A cabin, hanging from 0, 0. */
function cabin(g, [a, b, c]) { line(g, 'M0 0L0 16', 5, '#2a2450'); fill(g, 'M-29 47L29 47L29 26L-29 26Z', '#3a1c3c'); fill(g, 'M-24 47L24 47L24 27L-24 27Z', grad(g, 0, 26, 0, 48, '#ffd77a', '#ff9a50')); for (const x of [-9, 9]) { fill(g, oval(x, 37, 6, 6.5), '#4a2448'); fill(g, oval(x, 48, 10, 8), '#4a2448'); } fill(g, 'M-35 29Q-24 8 0 7Q24 8 35 29Z', grad(g, -30, 0, 30, 0, a, b, c)); fill(g, 'M-33 45L33 45L26 70Q0 79 -26 70Z', grad(g, -30, 0, 30, 0, a, b, c)); line(g, 'M-31 51L31 51', 4, '#fff3d4'); }

/** The wheel without its lamps: the rim, the spokes (one for every ten lamps), and the lamps that are still out. */
function frame(g) {
  for (let i = 0; i < 20; i++) { const a = i * Math.PI / 10 - Math.PI / 2, b = a + Math.PI / 20, e = b + Math.PI / 20; line(g, `M${Math.cos(a) * 316} ${Math.sin(a) * 316}L${Math.cos(b) * 352} ${Math.sin(b) * 352}L${Math.cos(e) * 316} ${Math.sin(e) * 316}`, 5, '#2c4a7a'); if (i % 2 === 0) for (const o of [-.035, .035]) line(g, `M${Math.cos(a + o * 2) * 200} ${Math.sin(a + o * 2) * 200}L${Math.cos(a + o) * 352} ${Math.sin(a + o) * 352}`, 7, '#26406e'); }
  line(g, oval(0, 0, 316), 10, '#1c2c58'); line(g, oval(0, 0, 318), 3, '#5c86b8'); line(g, oval(0, 0, RIM), 50, '#121a40'); line(g, oval(0, 0, RIM + 25), 5, '#e8a84a'); line(g, oval(0, 0, RIM - 25), 5, '#b87434');
  for (let i = 0; i < ALL; i++) { const a = (i + .5) / ALL * Math.PI * 2 - Math.PI / 2, x = Math.cos(a) * RIM, y = Math.sin(a) * RIM; fill(g, oval(x, y, 9.5), '#080c26'); fill(g, oval(x, y, 7.5), '#3c4c7c'); fill(g, oval(x - 2, y - 2.5, 2.6), '#8494c0'); }
}
/** The round sign in the middle, dark and calm, where the number comes. */
function sign(g) { fill(g, oval(0, 0, 306), '#0b1030'); fill(g, oval(0, 0, 296), '#171c4c'); for (let i = 0; i < 20; i += 2) { const a = i * Math.PI / 10, b = a + Math.PI / 10; inside(g, oval(0, 0, 296), () => fill(g, `M0 0L${Math.cos(a) * 320} ${Math.sin(a) * 320}L${Math.cos(b) * 320} ${Math.sin(b) * 320}Z`, '#1d2560')); } line(g, oval(0, 0, 298), 9, '#f0a83c'); line(g, oval(0, 0, 301), 3, '#fff0b8'); }
/** The ball that is painted on the sign until the number comes. */
function emblem(g) {
  const d = 'M-226 0C-150 -84 -82 -122 0 -122C82 -122 150 -84 226 0C150 84 82 122 0 122C-82 122 -150 84 -226 0Z'; fill(g, d, grad(g, -40, -120, 40, 120, '#f0a050', [.34, '#c4622a'], [.72, '#8a3a18'], '#4e1c10'));
  inside(g, d, () => { for (const m of [-1, 1]) line(g, `M${m * 128} -130Q${m * 160} 0 ${m * 128} 130`, 26, '#fff0cc', 'butt'); line(g, 'M-200 -22Q0 -150 200 -22', 9, 'rgba(255,220,160,.28)'); }); line(g, 'M-66 -34Q0 -44 66 -34', 11, '#fff0cc'); for (const x of [-48, -16, 16, 48]) line(g, `M${x} ${-60 + Math.abs(x) * .06}L${x} ${-18 + Math.abs(x) * .06}`, 10, '#fff0cc');
}
/** Him, without the arm that throws, which is behind him: a striped blazer, one hand on his hip, and his eyes on the wheel. */
function showman(g) {
  man(g, { neck: [2, -206], hip: [-2, -112], head: [8, -240, -.30], arms: [[[-62, -160], [-28, -120]], null], nearArmFirst: true, legs: [[[-32, -62], [-54, 0]], [[30, -64], [44, 0]]] }, { coat: ['#fff6de', '#cfae80'], sleeve: ['#fff6de', '#b88f64'], leg: ['#3f62a8', '#182250'], boot: '#f6e2ba', hem: 12, collar: '#fffaf0', trim: '#dc3844',
    extra: (q, L, w) => { for (const x of [-27, -10, 8, 26]) fill(q, poly(x - 5, 1, x + 5, 1, x * .78 + 4.5, L + 21, x * .78 - 4.5, L + 21), x > 10 ? '#a81f38' : '#dc3844'); fill(q, 'M4 -3L-12 -11L-12 7ZM4 -3L20 -11L20 7Z', '#17808a'); fill(q, oval(4, -3, 4.5), '#0e4c62'); } });
}

export function prepare(k) {
  const s = { pct: k.stat('shedeur_last2_cmp_pct'), starts: k.stat('shedeur_last2_starts') }, r = k.rng(81);
  s.far = k.canvas(1240, 1000, (g) => { g.translate(80, -400);
    /* the town behind the fair */
    let d = `M-80 ${HZ + 10}`; for (let x = -80; x < 1160; x += 46) { const y = HZ - 52 - r() * 66; d += `L${x} ${y}L${x + 23} ${y - 20 * r()}L${x + 46} ${y}`; } fill(g, `${d}L1160 ${HZ + 10}Z`, grad(g, 0, HZ - 130, 0, HZ, '#8a4a7c', '#b85c7c')); for (let i = 0; i < 70; i++) fill(g, box(-70 + r() * 1220, HZ - 50 + r() * 34, 6, 9), '#ffd48a');
    for (const [x, w, h, c, wall, flag] of [[372, 220, 190, TEAL, CREAM, '#ffc23e'], [640, 240, 200, PINK, CREAM, '#2fb0ac'], [30, 410, 350, RED, CREAM, '#ffc23e'], [985, 430, 380, TEAL, CREAM, '#f0688a']]) { g.save(); g.translate(x, HZ + 12); tent(g, w, h, c, wall, flag); g.restore(); }
    /* people on their way to it */
    for (let i = 0; i < 46; i++) { const x = -70 + i * 27 + r() * 14, z = .8 + r() * .34, y = HZ + 16 + r() * 8; fill(g, oval(x, y - 50 * z, 7 * z, 8 * z), '#34163c'); fill(g, `M${x - 11 * z} ${y}L${x - 10 * z} ${y - 36 * z}Q${x} ${y - 47 * z} ${x + 10 * z} ${y - 36 * z}L${x + 11 * z} ${y}Z`, ['#34163c', '#48204c', '#2a1440'][i % 3]); } }, 1);
  s.land = k.canvas(1240, 900, (g) => { g.translate(80, -HZ - 10); fill(g, poly(-80, HZ + 10, 1160, HZ + 10, 1160, 2100, -80, 2100), grad(g, 0, HZ, 0, 2000, '#d8846c', [.10, '#a85868'], [.34, '#5c3460'], [.6, '#2c1c48'], '#140e2c'));
    for (let i = 0; i < 230; i++) { const y = HZ + 14 + r() ** 1.5 * 760, z = (y - HZ) / 420 + .12; streak(g, r() * 1300 - 140, y, 170 * z, 5 * z + 1, i % 3 ? 'rgba(255,176,128,.30)' : 'rgba(28,10,46,.40)'); }
    for (let i = 0; i < 90; i++) { const y = HZ + 40 + r() * 620, z = (y - HZ) / 420 + .2; g.save(); g.translate(r() * 1240 - 80, y); g.rotate(r() * 3); fill(g, box(-5 * z, -3 * z, 10 * z, 5 * z), ['#f0688a', '#ffd25a', '#4cc8bc', '#fff0d0'][i % 4]); g.restore(); } }, 1);
  s.legs = k.canvas(800, 700, (g) => { g.translate(400, 20); for (const m of [-1, 1]) { limb(g, 0, 0, m * 250, 590, 15, 21, '#5c86b8', '#16204a'); fill(g, poly(m * 250 - 50, 580, m * 250 + 50, 580, m * 250 + 62, 608, m * 250 - 62, 608), grad(g, 0, 580, 0, 608, '#5c86b8', '#16204a')); } }, 1.4);
  s.wheel = sprite(k, 860, 860, frame, { size: 1.5, ox: 430, oy: 430 }); s.sign = sprite(k, 640, 640, sign, { size: 1.4, ox: 320, oy: 320 }); s.cabins = [PINK, CREAM, TEAL, SUN].map((c) => sprite(k, 90, 96, (g) => cabin(g, c), { size: 2, ox: 45, oy: 8 }));
  s.lamp = sprite(k, 100, 100, (g) => { glow(g, 0, 0, 48, '255,184,70', .95); fill(g, oval(0, 0, 11.5), round(g, -2, -2, 13, '#fffef0', [.5, '#fff0a0'], '#ffbc34')); }, { size: 2, ox: 50, oy: 50 });
  s.him = sprite(k, 320, 330, showman, { size: 2.6, ox: 150, oy: 310, rims: [[4, -5, '#fff4b8', .85, 1]] }); s.ball = sprite(k, 120, 80, (g) => ball(g, 30), { size: 1.8, ox: 60, oy: 40, rims: [[3, -5, '#fff2b8', .9, 1]] });
  /* the painted ball on the sign, and how wide every pass swings out */
  s.mark = sprite(k, 500, 300, emblem, { size: 1.4, ox: 250, oy: 150, rims: [[4, -7, '#fff2b8', .8, 1.5]] }); s.swing = Array.from({ length: ALL }, () => [(r() - .5) * 420, -60 - r() * 300]);
  /* the stall with balloons */
  s.stall = sprite(k, 330, 330, (g) => { fill(g, poly(-112, -120, 112, -120, 106, 0, -106, 0), grad(g, -110, 0, 110, 0, '#e2443c', '#b02440', '#5c1238')); for (let x = -96; x < 100; x += 42) fill(g, poly(x, -118, x + 20, -118, x + 19, 0, x + 1, 0), 'rgba(255,240,208,.9)'); fill(g, poly(-100, -206, 100, -206, 100, -120, -100, -120), grad(g, 0, -206, 0, -120, '#ffb44e', '#fff0b0')); for (let i = 0; i < 5; i++) fill(g, oval(-72 + i * 36, -136, 15, 17), ['#f0688a', '#2fb0ac', '#fff0d0'][i % 3]); for (const x of [-104, 104]) line(g, `M${x} 0L${x} -210`, 9, '#7c1430'); fill(g, box(-120, -128, 240, 14, 5), '#fff0d0');
    for (let j = 0; j < 8; j++) { const x = -132 + j * 33; fill(g, poly(-104 + j * 26, -268, -78 + j * 26, -268, x + 33, -206, x, -206), j % 2 ? '#fff4dc' : '#2fb0ac'); fill(g, oval(x + 16.5, -206, 16.5, 13), j % 2 ? '#e8c894' : '#187880'); } }, { size: 1.6, ox: 165, oy: 320, rims: [[-4, -5, '#fff2b8', .7, 1.4]] });
  s.near = k.canvas(1320, 620, (g) => { g.translate(120, 60); const q = k.rng(12); for (const [x0, y0, x1, y1, sag] of [[-120, 130, 470, -50, 120], [620, -50, 1200, 160, 130]]) { line(g, `M${x0} ${y0}Q${(x0 + x1) / 2} ${(y0 + y1) / 2 + sag} ${x1} ${y1}`, 6, '#120c2c'); for (let i = 0; i <= 11; i++) { const e = (i + .5) / 12, f = 1 - e, x = f * f * x0 + 2 * f * e * (x0 + x1) / 2 + e * e * x1, y = f * f * y0 + 2 * f * e * ((y0 + y1) / 2 + sag) + e * e * y1, c = [RED, CREAM, TEAL, PINK][(i + Math.floor(q() * 2)) % 4]; fill(g, poly(x - 24, y - 2, x + 24, y - 2, x + 2, y + 56), grad(g, x - 24, y, x + 24, y + 40, c[1], c[2])); } } }, 1);
  return s;
}

/* Blue hour: deep teal above, pink where the sun went, and long clouds lit from below. */
const DUSK = `vec4 pixel(vec2 p){ float y=p.y/1180.; vec3 c=mix(vec3(.022,.085,.22),vec3(.05,.34,.46),smoothstep(.02,.58,y)); c=mix(c,vec3(.90,.42,.52),smoothstep(.50,.90,y)); c=mix(c,vec3(1.,.74,.50),smoothstep(.84,1.03,y));
  float f=fb(vec2(p.x*.0016+t*.016,p.y*.0090)), g=fb(vec2(p.x*.005-t*.01,p.y*.020+6.)), m=smoothstep(.50,.66,f*.72+g*.32); vec3 cl=mix(vec3(.10,.26,.44),vec3(1.,.56,.56),smoothstep(.18,.74,y)); c=mix(c,cl,m*.72*smoothstep(1.05,.8,y));
  vec2 q=floor(p/12.); float s=step(.984,h(q))*smoothstep(.46,.10,y)*(1.-m)*smoothstep(.30,.06,length(fract(p/12.)-.5)); c+=s*(.55+.40*sin(t*3.+h(q+7.)*40.)); return vec4(c,1.); }`;

export function draw(c, s) {
  const { k, t, u, cue, cam } = c, far = c.L('far'), mid = c.L('mid'), near = c.L('near'), n = s.pct.value, mix2 = (a, b, q) => [k.mix(a[0], b[0], q), k.mix(a[1], b[1], q)];
  cam.cx = HUB[0]; cam.cy = 1040; cam.z = 1.07 - .06 * k.ease(t, c.start - .3, cue.pct + .4); cam.x = 7 * Math.sin(u * .9);
  c.view(far, .6, (g) => g.drawImage(s.far, -80, 400, 1240, 1000));
  /* when the pass for a lamp arrives, and where that lamp is by then: the wheel keeps turning */
  const a = cue.completing - .62, b = cue.pct + .04, when = (i) => a + (b - a) * i / (n - 1), turn = .11 * u - .24, lamp = (i) => { const q = (i + .5) / ALL * Math.PI * 2 - Math.PI / 2 + turn; return [HUB[0] + Math.cos(q) * RIM, HUB[1] + Math.sin(q) * RIM]; }, lit = unit((t - a) / (b - a)), bang = k.hit(t, cue.pct, 4);
  const go = when(0) - FLY, stop = when(n - 1) - FLY, hop = Math.sin(unit((t - cue.pct + .02) / .42) * Math.PI) * 44, feet = [FEET[0], FEET[1] - hop], lean = t < go ? -.05 * k.ease(t, go - .5, go) : t < stop ? .03 * Math.sin((t - go) * 34) : .02 * Math.sin(u * 3);
  const HELD = [[-38, -222], [-62, -274]], AWAY = [[62, -216], [108, -264]], UP = [[58, -240], [64, -306]], beat = ((t - go) * 5.6) % 1, q = t < go ? 0 : beat < .35 ? k.ease(beat, 0, .35) : 1 - (beat - .35) / .65, up = k.out(t, stop + .08, .36), arm = [0, 1].map((i) => mix2(mix2(HELD[i], AWAY[i], q), UP[i], up)), hand = [FEET[0] + AWAY[1][0] * BIG, FEET[1] + AWAY[1][1] * BIG];
  c.view(mid, 1, (g) => {
    g.drawImage(s.land, -80, HZ + 10, 1240, 900); glow(g, 510, 1240, 640, '255,176,92', .16 + .34 * lit + .2 * bang, .28); shade(g, 270, HZ + 30, 120, 13, '#1c0c34', .5); shade(g, 760, HZ + 30, 120, 13, '#1c0c34', .5);
    /* the wheel */
    for (let i = 0; i < 20; i++) { const w = (i + .5) / 20 * Math.PI * 2 - Math.PI / 2 + turn; put(g, s.cabins[i % 4], HUB[0] + Math.cos(w) * (RIM + 40), HUB[1] + Math.sin(w) * (RIM + 40), 1.02, false, .12 * Math.sin(u * 2.4 + i * 1.3)); }
    put(g, s.wheel, HUB[0], HUB[1], 1, false, turn); g.drawImage(s.legs, HUB[0] - 400, HUB[1] - 20, 800, 700); put(g, s.sign, HUB[0], HUB[1], .93, false, -turn * .6); const gone = 1 - k.leave(t, cue.pct - .26, .24); if (gone > .01) put(g, s.mark, HUB[0], HUB[1], gone * (1 + .03 * Math.sin(u * 4)), false, -.45 + .12 * Math.sin(u * 2.2)); glow(g, HUB[0], HUB[1], 560, '255,176,80', .10 * lit + .34 * bang);
    g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i++) { const e = k.pop(t, when(i), .24); if (e <= 0) continue; const [x, y] = lamp(i), h = k.hit(t, when(i), 6); g.globalAlpha = Math.min(1, .80 + .20 * Math.sin(u * 7 - i * .55) + h); put(g, s.lamp, x, y, e * (1 + .7 * h)); } g.restore();
    for (let i = 0; i < n; i++) { const e = k.pop(t, when(i), .24); if (e > 0) { const [x, y] = lamp(i); fill(g, oval(x, y, 9.5 * Math.min(1.1, e)), '#fff3b0'); } }
    /* the stall, and its balloons */
    const Y0 = 1318; shade(g, 890, Y0 + 2, 150, 14, '#140a2c', .6); put(g, s.stall, 884, Y0, .88); glow(g, 884, Y0 - 144, 200, '255,190,100', .14);
    const B = [[-70, -372, 38, TEAL], [64, -392, 40, RED], [-6, -432, 44, SUN], [-34, -336, 36, CREAM], [38, -330, 37, PINK]], sway = (i) => 9 * Math.sin(u * 1.9 + i * 1.1); B.forEach(([x, y], i) => line(g, `M884 ${Y0 - 234}Q${884 + x * .4} ${Y0 + y + 100} ${884 + x + sway(i)} ${Y0 + y + 46}`, 2.4, '#fff0d0')); B.forEach(([x, y, r, col], i) => balloon(g, 884 + x + sway(i), Y0 + y + 4 * Math.sin(u * 2.3 + i), r, col));
    /* him, and the arm that throws */
    shade(g, FEET[0], FEET[1] + 2, 120 - hop * .8, 15, '#140a2c', .62); g.save(); g.translate(...feet); g.rotate(lean); g.scale(BIG, BIG); if (t < go + .05) put(g, s.ball, arm[1][0] - 2, arm[1][1] - 12, .62, false, -.5 + .06 * Math.sin(u * 5));
    limb(g, arm[0][0] < 0 ? -10 : 18, -190, ...arm[0], 13.5, 11.5, '#f6e0b4', '#a8835c'); limb(g, ...arm[0], ...arm[1], 11.5, 8.5, '#f6e0b4', '#a8835c'); fill(g, oval(...arm[1], 9.5), '#5b3320'); put(g, s.him, 0, 0); g.restore();
    /* the passes, one for every three lamps so they can be told apart, the ones that are nearly there at the back */
    for (let i = 0; i < n; i += 3) { const e = (t - when(i) + FLY) / FLY; if (e <= 0 || e >= 1) continue; const [x, y] = lamp(i), p = (w) => { const v = 1 - w, X = k.mix(hand[0], x, .5) + s.swing[i][0], Y = k.mix(hand[1], y, .5) + s.swing[i][1]; return [v * v * hand[0] + 2 * v * w * X + w * w * x, v * v * hand[1] + 2 * v * w * Y + w * w * y]; }, [X, Y] = p(e), [x1, y1] = p(Math.min(1, e + .02)); for (let j = 0; j < 8; j++) { const from = p(Math.max(0, e - .26 + j * .03)), to = p(Math.max(0, e - .23 + j * .03)); line(g, `M${from.join(' ')}L${to.join(' ')}`, k.mix(16, 8, e) * (j + 1) / 8, `rgba(255,214,120,${.07 + .075 * j})`, 'butt'); } put(g, s.ball, X, Y, k.mix(.92, .50, e), false, Math.atan2(y1 - Y, x1 - X)); } });
  c.view(near, 2.2, (g) => { g.save(); g.translate(540, 0); g.rotate(.012 * Math.sin(u * 1.6)); g.translate(-540, 0); g.drawImage(s.near, -120, 20, 1320, 620); g.restore(); });
  c.title(c.say('{}%', s.pct), HUB[0], 660, { at: cue.pct - .05, size: 400, fit: 520, hit: cue.pct + .1 }); c.note('OF PASSES', HUB[0], 744, { at: cue.passes - .1, size: 92, fit: 400 }); c.note(c.say('LAST {} STARTS', s.starts), HUB[0], 818, { at: cue.passes + .05, size: 74, fit: 330 });
  return { layers: [c.P('dusk', DUSK), 'far', 'mid', 'near'], epic: { to: [510, 900], deep: .06 }, finish: { glow: .24, from: .80 } };
}
