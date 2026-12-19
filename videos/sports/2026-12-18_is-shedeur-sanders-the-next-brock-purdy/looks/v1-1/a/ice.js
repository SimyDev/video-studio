/* Lake Erie before sunrise, with the lighthouse in its coat of ice at the end. Every game is a floe: the ones he won are whole, the
   ones he lost are broken, and the last ones still lie between him and the light. */
import { C, box, fiber, lay, oval, paw, poly, sheet, words } from './paper.js';
import { standing } from './dog.js';
const HY = 842;

/** A floe around 0, 0, as points. flat is how far away it looks. */
const shape = (r, w, flat) => { const n = 10, turn = r() * 6; return Array.from({ length: n }, (_, i) => { const a = turn + i / n * Math.PI * 2, d = w * (.84 + r() * .24); return [Math.cos(a) * d, Math.sin(a) * d * flat]; }); };
const line = (pts) => poly(...pts.flat());
function floe(p, x, y, w, flat, kind) {
  const r = p.r, thick = w * .16, side = kind === 'next' ? '#b9791f' : '#4f86a8', pts = shape(r, w, flat);
  const slab = (list, top, o = {}) => { p.cut(line(list.map(([a, b]) => [a, b + thick])), side, { lift: 8 * p.z, a: .6, shade: [0, -w * flat, 0, w * flat + thick, 'rgba(255,255,255,.2)', 'rgba(8,20,60,.55)'], ...o }); p.cut(line(list), top, { lift: 0, edge: .75, rim: '#ffffff', wide: 3, shade: [-w, -w * flat, w, w * flat, 'rgba(255,255,255,.75)', 'rgba(170,210,232,.1)', 'rgba(60,110,160,.38)'] }); };
  p.at(x, y, 1, () => {
    if (kind === 'lost') {                                            /* broken in three, and drifting apart */
      const c = [(r() - .5) * w * .3, (r() - .5) * w * flat * .3], cuts = [0, 3 + (r() < .5 ? 1 : 0), 7];
      cuts.forEach((from, j) => { const to = j < 2 ? cuts[j + 1] : 10, part = [c, ...pts.slice(from, to + 1), ...(to === 10 ? [pts[0]] : [])], mx = part.reduce((q, v) => q + v[0], 0) / part.length, my = part.reduce((q, v) => q + v[1], 0) / part.length; p.at(mx * .30, my * .42 + w * .05, 1, () => slab(part, '#86aabf'), (r() - .5) * .16); });
      return;
    }
    slab(pts, kind === 'next' ? '#ffd98a' : '#eef6f6');
    if (kind === 'won') { p.at(0, w * flat * .04, 1, () => { p.g.save(); p.g.scale(1, flat * 1.25); p.at(0, 0, w / 105, () => p.tint(paw(), C.orange), .35); p.g.restore(); }); p.line(`M${-w * .62} ${w * flat * .2}L${-w * .4} ${w * flat * .34}M${w * .5} ${-w * flat * .34}L${w * .66} ${-w * flat * .08}`, 2.4, 'rgba(80,140,180,.55)'); }
  });
}

export function prepare(k) {
  const s = { w: k.stat('browns_wins'), l: k.stat('browns_losses'), left: k.stat('browns_games_left') }, r = k.rng(81);

  /* the sky, in strips of torn card, with holes for stars */
  s.sky = sheet(k, 1240, 1000, (p) => {
    const tones = ['#101a3c', '#17265a', '#24407c', '#3f689e', '#7799b4', '#e0a58c', '#ffd3a0'];
    p.cut(box(-80, -40, 1240, 1040, 0), tones[0], { lift: 0 });
    for (let i = 0; i < 90; i++) { const x = r() * 1080, y = 20 + r() * 500, q = 1.2 + r() * r() * 3.4; p.tint(oval(x, y, q), r() < .3 ? '#ffe2a0' : '#dcecf4'); }
    tones.slice(1).forEach((c, i) => { const y0 = [250, 400, 530, 640, 725, 782][i]; let d = `M-80 1000`; for (let x = -80; x <= 1160; x += 9) d += `L${x} ${y0 + k.hill(x * 1.2, i * 2.7 + 1, 30 - i * 3.4) + (r() - .5) * 5}`; p.cut(`${d}L1160 1000Z`, c, { lift: 9, a: .34, edge: .35, rim: k.blend(c, '#ffffff', .5), shade: [0, 0, 1080, 0, 'rgba(255,190,130,.20)', 'rgba(10,20,60,.12)'] }); });
  }, { ox: 80, oy: 40, seed: 82 });

  /* Cleveland, far behind him, with its tall pointed tower */
  s.town = sheet(k, 760, 300, (p) => {
    const row = (color, seed, low, high, lift) => { const q = k.rng(seed); let d = 'M-20 280L-20 220'; for (let x = -20; x < 560;) { const w = 20 + q() * 34, h = (low + q() * high) * (1 - x / 760); d += `L${x} ${250 - h}L${x + w} ${250 - h}`; x += w; } p.cut(`${d}L580 250L580 280Z`, color, { lift, a: .3 }); };
    row('#6f93ac', 5, 40, 90, 3); row('#4b7293', 9, 22, 60, 4);
    p.cut('M196 280L196 120L206 120L206 78L214 78L214 46L221 40L224 4L227 40L234 46L234 78L242 78L242 120L252 120L252 280Z', '#3b5f84', { lift: 5 }); p.cut('M104 280L104 92L128 78L152 92L152 280Z', '#45698c', { lift: 4 });
    for (let i = 0; i < 60; i++) p.tint(box(6 + r() * 520, 190 + r() * 56, 3.4, 5, 0), 'rgba(255,220,150,.85)');
  }, { ox: 20, seed: 83 });

  /* his way over the lake, one floe for every game: the steps get shorter as they get further away */
  const games = [...Array(s.l.value).fill('lost'), ...Array(s.w.value).fill('won'), ...Array(s.left.value).fill('next')], n = games.length, wide = (y) => k.mix(34, 92, (y - 884) / 430), trail = [];
  { const P = [[96, 1308], [500, 1322], [880, 1270], [972, 1200], [800, 1142], [500, 1112], [214, 1070], [132, 1018], [270, 976], [470, 962], [650, 944], [790, 916], [884, 884]], at = (u) => { const i = Math.min(P.length - 2, Math.floor(u)), f = u - i, Q = (j) => P[Math.min(P.length - 1, Math.max(0, j))]; return [0, 1].map((m) => { const [a, b, c, e] = [Q(i - 1)[m], Q(i)[m], Q(i + 1)[m], Q(i + 2)[m]]; return .5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - e) * f * f + (3 * b - a - 3 * c + e) * f ** 3); }); };
    const all = Array.from({ length: 601 }, (_, i) => at(i / 600 * (P.length - 1))), far = [0]; for (let i = 1; i < all.length; i++) { const [dx, dy] = [all[i][0] - all[i - 1][0], all[i][1] - all[i - 1][1]]; far.push(far[i - 1] + Math.hypot(dx, dy * 1.9) / wide(all[i][1])); }
    for (let i = 0; i < n; i++) trail.push(all[Math.max(0, far.findIndex((d) => d >= far.at(-1) * i / (n - 1)))]); s.path = all; }
  const here = s.l.value + s.w.value - 1; s.stand = trail[here];

  /* the lake: plates of ice on dark water, broken open where he went */
  s.lake = sheet(k, 1240, 1180, (p) => {
    p.cut(box(-80, 0, 1240, 1180, 0), '#14305a', { lift: 0, shade: [0, 0, 0, 1180, 'rgba(255,196,150,.62)', 'rgba(70,120,160,.25)', 'rgba(16,40,90,.0)', 'rgba(6,10,40,.6)', 'rgba(6,8,34,.8)'] });
    for (let j = 0; j < 17; j++) { const q = j / 16, y = 8 + 1150 * q ** 1.85, w = 34 + 190 * q ** 1.05, step = w * 1.96; for (let x = -100 + (j % 2) * step * .5; x < 1180; x += step) {
      const cx = x + (r() - .5) * w * .5, cy = y + (r() - .5) * w * .16; if (s.path.some(([a, b]) => Math.abs(a - cx) < w * .86 + wide(b) * .9 && Math.abs(b - HY - cy) < w * .34 + wide(b) * .40)) continue;
      const pts = shape(r, w * (.94 + r() * .18), .30), top = k.blend(k.blend('#c3dde2', '#5f93b3', Math.min(1, q * 2.6)), '#1b3763', Math.max(0, Math.min(1, q * 1.9 - .55))), at = (o) => line(pts.map(([a, b]) => [a + cx, b + cy + o]));
      p.cut(at(w * .07), k.blend(top, '#0c1c44', .55), { lift: 5 + 6 * q, a: .5, edge: .2 }); p.cut(at(0), top, { lift: 0, edge: .45, rim: '#eaf6f8', shade: [cx - w, cy - w * .3, cx + w, cy + w * .3, 'rgba(255,255,255,.28)', 'rgba(12,30,80,.26)'] });
      if (r() < .55) { const [a, b] = [pts[r() * 10 | 0], pts[r() * 10 | 0]]; p.line(`M${cx + a[0]} ${cy + a[1]}L${cx + (a[0] + b[0]) * .3 + (r() - .5) * w * .3} ${cy + (a[1] + b[1]) * .3}L${cx + b[0]} ${cy + b[1]}`, 1 + 2 * q, 'rgba(14,36,80,.55)'); } } }
  }, { ox: 80, seed: 84 });
  s.floes = sheet(k, 1240, 1180, (p) => { for (let i = n - 1; i >= 0; i--) { const [x, y] = trail[i]; floe(p, x, y - HY, wide(y) * (i === here ? 1.5 : 1), i === here ? .27 : .34, games[i]); } }, { ox: 80, seed: 85 });

  /* the lighthouse in its coat of ice */
  s.light = sheet(k, 520, 760, (p) => {
    const ice = ['rgba(255,236,200,.75)', 'rgba(210,232,240,.0)', 'rgba(30,60,120,.62)'];
    p.cut('M-240 640C-210 560 -150 536 -96 540L120 534C180 536 220 566 246 640Z', '#a9cbd8', { lift: 12, shade: [-240, 0, 240, 0, ...ice] });
    for (let i = 0; i < 9; i++) p.cut(poly(-214 + i * 48, 640, -196 + i * 48, 566 + (i % 3) * 14, -160 + i * 48, 572 + (i % 2) * 18, -150 + i * 48, 640), i % 2 ? '#cfe4ea' : '#8fb7c9', { lift: 6, shade: [-214 + i * 48, 0, -150 + i * 48, 0, 'rgba(255,255,255,.45)', 'rgba(40,80,140,.35)'] });
    p.cut('M-176 560L-176 420L-60 420L-60 560Z', '#dbe9ec', { lift: 8, shade: [-176, 0, -60, 0, ...ice] }); p.cut('M-192 424L-150 366L-74 366L-44 424Z', '#a8452c', { lift: 7, shade: [-190, 0, -50, 0, 'rgba(255,200,150,.4)', 'rgba(60,10,40,.4)'] });
    for (const x of [-152, -104]) { p.cut(box(x, 458, 26, 44, 4), '#26406e', { lift: 1 }); p.tint(box(x + 4, 462, 18, 36, 2), '#ffcf7a'); p.line(`M${x + 13} 460L${x + 13} 500`, 3, '#26406e'); }
    p.cut('M-62 560L-40 190L66 190L90 560Z', '#eef5f4', { lift: 11, shade: [-60, 0, 88, 0, ...ice] });
    for (const y of [270, 380, 480]) { p.cut(`M${-4 - 2} ${y}L${-6} ${y + 42}L22 ${y + 42}L20 ${y}Z`, '#26406e', { lift: 1 }); }
    p.cut('M-64 196L-64 168L90 168L90 196Z', '#a8452c', { lift: 8, shade: [-64, 0, 90, 0, 'rgba(255,200,150,.4)', 'rgba(60,10,40,.45)'] }); for (let x = -58; x <= 84; x += 18) p.line(`M${x} 168L${x} 140`, 4, '#7a2c22'); p.line('M-60 140L86 140', 5, '#7a2c22');
    p.cut(box(-34, 88, 94, 82, 4), '#ffe9a8', { lift: 6 }); p.tint(oval(13, 128, 34), '#fffbe4'); for (const x of [-34, -4, 30, 58]) p.line(`M${x} 88L${x} 170`, 5, '#5c2620');
    p.cut('M-48 92C-40 52 -14 38 13 34C40 38 66 52 74 92Z', '#a8452c', { lift: 8, shade: [-48, 0, 74, 0, 'rgba(255,200,150,.45)', 'rgba(60,10,40,.45)'] }); p.cut(oval(13, 28, 10), '#a8452c', { lift: 3 }); p.line('M13 20L13 -10', 4, '#5c2620');
    for (const [x, w] of [[-176, 62], [-70, 70], [46, 78], [160, 70], [226, 44], [-120, 40], [104, 44]]) p.cut(line(shape(p.r, w, .30).map(([a, b]) => [a + x, b + 640 + (w < 50 ? 12 : 2)])), w < 50 ? '#e6f1f2' : '#b4d2dc', { lift: 5, shade: [x - w, 0, x + w, 0, 'rgba(255,255,255,.4)', 'rgba(40,80,140,.25)'] });
    /* icicles and snow: thick on the side of the wind */
    const drip = (x0, x1, y, low, high) => { let d = `M${x0} ${y - 13}`; const m = Math.round((x1 - x0) / 13); for (let i = 0; i < m; i++) { const a = x0 + (x1 - x0) * i / m, b = x0 + (x1 - x0) * (i + 1) / m, h = low + p.r() * high; d += `L${a} ${y}L${(a + b) / 2} ${y + h}L${b} ${y}`; } d += `L${x1} ${y - 13}C${x1 - 10} ${y - 24} ${x0 + 10} ${y - 24} ${x0} ${y - 13}Z`; p.cut(d, '#f7fbfb', { lift: 6, rim: '#ffffff', shade: [0, y - 20, 0, y + low + high, 'rgba(255,255,255,.7)', 'rgba(110,170,205,.6)'] }); };
    drip(-74, 98, 200, 18, 66); drip(-196, -42, 428, 14, 52); drip(-54, 80, 98, 8, 22); drip(-66, 94, 330, 10, 70); drip(-70, 98, 450, 12, 60); p.cut('M-156 370C-140 344 -90 344 -70 370L-74 378L-150 378Z', '#ffffff', { lift: 5 }); p.cut('M-40 76C-24 40 0 30 13 29C30 30 48 40 60 66C40 56 22 62 4 58C-12 56 -26 64 -40 76Z', '#ffffff', { lift: 4 });
  }, { ox: 250, oy: 30, size: 1.4, seed: 86 });

  s.dog = sheet(k, 480, 380, (p) => standing(p), { ox: 200, oy: 330, size: 1.6, seed: 87 });

  /* broken ice right in front of the lens */
  s.near = sheet(k, 1240, 620, (p) => {
    const q = p.r; for (let row = 0; row < 3; row++) for (let i = 0; i < 8; i++) {                /* plates that the wind has pushed on top of each other */
      const x = -70 + i * 168 + row * 60 + (q() - .5) * 70, side = Math.abs(x - 520) / 560, h = 90 + 250 * side ** 1.5 * (1 - row * .22) + q() * 70, y = 600, w = 120 + q() * 80, lean = (x < 520 ? 1 : -1) * (30 + q() * 90), c = k.blend(['#274f80', '#1a3866', '#102448'][row], '#5d92b2', q() * .22);
      const tip = [x + lean * 1.5 + (q() - .5) * 30, y - h * 1.12], left = [x - w * .46 + lean * .7, y - h * (.52 + q() * .2)], right = [x + w * .50 + lean * .8, y - h * (.60 + q() * .2)], ridge = [x + lean * .9 + (q() - .5) * 20, y - h * .45];
      p.cut(poly(x - w * .6, y + 60, ...left, ...tip, ...right, x + w * .7, y + 60), c, { lift: 18, a: .7, edge: .5, rim: '#a9d8ea', wide: 3, shade: [x - w * .4, y - h, x + w * .3, y, 'rgba(180,226,242,.50)', 'rgba(60,110,160,.0)', 'rgba(4,8,32,.6)'] });
      p.tint(poly(...tip, ...right, x + w * .7, y + 60, x + w * .12, y + 60, ...ridge), 'rgba(6,12,46,.42)'); p.line(`M${tip[0]} ${tip[1]}L${ridge[0]} ${ridge[1]}L${x + w * .12} ${y + 60}`, 2, 'rgba(190,230,242,.38)');
    }
  }, { ox: 80, seed: 88 });
  return s;
}

/* the beam of the lighthouse, over the sky and the ice, and the snow that blows through it */
const BEAM = `
float flakes(vec2 p, float size, float seed){ vec2 q=p/size; q.y-=t*1.1; q.x-=t*1.6; vec2 g=floor(q), o=vec2(h(g+seed),h(g+seed+7.))*.6+.2; float d=length(fract(q)-o), r=.05+.07*h(g+seed+3.); return smoothstep(r,r*.3,d)*step(.5,h(g+seed+11.)); }
vec4 pixel(vec2 p){ vec2 q=p-lamp; float l=length(q), a=atan(q.y,-q.x), w=abs(a-turn); float b=smoothstep(.185,.10,w)*step(q.x,0.)*exp(-l/900.), b2=smoothstep(.26,.16,abs(atan(q.y,q.x)+turn*.6))*step(0.,q.x)*exp(-l/420.);
  float fog=.72+.4*fb(p*.005+vec2(-t*.08,t*.02)); vec3 c=vec3(1.,.86,.56)*((b*.56+b2*.42)*fog+exp(-l/92.)*.75+exp(-l/300.)*.16); float f=flakes(p,60.,1.)*.5+flakes(p,120.,5.)*.65; c+=vec3(.86,.94,1.)*f*(.34+b*1.1); c+=vec3(1.,.50,.24)*exp(-length((p-vec2(330.,850.))*vec2(.55,1.7))/190.)*.42; return vec4(c*much,0.); }`;

export function draw(k, t, s, t0) {
  const u = t - t0, d = Math.sin(u * .45) * 8, sky = k.layer('ice-sky'), sea = k.layer('ice-sea'), g = k.layer('ice-floes'), type = k.layer('ice-type'), near = k.layer('ice-near'), bob = (i) => Math.sin(u * 1.3 + i) * 2;
  lay(k, sky, s.sky, -80 + d * .2, -40); lay(k, sky, s.town, -20 + d * .5, HY - 246); lay(k, sea, s.lake, -80 + d, HY);
  const LX = 828 + d * .8, LZ = .98, LY = HY + 40 - 640 * LZ; lay(k, g, s.light, LX - 250 * LZ, LY - 30 * LZ, { z: LZ, lift: 8, a: .4 }); lay(k, g, s.floes, -80 + d * 1.2, HY + bob(0));
  const [x, y] = s.stand, Z = .80; lay(k, g, s.dog, x - 200 * Z + d * 1.2 + 6, y - 330 * Z + 5 + bob(0), { z: Z, lift: 9, a: .5 });
  words(k, type, k.say('{}-{}', s.w, s.l), 300, 452, { size: 330, fit: 470, color: C.cream, edge: '#16244e', edgeWidth: 12, lift: 14, a: .6 });
  words(k, type, 'THE LAST AFC SPOT', 300, 536, { size: 66, fit: 470, color: '#ffd27a', edge: '#16244e', edgeWidth: 8, lift: 7 });
  words(k, type, k.say('{} GAMES LEFT', s.left), 776, 1040, { size: 70, fit: 350, color: C.cream, edge: '#16244e', edgeWidth: 8, lift: 7 }); fiber(k, type, .7);
  lay(k, near, s.near, -80 + d * 3, 1440);
  const lamp = [LX + 13 * LZ, LY + 128 * LZ], turn = -.30 + Math.sin(u * .35) * .05, beam = (to, much) => k.pass(BEAM, { lamp, turn, much }, { to, size: .5 });
  return ['ice-sky', beam('ice-beam', 1), 'ice-sea', 'ice-floes', beam('ice-haze', .34), 'ice-type', 'ice-near'];
}
export const finish = { glow: .32, from: .82, vignette: .34 };
