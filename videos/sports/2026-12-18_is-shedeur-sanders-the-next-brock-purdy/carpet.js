/* 1. The premiere, from the frame that was picked. Everyone who was picked before him stands in line on the red carpet, one guest for every
   pick, and all the lights are on the last one. The line runs over the ground of a street that is seen from a crane. */
import { box, fill, glow, grad, line, oval, poly, put, sprite } from './oil.js';
import { limb, star } from './hero.js';
/* The first shot is the thumbnail, and the grids of the apps only show about y 285 to 1635 of it. So the title starts at y 310, and LOW brings the
   horizon down to make room for it. DOWN is how far the palace and the far end of the carpet come down with it. He stays where he is, at y 1290. */
const LOW = 110, HZ = 590 + LOW, K = 700 - LOW, MAN = 262, F = 1400, TURNS = 5 * Math.PI, FADE = Math.log(700 / 112) / TURNS;
const DOWN = 92, TITLE = 155;
/** The doors of the palace, which are the way to the next film. */
export const DOORS = [486, 606 + DOWN, 108, 108];
/** The middle of the line, a from 0 (him) to 1 (the doors): x, y on screen, and how large things are there. */
const spot = (a) => { const q = a * TURNS, off = K * Math.exp(-FADE * q), wide = 415 * (1 - Math.exp(-q * .9)) * (1 - .55 * a * a); return [540 + 14 * (1 - a) + Math.sin(q) * wide, HZ + off, off / K]; };
const ground = ([x, y, z]) => [(x - 540) / z, F / z], seen = ([X, D]) => [540 + X * F / D, HZ + K * F / D];

const HAIR = ['#1a0e12', '#3a1c12', '#6b4424', '#c79a56', '#241018'];
function gent(g, coat, hair, skin) {
  limb(g, -12, -122, -15, -8, 15, 10, '#191223', '#0f0a18'); limb(g, 12, -122, 16, -8, 15, 10, '#140e1e', '#0c0814'); limb(g, -36, -188, -43, -112, 13, 10, coat, '#140d1e'); limb(g, 36, -188, 43, -112, 13, 10, coat, '#140d1e');
  fill(g, 'M-42 -192C-34 -208 -14 -210 0 -210C14 -210 34 -208 42 -192C44 -160 34 -140 35 -104L-35 -104C-34 -140 -44 -160 -42 -192Z', coat); line(g, 'M0 -206L0 -106', 2, '#0c0814'); fill(g, 'M-12 -214L12 -214L10 -205L-10 -205Z', '#efe2c6'); fill(g, oval(0, -232, 17, 21), skin); fill(g, 'M-18 -232C-20 -258 20 -258 18 -232C16 -220 -16 -220 -18 -232Z', hair);
}
function lady(g, gown, hair, skin) {
  fill(g, 'M-20 -190C-24 -160 -14 -146 -18 -130C-34 -84 -46 -30 -66 0C-30 8 34 8 68 0C46 -30 34 -84 18 -130C14 -146 24 -160 20 -190Z', gown); line(g, 'M-8 -120C-14 -80 -22 -40 -34 -4M10 -120C16 -80 24 -40 36 -4M1 -120L2 0', 4, 'rgba(0,0,0,.22)');
  limb(g, -24, -188, -33, -142, 8, 6, skin); limb(g, -33, -142, -27, -104, 6, 5, skin); limb(g, 24, -188, 33, -142, 8, 6, skin); limb(g, 33, -142, 27, -104, 6, 5, skin); fill(g, 'M-28 -192C-20 -204 20 -204 28 -192C24 -170 10 -156 0 -148C-10 -156 -24 -170 -28 -192Z', skin); fill(g, 'M-7 -216L7 -216L8 -198L-8 -198Z', skin); fill(g, oval(0, -230, 17, 20), hair); fill(g, oval(0, -252, 11, 10), hair);
}
/** A photographer from behind, with the camera up. */
export function snapper(g, hat) {
  for (const m of [-1, 1]) { limb(g, m * 88, -172, m * 116, -262, 32, 23, '#2a2048', '#150f28'); limb(g, m * 116, -262, m * 52, -352, 23, 15, '#2a2048', '#1a1230'); fill(g, oval(m * 48, -360, 17, 19), '#2c1c30'); }
  fill(g, 'M-136 0C-140 -118 -116 -180 -64 -204C-30 -216 30 -216 64 -204C116 -180 140 -118 136 0Z', grad(g, -120, -200, 120, 0, '#2c2148', '#150f28', '#0b0818')); line(g, 'M-70 -198C-40 -150 -20 -80 -16 0', 9, '#0b0818');
  fill(g, oval(0, -258, 44, 54), '#1c1330'); fill(g, box(-54, -392, 108, 62, 9), '#0d0918'); fill(g, box(-19, -408, 38, 22, 5), '#0d0918'); fill(g, box(-27, -382, 54, 38, 4), grad(g, 0, -382, 0, -344, '#8a6aa8', '#c8384a')); /* what he sees: the carpet, small on his screen */
  if (hat) { fill(g, 'M-78 -276C-40 -294 40 -294 78 -276C72 -260 -72 -260 -78 -276Z', '#1a1230'); fill(g, 'M-46 -280C-46 -334 -20 -332 0 -324C20 -332 46 -334 46 -280Z', '#231942'); } else fill(g, 'M-47 -254C-52 -326 52 -326 47 -254C40 -226 -40 -226 -47 -254Z', '#120c22');
}

export function prepare(k) {
  const pick = k.stat('shedeur_draft_pick'), ahead = pick.value - 1, r = k.rng(144), s = { pick };
  const rims = [[0, 7, '#ffcf86', .95, 1.2], [-5, 2, '#7f95ff', .5, 2]];
  const GOWNS = ['#1f7a78', '#e0b04a', '#f1e2c8', '#2d4fb0', '#8a2c6a', '#3c9a6a', '#d8d0e8'], COATS = ['#20182e', '#181226', '#2a2140', '#e7dcc6', '#1b2444'];
  s.cast = Array.from({ length: 14 }, (_, i) => sprite(k, 150, 280, (g) => { const skin = ['#8a5436', '#e2a878', '#5f3822', '#c98a5c'][i % 4], hair = HAIR[(i * 3) % 5]; if (i % 2) lady(g, GOWNS[(i >> 1) % 7], hair, skin); else gent(g, COATS[(i >> 1) % 5], hair, skin); }, { size: 1.6, ox: 75, oy: 272, rims }));

  /* the line: the same step for everybody, measured over the ground */
  const N = 2400, way = Array.from({ length: N + 1 }, (_, i) => spot(i / N)), run = [0]; for (let i = 1; i <= N; i++) { const [a, b] = ground(way[i - 1]), [c, d] = ground(way[i]); run.push(run[i - 1] + Math.hypot(c - a, d - b)); }
  const gap = run[N] * .062, step = (run[N] - gap) / ahead; s.line = []; for (let n = 0, i = 0; n < ahead; n++) { const at = gap + step * (n + .5); while (run[i] < at) i++; const b = s.line[n - 1]?.[4], c = s.line[n - 2]?.[4], odd = n > 1 && b % 2 === c % 2 ? 1 - b % 2 : Math.floor(r() * 2); s.line.push([...way[Math.min(i, N)], r() < .5, ((b >> 1) + 1 + Math.floor(r() * 5) || 0) % 7 * 2 + odd, r()]); }

  /* the street at night, the palace at the end of it, and the carpet */
  s.town = k.canvas(1240, 900, (g) => { g.translate(80, 0); const q = k.rng(9);
    for (const [low, high, c, lit] of [[90, 250, '#2a2a6a', .20], [40, 170, '#191a48', .36]]) for (let x = -80; x < 1160;) { const w = 34 + q() * 62, h = low + q() * high * (.4 + Math.abs(x - 540) / 640), y = 720 - h; fill(g, poly(x, 900, x, y, x + w, y, x + w, 900), c); if (q() < .4) line(g, `M${x + w / 2} ${y}L${x + w / 2} ${y - 30 - q() * 40}`, 3, c); for (let a = y + 12; a < 715; a += 15) for (let b = x + 6; b < x + w - 8; b += 12) if (q() < lit) fill(g, poly(b, a, b + 6, a, b + 6, a + 8, b, a + 8), q() < .7 ? '#ffc061' : '#8fb0ff'); x += w + q() * 8; }
    fill(g, poly(-80, 900, -80, 690, 1160, 690, 1160, 900), '#12123a');
    /* the palace */
    const T = (a, b, c, d, col) => fill(g, poly(540 - a, b, 540 + a, b, 540 + c, d, 540 - c, d), col); T(250, 598, 250, 716, grad(g, 290, 0, 790, 0, '#5a2438', '#c9743c', '#ffb65a', '#c9743c', '#5a2438')); T(186, 556, 186, 600, grad(g, 354, 0, 726, 0, '#6b2a3a', '#e89048', '#6b2a3a')); T(120, 526, 120, 560, grad(g, 420, 0, 660, 0, '#7a3040', '#f2a050', '#7a3040'));
    line(g, 'M290 598L790 598', 5, '#ffdf9a'); /* only this ledge is gold: the two above it are behind the title, and would cross it out */ for (let x = -232; x <= 232; x += 29) if (Math.abs(x) > 70) { line(g, `M${540 + x} 610L${540 + x} 706`, 9, '#3a1630'); line(g, `M${543 + x} 610L${543 + x} 706`, 3, '#ffd68a'); }
    fill(g, 'M478 716L478 640C478 596 602 596 602 640L602 716Z', '#fff6d2'); line(g, 'M478 716L478 640C478 596 602 596 602 640L602 716', 8, '#7a2c34'); line(g, 'M540 606L540 716M510 612L510 716M570 612L570 716', 4, '#e8943c');
    for (const [x, h, z] of [[60, 250, 1.1], [196, 190, .85], [890, 200, .9], [1010, 270, 1.15], [-20, 180, .8]]) { line(g, `M${x} 716C${x + 6} ${716 - h * .5} ${x - 8} ${716 - h * .8} ${x + 4} ${716 - h}`, 9 * z, '#0c0b26'); for (let i = 0; i < 11; i++) { const a = -Math.PI * (i / 10) * 1.16 + .25, w = 74 * z; line(g, `M${x + 4} ${716 - h}Q${x + 4 + Math.cos(a) * w * .7} ${716 - h + Math.sin(a) * w * .8 - 10} ${x + 4 + Math.cos(a) * w} ${716 - h + Math.sin(a) * w * .42 + 22}`, 7 * z, i % 3 ? '#0c0b26' : '#3a2a4a'); } }
    glow(g, 540, 660, 330, '255,176,84', .62, .6); glow(g, 540, 664, 120, '255,236,180', .8); }, 1);
  s.street = k.canvas(1240, 1360, (g) => { g.translate(80, -600); const q = k.rng(4);
    fill(g, poly(-80, 700 + DOWN, 1160, 700 + DOWN, 1160, 1960, -80, 1960), grad(g, 0, 700 + DOWN, 0, 1960, '#7a3c4c', [.10, '#3c2458'], [.34, '#231c50'], [.7, '#15133a'], [1, '#0a0a22']));
    for (let i = 0; i < 420; i++) { const z = q() ** 2.2, y = 706 + DOWN + z * (1200 - DOWN), w = (30 + q() * 190) * (.2 + z), x = -80 + q() * 1240, warm = Math.exp(-(((x - 540) / 340) ** 2)); line(g, `M${x - w} ${y}L${x + w} ${y}`, 2 + z * 9, q() < .5 ? `rgba(8,8,34,${.14 + q() * .2})` : `rgba(${warm > .4 ? '255,170,96' : '110,120,230'},${(.05 + q() * .13) * (warm > .4 ? 1.5 : 1)})`); }
    for (const x of [300, 390, 455, 540, 625, 690, 780]) fill(g, poly(x - 12, 712 + DOWN, x + 12, 712 + DOWN, x + 34 + (x - 540) * .25, 1200, x - 34 + (x - 540) * .25, 1200), grad(g, 0, 712 + DOWN, 0, 1200, 'rgba(255,190,104,.42)', 'rgba(255,150,90,0)'));
    /* the carpet, from the doors to below the frame */
    const side = (w) => { const L = [], R = []; for (let i = 0; i <= 600; i++) { const a = ground(spot(i / 600)), b = ground(spot(Math.min(1, i / 600 + .001))), c = i === 600 ? ground(spot(.999)) : a, d = i === 600 ? a : b, len = Math.hypot(d[0] - c[0], d[1] - c[1]) || 1, nx = -(d[1] - c[1]) / len, ny = (d[0] - c[0]) / len; L.push(seen([a[0] + nx * w, a[1] + ny * w])); R.push(seen([a[0] - nx * w, a[1] - ny * w])); } return [L, R]; };
    const band = (w, color) => { const [L, R] = side(w); for (let i = 599; i >= 0; i--) { const y = (L[i][1] + R[i][1]) / 2, f = k.sat((y - 700 - DOWN) / (560 - DOWN)); g.fillStyle = color(f); g.beginPath(); g.moveTo(...L[i + 1]); g.lineTo(...R[i + 1]); g.lineTo(R[i][0], R[i][1] + 1.5); g.lineTo(L[i][0], L[i][1] + 1.5); g.fill(); } };
    const run0 = (w, c0) => fill(g, poly(554 - w, 1284, 554 + w, 1284, 554 + w * 2.0, 1960, 554 - w * 2.0, 1960), c0);
    g.save(); g.translate(0, 10); band(196, () => 'rgba(6,4,24,.55)'); g.restore(); band(182, (f) => k.blend('#ffcf7a', '#b5702c', f)); run0(184, grad(g, 0, 1284, 0, 1960, '#c07a30', '#3a1a1c')); band(160, (f) => k.blend('#ff5a3a', '#b01626', k.sat(f * 1.5))); run0(160, grad(g, 0, 1284, 0, 1960, '#b81828', '#8a1224', '#34081a')); band(70, (f) => k.blend('#ff8a58', '#cc2430', k.sat(f * 1.6)));
    for (let i = 0; i < 260; i++) { const y = 1290 + q() * 600, w = 160 + (y - 1284) * .24, x = 554 + (q() * 2 - 1) * w; line(g, `M${x} ${y}l${(x - 554) * .05} ${20 + q() * 46}`, 5, q() < .5 ? 'rgba(255,90,70,.16)' : 'rgba(60,4,20,.22)'); } }, 1);

  /* him, the light he stands in, and the cameras */
  s.him = sprite(k, 240, 320, star, { size: 2.4, ox: 120, oy: 300, rims: [[-7, 5, '#fff2c4', 1, 1.6], [6, 4, '#ff9a54', .8, 1.4]] });
  s.men = [false, true, false].map((hat, i) => sprite(k, 380, 440, (g) => snapper(g, hat), { size: 1.2, ox: 190, oy: 436, rims: [[0, 13, '#e0764a', .62, 5], [i === 1 ? -9 : 9, 6, '#6f86e8', .5, 6]] }));
  return s;
}

const SKY = `vec4 pixel(vec2 p){ p.y-=${DOWN}.; float y=p.y/720.; vec3 c=mix(vec3(.030,.040,.150),vec3(.110,.100,.360),smoothstep(0.,.62,y)); c=mix(c,vec3(.46,.17,.40),smoothstep(.50,.92,y)); c=mix(c,vec3(1.,.50,.26),exp(-length((p-vec2(540.,690.))*vec2(.62,1.))/250.)*.85);
  float f=fb(vec2(p.x*.0032+t*.02,p.y*.0075)), g=fb(vec2(p.x*.0066-t*.015+9.,p.y*.015+4.)); c=mix(c,mix(vec3(.20,.17,.50),vec3(.92,.42,.42),smoothstep(.2,.95,y)),smoothstep(.46,.78,f*.7+g*.35)*.62);
  for(int i=0;i<6;i++){ float u=float(i), side=i<3?-1.:1.; vec2 a=vec2(540.+side*(90.+u*26.),700.); float w=side*(.16+.20*mod(u,3.))+sin(t*.9+u*2.1)*.07; vec2 d=vec2(sin(w),-cos(w)), q=p-a; float l=dot(q,d), v=abs(dot(q,vec2(-d.y,d.x))), wide=9.+l*.085; float b=smoothstep(wide,wide*.35,v)*step(0.,l)*exp(-l/1050.); c+=vec3(1.,.86,.60)*b*(.40+.25*f); }
  return vec4(c,1.); }`;
const MEN = [[26, 1480, .92, 0, 0], [1062, 1440, .88, 1, 1], [196, 1790, 1.02, 1, 0], [930, 1770, 1.0, 2, 1], [-10, 1930, 1.2, 2, 0], [1110, 1930, 1.2, 0, 1], [420, 2060, 1.16, 2, 1], [710, 2050, 1.14, 0, 0]];

export function draw(c, s) {
  const { k, t, u, cue, cam } = c, snap = k.hit(t, cue.pick, 4), far = c.L('far'), mid = c.L('mid'), near = c.L('near'), fine = c.L('fine'), him = [554, 1290];
  cam.cy = 660 + DOWN; cam.z = 1 + .016 * u + .012 * k.out(t, cue.pick, .6);
  c.view(far, 1, (g) => g.drawImage(s.town, -80, DOWN, s.town.w, s.town.h));
  c.view(mid, 1, (g) => { g.drawImage(s.street, -80, 600, s.street.w, s.street.h);
    /* the guests, the farthest one first. When he is named, the light runs down the line to him */
    const wave = k.ease(t, cue.went - .1, cue.pick + .05), n = s.line.length; for (let i = n - 1; i >= 0; i--) { const [x, y, z, flip, who, q] = s.line[i]; shade2(g, x, y, z); const lit = Math.exp(-(((i / n - (1 - wave)) / .07) ** 2)) * (wave > 0 && wave < 1 ? 1 : 0); put(g, s.cast[who], x, y + Math.sin(u * 2 + q * 9) * z * 1.5 - lit * 16 * z, z * MAN / 262, flip); if (lit > .15) glow(g, x, y - 130 * z, 110 * z + 20, '255,236,190', lit * .5); }
    /* the searchlight that came down on him */
    g.save(); g.globalCompositeOperation = 'lighter'; g.filter = k.blur(20); fill(g, poly(130, 430, 210, 400, him[0] + 176, him[1] + 4, him[0] - 176, him[1] + 4), grad(g, 170, 430, him[0], him[1], 'rgba(255,226,170,0)', [.35, 'rgba(255,226,170,.07)'], [1, `rgba(255,232,186,${.34 + .3 * snap})`])); g.restore(); g.save(); g.globalCompositeOperation = 'lighter'; fill(g, oval(him[0], him[1], 214, 46), 'rgba(255,196,120,.42)'); g.restore(); glow(g, him[0], him[1], 300, '255,210,140', .5 + .5 * snap, .26);
    g.save(); g.globalAlpha = .62; fill(g, poly(him[0] - 30, him[1] - 2, him[0] + 34, him[1] - 2, him[0] + 190, him[1] + 60, him[0] + 70, him[1] + 64), '#2a0416'); g.restore(); put(g, s.him, ...him, 1.2);
    for (const [x, y, w, a] of [[90, 1360, 420, .62], [1000, 1330, 420, .62], [230, 1560, 360, .5], [880, 1560, 360, .5]]) glow(g, x, y, w, '112,128,255', a, .7); });
  c.view(fine, 1, (g) => put(g, s.him, ...him, 1.2));
  /* the cameras on both sides */
  c.view(near, 2.2, (g) => { for (const [x, y, z, who, flip] of MEN) put(g, s.men[who], x, y, z, !flip);
    const flash = (x, y, a, b) => { glow(g, x, y, 250 * b, '190,205,255', .85 * a); glow(g, x, y, 90 * b, '255,252,240', a); g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 8; i++) { const q = i * Math.PI / 4 + .2, l = (i % 2 ? 60 : 150) * b, w = 5 * b; fill(g, poly(x + Math.cos(q) * l, y + Math.sin(q) * l, x - Math.sin(q) * w, y + Math.cos(q) * w, x + Math.sin(q) * w, y - Math.cos(q) * w), `rgba(255,250,232,${.75 * a})`); } g.restore(); };
    const beat = Math.floor(u * 6); for (const [i, [x, y, z]] of MEN.entries()) { const on = i < 2 && u < .7 ? 1 : k.rng(i * 37 + beat + 2)() < .42 + .5 * snap ? .9 : 0; if (on) flash(x, y - 372 * z, on, i < 2 ? 1.05 : .72); }
    const q = k.rng(beat + 5); for (let i = 0; i < 9; i++) { const a = q() < .5, x = a ? q() * 130 : 960 + q() * 110, y = 840 + q() * 330; glow(g, x, y, 60, '214,222,255', .9); glow(g, x, y, 16, '255,255,255', 1); } });

  c.title('SHEDEUR', 514, 392 + TITLE, { fit: 872, size: 900, sy: 1.05 }); c.note('THE NEXT PURDY?', 514, 506 + TITLE, { size: 108, fit: 560 });
  c.note(c.say('{}TH PICK', s.pick), him[0], 1384, { size: 128, sy: .66, face: 'gold', hit: cue.pick });
  return { layers: [c.P('carpet sky', SKY), 'far', 'mid', 'near'], fine: 'fine', lean: 1.9, epic: { to: [540, 900 + TITLE], deep: .075 }, small: { deep: .022, near: '#5a0f1c', far: '#2a0818' }, finish: { glow: .26, from: .74, vignette: .22 } };
}
const shade2 = (g, x, y, z) => { g.save(); g.globalAlpha = .5; fill(g, oval(x, y, 58 * z, 11 * z), '#14061c'); g.restore(); };
