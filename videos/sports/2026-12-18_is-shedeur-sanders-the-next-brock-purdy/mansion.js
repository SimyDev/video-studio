/* 4. The horror film. A mansion on a hill in a storm. A light goes on for every touchdown, and a bat carries off a football for every interception. */
import { fill, fork, glow, grad, line, oval, poly, put, sprite } from './oil.js';
import { ball, man } from './hero.js';
/** The front door, which is the way to the next film. */
export const DOOR = [548, 730, 64, 98];
const PANES = [[404, 560], [404, 690], [502, 640], [580, 640], [658, 640], [756, 500], [756, 650]];

function house(k, g, r) {
  const wall = (x0, x1, y0, y1) => { fill(g, poly(x0, y0, x1, y0, x1, y1, x0, y1), grad(g, x0, 0, x1, 0, '#5a5a92', [.12, '#34306a'], [.6, '#1e1a44'], [1, '#110d2a'])); for (let y = y0 + 16; y < y1; y += 18) line(g, `M${x0 + 4} ${y}L${x1 - 4} ${y}`, 2.5, 'rgba(8,6,26,.55)'); }, roof = (x0, x1, y, top, w = 0) => { const m = (x0 + x1) / 2; fill(g, `M${x0 - 16} ${y}Q${m - w - 14} ${y - (y - top) * .35} ${m - w} ${top}L${m + w} ${top}Q${m + w + 14} ${y - (y - top) * .35} ${x1 + 16} ${y}Z`, grad(g, x0, 0, x1, 0, '#8a86c0', [.2, '#3a3470'], [.7, '#14102e'])); line(g, `M${x0 - 18} ${y}L${x1 + 18} ${y}`, 8, '#0c0922'); line(g, `M${x0 - 18} ${y - 5}L${m} ${y - 5}`, 3, '#a8a4e0'); };
  wall(450, 712, 570, 840); roof(450, 712, 572, 450, 60); wall(356, 452, 490, 840); roof(356, 452, 492, 318); wall(706, 806, 420, 840); roof(706, 806, 422, 214);
  wall(536, 626, 520, 700); roof(536, 626, 522, 412); line(g, 'M404 318L404 268M756 214L756 150M581 412L581 376', 5, '#0c0922'); line(g, 'M744 172L768 172M392 286L416 286', 4, '#0c0922');
  for (const [x, y] of [[480, 470], [676, 468]]) { fill(g, poly(x - 13, y + 50, x - 13, y - 50, x + 13, y - 50, x + 13, y + 50), '#171238'); fill(g, poly(x - 18, y - 50, x + 18, y - 50, x + 18, y - 60, x - 18, y - 60), '#3a3470'); }
  /* the porch, and the door that is open */
  fill(g, poly(500, 716, 662, 716, 678, 734, 484, 734), '#4a4684'); for (const x of [500, 530, 628, 658]) line(g, `M${x} 734L${x} 838`, 9, '#2a2558'); fill(g, 'M546 838L546 766C546 730 614 730 614 766L614 838Z', grad(g, 0, 740, 0, 838, '#ffb050', '#e0501c', '#8a1c14')); fill(g, poly(480, 838, 682, 838, 704, 860, 458, 860), '#3a3470');
  for (const [x, y] of PANES) { const a = new Path2D(`M${x - 15} ${y + 28}L${x - 15} ${y - 8}C${x - 15} ${y - 30} ${x + 15} ${y - 30} ${x + 15} ${y - 8}L${x + 15} ${y + 28}Z`); fill(g, a, '#0a0820'); line(g, a, 5, '#4a4684'); }
}
function bat(g, flap) { const y = -44 * flap; for (const m of [-1, 1]) fill(g, `M0 -10C${m * 30} ${y - 20} ${m * 70} ${y - 26} ${m * 122} ${y}C${m * 112} ${y * .5 + 14} ${m * 104} ${y * .3 + 20} ${m * 98} ${y * .4 + 34}C${m * 84} ${y * .2 + 14} ${m * 70} ${y * .2 + 14} ${m * 60} 36C${m * 46} 14 ${m * 30} 12 0 26Z`, grad(g, 0, y - 20, m * 120, y + 30, '#5a4ea4', '#a89cf0')); fill(g, oval(0, 4, 17, 27), '#3a3078'); fill(g, 'M-14 -14L-12 -38L-2 -22L2 -22L12 -38L14 -14Z', '#3a3078'); fill(g, oval(-6, -8, 3.6, 4), '#ffd24a'); fill(g, oval(6, -8, 3.6, 4), '#ffd24a'); line(g, 'M-6 26L-10 44M6 26L10 44', 4, '#100b26'); }

export function prepare(k) {
  const s = { td: k.stat('shedeur_2025_td'), int: k.stat('shedeur_2025_int') }, r = k.rng(710);
  s.hill = k.canvas(1240, 1920, (g) => { g.translate(80, 0); const top = (x) => 846 + Math.max(0, Math.abs(x - 580) - 170) ** 1.28 * .20 + k.hill(x * 2, 3, 12);
    let d = 'M-80 1920'; for (let x = -80; x <= 1160; x += 10) d += `L${x} ${top(x)}`; fill(g, `${d}L1160 1920Z`, grad(g, 0, 830, 0, 1500, '#5a5a9a', [.07, '#2c2a62'], [.3, '#171440'], [1, '#080618'])); let e = `M-80 ${top(-80)}`; for (let x = -80; x <= 1160; x += 10) e += `L${x} ${top(x)}`; line(g, e, 8, '#8a8ad0');
    /* the path, from where he stands to the door */
    const P = [[581, 856], [640, 910], [760, 950], [800, 1010], [700, 1080], [720, 1160], [880, 1230], [1010, 1330]]; for (let i = 0; i < 120; i++) { const q = i / 119 * (P.length - 1), a = Math.min(P.length - 2, Math.floor(q)), f = q - a, g0 = f * f * (3 - 2 * f), x = P[a][0] + (P[a + 1][0] - P[a][0]) * g0, y = P[a][1] + (P[a + 1][1] - P[a][1]) * f, w = 12 + 62 * (y - 856) / 474; fill(g, oval(x, y, w, w * .34), k.blend('#8a7ab8', '#4a4080', i / 119)); if (i % 5 === 2) fill(g, oval(x - w * .3, y - 2, w * .4, w * .12), '#c9b8e0'); }
    for (let i = 0; i < 300; i++) { const x = r() * 1240 - 80, y = top(x) + 10 + r() ** 1.4 * 900, z = (y - 800) / 500; line(g, `M${x} ${y}l${(r() - .5) * 20 * z} ${-16 * z - r() * 26 * z}`, 3 + 2 * z, r() < .25 ? '#6a6ab4' : '#0a0820'); }
    /* a few stones */
    for (const [x, y, z, a] of [[150, 1010, .9, -.1], [262, 968, .7, .08], [60, 1060, 1.1, .12], [960, 1010, .8, .1]]) { g.save(); g.translate(x, y); g.rotate(a); g.scale(z, z); fill(g, 'M-30 0L-30 -62C-30 -92 30 -92 30 -62L30 0Z', grad(g, -30, 0, 30, 0, '#8a8ac0', '#3a3670', '#14102e')); line(g, 'M0 -72L0 -34M-12 -58L12 -58', 5, '#14102e'); g.restore(); } });
  s.house = k.canvas(1240, 1000, (g) => { g.translate(80, 0); house(k, g, r); }, 1.5);
  s.near = k.canvas(1320, 1920, (g) => { g.translate(120, 0); const q = k.rng(14); fork(g, q, 10, 1500, 330, -1.35, 54, '#07051a', 6, .46); fork(g, q, 1236, 1560, 360, -1.70, 60, '#07051a', 6, .46); for (let x = -110; x < 1200; x += 74) { const y = 1640 + (x - 540) ** 2 * .00016; line(g, `M${x} 1920L${x} ${y}`, 13, '#060414'); fill(g, poly(x - 15, y, x, y - 42, x + 15, y), '#060414'); } line(g, 'M-120 1720Q540 1660 1200 1720', 12, '#060414'); });
  s.him = sprite(k, 260, 330, (g) => { man(g, { behind: true, arms: [[[-52, -160], [-46, -112]], [[56, -176], [78, -132]]], legs: [[[-20, -60], [-24, 0]], [[20, -60], [26, 0]]] }, { coat: ['#8a4a22', '#36180c'], leg: ['#3a2430', '#140a14'], hem: 40, collar: '#f6e7c8' }); line(g, 'M78 -130L80 -112', 4, '#140a14'); fill(g, poly(66, -112, 94, -112, 98, -70, 62, -70), '#ffd87a'); line(g, 'M66 -112L94 -112L98 -70L62 -70Z', 5, '#140a14'); }, { size: 2.2, ox: 120, oy: 310, rims: [[6, 2, '#ffc060', .9, 1.8], [-5, -4, '#a8a4ff', .8, 1.8]] });
  s.ball = sprite(k, 120, 80, (g) => ball(g, 30), { size: 1.6, ox: 60, oy: 40, rims: [[-3, -5, '#cfd0ff', .8, 1]] });
  return s;
}

const STORM = `vec4 pixel(vec2 p){ float y=p.y/950.; vec3 c=mix(vec3(.045,.035,.130),vec3(.17,.13,.36),smoothstep(0.,.7,y)); c=mix(c,vec3(.34,.50,.46),smoothstep(.55,1.05,y)*.75); float f=fb(vec2(p.x*.0024+t*.06,p.y*.0062)), g=fb(vec2(p.x*.0066-t*.05+3.,p.y*.013)); float m=smoothstep(.42,.74,f*.7+g*.38);
  c=mix(c,mix(vec3(.05,.04,.14),vec3(.30,.25,.52),smoothstep(.35,.6,g)),m*.9); float d=length((p-at_)*vec2(1.,.8)); c+=(vec3(.60,.62,1.)*exp(-d/300.)*.9+vec3(.34,.36,.66)*(.4+m*.8)*.5)*flash; return vec4(c,1.); }`;
const FOG = `vec4 pixel(vec2 p){ float f=fb(vec2(p.x*.0034-t*.07,p.y*.010)), a=smoothstep(.40,.8,f)*smoothstep(820.,930.,p.y)*smoothstep(1250.,1000.,p.y)*.6; return vec4(vec3(.42,.44,.68)*a,a); }`;
const bolt = (k, g, seed, x, y, X, Y, w, a) => { const r = k.rng(seed); let d = `M${x} ${y}`; const n = 13; for (let i = 1; i <= n; i++) { const q = i / n, px = x + (X - x) * q + (i < n ? (r() - .5) * 110 : 0), py = y + (Y - y) * q; d += `L${px} ${py}`; if (i % 4 === 2) { let e = `M${px} ${py}`, ex = px, ey = py; for (let j = 0; j < 4; j++) { ex += (r() - .35) * 80; ey += 26 + r() * 40; e += `L${ex} ${ey}`; } line(g, e, w * .4, `rgba(214,216,255,${a * .8})`); } } g.save(); g.shadowColor = `rgba(150,150,255,${a})`; g.shadowBlur = 40 * k.scale; line(g, d, w, `rgba(255,252,255,${a})`); g.restore(); };

export function draw(c, s) {
  const { k, t, u, cue, cam } = c, far = c.L('far'), mid = c.L('mid'), near = c.L('near'), fine = c.L('fine');
  cam.cx = 580; cam.cy = 790; cam.z = 1 + .013 * u; const f1 = k.hit(t, cue.rough - .03, 3.4) * (t > cue.rough + .12 && t < cue.rough + .2 ? .3 : 1), f2 = k.hit(t, cue.int - .02, 3.6), flash = Math.min(1.1, f1 + f2 + .5 * k.hit(t, c.start + .16, 6));
  if (f1 > .12) bolt(k, far, 5, 300, -20, 404, 262, 13, Math.min(1, f1 * 1.5)); if (f2 > .12) bolt(k, far, 9, 930, -20, 757, 146, 13, Math.min(1, f2 * 1.5));
  c.view(mid, 1, (g) => { g.drawImage(s.house, -80, 0, 1240, 1000); if (flash > .03) { g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = `rgba(196,200,255,${.34 * flash})`; g.fillRect(340, 100, 130, 760); g.fillRect(690, 100, 60, 760); g.restore(); }
    for (let i = 0; i < s.td.value; i++) { const [x, y] = PANES[i], q = k.pop(t, cue.td + i * .05, .3); if (q <= 0) continue; fill(g, `M${x - 12} ${y + 25}L${x - 12} ${y - 8}C${x - 12} ${y - 26} ${x + 12} ${y - 26} ${x + 12} ${y - 8}L${x + 12} ${y + 25}Z`, grad(g, 0, y - 24, 0, y + 25, '#fffbd0', '#ffc840', '#ff8a24')); line(g, `M${x} ${y - 20}L${x} ${y + 25}M${x - 12} ${y}L${x + 12} ${y}`, 3, '#7a3414'); glow(g, x, y, 96 * q, '255,180,70', .75); }
    g.drawImage(s.hill, -80, 0, 1240, 1920); glow(g, 581, 800, 170, '255,130,50', .55, .7); glow(g, 620, 880, 160, '255,140,60', .4, .3); });
  /* he walks up to it, with a lantern */
  const walk = k.ease(t, c.start - .2, c.end + .3), hx = 946 - 60 * walk, hy = 1230 - 24 * walk - Math.abs(Math.sin(u * 5)) * 4; c.view(mid, 1, (g) => { glow(g, hx + 70, hy - 80, 210, '255,180,80', .8); glow(g, hx + 30, hy, 200, '255,170,80', .5, .3); }); for (const g of [mid, fine]) c.view(g, 1, () => put(g, s.him, hx, hy, .92));
  /* the bats: out of the tower, one for every interception */
  const n = s.int.value; for (let i = n - 1; i >= 0; i--) { const at = cue.int - .16 + i * .055, q = k.out(t, at, .95); if (q <= 0) continue; const e = i / (n - 1), X = 820 - 780 * ((i * .618) % 1) + 60, Y = 210 + 560 * e + 46 * Math.sin(i * 2.6), z = (.34 + .62 * e) * (.2 + .8 * q), x = k.mix(752, X, q) + Math.sin(t * 2.4 + i) * 14 - (t - at) * 12, y = k.mix(250, Y, q) + Math.cos(t * 3.1 + i * 2) * 12, flap = Math.sin(t * 15 + i * 1.7), g = e > .55 ? near : mid;
    c.view(g, e > .55 ? 1.5 : 1, () => { put(g, s.ball, x, y + 58 * z, z * .95, false, Math.sin(t * 4 + i) * .2); g.save(); g.translate(x, y); g.rotate(.12 * Math.sin(t * 2 + i)); g.scale(z, z); bat(g, flap); g.restore(); }); }
  c.view(near, 2.2, (g) => g.drawImage(s.near, -120, 0, 1320, 1920));
  c.title(c.say('{}', s.td), 254, 1122, { at: cue.td - .05, size: 250, align: 'right', hit: cue.td }); c.note('TOUCHDOWNS', 282, 1122, { at: cue.td + .06, size: 136, align: 'left' });
  c.title(c.say('{}', s.int), 254, 1326, { at: cue.int - .05, size: 250, align: 'right', hit: cue.int, color: grad(c.L('type'), 0, -180, 0, 0, '#ffffff', [.45, '#cfd2ff'], [.66, '#8a86d8'], [1, '#d8d8ff']) }); c.note('INTERCEPTIONS', 282, 1326, { at: cue.int + .06, size: 136, fit: 560, align: 'left' });
  return { layers: [c.P('storm', STORM, { flash, at_: f2 > f1 ? [900, 120] : [320, 120] }), 'far', 'mid', c.P('hill fog', FOG), 'near'], fine: 'fine', lean: .8, epic: { to: [580, 760], deep: .05, near: '#6a1a30', far: '#1a0a24' }, finish: { glow: .30, from: .74, vignette: .34 } };
}
