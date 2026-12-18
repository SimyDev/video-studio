/* Fifth Avenue at sunrise, in real perspective: a deli on the corner, taxis, a steam pipe, and a banner across the street with the news.
   The round he was traded for is the name of the avenue, on the sign at the corner. */
import { BLUE, BROWN, CORAL, CREAM, NAVY, PEACH, RED, SKIN, TEAL, YELLOW, blt, oval, path, plane, print, round, sheet, walker } from './pen.js';
const CX = 664, HY = 926, EYE = 2, F = 1000;
const P = (x, y, z) => [CX + F * x / z, HY - F * (y - EYE) / z], quad = (...c) => path(...c.flatMap((q) => P(...q)));

/* One side of a building along the avenue, with its windows. */
function wall(k, p, r, x, z0, z1, high, color, { lit = .2, glass = '#3d5c96', shine = '#ffe0a6', shade = [.75, .25], floor = 3.5 } = {}) {
  const haze = (c, z) => k.blend(c, '#ffdcae', Math.min(.82, Math.max(0, (z - 22) / 120))), far = (z0 + z1) / 2, w = Math.max(.9, Math.min(5, 62 / far)), side = Math.sign(x), ink = k.blend(NAVY, '#c98a78', Math.min(.8, Math.max(0, (far - 24) / 110)));
  const a = P(x, 0, z0)[0], b = P(x, 0, z1)[0]; p.fill(quad([x, 0, z0], [x, 0, z1], [x, high, z1], [x, high, z0]), haze(color, far), w, [a, 0, b, 0, ...shade], ink);
  for (let y = 5; y < high - 2.4; y += floor) for (let z = z0 + .8; z < z1 - 1.4; z += far > 60 ? 4.2 : 2.5) {
    if (P(x, y, z)[1] < -60) continue; const on = r() < lit, deep = far > 60 ? 2.4 : 1.4, d = quad([x, y, z], [x, y, z + deep], [x, y + 2, z + deep], [x, y + 2, z]); p.fill(d, haze(on ? shine : glass, far), far > 44 ? 0 : w * .6, null, ink);
    if (!on && far < 50) p.tint(quad([x, y + .9, z], [x, y + 1.7, z + deep], [x, y + 2, z + deep], [x, y + 2, z]), haze('#7f9cd0', far)); if (far < 50) p.fill(quad([x - side * .12, y - .25, z - .12], [x - side * .12, y - .25, z + deep + .12], [x - side * .12, y, z + deep + .12], [x - side * .12, y, z - .12]), haze(CREAM, far), w * .5, null, ink);
  }
  for (const [y, h, out] of [[high - .7, .9, .7], [4, .5, .35]]) p.fill(quad([x - side * out, y, z0], [x - side * out, y, z1], [x - side * out, y + h, z1], [x - side * out, y + h, z0]), haze(CREAM, far), w * .8, null, ink);
  if (far < 70) for (let z = z0 + .6; z < z1 - 2.6; z += 4.4) { const c = [RED, TEAL, YELLOW, '#7a4fa8'][r() * 4 | 0]; p.fill(quad([x, 3.5, z], [x, 3.5, z + 3.2], [x - side * 1.3, 2.6, z + 3.2], [x - side * 1.3, 2.6, z]), haze(c, far), w * .8, null, ink); p.fill(quad([x, .5, z + .2], [x, .5, z + 3], [x, 2.6, z + 3], [x, 2.6, z + .2]), haze('#ffe6b0', far), w * .6, null, ink); }
}
/* A taxi from behind, 200 wide, its wheels on 0. */
const taxi = (p) => { p.S.save(); p.tone(oval(0, 2, 122, 13), 0, 0, 1, 0, .95, .95); p.S.restore(); for (const x of [-82, 52]) p.fill(round(x, -34, 30, 38, 7), NAVY, 5); p.fill('M-100 -22L-100 -80C-98 -94 -88 -99 -78 -102L-58 -144C-54 -152 -46 -154 -38 -154L38 -154C46 -154 54 -152 58 -144L78 -102C88 -99 98 -94 100 -80L100 -22C60 -14 -60 -14 -100 -22Z', YELLOW, 6, [-100, 0, 100, 0, .75, .1]); p.fill('M-54 -104L-42 -143L42 -143L54 -104Z', '#2c4272', 5); p.tint('M-30 -108L-12 -140L8 -140L-10 -108Z', '#7f9cd0'); for (let i = 0; i < 10; i++) p.tint(round(-90 + i * 18, i % 2 ? -78 : -70, 18, 8, 0), NAVY); for (const x of [-94, 68]) p.fill(round(x, -62, 26, 16, 4), '#ff4d2e', 4); p.fill(round(-30, -56, 60, 22, 3), CREAM, 4); p.fill(round(-100, -32, 200, 14, 6), '#c9d3e6', 4.5); p.fill(round(-28, -174, 56, 20, 5), CREAM, 4.5); };

export function prepare(k) {
  const s = {}, r = k.rng(7);
  s.street = sheet(k, 1160, 1920, (p) => {
    /* the far end */
    for (const [x, w, h] of [[-44, 24, 34], [-20, 26, 20], [8, 30, 28], [36, 26, 16], [62, 28, 38]]) p.fill(round(CX + x - w / 2, HY - h, w, h + 8, 0), '#f7a77c', 1.6, null, '#d97f68');
    wall(k, p, r, 7, 70, 130, 44, '#f29a72', { lit: .1, shade: [.12, 0] }); wall(k, p, r, -3.6, 62, 120, 40, '#8fa3d4', { lit: .1, shade: [.3, .1] });
    wall(k, p, r, 7, 46, 70, 27, '#ffb877', { shade: [.2, .05] }); wall(k, p, r, -3.6, 44, 62, 33, '#7d93c9', { shade: [.45, .25] });
    wall(k, p, r, 7, 29, 46, 37, '#e9805f', { shade: [.3, .08], glass: '#4a6cab' }); wall(k, p, r, -3.6, 28, 44, 25, '#93a6d6', { shade: [.5, .35] });
    wall(k, p, r, 7, 12, 29, 19, '#f3a45f', { lit: .12, shade: [.12, .34], glass: '#4a6cab' });
    /* ground: road, pavements, lines, light from the far end */
    const road = k.ramp(p.F, 0, HY, 0, 1920, [[0, '#ffe0a6'], [.12, '#f6bd98'], [.34, '#c9a4b4'], [.7, '#8288b8'], [1, '#4c5a94']]); p.fill(path(CX - 3, HY, CX + 3, HY, 2600, 1940, -2600, 1940), road, 0); p.tone(path(-100, 1340, 1300, 1340, 1300, 1940, -100, 1940), 0, 1340, 0, 1920, 0, .34);
    p.tint(path(CX + 10, HY + 4, CX + 34, HY + 4, 1010, 1940, 430, 1940), k.ramp(p.F, 0, HY, 0, 1840, [[0, 'rgba(255,246,206,.95)'], [.4, 'rgba(255,220,160,.45)'], [1, 'rgba(255,200,150,0)']]));      /* the sun on the road */
    p.fill(quad([5, 0, 8.6], [5, 0, 130], [7.1, 0, 130], [7.1, 0, 8.6]), k.ramp(p.F, 0, 930, 0, 1160, [[0, '#ffe3bd'], [1, '#d9c3c6']]), 3); p.fill(quad([5, -.16, 8.6], [5, -.16, 130], [5, 0, 130], [5, 0, 8.6]), '#b58f9c', 2.4); p.fill(quad([-2.1, 0, 9.6], [-2.1, 0, 120], [-12, 0, 120], [-12, 0, 9.6]), k.ramp(p.F, 0, 930, 0, 1150, [[0, '#ffe3bd'], [1, '#c3b4cb']]), 3); p.fill(quad([-2.1, -.18, 9.6], [-12, -.18, 9.6], [-12, 0, 9.6], [-2.1, 0, 9.6]), '#8c7d9c', 3);
    for (let z = 10; z < 90; z *= 1.22) p.tint(quad([1.4, 0, z], [1.4, 0, z * 1.1], [1.62, 0, z * 1.1], [1.62, 0, z]), '#fff4df');
    for (let x = -9; x < 9; x += 1.15) p.tint(quad([x, 0, 3.0], [x, 0, 5.4], [x + .58, 0, 5.4], [x + .58, 0, 3.0]), k.ramp(p.F, 0, 1300, 0, 1600, [[0, '#fff0d6'], [1, '#cfcbe2']])); for (let i = 0; i < 60; i++) { const z = 2.3 + r() * 6, x = -4 + r() * 8, [a, b] = P(x, 0, z); p.line(`M${a} ${b}l${12 + r() * 46} ${r() * 5 - 2}`, 1.8, 'rgba(20,33,61,.35)'); }
    p.fill(oval(...P(2.2, 0, 7.2), 78, 17), '#6b709f', 4); p.line(oval(...P(2.2, 0, 7.2), 60, 12), 2.5);
    /* the side of the corner building, then its front with the deli */
    wall(k, p, r, -3.6, 11, 28, 22, '#a9503f', { lit: .28, glass: '#2f4878', shade: [.95, .6] });
    const [L, G] = P(-9.5, 0, 11), R = P(-3.6, 0, 11)[0], W = R - L; p.fill(round(L, -60, W, G + 60, 0), '#cf6148', 6, [L, 0, R, 0, .55, .12]);
    for (let y = 470; y < 660; y += 13) for (let x = L + (y % 2) * 17; x < R - 20; x += 34) if (r() < .32) p.line(`M${x} ${y}l20 0`, 2, '#8f3a2c');
    for (const x of [34, 190]) { p.fill(round(x, 500, 104, 122, 3), '#2f4878', 5); p.tint(path(x + 8, 590, x + 70, 508, x + 96, 508, x + 34, 614), '#6d8bc4'); p.line(`M${x + 52} 500L${x + 52} 622M${x} 560L${x + 104} 560`, 5); p.fill(round(x - 9, 620, 122, 14, 2), CREAM, 4.5); p.fill(round(x - 7, 486, 118, 15, 2), CREAM, 4.5); } p.fill(round(206, 590, 40, 32, 4), '#b5522f', 4); for (const [x, y] of [[212, 580], [226, 570], [240, 582]]) p.fill(oval(x, y, 11, 13), '#5fa83e', 3.4);
    /* the sign and the awning */
    p.fill(round(L, 652, W + 8, 96, 4), '#12604f', 6, [0, 652, 0, 748, 0, .4]); p.line(`M${L} 664L${R - 2} 664M${L} 737L${R - 2} 737`, 3, YELLOW);
    const top = 748, low = 836, n = 11; for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, x = (q) => L + (W + 8) * q, X = (q) => L - 24 + (W + 64) * q; p.fill(`M${x(a)} ${top}L${x(b)} ${top}L${X(b)} ${low}Q${(X(a) + X(b)) / 2} ${low + 26} ${X(a)} ${low}Z`, i % 2 ? CREAM : RED, 4.5, [0, top, 0, low + 20, 0, .55]); }
    /* the window: light, sausages, and the sandwich */
    p.fill(round(L + 20, 856, 214 - L, 170, 4), '#ffd86b', 6); p.tint(round(L + 20, 962, 214 - L, 62, 0), '#f0a33c'); p.fill(round(L + 20, 998, 214 - L, 28, 0), '#8c4a24', 4);
    for (let x = 24; x < 220; x += 29) { const h = 18 + r() * 26; p.line(`M${x} 858L${x} 868`, 3); p.fill(round(x - 8, 866, 16, h, 8), ['#b23a26', '#8c2f22', '#d9744a'][r() * 3 | 0], 3.4); }
    p.at(112, 998, .82, (q) => blt(q, k.rng(3), 5)); p.fill(round(22, 994, 182, 9, 4), CREAM, 4);
    p.tint(path(-30, 1000, 60, 860, 86, 860, -4, 1000), 'rgba(255,255,255,.35)');
    /* the door */
    p.fill(round(246, 856, 92, 256, 3), '#12604f', 6, [246, 0, 338, 0, .5, 0]); p.fill(round(260, 872, 64, 150, 3), '#ffe08a', 5); p.tint(path(262, 1000, 306, 874, 322, 874, 284, 1018), 'rgba(255,255,255,.45)'); p.fill(round(276, 926, 34, 26, 3), RED, 3.4); p.fill(oval(327, 1040, 5), YELLOW, 3);
    /* fruit and flowers on the pavement */
    for (const [x, c, hi] of [[2, '#f08a24', '#ffc05e'], [78, RED, '#ff8a6b'], [154, '#7cc24e', '#b8e07a']]) { for (let i = 0; i < 12; i++) { const X = x + 10 + (i % 4) * 17, Y = 1056 - (i / 4 | 0) * 11; p.fill(oval(X, Y, 10), c, 3); p.tint(oval(X - 3, Y - 4, 3), hi); } p.fill(path(x - 2, 1058, x + 72, 1058, x + 66, 1098, x + 4, 1098), '#c98a4c', 4.5, [0, 1058, 0, 1098, .1, .7]); p.line(`M${x} 1072L${x + 70} 1072M${x + 2} 1085L${x + 68} 1085`, 2.6); }
    for (const [x, c] of [[236, '#ff8fb0'], [372, YELLOW], [412, '#c98ae0']]) { for (let i = 0; i < 9; i++) { const X = x + (r() - .5) * 46, Y = 1060 - r() * 42; p.line(`M${x} 1090L${X} ${Y}`, 3, '#3f7a30'); p.fill(oval(X, Y, 9 + r() * 4), c, 3); p.tint(oval(X, Y, 3), CREAM); } p.fill(path(x - 22, 1074, x + 22, 1074, x + 16, 1122, x - 16, 1122), '#9fb3d6', 4.5, [x - 20, 0, x + 20, 0, 0, .6]); }
  }, { ox: 40 });

  s.pipe = sheet(k, 160, 400, (p) => { p.fill(path(-44, 0, 44, 0, 34, -30, -34, -30), '#f07a2c', 5); for (let i = 0; i < 6; i++) p.fill(round(-28, -70 - i * 40, 56, 42, 2), i % 2 ? '#f07a2c' : CREAM, 5, [28, 0, -28, 0, 0, .75]); p.fill(oval(0, -270, 28, 9), NAVY, 5); p.fill(round(-34, -280, 68, 14, 5), '#f07a2c', 5); }, { ox: 80, oy: 380 });
  s.taxi = sheet(k, 260, 220, taxi, { ox: 130, oy: 196, size: 1.5 });
  s.him = sheet(k, 420, 500, (p) => walker(p, 'walk', 5), { ox: 200, oy: 470, size: 1.6 });
  /* the banner, on ropes */
  s.banner = sheet(k, 1160, 460, (p) => { p.line('M-30 60L66 92M-30 400L72 352M1110 40L978 88M1110 420L972 348', 6); const d = 'M64 88C300 106 720 106 980 84L972 352C720 372 300 372 72 356Z'; p.fill(d, '#4f2a86', 7, [0, 250, 0, 372, 0, .7]); p.line('M80 102C300 120 720 120 964 100M86 342C300 357 720 357 958 338', 4, YELLOW); for (const [x, y] of [[84, 116], [958, 114], [92, 330], [952, 326]]) p.fill(oval(x, y, 9), CREAM, 4); for (const x of [250, 420, 610, 790]) p.tone(`M${x} 96C${x + 26} 180 ${x - 20} 270 ${x + 10} 364L${x + 44} 364C${x + 20} 270 ${x + 56} 180 ${x + 34} 96Z`, x, 0, x + 44, 0, .34, 0); }, { ox: 40 });
  /* the corner post: dark and near, with the signs and the light */
  s.post = sheet(k, 460, 1960, (p) => { p.fill(round(352, 500, 34, 1460, 6), '#22345e', 6, [352, 0, 386, 0, .2, .9]); p.fill(round(336, 1500, 66, 460, 10), '#22345e', 6, [336, 0, 402, 0, .2, .9]); p.fill(oval(369, 494, 22, 20), '#22345e', 6); p.tint(round(357, 506, 6, 980, 3), '#ffc08a');
    p.fill(round(58, 520, 300, 96, 10), '#0f7a52', 7, [0, 520, 0, 616, 0, .25]); p.line(round(68, 530, 280, 76, 6), 3.4, CREAM); p.fill('M28 640L318 640L318 628L358 668L318 708L318 696L28 696Z', NAVY, 6); p.line('M36 647L324 647L324 642L349 668L324 694L324 689L36 689Z', 3, CREAM);
    p.fill(round(300, 776, 92, 216, 16), YELLOW, 7, [300, 0, 392, 0, 0, .7]); for (const [y, c] of [[812, '#7a2418'], [884, '#7a5a18'], [956, '#3ddc84']]) { p.fill(oval(346, y, 26), c, 5); p.line(`M316 ${y - 16}C326 ${y - 40} 366 ${y - 40} 376 ${y - 16}`, 6); } p.tint(oval(338, 948, 8), '#d6ffe4'); }, { ox: 0 });
  /* a hydrant with a pigeon on it, right in front of us */
  s.hydrant = sheet(k, 420, 560, (p) => { p.fill(round(70, 420, 220, 140, 8), '#8f2a22', 8, [70, 0, 290, 0, 1, .5]); p.fill('M94 430L94 210C94 130 266 130 266 210L266 430Z', '#c23a2a', 8, [94, 0, 250, 0, 1, .25]); p.fill(round(74, 196, 212, 34, 10), '#c23a2a', 8, [74, 0, 286, 0, 1, .3]); p.fill(round(44, 270, 60, 76, 14), '#c23a2a', 8, [44, 0, 104, 0, 1, .6]); p.fill(round(256, 270, 62, 76, 14), '#c23a2a', 8, [256, 0, 318, 0, .7, .2]); p.fill(oval(180, 306, 42), '#c23a2a', 8, [140, 0, 222, 0, .9, .2]); p.fill(oval(180, 306, 17), '#8f2a22', 6);
    p.fill('M110 138C104 96 150 64 196 72C206 40 240 30 258 48L280 58L260 66C262 96 250 130 220 142C180 152 130 150 110 138Z', '#6f82ad', 7, [110, 0, 250, 0, .9, .2]); p.fill('M110 138C80 142 58 150 44 162C80 168 120 160 150 142Z', '#4a5f90', 7); p.fill('M128 120C150 96 190 96 206 112C190 136 150 142 128 120Z', '#8fa0c6', 5); p.line('M150 112L186 128M142 120L172 134', 4); p.tint('M204 78C216 92 236 92 250 80L246 100C230 108 212 104 200 94Z', '#5fc0a0'); p.tint(oval(246, 55, 5), '#ff8a3c'); p.line('M190 146L190 160M206 144L208 158', 6, '#f08a24'); }, { size: 1.25 });
  return s;
}

/* The sunrise at the end of the avenue. */
const SKY = `vec4 pixel(vec2 p){ vec2 d=p-sun; float far=length(d*vec2(1.,.82)), q=clamp(p.y/930.,0.,1.); vec3 c=mix(vec3(.35,.60,.84),vec3(.62,.80,.86),smoothstep(0.,.45,q)); c=mix(c,vec3(1.,.86,.62),smoothstep(.28,.78,q)); c=mix(c,vec3(1.,.66,.42),smoothstep(.72,1.,q)*.8);
  for(int i=0;i<4;i++){ float f=float(i); c=mix(c,vec3(1.,.93,.70),smoothstep(3.,-3.,far-(96.+f*62.+6.*sin(t*.8+f)))*.22); } c=mix(c,vec3(1.,.985,.90),smoothstep(2.,-2.,far-66.));
  float w=fb(vec2(p.x*.0045+t*.01,p.y*.016)); c=mix(c,vec3(1.,.95,.86),smoothstep(.565,.575,w)*smoothstep(760.,560.,p.y)*.8); c*=.96+.08*fb(p*.01); return vec4(c,1.); }`;
/* Light that falls down the street, over what is far away. */
const BEAM = `vec4 pixel(vec2 p){ vec2 d=p-sun; float far=length(d), a=atan(d.y,d.x), ray=step(.52,n(vec2(a*9.,t*.05)))*smoothstep(760.,120.,far)*.16; float g=exp(-far/170.)*.50+exp(-far/420.)*.20+ray; return vec4(vec3(1.,.80,.46)*g,g*.55); }`;

export function draw(k, t, s, t0) {
  const u = t - t0, sun = [CX + 16, 842 - u * 2], back = plane(k, 'b1back'), mid = plane(k, 'b1mid'), near = plane(k, 'b1near'), type = k.layer('b1type'), write = { font: 'number', align: 'center' };
  back.lay(s.street, -40, 0);
  const car = (x, z, w = 1.95) => { const [a, b] = P(x, 0, z), q = F * w / z / 200; back.lay(s.taxi, a - 130 * q, b - 196 * q, q); }; car(1.0, 30 + u * 1.2); car(2.9, 17 + u * .5); car(3.55, 10.6 + u * .15);
  /* steam: it comes out of the pipe, and the sun is behind it */
  const [px, py] = P(1.15, 0, 9.4), z = .92, puffs = []; for (let i = 0; i < 15; i++) { const q = (i / 15 + t * .05) % 1, sway = Math.sin(i * 2.4 + t * .4); puffs.push([px - 10 - q * 150 + sway * 46 * q, py - 262 - q * 330, 20 + 66 * Math.sin(Math.min(1, q * 1.15) * 2.6) * (.75 + .25 * Math.sin(i * 5.1))]); }
  mid.puff(puffs, '#fffaf0', 4.5, [px + 60, py - 500, px - 260, py - 420, .02, .42], '#8a7aa6'); puffs.forEach(([x, y, a], i) => { if (i % 2) mid.line(`M${x - a * .5} ${y + a * .1}A${a * .52} ${a * .52} 0 0 1 ${x + a * .3} ${y - a * .38}`, 3, '#a796ba'); }); mid.lay(s.pipe, px - 80 * z, py - 380 * z, z);
  mid.lay(s.banner, -40, 92 + 3 * Math.sin(t * 1.3));
  const by = 92 + 3 * Math.sin(t * 1.3); k.text(type, 'VIKINGS', 518, by + 252, { ...write, size: k.fill('VIKINGS', 806), color: YELLOW }); k.text(type, 'GAVE UP ON J.J. McCARTHY', 520, by + 324, { ...write, size: k.fill('GAVE UP ON J.J. McCARTHY', 800), color: CREAM });
  k.text(type, 'DELI', 176, 728, { ...write, size: 74, color: YELLOW, track: .06 });

  /* him, and his wet feet on the crossing */
  const [hx, hy] = P(-.42, 0, 4.6), step = Math.sin(t * 3.2); near.F.fillStyle = 'rgba(64,60,120,.34)'; near.F.fill(path(hx - 44, hy - 4, hx + 44, hy - 4, hx - 20, 1920, hx - 330, 1920));
  [3.86, 3.36, 2.96, 2.63, 2.36].forEach((d, i) => { const [a, b] = P(-.46 + (i % 2 ? .13 : -.13) - i * .055, 0, d), q = 1.5 * F / d / 560; print(near, a, b, q, .04, i % 2 === 0, .62, 'rgba(34,42,96,.82)'); });
  near.lay(s.him, hx - 200, hy - 470 + Math.abs(step) * 3); k.text(type, 'JJ', hx - 2, hy - 232, { ...write, size: 62, color: CREAM });
  /* the corner */
  const X = 606 - u * 3; near.lay(s.post, X, 0); near.lay(s.hydrant, -86 - u * 4, 1500);
  k.text(type, k.say('{} AV', k.stat('trade_pick_round')), X + 208, 590, { ...write, size: 66, color: CREAM }); k.text(type, k.say('{}TH-ROUND PICK', k.stat('trade_pick_round')), X + 176, 680, { ...write, size: 31, color: CREAM, fit: 262 });
  return [k.pass(SKY, { sun }, { to: 'b1sky' }), back.print(), k.pass(BEAM, { sun }, { to: 'b1beam', size: .5 }), mid.print(), near.print(), 'b1type'];
}
