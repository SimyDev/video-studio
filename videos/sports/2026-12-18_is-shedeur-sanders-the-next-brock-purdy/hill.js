/* 9. The car chase film, with cable cars. A steep street by the bay on a bright morning. There's a car on the hill for every win, and Purdy hangs on
   the first one. */
import { fill, glow, grad, line, oval, poly, put, round, sprite } from './oil.js';
import { GOLD, ball, man } from './hero.js';
/** The street: z is how near it is, 1 is at our feet. */
const Y = (z) => 404 + 900 * z ** .92, X = (x, z) => 540 + x * z, ROAD = 420;
const CARS = [[1, -215], [.62, 190], [.43, -200], [.315, 195], [.235, -205]];
const PASTEL = ['#f2c48a', '#e88f7a', '#8fc0b8', '#f0dca8', '#b8a0c8', '#f0a8a0', '#a8c890', '#f6e6c8', '#88a8d0'];

/** One front, with bay windows, on the left (-1) or the right (1) side of the street, from z0 (near) to z1. */
function front(k, g, side, z0, z1, color, tall, r) {
  const edge = side * (ROAD + 70), p = (a, v) => { const z = z0 * (z1 / z0) ** a, base = Y(z); return [X(edge, z), base - tall * z * v]; }, quad = (a, v, b, w, c) => fill(g, poly(...p(a, v), ...p(b, v), ...p(b, w), ...p(a, w)), c), sun = side > 0, main = sun ? k.blend(color, '#fff0c0', .22) : k.blend(color, '#3a4a8a', .46), dark = k.blend(main, '#2a2a5a', .5), lit = k.blend(main, '#fffbe8', .6);
  quad(0, -.03, 1, 1, main); quad(0, -.03, 1, .07, dark);
  for (const f of [.16, .44, .70]) { quad(.06, f - .02, .94, f, lit); for (const [a, b] of [[.10, .30], [.38, .64], [.72, .92]]) { quad(a - .02, f + .01, b + .02, f + .225, lit); quad(a, f + .03, b, f + .20, sun ? '#5a86a8' : '#1c2c50'); if (r() < .3) quad(a, f + .03, b, f + .20, '#ffd68a'); quad((a + b) / 2 - .008, f + .03, (a + b) / 2 + .008, f + .20, lit); } }
  quad(0, .96, 1, 1.02, lit); quad(0, .93, 1, .96, dark); const [x0, y0] = p(.1, 1.02), [x1, y1] = p(.9, 1.02), [x2, y2] = p(.5, 1.2); if (r() < .6) { fill(g, poly(x0, y0, x2, y2, x1, y1), k.blend(main, '#8a4a3a', .4)); line(g, `M${x0} ${y0}L${x2} ${y2}L${x1} ${y1}`, 7 * z1, lit); }
  quad(.40, 0, .60, .13, sun ? '#7a3a2c' : '#2a1c3a');
}
/** A cable car from the front. 0, 0 is on the rails. */
function car(g, on) {
  fill(g, oval(0, 4, 160, 16), 'rgba(20,16,50,.5)'); fill(g, poly(-128, -14, 128, -14, 118, 4, -118, 4), '#1c1420'); fill(g, 'M-138 -120L138 -120L132 -18L-132 -18Z', grad(g, -138, 0, 138, 0, '#7a1820', '#c8342c', '#e8553c')); line(g, 'M-128 -104L128 -104M-124 -36L124 -36', 5, '#ffd27a'); fill(g, poly(-30, -98, 30, -98, 28, -42, -28, -42), '#f6dca0');
  fill(g, poly(-134, -128, 134, -128, 126, -286, -126, -286), grad(g, -130, 0, 130, 0, '#8a5a2c', '#e8b868', '#ffe2a0')); for (const x of [-118, -38, 42]) { fill(g, poly(x, -140, x + 76, -140, x + 73, -274, x + 3, -274), on ? grad(g, 0, -274, 0, -140, '#fff6c0', '#ffd468', '#f09a3a') : grad(g, 0, -274, 0, -140, '#7a98b8', '#2c3c60')); line(g, `M${x + 4} -206L${x + 72} -206`, 4, '#8a5a2c'); }
  fill(g, 'M-158 -286L158 -286C150 -318 120 -326 100 -328L-100 -328C-120 -326 -150 -318 -158 -286Z', grad(g, 0, -328, 0, -286, '#f6e4b4', '#8a2c24')); fill(g, poly(-108, -320, 108, -320, 104, -402, -104, -402), '#2a1418'); line(g, 'M-108 -320L108 -320L104 -402L-104 -402Z', 7, '#ffd27a'); fill(g, oval(0, -70, 24, 24), on ? '#fffbe0' : '#b8a890'); line(g, oval(0, -70, 24, 24), 6, '#ffd27a'); for (const x of [-146, 146]) line(g, `M${x} -18L${x} -286`, 8, '#ffd27a');
}

export function prepare(k) {
  const s = { wins: k.stat('purdy_2022_wins'), losses: k.stat('purdy_2022_losses'), week: k.stat('purdy_took_over_week') }, r = k.rng(50);
  s.street = k.canvas(1240, 1920, (g) => { g.translate(80, 0);
    /* the bay and the bridge behind the top of the hill */
    fill(g, poly(-80, 470, 1160, 470, 1160, 620, -80, 620), grad(g, 0, 470, 0, 600, '#a8d4e0', '#4a90b0')); line(g, 'M150 560L150 330M196 560L196 330M140 372L206 372M140 430L206 430M140 500L206 500', 13, '#e0603c'); line(g, 'M-80 400Q60 500 172 334Q330 560 620 506', 6, '#e0603c'); line(g, 'M-80 512L620 520', 9, '#c84c30');
    const road = (w, c) => { const L = [], R = []; for (let i = 0; i <= 60; i++) { const z = .115 * (2.2 / .115) ** (i / 60); L.push(X(-w, z), Y(z)); R.unshift(X(w, z), Y(z)); } const P = new Path2D(); for (let i = 0; i < L.length; i += 2) P[i ? 'lineTo' : 'moveTo'](L[i], L[i + 1]); for (let i = R.length - 2; i >= 0; i -= 2) P.lineTo(R[R.length - 2 - i], R[R.length - 1 - i]); P.closePath(); fill(g, P, c); };
    road(ROAD + 120, grad(g, 0, 500, 0, 1900, '#e8d8c0', '#c0a8a0', '#7a6a8a')); road(ROAD, grad(g, 0, 500, 0, 1900, '#b8b0b8', '#7c7890', '#3c3a5c'));
    for (let i = 0; i < 260; i++) { const z = .13 * (2.1 / .13) ** r(), x = (r() * 2 - 1) * ROAD * .94, w = 22 * z; line(g, `M${X(x, z) - w} ${Y(z)}L${X(x, z) + w} ${Y(z)}`, 4 * z + 1, x > 60 ? 'rgba(255,226,170,.5)' : 'rgba(50,46,90,.35)'); }
    for (const x of [-215 - 64, -215 + 64, 195 - 64, 195 + 64, -215, 195]) line(g, `M${X(x, .115)} ${Y(.115)}L${X(x, 2.2)} ${Y(2.2)}`, Math.abs(x + 215) < 1 || x === 195 ? 5 : 9, Math.abs(x + 215) < 1 || x === 195 ? '#2c2848' : '#f0e0c8');
    /* where the side streets cross, the street is flat */
    for (const z of [.26, .52, .95]) line(g, `M${X(-ROAD, z)} ${Y(z)}L${X(ROAD, z)} ${Y(z)}`, 16 * z, 'rgba(255,240,210,.55)');
    const zs = []; for (let z = 2.5; z > .12; z *= .77) zs.push(z); for (let i = zs.length - 2; i >= 0; i--) for (const side of [-1, 1]) front(k, g, side, zs[i], zs[i + 1], PASTEL[(i * 2 + (side > 0 ? 5 : 0)) % PASTEL.length], 660 + r() * 170, r);
    /* trees on the pavement */
    for (const [z, side] of [[.34, -1], [.48, 1], [.72, -1], [1.15, 1]]) { const x = X(side * (ROAD + 36), z), y = Y(z); line(g, `M${x} ${y}L${x} ${y - 170 * z}`, 13 * z, '#4a2c2c'); for (let i = 0; i < 26; i++) { const a = r() * 6.28, d = r() * 66 * z; fill(g, oval(x + Math.cos(a) * d, y - 220 * z + Math.sin(a) * d * .9, 25 * z, 22 * z), ['#3a7a4a', '#5a9c4a', '#a8c85a', '#23503c'][i % 4]); } } });
  s.lit = sprite(k, 360, 440, (g) => car(g, true), { size: 1.8, ox: 180, oy: 425, rims: [[6, -5, '#fff4c8', .8, 1.6]] }); s.dim = sprite(k, 360, 440, (g) => car(g, false), { size: 1.8, ox: 180, oy: 425, rims: [[6, -5, '#fff4c8', .6, 1.6]] });
  s.him = sprite(k, 380, 360, (g) => { man(g, { neck: [34, -206], hip: [8, -114], head: [50, -236, .1], arms: [[[-6, -196], [-44, -206]], [[86, -228], [118, -282]]], legs: [[[-8, -60], [-20, 0]], [[26, -62], [6, 0]]], face: 1 }, { coat: ['#e8483a', '#6a1018'], leg: ['#f2d8a0', '#a87a48'], boot: '#2a1418', belt: '#f2c860', collar: '#f6e7c8', skin: '#e0a884', helmet: GOLD }); g.save(); g.translate(130, -306); g.rotate(-.7); ball(g, 29); g.restore(); }, { size: 2.2, ox: 160, oy: 340, rims: [[7, -5, '#fff4c8', 1, 1.8], [-6, 5, '#3a2c6a', .5, 3]] });
  s.near = k.canvas(1320, 1920, (g) => { g.translate(120, 0); fill(g, poly(-120, 1520, 60, 1600, 300, 1920, -120, 1920), '#1c1838'); line(g, 'M70 1920L70 1240', 34, '#1c1838'); line(g, 'M60 1920L60 1240', 7, '#6a78b0'); fill(g, 'M20 1250C20 1180 120 1180 120 1250L108 1290L32 1290Z', '#1c1838'); fill(g, poly(1010, 1920, 1030, 1560, 1200, 1500, 1200, 1920), '#241a38'); fill(g, 'M980 1920C970 1760 1010 1680 1090 1672C1150 1668 1200 1690 1200 1690L1200 1920Z', grad(g, 980, 1680, 1200, 1900, '#e0a050', '#3a2440')); });
  return s;
}

const DAY = `vec4 pixel(vec2 p){ float y=p.y/560.; vec3 c=mix(vec3(.16,.44,.78),vec3(.62,.84,.92),smoothstep(0.,.95,y)); float d=length(p-vec2(980.,60.)); c+=vec3(1.,.88,.56)*exp(-d/300.)*.6; float f=fb(vec2(p.x*.0034+t*.04,p.y*.0090)), g=fb(vec2(p.x*.010-t*.03,p.y*.020)), m=smoothstep(.48,.66,f*.72+g*.32); c=mix(c,mix(vec3(.78,.84,.94),vec3(1.,.98,.92),smoothstep(.5,.8,f+g*.2)),m*.9); return vec4(c,1.); }`;
const FOG = `vec4 pixel(vec2 p){ float f=fb(vec2(p.x*.0030-t*.07,p.y*.010+3.)), g=fb(vec2(p.x*.009-t*.12,p.y*.022)), a=smoothstep(.30,.62,f*.74+g*.32)*smoothstep(400.,500.,p.y)*smoothstep(640.,540.,p.y)*.92; return vec4(vec3(.97,.97,.96)*a,a); }`;

export function draw(c, s) {
  const { k, t, u, cue, cam } = c, back = c.L('back'), mid = c.L('mid'), near = c.L('near'), fine = c.L('fine');
  cam.cy = 620; cam.z = 1 + .016 * u; cam.x = -5 + 4 * u; c.view(back, 1, (g) => g.drawImage(s.street, -80, 0, 1240, 1920));
  const cars = CARS.slice(0, s.wins.value), climb = .97 + .012 * u;
  c.view(mid, 1, (g) => { for (let i = cars.length - 1; i >= 0; i--) { const [z0, x] = cars[i], z = z0 * (i ? 2 - climb : 1), X1 = X(x, z) + Math.sin(u * 9 + i) * 1.5 * z, Y1 = Y(z), at = cue.p50 - .1 + i * .075, on = k.sat((t - at) / .1), pop = 1 + .10 * k.hit(t, at, 7); put(g, s.dim, X1, Y1, z * pop); if (on > 0) { g.save(); g.globalAlpha = on; put(g, s.lit, X1, Y1, z * pop); g.restore(); glow(g, X1, Y1 - 70 * z, 230 * z, '255,236,170', .65 * on + k.hit(t, at, 5)); glow(g, X1, Y1 - 210 * z, 260 * z, '255,196,90', .35 * on); } } });
  const [z, x] = cars[0], hx = X(x, z) + 176, hy = Y(z) - 22 + Math.abs(Math.sin(u * 9)) * -3; for (const g of [mid, fine]) c.view(g, 1, () => put(g, s.him, hx, hy, 1.04, false, .10 + .03 * Math.sin(u * 3.2)));
  c.view(near, 2.1, (g) => g.drawImage(s.near, -120, 0, 1320, 1920));
  c.title(c.say('{}-{}', s.wins, s.losses), 530, 452, { at: cue.p50 - .05, size: 400, hit: cue.p50 + .12 }); /* on the sign of the first car */ c.note(c.say('WEEK {}', s.week), 540 + (X(x, z) - 540 - cam.x) * cam.z, 620 + (Y(z) - 336 - 620) * cam.z, { at: cue.week - .05, size: 72, fit: 186 }); c.note('SAME AS SHEDEUR', 950, 1334, { at: cue.same, size: 100, fit: 460, align: 'right' });
  return { layers: [c.P('day', DAY), 'back', c.P('fog', FOG), 'mid', 'near'], fine: 'fine', lean: 1.0, epic: { to: [540, 800], deep: .065 }, finish: { glow: .16, from: .92, vignette: .18 } };
}
