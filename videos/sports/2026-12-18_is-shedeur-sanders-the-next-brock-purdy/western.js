/* 18. The western. High noon, and four games stand at the other end of the street. We're right behind him. */
import { fill, glow, grad, line, oval, poly, put, round, sprite } from './oil.js';
import { ball, man, limb } from './hero.js';
const VX = 640, HZ = 800;
const P = (x, y, z) => [VX + (x - VX) * z, HZ + y * z];      // z is 1 near us and 0 at the end of the street

/** A wooden front along the street, from z0 (near) to z1, with a porch. */
function shop(k, g, side, z0, z1, color, tall, r) {
  const X = VX + side * 620, at = (a, v) => { const z = 1 / (1 / z0 + a * (1 / z1 - 1 / z0)); return P(X, 620 - v, z); }, quad = (a, v, b, w, c) => fill(g, poly(...at(a, v), ...at(b, v), ...at(b, w), ...at(a, w)), c), sun = side < 0, main = sun ? color : k.blend(color, '#3a2c5a', .55), lit = k.blend(main, '#fff6dc', .5), dark = k.blend(main, '#2a1420', .6);
  quad(0, 0, 1, tall, main); for (let v = 40; v < tall; v += 46) { const [a, b] = at(0, v), [c, d] = at(1, v); line(g, `M${a} ${b}L${c} ${d}`, 3 + 2 * z0, k.blend(main, dark, .5)); } quad(0, tall, 1, tall + 34, lit); quad(0, tall - 20, 1, tall, dark);
  for (const [a, b] of [[.12, .34], [.62, .86]]) { quad(a - .03, 700, b + .03, 1010, lit); quad(a, 716, b, 992, sun ? '#5a4a52' : '#1c1428'); } quad(.40, 60, .58, 400, dark); for (const [a, b] of [[.08, .32], [.68, .92]]) quad(a, 130, b, 390, sun ? '#6a5a5a' : '#1c1428');
  /* the porch: a roof with its shadow under it, and posts */
  const W = side * 150, pr = (a, v, o) => { const z = 1 / (1 / z0 + a * (1 / z1 - 1 / z0)); return P(X - o, 620 - v, z); }; fill(g, poly(...pr(0, 500, 0), ...pr(1, 500, 0), ...pr(1, 500, W), ...pr(0, 500, W)), dark); fill(g, poly(...pr(0, 600, 0), ...pr(1, 600, 0), ...pr(1, 506, W), ...pr(0, 506, W)), k.blend(main, '#fff0d0', sun ? .62 : .24)); fill(g, poly(...pr(0, 10, 0), ...pr(1, 10, 0), ...pr(1, 10, W), ...pr(0, 10, W)), k.blend('#d8a468', '#3a2c5a', sun ? .1 : .5)); for (const a of [.02, .34, .66, .98]) { const [x, y] = pr(a, 0, W), [X1, Y1] = pr(a, 506, W), z = 1 / (1 / z0 + a * (1 / z1 - 1 / z0)); line(g, `M${x} ${y}L${X1} ${Y1}`, 26 * z, sun ? '#fff0d0' : '#6a5068'); }
}

export function prepare(k) {
  const s = { left: k.stat('browns_games_left') }, r = k.rng(1200);
  s.town = k.canvas(1240, 1920, (g) => { g.translate(80, 0); /* the buttes */
    for (const [x, w, h, c0, c1] of [[560, 210, 150, '#f0b088', '#d88a68'], [820, 130, 200, '#f6bc90', '#c87858'], [430, 100, 90, '#f6c8a0', '#e0a080']]) fill(g, `M${x - w} 806L${x - w * .7} ${800 - h * .4}L${x - w * .55} ${800 - h}L${x + w * .5} ${796 - h}L${x + w * .62} ${800 - h * .42}L${x + w} 806Z`, grad(g, x - w, 0, x + w, 0, c0, c1));
    fill(g, poly(-80, HZ, 1160, HZ, 1160, 1920, -80, 1920), grad(g, 0, HZ, 0, 1900, '#fff4d8', [.18, '#ffe2ac'], [.5, '#f0bc7c'], [1, '#b06a3c'])); for (let i = 0; i < 460; i++) { const z = .08 + r() ** 1.6 * 1.6, x = VX + (r() * 2 - 1) * 640 * z, y = HZ + 620 * z; line(g, `M${x} ${y}l${60 * z} ${(r() - .5) * 8}`, 1 + 5 * z, i % 2 ? 'rgba(255,252,232,.7)' : 'rgba(176,102,58,.42)'); } for (const x of [-180, -80, 190, 290]) { const [a, b] = P(VX + x, 620, .06), [c, d] = P(VX + x, 620, 2); line(g, `M${a} ${b}L${c} ${d}`, 10, 'rgba(160,90,50,.28)'); }
    const C = ['#e0a070', '#b87a58', '#f0c890', '#a88a7a', '#d88a5a', '#c8a880', '#e8b888'], zs = [1.9, 1.02, .62, .40, .27, .185]; for (let i = zs.length - 2; i >= 0; i--) for (const side of [-1, 1]) shop(k, g, side, zs[i], zs[i + 1], C[(i * 2 + (side > 0 ? 3 : 0)) % C.length], 1050 + r() * 260, r);
    /* the shade of the houses on the right */
    g.save(); g.globalCompositeOperation = 'multiply'; const [a, b] = P(VX + 470, 620, .12), [c, d] = P(VX + 470, 620, 2), [e, f] = P(VX + 340, 620, 2), [h, i] = P(VX + 340, 620, .12); fill(g, poly(a, b, c, d, e, f, h, i), 'rgba(140,104,170,.8)'); g.restore();
    /* a water tower, and a clock without hands at noon */
    line(g, 'M470 812L482 640M560 812L548 640M474 760L556 700M556 760L474 700', 8, '#8a5a44'); fill(g, 'M462 644L568 644L568 560L462 560Z', grad(g, 462, 0, 568, 0, '#e8b080', '#8a5a44')); fill(g, 'M452 562L578 562L515 510Z', '#a86a4c'); });
  s.foe = [0, 1, 2, 3].map((i) => sprite(k, 320, 320, (g) => man(g, { face: 0, neck: [0, -206], hip: [0, -112], head: [0, -238, 0], arms: [[[-58, -160], [-62, -112]], [[58, -160], [64, -112]]], legs: [[[-24, -58], [-34, 0]], [[26, -58], [38, 0]]] }, { coat: ['#4a3448', '#1c1228'], leg: ['#3a2a3a', '#140c1c'], hem: 66, skin: '#8a5436', belt: '#f0c060', helmet: [['#8ab0e0', '#3a5a9a', '#16284e', '#ffffff', '#16284e'], ['#e8e8ea', '#9098a8', '#3a4258', '#2a2a3a', '#2a2a3a'], ['#f08a7a', '#c02c2c', '#5a1018', '#ffffff', '#5a1018'], ['#8ad0a0', '#2c7a4c', '#0e3a24', '#ffffff', '#0e3a24']][i] }), { size: 1.4, ox: 160, oy: 305, rims: [[0, -6, '#fff6dc', .9, 1.4]] }));
  s.him = sprite(k, 420, 360, (g) => { man(g, { behind: true, neck: [0, -206], hip: [0, -112], arms: [[[-66, -166], [-86, -118]], [[68, -168], [84, -122]]], legs: [[[-24, -58], [-40, 0]], [[26, -58], [42, 0]]] }, { coat: ['#b87a48', '#5a3018', '#8a5430'], leg: ['#3a4a6a', '#1c2440'], boot: '#3a1c10', hem: 74, skin: '#5b3320', extra: (q, L, w) => { line(q, `M${-w * .8} ${L * .86}Q0 ${L * .98} ${w * .86} ${L * .84}`, 11, '#2a140c'); for (const x of [-24, -12, 14, 26]) fill(q, oval(x, L * .91, 3, 5), '#ffd264'); /* the knot of his scarf */ fill(q, 'M-28 -8C-10 2 10 2 28 -8L26 4C10 12 -10 12 -26 4Z', '#d8342c'); fill(q, 'M-2 4L-18 34L-4 28L2 36L8 28L22 32L4 4Z', '#b8241c'); fill(q, oval(1, 5, 8, 7), '#f0503c'); } }); g.save(); g.translate(64, -98); g.rotate(1.15); ball(g, 28); g.restore(); }, { size: 3.4, ox: 210, oy: 345, rims: [[-2, -7, '#fffbe6', 1, 1.6], [6, 3, '#5a2c5a', .45, 3]] });
  s.weed = sprite(k, 130, 130, (g) => { for (let i = 0; i < 30; i++) { const a = r() * 6.28, b = a + 1.2 + r() * 2, q = 34 + r() * 22; line(g, `M${Math.cos(a) * q} ${Math.sin(a) * q}Q${(r() - .5) * 50} ${(r() - .5) * 50} ${Math.cos(b) * q} ${Math.sin(b) * q}`, 4, ['#8a5a34', '#c88a50', '#5a3420'][i % 3]); } }, { size: 1.6, ox: 65, oy: 65 });
  s.near = k.canvas(1320, 1920, (g) => { g.translate(120, 0); /* we look out from under a porch */ fill(g, poly(-120, 0, 1200, 0, 1200, 96, -120, 150), '#22101c'); line(g, 'M-120 150L1200 96', 12, '#c88450'); for (let x = -90; x < 1200; x += 110) line(g, `M${x} 0L${x + 10} ${140 - (x + 90) * .04}`, 5, '#0e060e'); fill(g, poly(1050, 0, 1124, 0, 1130, 1920, 1044, 1920), '#22101c'); line(g, 'M1050 100L1044 1920', 8, '#c88450'); fill(g, poly(960, 1560, 1200, 1590, 1200, 1620, 960, 1590), '#22101c'); line(g, 'M960 1560L1200 1590', 7, '#c88450'); });
  return s;
}

const NOON = `vec4 pixel(vec2 p){ float y=p.y/820.; vec3 c=mix(vec3(.30,.66,.82),vec3(1.,.95,.80),smoothstep(-.1,.86,y)); vec2 q=p-vec2(700.,300.); float d=length(q); c=mix(c,vec3(1.),smoothstep(104.,84.,d)); c+=vec3(1.,.94,.74)*(exp(-d/150.)*.55+exp(-d/420.)*.35); float f=fb(vec2(p.x*.004+t*.02,p.y*.020)); c=mix(c,vec3(1.,.99,.94),smoothstep(.52,.72,f)*.6); return vec4(c,1.); }`;
const HEAT = `vec4 pixel(vec2 p){ float f=fb(vec2(p.x*.004-t*.22,p.y*.016+t*.05)), a=smoothstep(.40,.74,f)*smoothstep(800.,930.,p.y)*smoothstep(1240.,960.,p.y)*.7; return vec4(vec3(1.,.90,.70)*a,a); }`;

export function draw(c, s) {
  const { k, t, u, cue, cam } = c, back = c.L('back'), mid = c.L('mid'), act = c.L('act'), near = c.L('near'), fine = c.L('fine'), n = s.left.value;
  cam.cx = VX; cam.cy = HZ; cam.z = 1 + .020 * u; c.view(back, 1, (g) => g.drawImage(s.town, -80, 0, 1240, 1920));
  /* the four, who come closer step by step */
  for (const g of [mid, fine]) c.view(g, 1, () => { for (let i = 0; i < n; i++) { const come = k.ease(t, cue.when - .3, c.end), z = k.mix(.22, .32, come), X = VX + (i - (n - 1) / 2) * 400 * z + 44, Y = HZ + 620 * z, b = Math.abs(Math.sin(t * 9 + i * 1.6)) * 5 * z; if (g === mid) { g.save(); g.globalAlpha = .5; fill(g, oval(X + 10, Y + 2, 130 * z, 22 * z), '#6a2c3a'); g.restore(); } put(g, s.foe[i], X, Y - b, z * 2.5); } });
  c.view(act, 1, (g) => { const a = (u * .42 + .1) % 1.4, x = 1180 - a * 1300, y = 1120 - Math.abs(Math.sin(u * 6)) * 46; put(g, s.weed, x, y, 1.1, false, -u * 7); const j = k.out(t, cue.if_ - .1, .5); g.save(); g.globalAlpha = .55; fill(g, 'M170 1650L420 1650L360 1730L110 1730Z', '#5a2438'); g.restore(); put(g, s.him, 296 - 6 * j, 1660, 3.15, false, .008 * Math.sin(u * 2.2)); });
  c.view(fine, 1, (g) => put(g, s.him, 296 - 6 * k.out(t, cue.if_ - .1, .5), 1660, 3.15, false, .008 * Math.sin(u * 2.2)));
  c.view(near, 2, (g) => g.drawImage(s.near, -120, 0, 1320, 1920));
  c.title('IS THIS', 944, 1150, { at: cue.if_ - .20, fit: 330, size: 180, align: 'right' }); c.title('REAL?', 950, 1342, { at: cue.if_ + .04, fit: 386, size: 270, align: 'right', hit: cue.if_ + .34 });
  return { layers: [c.P('noon', NOON), 'back', c.P('heat', HEAT), 'mid', 'act', 'near'], fine: 'fine', lean: .2, epic: { to: [640, 800], deep: .07 }, finish: { glow: .20, from: .94, vignette: .24 } };
}
