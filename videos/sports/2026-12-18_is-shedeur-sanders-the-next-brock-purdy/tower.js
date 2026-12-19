/* 3. The disaster film. He stands on top of the highest tower in town. On "slid" it tips over, and he goes down the side of it, to the fifth round. */
import { beam, fill, glow, grad, line, oval, poly, put, sprite } from './oil.js';
import { ball, man } from './hero.js';
const PIVOT = [612, 1512], TALL = 860, HALF = 132, LEAN = .42;

function tower(k, g, r) {
  const lit = grad(g, -HALF, 0, HALF, 0, '#ffd08a', [.10, '#f09a50'], [.30, '#a8563c'], [.62, '#5a3048'], [1, '#241a38']); fill(g, poly(-HALF, 0, -HALF, -TALL, HALF, -TALL, HALF, 0), lit); fill(g, poly(-HALF - 26, 0, -HALF - 26, -250, -HALF, -250, -HALF, 0), grad(g, -HALF - 26, 0, -HALF, 0, '#ffc076', '#8a4436')); fill(g, poly(HALF + 26, 0, HALF + 26, -250, HALF, -250, HALF, 0), '#1c142c');
  for (let i = 0; i < 6; i++) { const x = -HALF + 26 + i * 42; line(g, `M${x - 8} 0L${x - 8} ${-TALL}`, 5, i < 2 ? '#ffdca0' : '#6a3a50'); for (let y = -TALL + 46, j = 0; y < -20; y += 33, j++) { const q = r(); fill(g, poly(x, y, x + 24, y, x + 24, y + 20, x, y + 20), q < .30 ? '#ffe48c' : q < .42 ? '#ff9a3a' : i < 2 ? '#7a3c38' : '#1e1830'); } }
  for (const y of [-TALL, -TALL + 24, -TALL * .70, -TALL * .42, -252]) { fill(g, poly(-HALF - 14, y, HALF + 14, y, HALF + 14, y + 15, -HALF - 14, y + 15), grad(g, -HALF, 0, HALF, 0, '#fff0c0', '#c9744a', '#3a2440')); line(g, `M${-HALF - 10} ${y + 19}L${HALF + 14} ${y + 19}`, 6, '#1a1022'); }
  /* where it breaks */
  for (const [x, y, a] of [[-40, -60, 0], [50, -190, 1], [-70, -330, 2], [30, -520, 3]]) { let d = `M${x} ${y}`, X = x, Y = y; for (let i = 0; i < 8; i++) { X += (r() - .45) * 60; Y -= 10 + r() * 26; d += `L${X} ${Y}`; } line(g, d, 11, '#120a18'); line(g, d, 3, a % 2 ? '#ff8a3a' : '#ffd08a'); }
}

export function prepare(k) {
  const s = { round: k.stat('shedeur_draft_round'), high: k.stat('shedeur_projected_high') }, r = k.rng(55);
  const block = (seed, low, high, c0, c1, lit, w0) => k.canvas(1400, 900, (g) => { const q = k.rng(seed); for (let x = -20; x < 1400;) { const w = w0 * (.6 + q() * .9), h = low + q() * high; fill(g, poly(x, 900, x, 900 - h, x + w, 900 - h, x + w, 900), grad(g, x, 0, x + w, 0, c0, [.2, c0], [.26, c1], c1)); if (q() < .35) fill(g, poly(x + w * .3, 900 - h, x + w * .5, 900 - h - 70, x + w * .7, 900 - h), c1); for (let a = 900 - h + 14; a < 880; a += 24) for (let b = x + 8; b < x + w - 12; b += 19) if (q() < lit) fill(g, poly(b, a, b + 9, a, b + 9, a + 12, b, a + 12), q() < .8 ? '#ffd070' : '#ff8a3a'); x += w + 2; } });
  s.far = block(3, 200, 330, '#e09a6a', '#9a6a7c', .04, 90); s.back = block(7, 160, 330, '#a85a4a', '#44405e', .12, 120); s.front = block(12, 60, 240, '#5a3040', '#1c1a34', .2, 150);
  s.tower = sprite(k, 360, 940, (g) => tower(k, g, r), { size: 1.4, ox: 180, oy: 930 });
  const coat = ['#b5662e', '#4a2010'], leg = ['#fff0d0', '#b89a74'], rims = [[-6, -2, '#ffe6a8', 1, 1.6], [5, 5, '#3a2048', .6, 3]];
  s.proud = sprite(k, 300, 360, (g) => { man(g, { arms: [[[-58, -232], [-76, -290]], [[58, -232], [72, -284]]], legs: [[[-26, -62], [-34, 0]], [[26, -62], [36, 0]]], face: 1 }, { coat, leg, belt: '#2a100a', collar: '#f6e7c8' }); g.save(); g.translate(86, -312); g.rotate(-.7); ball(g, 30); g.restore(); }, { size: 2.2, ox: 150, oy: 345, rims });
  s.falls = sprite(k, 360, 400, (g) => { man(g, { neck: [0, -206], hip: [6, -112], head: [4, -238, .25], arms: [[[-64, -246], [-104, -292]], [[62, -250], [112, -268]]], legs: [[[-46, -78], [-86, -30]], [[44, -70], [30, -8]]], face: -1 }, { coat, leg, belt: '#2a100a', collar: '#f6e7c8' }); }, { size: 2.2, ox: 180, oy: 350, rims });
  s.street = k.canvas(1320, 520, (g) => { g.translate(120, 0); const q = k.rng(31); fill(g, poly(-120, 90, 300, 60, 520, 96, 760, 50, 1200, 84, 1200, 520, -120, 520), grad(g, 0, 60, 0, 520, '#6a3a3a', [.2, '#34202e'], '#0e0a18')); for (let i = 0; i < 130; i++) { const x = -110 + q() * 1300, y = 80 + q() * 420, w = 16 + q() * 80; fill(g, poly(x, y, x + w, y - w * .5, x + w * 1.4, y + w * .2, x + w * .6, y + w * .7, x - 6, y + w * .4), ['#1a1222', '#4a2a34', '#7a4438', '#241830'][i % 4]); if (i % 4 === 2) line(g, `M${x} ${y}L${x + w} ${y - w * .5}L${x + w * 1.4} ${y + w * .2}`, 5, '#ffb060'); }
    for (const [x, y, a, z] of [[130, 210, -.5, 1.2], [960, 190, .35, 1.3]]) { g.save(); g.translate(x, y); g.rotate(a); g.scale(z, z); fill(g, 'M-90 20C-92 -10 -60 -14 -46 -18C-34 -50 34 -50 48 -18C80 -14 94 -6 92 22Z', grad(g, 0, -46, 0, 22, '#8a3a3a', '#2a1426')); for (const w of [-52, 54]) fill(g, oval(w, 22, 18, 18), '#08060e'); line(g, 'M-40 -18L44 -18', 4, '#ffb060'); g.restore(); }
    line(g, 'M70 520C66 340 60 200 92 40Q100 -2 160 6', 17, '#0c0814'); fill(g, oval(170, 12, 30, 15), '#0c0814'); }, 1);
  return s;
}

const SKY = `vec4 pixel(vec2 p){ float y=p.y/1500.; vec3 c=mix(vec3(.10,.22,.34),vec3(.34,.40,.44),smoothstep(0.,.40,y)); c=mix(c,vec3(.98,.60,.28),smoothstep(.26,.74,y)); c=mix(c,vec3(1.,.82,.46),exp(-length((p-vec2(60.,1060.))*vec2(.8,1.))/330.));
  float f=fb(vec2(p.x*.0028+p.y*.0011+t*.05,p.y*.0052-t*.03)), g=fb(vec2(p.x*.0075-t*.04,p.y*.012+5.)); float m=smoothstep(.44,.72,f*.72+g*.34); c=mix(c,mix(vec3(.12,.11,.20),vec3(.56,.26,.22),smoothstep(.2,.9,y)),m*.86); c+=vec3(1.,.55,.22)*smoothstep(.40,.46,f*.72+g*.34)*(1.-m)*.16; return vec4(c,1.); }`;
const DUST = `vec4 pixel(vec2 p){ float f=fb(vec2(p.x*.005-t*.12,p.y*.008+t*.22)), y=smoothstep(1660.-rise,1660.,p.y+(f-.5)*380.), a=clamp(y*(.45+f*.75),0.,1.)*much; vec3 c=mix(vec3(.98,.66,.40),vec3(.34,.20,.28),smoothstep(.3,.75,f)); return vec4(c*a,a); }`;

export function draw(c, s) {
  const { k, t, u, cue, cam } = c, far = c.L('far'), mid = c.L('mid'), near = c.L('near'), fine = c.L('fine'), a0 = cue.slid - .12, a1 = cue.fifth + .12, w = k.sat((t - a0) / (a1 - a0)), fall = w * w * (3 - 2 * w), tilt = LEAN * fall + .006 * Math.sin(u * 9) * k.ease(t, cue.top5, cue.slid) + .012 * Math.sin(Math.max(0, t - a1) * 16) * k.hit(t, a1, 3.4), shake = 12 * k.hit(t, a1, 5) * Math.sin(t * 70);
  cam.cy = 700; cam.z = 1.07 - .07 * k.ease(t, c.start - .2, cue.top5 + .5) + .05 * fall; cam.x = 8 * Math.sin(u * .5) + shake; cam.y = 60 * fall + shake;
  c.view(far, .25, (g) => g.drawImage(s.far, -160, 700, 1400, 900)); k.mist(far, 900, 1560, '#f0a060', .8); c.view(far, .5, (g) => g.drawImage(s.back, -160, 720, 1400, 900)); k.mist(far, 1080, 1640, '#c06a50', .7);
  /* the tower, and where he is on it */
  const at = (x, h) => [PIVOT[0] + x * Math.cos(tilt) + h * Math.sin(tilt), PIVOT[1] + x * Math.sin(tilt) - h * Math.cos(tilt)], p = k.sat((t - cue.slid - .08) / (cue.fifth + .12 - cue.slid - .08)), down = p * p * .64, [hx, hy] = down > 0 ? at(-HALF - 46, TALL * (1 - down)) : at(-20, TALL + 8), slipping = t > cue.slid + .02;
  c.view(mid, 1, (g) => { put(g, s.tower, ...PIVOT, 1, false, tilt); g.drawImage(s.front, -150, 830, 1400, 900); beam(g, -60, 330, 10, hx, hy - 120, 130, '255,240,200', .55, .12); glow(g, hx, hy - 130, 210, '255,226,160', .55); });
  c.view(far, .9, (g) => { /* the helicopter that keeps its light on him */ const y = 300 + Math.sin(u * 2) * 8; fill(g, oval(40, y, 66, 25), '#140e1e'); line(g, `M90 ${y - 6}L190 ${y - 22}`, 9, '#140e1e'); line(g, `M${40 - 120 * Math.abs(Math.cos(t * 31))} ${y - 40}L${40 + 120 * Math.abs(Math.cos(t * 31))} ${y - 40}`, 6, '#2a1c30'); });
  for (const g of [mid, fine]) c.view(g, 1, () => put(g, slipping ? s.falls : s.proud, hx, hy + (slipping ? 60 : Math.sin(u * 6) * 2), 1.02, false, slipping ? tilt + .16 * Math.sin(t * 13) : tilt));
  /* what comes down with him */
  c.view(near, 1.4, (g) => { const q = k.rng(17); if (w > 0) for (let i = 0; i < 56; i++) { const h = q(), side = q(), born = a0 + q() * .7, e = t - born, [x0, y0] = at(-HALF + side * 2 * HALF, TALL * h), x = x0 + (q() - .35) * 300 * e, y = y0 + 60 * e + 900 * e * e, z = 8 + q() * 30; if (e > 0 && y < 1980) { g.save(); g.translate(x, y); g.rotate(e * 7 * (q() - .5)); fill(g, poly(-z, -z * .5, z, -z * .7, z * .7, z * .6, -z * .8, z * .5), ['#ffb870', '#5a3048', '#241a30', '#a8563c'][i % 4]); g.restore(); } else { q(); } } });
  c.view(near, 2.1, (g) => g.drawImage(s.street, -120, 1440, 1320, 520));
  /* high up next to him first, and then down at the bottom of the same wall of smoke */
  c.note('PROJECTED', 254, 478, { at: cue.projected, until: cue.slid - .06, size: 112, fit: 372 }); c.title(c.say('TOP {}', s.high), 254, 684, { at: cue.top5 - .16, until: cue.slid, fit: 376, size: 300, hit: cue.top5 }); c.title('PICK', 254, 880, { at: cue.top5 + .12, until: cue.slid + .04, fit: 376, size: 250 });
  c.title(c.say('{}TH', s.round), 262, 1122, { at: cue.fifth - .16, size: 330, fit: 390, hit: cue.fifth + .12 }); c.title('ROUND', 262, 1322, { at: cue.fifth + .04, size: 300, fit: 390 });
  return { layers: [c.P('disaster sky', SKY), 'far', c.P('dust1', DUST, { rise: 260 + 420 * fall, much: .55 + .35 * fall }), 'mid', c.P('dust2', DUST, { rise: 60 + 420 * k.ease(t, a1 - .3, a1 + .5), much: .35 + .5 * fall }), 'near'], fine: 'fine', lean: 1.1, epic: { to: [540, 1000], deep: .075 }, finish: { glow: .24, from: .82 } };
}
