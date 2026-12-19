/* 12. The road movie. A red dirt road through Georgia on a hot afternoon, with a peach stand for every pass in a row that arrived. */
import { fill, glow, grad, line, oval, poly, put, round, sprite } from './oil.js';
import { back as helmetBack, ball, limb } from './hero.js';
const HZ = 640;
/** The road: a from 0 (near) to 1 (far). x, y and how large things are. */
const at = (a) => { const z = 1 / (1 + 7.2 * a), y = HZ + 780 * z, bend = Math.sin(a * 5.4 + .5) * 250 * (1 - a * .4) * a ** .5; return [560 + bend * (.5 + z * .5) - 30, y, z]; };
const WIDE = 250;

function stand(g, i, r) {
  fill(g, oval(10, 2, 120, 15), 'rgba(70,16,10,.5)'); for (const x of [-92, 92]) line(g, `M${x} 0L${x} -176`, 10, '#7a4426'); fill(g, poly(-100, -78, 100, -78, 94, 0, -94, 0), grad(g, 0, -78, 0, 0, '#f2c88a', '#a8622e')); for (let y = -60; y < 0; y += 20) line(g, `M-96 ${y}L96 ${y}`, 3.5, '#7a4022');
  /* the awning */
  for (let j = 0; j < 7; j++) fill(g, poly(-84 + j * 24, -224, -60 + j * 24, -224, -78 + j * 33.4 + 0, -166, -112 + j * 32, -166), j % 2 ? '#fff4dc' : ['#f07a3a', '#e85a4a', '#f2a03a'][i % 3]); for (let j = 0; j < 7; j++) fill(g, oval(-96 + j * 32, -166, 16, 13), j % 2 ? '#f0dcc0' : ['#c8521c', '#b8342c', '#d07a1c'][i % 3]);
  /* peaches */
  for (let j = 0; j < 3; j++) for (let x = -78 + j * 12; x <= 78 - j * 12; x += 25) fill(g, oval(x, -88 - j * 19, 15, 14), round(g, x - 5, -94 - j * 19, 20, '#ffe08a', '#ff9a50', '#d8483a'));
}

export function prepare(k) {
  const s = { run: k.stat('shedeur_record_streak') }, r = k.rng(16);
  s.hills = k.canvas(1240, 900, (g) => { g.translate(80, 0); for (const [seed, y, h, a, b] of [[2, 590, 40, '#7aa8b8', '#5a8aa0'], [5, 622, 34, '#6a9c6a', '#4a7c54'], [9, 646, 22, '#8ab04a', '#5a8c3c']]) { let d = 'M-80 900'; for (let x = -80; x <= 1160; x += 10) d += `L${x} ${y + k.hill(x * 1.6, seed, h)}`; fill(g, `${d}L1160 900Z`, grad(g, 0, y - h, 0, y + 90, a, b)); for (let i = 0; i < 60; i++) { const x = r() * 1240 - 80, Y = y + k.hill(x * 1.6, seed, h) + 4; fill(g, oval(x, Y, 16 + r() * 18, 12 + r() * 9), i % 2 ? b : k.blend(b, '#1c4a3a', .4)); } } });
  s.land = k.canvas(1240, 1400, (g) => { g.translate(80, -600); fill(g, poly(-80, HZ, 1160, HZ, 1160, 1960, -80, 1960), grad(g, 0, HZ, 0, 1700, '#a8c050', [.2, '#7ca43c'], [.6, '#4c7c30'], '#234a28'));
    /* rows of peach trees */
    for (let j = 0; j < 9; j++) { const a = .98 - j * .105, z = 1 / (1 + 7.2 * a), y = HZ + 780 * z, [cx] = at(a); for (let i = -9; i <= 9; i++) { const x = cx + i * 330 * z; if (Math.abs(i) < 2) continue; fill(g, oval(x + 20 * z, y + 3, 110 * z, 20 * z), 'rgba(20,50,30,.45)'); line(g, `M${x} ${y}L${x} ${y - 70 * z}`, 17 * z, '#5a3420'); for (let q = 0; q < 12; q++) { const u = r() * 6.28, d = r() * 70 * z; fill(g, oval(x + Math.cos(u) * d, y - 124 * z + Math.sin(u) * d * .7, 40 * z, 32 * z), ['#2c6a34', '#4c9040', '#86b84a', '#1c4c30'][q % 4]); } for (let q = 0; q < 6; q++) fill(g, oval(x + (r() - .5) * 130 * z, y - 124 * z + (r() - .5) * 90 * z, 10 * z, 10 * z), '#ff8a4a'); } }
    const strip = (w, color, off = 0) => { for (let i = 299; i >= 0; i--) { const [x0, y0, z0] = at(i / 300), [x1, y1, z1] = at((i + 1) / 300); g.fillStyle = color(i / 300); g.beginPath(); g.moveTo(x0 + (off - w) * z0, y0 + 1.5); g.lineTo(x0 + (off + w) * z0, y0 + 1.5); g.lineTo(x1 + (off + w) * z1, y1); g.lineTo(x1 + (off - w) * z1, y1); g.fill(); } const [x, y] = at(0); g.fillStyle = color(0); g.beginPath(); g.moveTo(x + off - w, y); g.lineTo(x + off + w, y); g.lineTo(x + (off + w) * 1.7, 1960); g.lineTo(x + (off - w) * 1.7, 1960); g.fill(); };
    strip(WIDE + 44, (a) => k.blend('#8a3018', '#c87a4a', a)); strip(WIDE, (a) => k.blend('#d8502a', '#f0a070', a)); strip(54, (a) => k.blend('#b83a1c', '#e08a58', a), -110); strip(54, (a) => k.blend('#b83a1c', '#e08a58', a), 110); strip(34, (a) => k.blend('#f08048', '#f8bc8a', a), 8);
    for (let i = 0; i < 260; i++) { const a = r() ** 1.5, [x, y, z] = at(a), o = (r() * 2 - 1) * WIDE; line(g, `M${x + o * z} ${y}l${40 * z} 0`, 5 * z + 1, i % 2 ? 'rgba(255,190,130,.6)' : 'rgba(110,30,16,.45)'); }
    for (let i = 0; i < 420; i++) { const y = 900 + r() ** .8 * 1000, x = r() * 1240 - 80, z = (y - HZ) / 780, [cx] = at(Math.max(0, (1 / z - 1) / 7.2)); if (Math.abs(x - cx) < (WIDE + 50) * z) continue; line(g, `M${x} ${y}l${(r() - .5) * 24} ${-24 - r() * 40 * z}`, 4 + 3 * z, ['#b8cc5a', '#2c5c2c', '#7ca43c', '#e8d070'][i % 4]); } });
  s.stands = [0, 1, 2].map((i) => sprite(k, 270, 260, (g) => stand(g, i, r), { size: 1.6, ox: 135, oy: 245, rims: [[-5, -6, '#fff6cc', .85, 1.6]] }));
  /* his convertible, from behind */
  s.car = sprite(k, 460, 340, (g) => { fill(g, oval(0, 0, 200, 20), 'rgba(70,14,10,.6)'); for (const x of [-140, 140]) fill(g, 'M' + (x - 30) + ' -60L' + (x + 30) + ' -60L' + (x + 26) + ' 4L' + (x - 26) + ' 4Z', '#140a10'); fill(g, 'M-120 -150C-110 -206 110 -206 120 -150Z', '#8ab4c8'); line(g, 'M-120 -150C-110 -206 110 -206 120 -150', 8, '#f6ecd8');
    fill(g, 'M-84 -110L-84 -150C-80 -166 -26 -166 -22 -150L-22 -110ZM22 -110L22 -150C26 -166 80 -166 84 -150L84 -110Z', '#6a2c18'); limb(g, -88, -168, -128, -150, 13, 10, '#fff0d0', '#b89a74'); fill(g, 'M-96 -128C-96 -176 -14 -176 -14 -128Z', grad(g, -96, 0, -14, 0, '#fff4da', '#c9a878')); helmetBack(g, -55, -208, 31);
    fill(g, 'M-196 -92C-196 -126 -170 -132 -140 -132L140 -132C170 -132 196 -126 196 -92L190 -34C188 -22 -188 -22 -190 -34Z', grad(g, 0, -132, 0, -24, '#ffc070', [.2, '#f88a2c'], [.6, '#e0561c'], [1, '#8a2810'])); line(g, 'M-186 -104C-100 -122 100 -122 186 -104', 6, '#fff0c8'); fill(g, 'M-196 -118L-176 -176L-150 -130ZM196 -118L176 -176L150 -130Z', grad(g, 0, -176, 0, -120, '#ffd28a', '#e0561c')); for (const x of [-162, 162]) { fill(g, oval(x, -84, 18, 18), '#c8201c'); fill(g, oval(x, -84, 9, 9), '#ffb0a0'); } fill(g, poly(-46, -88, 46, -88, 46, -54, -46, -54), '#fff4dc'); line(g, 'M-182 -38L182 -38', 13, '#e8eef0'); }, { size: 2, ox: 230, oy: 320, rims: [[-5, -7, '#fff8d8', .9, 1.8]] });
  s.ball = sprite(k, 120, 80, (g) => ball(g, 30), { size: 1.6, ox: 60, oy: 40, rims: [[-3, -5, '#fff2b8', .9, 1]] });
  s.near = k.canvas(1320, 1920, (g) => { g.translate(120, 0); const q = k.rng(77), leaf = (x, y, l, a, c) => { g.save(); g.translate(x, y); g.rotate(a); fill(g, `M0 0Q${l * .5} ${-l * .2} ${l} 0Q${l * .5} ${l * .16} 0 0Z`, c); g.restore(); }; line(g, 'M1210 -40C1120 70 1000 120 860 110M1210 160C1160 190 1100 200 1030 250M-130 60C-60 130 10 150 70 140', 24, '#2a1410');
    for (let i = 0; i < 190; i++) { const b = i % 3, a = q(), x = b === 0 ? 1200 - 340 * a : b === 1 ? 1200 - 190 * a : -120 + 200 * a, y = (b === 0 ? -20 + 130 * a : b === 1 ? 160 + 90 * a : 60 + 86 * a) + (q() - .5) * 70; leaf(x, y, 64 + q() * 60, .6 + q() * 2.2, ['#16382a', '#1f5030', '#3a7a3a', '#0e2a24'][i % 4]); } for (const [x, y, R] of [[1010, 170, 36], [1090, 250, 40], [900, 168, 32], [1120, 90, 34], [30, 196, 36]]) fill(g, oval(x, y, R, R), round(g, x - R * .3, y - R * .4, R * 1.4, '#ffd88a', '#f88a4a', '#a82c2c'));
    for (let i = 0; i < 90; i++) { const x = i % 2 ? -110 + q() * 330 : 840 + q() * 350, l = 160 + q() * 240; line(g, `M${x} 1940Q${x + 10} ${1920 - l * .6} ${x + (q() - .5) * 120} ${1930 - l}`, 10, ['#16382a', '#0e2a24', '#2c5c2c'][i % 3]); } });
  return s;
}

const SUMMER = `vec4 pixel(vec2 p){ float y=p.y/660.; vec3 c=mix(vec3(.10,.46,.80),vec3(.66,.88,.90),smoothstep(0.,.9,y)); c=mix(c,vec3(1.,.93,.72),smoothstep(.6,1.05,y)*.8); float f=fb(vec2(p.x*.0030+t*.014,p.y*.0056)), g=fb(vec2(p.x*.009-t*.01,p.y*.015+8.)), m=smoothstep(.50,.62,f*.70+g*.34); vec3 cl=mix(vec3(.62,.70,.88),vec3(1.,.98,.90),smoothstep(.50,.66,fb(vec2(p.x*.0030+t*.014,p.y*.0056+.10))*.70+g*.34)); c=mix(c,cl,m*.95); return vec4(c,1.); }`;

export function draw(c, s) {
  const { k, t, u, cue, cam } = c, far = c.L('far'), mid = c.L('mid'), near = c.L('near'), fine = c.L('fine');
  cam.cy = 660; cam.z = 1 + .020 * u; cam.x = 9 * Math.sin(u * .7); c.view(far, .4, (g) => g.drawImage(s.hills, -80, 0, 1240, 900)); c.view(mid, 1, (g) => g.drawImage(s.land, -80, 600, 1240, 1400));
  /* the stands, the farthest first. A pass arrives at each of them, one after the other up the road */
  const n = s.run.value, a0 = cue.completed - .28, a1 = cue.p16 + .10, spot = (i) => { const q = i / (n - 1), a = .012 + .80 * q ** 1.7, [x, y, z] = at(a), side = i % 2 ? 1 : -1; return [x + side * (WIDE + 128) * z, y - 4 * z, z, side]; }, hit = (i) => a0 + (a1 - a0) * i / (n - 1), [cx, cy, cz] = at(.10 + .010 * Math.sin(u)), car = [cx - 20, cy + 60];
  c.view(mid, 1, (g) => { for (let i = n - 1; i >= 0; i--) { const [x, y, z, side] = spot(i), q = k.pop(t, hit(i), .32); g.save(); g.globalAlpha = q > 0 ? 1 : .0; if (q > 0) put(g, s.stands[i % 3], x, y, z * .86 * (.3 + .7 * q), side > 0); g.restore(); if (q > 0) glow(g, x, y - 120 * z, 230 * z, '255,226,140', .9 * k.hit(t, hit(i), 5)); }
    for (let i = 0; i < n; i++) { const [x, y, z] = spot(i), e = (t - hit(i) + .30) / .30; if (e > 0 && e < 1) { const X = k.mix(car[0] - 50, x, e), Yb = k.mix(car[1] - 190, y - 90 * z, e) - Math.sin(e * Math.PI) * 150 * (1 - z * .5); put(g, s.ball, X, Yb, k.mix(.8, z * .7, e), false, e * 8); } }
    /* dust */
    const q = k.rng(8); for (let i = 0; i < 16; i++) { const a = (q() + u * .9) % 1, side = i % 2 ? 1 : -1; fill(g, oval(car[0] + side * (120 + 150 * a), car[1] - 6 - 46 * a, 30 + 70 * a, 20 + 40 * a), `rgba(248,176,120,${.42 * (1 - a)})`); } });
  for (const g of [mid, fine]) c.view(g, 1, () => put(g, s.car, car[0], car[1] + Math.sin(u * 16) * 2, .92, false, Math.sin(u * 2) * .012));
  c.view(near, 2.3, (g) => g.drawImage(s.near, -120, 0, 1320, 1920));
  c.title(c.say('{} STRAIGHT', s.run), 470, 388, { at: cue.p16 - .06, fit: 720, size: 340, hit: cue.p16 + .05 }); c.note('COMPLETIONS VS ATLANTA', 470, 474, { at: cue.p16 + .22, size: 110, fit: 640 }); c.title('BROWNS RECORD', 470, 590, { at: cue.record, fit: 560, size: 200 });
  return { layers: [c.P('summer', SUMMER), 'far', 'mid', 'near'], fine: 'fine', lean: .3, epic: { to: [540, 900], deep: .07 }, finish: { glow: .14, from: .94, vignette: .18 } };
}
