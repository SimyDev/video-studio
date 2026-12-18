/* No room for error. A sunny afternoon on the Venice Beach boardwalk, looking south: shops on the left, palms, sand and the sea on
   the right, the sun from the right. A street artist has drawn a canyon in chalk right across the boardwalk, seen from the one
   spot where the trick works. The only way over is a gold plank, and the plank is as wide, out of the path's width, as the
   playoff odds. Under the hole, the concrete's joints still run through the chalk. The canyon is worked out by tracing rays, so
   the light, the shadows and the plank's shadow on the lit wall are where they would be.
   A place for a film: the camera can walk along the boardwalk, step to the side where the trick breaks, or look down the hole. */
const W = 1080, H = 1920, HY = 520, VX = 540, FL = 900, CH = 3.78;         // the horizon, the middle, the lens and how high the eye is
const HW = 3.5, Z1 = 6.67, Z2 = 15.5;                                         // half the path's width, the hole's near and far edge
const NEAR = .15, FAR = .35;                                                  // how far the plank rests on the concrete at each end
const P = (X, Y, Z) => [VX + FL * X / Z, HY + FL * (CH - Y) / Z];

/* A strip of ground between two lines along the path, out to the horizon. */
function strip(g, a, b, fill) { g.fillStyle = fill; g.beginPath(); g.moveTo(VX + (a / CH) * (H - HY) * 1.4, HY + (H - HY) * 1.4); g.lineTo(VX, HY); g.lineTo(VX + (b / CH) * (H - HY) * 1.4, HY + (H - HY) * 1.4); g.closePath(); g.fill(); }
const haze = (k, c, Z) => k.blend(c, '#dfe6ea', Math.min(.75, Math.max(0, (Z - 14) / 140)));
const quad = (g, a, b, c, d) => { g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(...c); g.lineTo(...d); g.closePath(); g.fill(); };

/* The shops on the left, their fronts in the sun: two and three floors, awnings, murals of the sea, and T-shirts in the doors. */
function shops(k, g) {
  const r = k.rng(31), fronts = ['#f2e2c4', '#f0b9a0', '#bfe0e0', '#f6d27a', '#e8e4dc', '#9ec8e8', '#f4c6b0', '#e6ddc8'], tees = ['#1d3fa8', '#ffc72c', '#f4f0e6', '#e0563a', '#3f9ad0', '#7a6ad0', '#2a8a7a'];
  let Z = 140; const list = [];
  while (Z > 7) { const d = 5 + r() * 7, h = 6 + r() * 6, X = -5 - (r() < .3 ? .6 : 0); list.push([Z - d, Z, h, X, fronts[list.length % fronts.length], r()]); Z -= d; }
  for (const [za, zb, h, X, c, q] of list) {
    const zm = (za + zb) / 2, A = P(X, h, za), B = P(X, h, zb), B0 = P(X, 0, zb), A0 = P(X, 0, za);
    g.fillStyle = k.ramp(g, A[0], A[1], A[0], A0[1], [[0, haze(k, k.blend(c, '#fff4e0', .2), zm)], [1, haze(k, k.blend(c, '#9a7a60', .18), zm)]]); quad(g, A, B, B0, A0);
    g.fillStyle = haze(k, k.blend(c, '#3a2a40', .45), zm); quad(g, P(X, h + .5, za + .3), P(X, h + .5, zb), B, A);                 // the parapet's edge
    g.save(); g.beginPath(); g.moveTo(...A); g.lineTo(...B); g.lineTo(...B0); g.lineTo(...A0); g.closePath(); g.clip();
    if (q < .45) {                                                                                                  // a mural of the sea
      for (let i = 0; i < 4; i++) { g.strokeStyle = haze(k, k.blend(['#2b55c8', '#3f9ad0', '#1d3fa8', '#8ad0e8'][i], c, .35), zm); g.lineWidth = FL * .42 / zm; g.beginPath(); for (let z = za; z <= zb; z += .2) g.lineTo(...P(X, h * .5 - i * .6 + .3 * Math.sin(z * 1.6 + i * 1.3), z)); g.stroke(); }
      if (zm > 22) { const [mx, my] = P(X, h * .5 + 1.4, zm + 1), rr = FL * .9 / zm; g.fillStyle = haze(k, '#ffb03a', zm); g.beginPath(); g.ellipse(mx, my, rr * .45, rr, 0, 0, 7); g.fill(); }
    } else {                                                                                                        // windows upstairs
      for (let f = 1; f * 3.2 + 1.2 < h; f++) for (let z = za + 1; z < zb - 1; z += 2.4) { g.fillStyle = haze(k, '#3a4a66', z); quad(g, P(X, f * 3.2 + 1.6, z), P(X, f * 3.2 + 1.6, z + 1.2), P(X, f * 3.2, z + 1.2), P(X, f * 3.2, z)); g.fillStyle = haze(k, '#f8f0e0', z); quad(g, P(X, f * 3.2 + 1.7, z - .1), P(X, f * 3.2 + 1.7, z + 1.3), P(X, f * 3.2 + 1.6, z + 1.3), P(X, f * 3.2 + 1.6, z - .1)); }
    }
    g.restore();
    const o0 = za + .6, o1 = zb - .4;                                                                              // the open shop front, and what hangs in it
    g.fillStyle = haze(k, '#2a2430', zm); quad(g, P(X, 2.6, o0), P(X, 2.6, o1), P(X, 0, o1), P(X, 0, o0));
    for (const y of [.3, 1.05, 1.8]) for (let z = o0 + .15; z < o1 - .3; z += .38) { g.fillStyle = haze(k, k.blend(tees[(r() * tees.length) | 0], '#2a2430', .25 + .3 * r()), z); quad(g, P(X + .05, y + .62, z), P(X + .05, y + .62, z + .3), P(X + .05, y, z + .3), P(X + .05, y, z)); }
    const aw = ['#1d3fa8', '#ffb81c', '#e0563a', '#2a8a8a'][Math.floor(q * 4)];                                    // the awning, out over the walk
    for (let z = za + .3; z < zb - .3; z += .5) { const i = Math.round((z - za) / .5); g.fillStyle = haze(k, i % 2 ? aw : '#f8f4ea', z); quad(g, P(X, 3.1, z), P(X, 3.1, z + .5), P(X + 1.4, 2.5, z + .5), P(X + 1.4, 2.5, z)); }
    g.fillStyle = haze(k, k.blend(aw, '#1a1020', .35), zm); quad(g, P(X + 1.4, 2.5, za + .3), P(X + 1.4, 2.5, zb - .3), P(X + 1.4, 2.3, zb - .3), P(X + 1.4, 2.3, za + .3));   // its valance
  }
}

/* Venice's tall, thin palms on the right, leaning a little toward the sea, with shaggy crowns. */
function palm(k, g, X, Z, hgt, lean, seed) {
  const r = k.rng(seed), [bx, by] = P(X, 0, Z), [tx, ty] = P(X + lean, hgt, Z), w = FL * .28 / Z;
  g.save(); g.fillStyle = k.ramp(g, bx - w, 0, bx + w, 0, [[0, haze(k, '#4a3a30', Z)], [.6, haze(k, '#7a6450', Z)], [1, haze(k, '#e8c89a', Z)]]);
  g.beginPath(); g.moveTo(bx - w, by); g.quadraticCurveTo((bx + tx) / 2 - w * .4 + 12, (by + ty) / 2, tx - w * .6, ty); g.lineTo(tx + w * .6, ty); g.quadraticCurveTo((bx + tx) / 2 + w * .4 + 12, (by + ty) / 2, bx + w, by); g.closePath(); g.fill();
  g.clip(); g.strokeStyle = 'rgba(60,40,30,.18)'; g.lineWidth = 1.2; for (let y = ty; y < by; y += Math.max(3, FL * .35 / Z)) { g.beginPath(); g.moveTo(Math.min(bx, tx) - w * 2, y); g.lineTo(Math.max(bx, tx) + w * 2, y + 2); g.stroke(); }   // the rings of old leaf bases
  g.restore();
  const s = FL / Z;
  g.fillStyle = haze(k, '#8a6a44', Z); g.beginPath(); g.ellipse(tx, ty + s * 1.1, s * .7, s * 1.5, 0, 0, 7); g.fill();          // the skirt of dead fronds
  for (let i = 0; i < 16; i++) {                                                                                     // the fronds
    const a = -Math.PI / 2 + (i / 15 - .5) * Math.PI * 1.7 + (r() - .5) * .2, L = s * (2.6 + r() * 1.4), ex = tx + Math.cos(a) * L, ey = ty + Math.sin(a) * L * .7 + L * .35;
    g.strokeStyle = haze(k, Math.cos(a) > .2 ? '#8fae4a' : '#3e5a2a', Z); g.lineWidth = Math.max(1.2, s * .22); g.lineCap = 'round';
    g.beginPath(); g.moveTo(tx, ty); g.quadraticCurveTo(tx + Math.cos(a) * L * .5, ty + Math.sin(a) * L * .45 - s * .4, ex, ey); g.stroke();
    for (let u = .3; u < 1; u += .14) { const px = tx + Math.cos(a) * L * u, py = ty + Math.sin(a) * L * .7 * u + L * .35 * u * u - s * .4 * Math.sin(u * 3); g.lineWidth = Math.max(.8, s * .1); g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.cos(a + 1.4) * s * .45, py + s * .5); g.moveTo(px, py); g.lineTo(px + Math.cos(a - 1.4) * s * .45, py + s * .5); g.stroke(); }
  }
}

/* A vendor's pop-up canopy on the strip at the left, over a table. */
function canopy(k, g, X, Z, c) {
  const s = FL / Z;
  for (const lx2 of [X - 1.1, X + 1.1]) { const [x, y0] = P(lx2, 0, Z - 1.4), y1 = P(lx2, 2.6, Z - 1.4)[1]; g.fillStyle = haze(k, '#d8d8d8', Z); g.fillRect(x - 1, y1, Math.max(1.5, s * .05), y0 - y1); }
  g.fillStyle = haze(k, '#2a2c38', Z); const [t0x, t0y] = P(X - 1, .8, Z - 1.2), [t1x, t1y] = P(X + 1, 0, Z - 1.2); g.fillRect(t0x, t0y, t1x - t0x, t1y - t0y);
  g.fillStyle = haze(k, c, Z); quad(g, P(X - 1.2, 2.7, Z - 1.5), P(X - 1.2, 2.7, Z + 1.5), P(X + 1.2, 2.7, Z + 1.5), P(X + 1.2, 2.7, Z - 1.5));
  g.fillStyle = haze(k, k.blend(c, '#ffffff', .35), Z); quad(g, P(X - 1.2, 2.7, Z - 1.5), P(X + 1.2, 2.7, Z - 1.5), P(X + 1.2, 2.3, Z - 1.5), P(X - 1.2, 2.3, Z - 1.5));   // its valance, facing us
}

/* The sky, the hills down the coast, the sea, the sand, the grass, the bike path and the bare concrete. */
function world(k) {
  return k.canvas(W, H, (g) => {
    g.fillStyle = k.ramp(g, 0, 0, 0, HY, [[0, '#3f86d8'], [.55, '#86bde8'], [1, '#e9eef0']]); g.fillRect(0, 0, W, HY + 4);
    g.fillStyle = k.ball(g, 1150, 80, 900, [[0, 'rgba(255,246,220,.85)'], [.4, 'rgba(255,240,210,.25)'], [1, 'rgba(255,240,210,0)']]); g.fillRect(0, 0, W, HY);
    g.save(); g.filter = k.blur(10); g.fillStyle = 'rgba(255,255,255,.35)'; for (const [x, y, w, a] of [[300, 210, 420, -.06], [620, 300, 520, -.04], [180, 380, 300, -.03], [760, 170, 260, -.08]]) { g.beginPath(); g.ellipse(x, y, w, 9, a, 0, 7); g.fill(); } g.restore();   // high wisps
    g.fillStyle = '#a9b6c6'; g.beginPath(); g.moveTo(600, HY + 1); for (let x = 600; x <= W + 10; x += 6) g.lineTo(x, HY - 6 - 12 * Math.sin((x - 600) / 480 * Math.PI) ** .7 - 3 * Math.sin(x * .05)); g.lineTo(W + 10, HY + 1); g.fill();   // the Palos Verdes hills, far down the coast
    g.fillStyle = '#5f98c2'; g.beginPath(); g.moveTo(560, HY); g.lineTo(W, HY); g.lineTo(W, HY + 16); g.closePath(); g.fill();      // the sea
    g.fillStyle = 'rgba(255,255,255,.6)'; for (let i = 0; i < 40; i++) g.fillRect(640 + (i * 97) % 440, HY + 1 + (i * 7) % 9 * (i % 3 === 0 ? 1 : .6), 4 + i % 5, 1);
    g.fillStyle = '#ecdcbc'; g.fillRect(0, HY, W, H - HY);                                                               // sand
    strip(g, 7.6, 10.2, '#8a8580'); strip(g, 8.8, 8.95, '#f2efe6');                                                    // the bike path and its line
    strip(g, 4.2, 7.6, '#86a05a'); strip(g, 3.5, 4.2, '#d6cebf');                                                      // grass, and a low wall
    strip(g, -6, -3.5, '#bdb3a4'); strip(g, -3.5, 3.5, '#cfc6b6');                                                    // the vendors' strip and the boardwalk
    k.stipple(g, k.rng(4), 90000, (x, y) => (y < HY ? [.12, '#ffffff', .25] : [.35, '#6a5a48', .22]));
  }, 2);
}

/* Everything that stands up: the shops, the vendors' canopies, the palms and the lamps. */
function stand(k) {
  return k.canvas(W, H, (g) => {
    const r = k.rng(7);
    for (const [Z, c] of [[60, '#f4f0e6'], [44, '#e0563a'], [33, '#1d3fa8'], [25, '#f4f0e6'], [19, '#ffb81c']]) canopy(k, g, -4.5, Z, c);
    shops(k, g);
    for (const [Z, h, l, sd] of [[150, 22, .8, 1], [110, 24, 1.2, 2], [80, 21, .6, 3], [60, 25, 1.4, 4], [44, 22, .9, 5], [33, 26, 1.6, 6], [25, 23, 1, 7], [19, 27, 1.8, 8], [14.5, 24, 1.1, 9], [11, 26, 2, 10]]) palm(k, g, 6.2 + (r() - .5), Z, h, l, sd);
    for (const [Z, h] of [[30, 8], [52, 8], [90, 8]]) { const [x0, y0] = P(-3.7, 0, Z), [x1, y1] = P(-3.7, h, Z); g.fillStyle = haze(k, '#4a5058', Z); g.fillRect(x0 - 1, y1, Math.max(1.5, FL * .12 / Z), y0 - y1); g.fillRect(x0 - FL * .5 / Z, y1, FL * .7 / Z, Math.max(1.5, FL * .1 / Z)); }   // street lamps
    k.stipple(g, k.rng(5), 70000, (x, y) => [.3, '#3a2a30', .2]);
  }, 2);
}

/* Shadows that fall on the ground: the palms' and the lamps', long and to the left. */
function shadows(k) {
  return k.canvas(W, H, (g) => {
    g.strokeStyle = '#000';
    for (const Z of [19, 25, 33, 44, 60, 80]) { g.lineWidth = Math.max(1.5, FL * .45 / Z); g.beginPath(); g.moveTo(...P(6.2, 0, Z)); g.lineTo(...P(-9, 0, Z + 10)); g.stroke(); }
  });
}

/* The near edge of the frame: a box lid of chalk, loose sticks, and the long shadow of someone watching from behind us. */
function props(k) {
  return k.canvas(W, H, (g) => {
    g.save(); g.translate(400, 1990); g.rotate(-.58); g.filter = k.blur(5); g.fillStyle = 'rgba(28,30,62,.36)';
    g.beginPath(); g.moveTo(-58, 0); g.lineTo(-50, -170); g.lineTo(-74, -300); g.quadraticCurveTo(-70, -330, -40, -338); g.lineTo(40, -338); g.quadraticCurveTo(70, -330, 74, -300); g.lineTo(50, -170); g.lineTo(58, 0); g.closePath(); g.fill();
    g.beginPath(); g.ellipse(0, -384, 34, 44, 0, 0, 7); g.fill(); g.fillRect(-14, -350, 28, 20); g.restore();
    g.save(); g.filter = k.blur(6); g.fillStyle = 'rgba(30,26,40,.45)'; g.beginPath(); g.moveTo(760, 1690); g.lineTo(1080, 1676); g.lineTo(1080, 1860); g.lineTo(700, 1862); g.closePath(); g.fill(); g.restore();
    g.fillStyle = k.ramp(g, 0, 1650, 0, 1840, [[0, '#d9b98a'], [1, '#a88454']]); g.beginPath(); g.moveTo(800, 1652); g.lineTo(1100, 1640); g.lineTo(1100, 1830); g.lineTo(760, 1846); g.closePath(); g.fill();    // the lid
    g.fillStyle = '#f0d8ae'; g.beginPath(); g.moveTo(800, 1652); g.lineTo(1100, 1640); g.lineTo(1100, 1656); g.lineTo(804, 1668); g.closePath(); g.fill();
    const r = k.rng(12), cols = ['#2b55c8', '#ffc72c', '#f8f4ec', '#f08a3a', '#7a6ad0', '#1d3fa8', '#ffe07a', '#8ad0e8'];
    for (let i = 0; i < 26; i++) { const x = 820 + r() * 240, y = 1680 + r() * 140, a = (r() - .5) * .8, c = cols[i % cols.length]; g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = 'rgba(40,30,30,.35)'; g.fillRect(-36, 4, 72, 14); g.fillStyle = k.ramp(g, 0, -8, 0, 10, [[0, k.blend(c, '#ffffff', .35)], [1, k.blend(c, '#202040', .3)]]); g.beginPath(); g.roundRect(-36, -8, 72, 18, 8); g.fill(); g.restore(); }
    g.fillStyle = 'rgba(43,85,200,.16)'; g.beginPath(); g.ellipse(640, 1760, 140, 30, -.05, 0, 7); g.fill();                       // blue dust
    g.fillStyle = 'rgba(255,199,44,.14)'; g.beginPath(); g.ellipse(560, 1650, 90, 18, .1, 0, 7); g.fill();
    for (const [x, y, a, c] of [[560, 1640, .5, '#ffc72c'], [660, 1700, -.3, '#2b55c8']]) { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = 'rgba(40,30,30,.35)'; g.fillRect(-26, 5, 52, 12); g.fillStyle = c; g.beginPath(); g.roundRect(-26, -7, 52, 15, 7); g.fill(); g.restore(); }
  });
}

export function setup(k) {
  const odds = k.stat('rams_playoff_odds'), wide = odds.value / 100 * 2 * HW, mid = -.8;
  return { odds, p0: mid - wide / 2, p1: mid + wide / 2, world: world(k), stand: stand(k), shadows: shadows(k), props: props(k) };
}

const SCENE = `
float plankAt(vec2 g){ return step(p0,g.x)*step(g.x,p1)*step(z1-near,g.y)*step(g.y,z2+far); }
/* how far the rock face stands back from its wall, in metres: rough, so the walls have ledges, bulges and gullies */
float D(float u, float d){ return (n(vec2(u*.7, d*.6))*.6 + n(vec2(u*2.1, d*1.9))*.28 + n(vec2(u*6., d*5.5))*.12 - .5)*.9; }
vec3 rock(float u, float d, float lit, float seed, float st){
  float b = d*.9 + .5*n(vec2(u*.16 + seed, 0.)) + .12*n(vec2(u*.9, d*1.3)), band = fract(b), id = floor(b);
  vec3 L = mix(vec3(.95,.66,.36), vec3(.88,.5,.3), step(.5, h(vec2(id+seed,1.))));
  L = mix(L, vec3(.98,.8,.55), step(.72, h(vec2(id+seed,3.))));
  vec3 S = mix(vec3(.17,.27,.64), vec3(.11,.16,.46), step(.5, h(vec2(id+seed,2.))));
  vec3 c = mix(S, L, lit);
  c = mix(c, mix(vec3(.36,.44,.84), vec3(1.,.9,.7), lit), .7*smoothstep(.07,.0,band));      // the lit top of each layer
  c *= 1. - .22*smoothstep(.86,1.,band);                                                   // and the shade under it
  float cr = smoothstep(.035,.0, abs(n(vec2(u*1.2 + .35*n(vec2(d*2.5, u)), id*3.1 + seed))-.5));   // fractures, wandering
  c *= 1. - .35*cr;
  return c*(.88 + .24*st);
}
vec4 pixel(vec2 p){
  vec3 c = at(world, p).rgb;
  if(p.y > hy + .5){
    float Z = fl*ch/(p.y-hy), X = (p.x-vx)*Z/fl, s = fl/Z;
    vec2 g = vec2(X, Z);
    // the bare concrete, in perspective: grit, stains, and the joints between the slabs
    float onWalk = step(abs(X), hw + .02);
    float grit = n(g*vec2(6.,6.)), pits = h(floor(g*60.));
    c *= mix(1., .9 + .14*grit - .1*step(.985, pits), onWalk*smoothstep(80.,20.,Z));
    c *= 1. - .1*onWalk*smoothstep(.62,.8,n(g*vec2(.9,.6)));
    float jx = abs(fract(X/1.75+.5)-.5)*1.75*s, jz = abs(fract(Z/3.+.5)-.5)*3.*fl*ch/(Z*Z);
    float joint = onWalk*max(smoothstep(1.6,.3,jx), smoothstep(1.6,.3,jz))*smoothstep(90.,30.,Z);
    float sh = at(shadows, p).a*.55;
    // the plank: its top, its side, its near end
    float Zt = fl*(ch-.08)/(p.y-hy); vec2 gt = vec2((p.x-vx)*Zt/fl, Zt);
    float top = plankAt(gt);
    float sx = p1*fl/min(p.x-vx, -.001), sy = ch - sx*(p.y-hy)/fl;
    float side = (1.-top)*step(p.x, vx)*step(0., sy)*step(sy, .08)*step(z1-near, sx)*step(sx, z2+far);
    float ez = z1-near, ey = ch - ez*(p.y-hy)/fl, ex = ez*(p.x-vx)/fl;
    float endf = (1.-top)*(1.-side)*step(0.,ey)*step(ey,.08)*step(p0,ex)*step(ex,p1);
    // the hole's broken edges: the near one cracked off, the others where the rock faces come up to the concrete
    float zn = z1 + .14*(n(vec2(X*2.5, 7.))-.5) + .05*(n(vec2(X*9., 3.))-.5), zf = z2 + D(X, 0.);
    float xl = -(hw + D(Z+31., 0.) - .2), xr = hw + D(Z+57., 0.) - .2;
    float hole = step(zn, Z)*step(Z, zf)*step(xl, X)*step(X, xr)*(1.-top)*(1.-side)*(1.-endf);
    sh = max(sh, .5*step(p0-.12, X)*step(X, p0)*step(z1-near, Z)*step(Z, z2+far)*(1.-hole));   // the plank's shadow at its ends
    c = mix(c, c*vec3(.62,.64,.8), sh);
    float stroke = n(vec2(dot(p, vec2(.55,.83))*.06, dot(p, vec2(-.83,.55))*.9));
    vec3 ch_ = vec3(0.); float cov = 0.;
    if(hole > .5){
      // follow the ray past the edge to the rock face it meets: the far wall, or one of the side walls
      vec3 r = vec3((p.x-vx)/fl, -(p.y-hy)/fl, 1.), E = vec3(0., ch, 0.);
      float sg = Z, e = .05;
      // far wall: Z = z2 + D(X, d)
      float s0 = z2; vec3 q0 = E + s0*r; float Df = D(q0.x, -q0.y); s0 = z2 + Df; q0 = E + s0*r; Df = D(q0.x, -q0.y); s0 = z2 + Df;
      // left wall: X = -(hw + D(Z+31, d) - .2), right wall: X = hw + D(Z+57, d) - .2
      float s1 = 1e9, s2 = 1e9, Dl = 0., Dr = 0.;
      if(r.x < 0.){ s1 = -hw/r.x; vec3 q1 = E + s1*r; Dl = D(q1.z+31., -q1.y)-.2; s1 = -(hw+Dl)/r.x; q1 = E + s1*r; Dl = D(q1.z+31., -q1.y)-.2; s1 = -(hw+Dl)/r.x; }
      if(r.x > 0.){ s2 = hw/r.x; vec3 q2 = E + s2*r; Dr = D(q2.z+57., -q2.y)-.2; s2 = (hw+Dr)/r.x; q2 = E + s2*r; Dr = D(q2.z+57., -q2.y)-.2; s2 = (hw+Dr)/r.x; }
      s0 = s0 < sg - .01 ? 1e9 : s0; s1 = s1 < sg - .01 ? 1e9 : s1; s2 = s2 < sg - .01 ? 1e9 : s2;
      float t1 = min(s0, min(s1, s2)); if(t1 > 1e8) t1 = z2;
      vec3 q = E + t1*r;
      float d = max(0., -q.y), u, seed;
      vec3 nrm;
      if(t1 == s0 || t1 == z2){ u = q.x; seed = 0.;  float Du = (D(u+e,d)-D(u-e,d))/(2.*e), Dd = (D(u,d+e)-D(u,d-e))/(2.*e); nrm = normalize(vec3(Du, -Dd, -1.)); }
      else if(t1 == s1){ u = q.z; seed = 31.; float Du = (D(u+31.+e,d)-D(u+31.-e,d))/(2.*e), Dd = (D(u+31.,d+e)-D(u+31.,d-e))/(2.*e); nrm = normalize(vec3(1., -Dd, Du)); }
      else { u = q.z; seed = 57.; float Du = (D(u+57.+e,d)-D(u+57.-e,d))/(2.*e), Dd = (D(u+57.,d+e)-D(u+57.,d-e))/(2.*e); nrm = normalize(vec3(-1., -Dd, Du)); }
      vec3 L = normalize(vec3(.55,.72,-.42));
      float dif = max(dot(nrm, L), 0.), flat_ = seed == 0. ? -L.z : (seed == 31. ? L.x : 0.);
      float k_ = d / L.y; vec2 o = vec2(q.x + L.x*k_, q.z + L.z*k_);
      float lit = smoothstep(0.,.1, hw-abs(o.x))*smoothstep(0.,.1,o.y-z1)*smoothstep(0.,.1,z2-o.y)*(1.-plankAt(o));
      ch_ = rock(u, d, lit*smoothstep(.05,.3,flat_), seed, stroke);                             // sun or shade: the wall's side and what is in the way
      ch_ *= .66 + .55*mix(.3, 1., lit)*dif;                                                     // the bumps only make it lighter or darker
      ch_ *= .86 + .28*clamp(.5 - D(u+seed, d)*1.5, 0., 1.);                                    // the gullies darker than the bulges
      ch_ = mix(ch_, vec3(.05,.08,.26), smoothstep(1., 5.2, d)*.92);                           // and down into the dark
      ch_ = mix(ch_, vec3(.55,.7,.95), .22*smoothstep(3.5,5.,d)*n(vec2(u*.8+t*.05, d*2.)));      // a wisp of mist far down
      cov = 1.;
    }
    if(top > .5 || side > .5 || endf > .5){
      float grain = .5 + .5*sin((gt.x-p0)*70. + 4.*n(vec2(gt.x*14., gt.y*.6)));
      vec3 wood = mix(vec3(1.,.81,.22), vec3(.9,.58,.12), smoothstep(.55,.95,grain)*.75);
      wood *= 1.04 - .08*smoothstep(z1, z2, gt.y);
      float nail = 0.; for(int i=0;i<2;i++){ float zz = i==0 ? z1-.02 : z2+.12; nail = max(nail, smoothstep(.035,.02, length(vec2((gt.x-p0)/(p1-p0)*1.2-.3, gt.y-zz)*vec2(1.,.5)))); nail = max(nail, smoothstep(.035,.02, length(vec2((gt.x-p0)/(p1-p0)*1.2-.9, gt.y-zz)*vec2(1.,.5)))); }
      ch_ = top > .5 ? mix(wood*(1.02 + .1*n(gt*vec2(30.,2.))), vec3(.35,.3,.3), nail) : (side > .5 ? vec3(.9,.52,.1) : vec3(.72,.42,.12));
      ch_ = top > .5 ? mix(ch_, ch_*.72, smoothstep(.03,.0,abs(gt.x-p0))+smoothstep(.03,.0,abs(gt.x-p1))) : ch_;
      ch_ = top > .5 ? mix(ch_, vec3(1.,.95,.75), .5*smoothstep(.05,.0,abs(gt.x-p1+.04))) : ch_;   // the sun along its right edge
      cov = 1.;
    }
    // the edges of the hole: a broken lip of concrete and a few cracks running out into the slabs
    float inz = step(zn,Z)*step(Z,zf), inx = step(xl,X)*step(X,xr);
    float ed = min(min(min(abs(X-xl), abs(X-xr))*inz + 9.*(1.-inz), abs(Z-zn)*inx + 9.*(1.-inx)), abs(Z-zf)*inx + 9.*(1.-inx));
    float lip = (1.-hole)*(1.-top)*smoothstep(.16,.04, ed + .1*n(g*8.))*onWalk;
    ch_ = mix(ch_, vec3(.97,.93,.84), lip); cov = max(cov, lip*.9);
    float crack = (1.-hole)*onWalk*smoothstep(1.2,.2, abs(n(g*vec2(2.2,1.2))-.5)*s*.9)*smoothstep(.9,.0,ed);
    // chalk: it doesn't fill the concrete's pits, and it goes on in strokes
    float tooth = .55*n(g*vec2(55.,55.)*min(1.,s/60.)) + .45*n(p*.7);
    float take = smoothstep(.18, .5, .55*tooth + .45*stroke + .1);
    c = mix(c, mix(mix(c, ch_, .55), ch_, take), cov);
    c = mix(c, c*.55, crack*.8);
    // the words in chalk: white over the hole, blue on the concrete, and the big name as letters standing up off the ground
    vec4 wd = at(words, p); c = mix(c, vec3(1.,.98,.94), wd.a*mix(.6, 1., take));
    vec4 hd = at(hand, p); c = mix(c, vec3(.13,.27,.74), hd.a*mix(.65, 1., take));
    vec4 dm = at(dims, p); c = mix(c, dm.rgb/max(dm.a,.001), dm.a*mix(.65,1.,take));
    float face = at(blk, p).a, ext = 0., fall = 0.;
    for(int i=1;i<=18;i++){ float f=float(i); ext = max(ext, at(blk, p + vec2(f*.55, -f)).a); }
    for(int i=0;i<6;i++){ float f=float(i); fall = max(fall, at(blk, p + vec2(30.+f*7., -18.-f*3.)).a); }
    c = mix(c, c*vec3(.6,.62,.78), fall*(1.-ext)*(1.-face)*.8);
    c = mix(c, vec3(.08,.14,.42)*(.9+.2*tooth), ext*(1.-face)*mix(.7,1.,take));
    float rim = face*(1.-at(blk, p + vec2(4., -4.)).a);
    c = mix(c, mix(vec3(.16,.32,.86), vec3(1.,.8,.2), rim)*(.92+.14*tooth), face*mix(.75,1.,take));
    c *= 1. - .22*joint*(1. - .9*cov);
    c *= mix(vec3(1.), vec3(1.05,1.01,.94), smoothstep(400.,1080.,p.x));                       // the warm side, toward the sun
    c = mix(c, vec3(.88,.91,.93), smoothstep(25.,160.,Z)*.4);                                  // and haze far off
  }
  c = over(c, at(stand, p));
  return vec4(c,1.);
}`;

export function draw(k, t, s) {
  const { odds, p0, p1 } = s, words = k.layer('words'), hand = k.layer('hand'), blk = k.layer('blk'), dims = k.layer('dims'), live = k.layer('live'), front = k.layer('front');

  /* the chalk sums, over the hole: the whole path, the plank's part of it, and what that part is */
  const zm = 11.5, [ax, ay] = P(-HW, 0, zm), [bx] = P(HW, 0, zm), [gx0] = P(p0, 0, zm), [gx1] = P(p1, 0, zm), yy = ay - 30;
  dims.lineCap = 'round'; dims.lineJoin = 'round';
  dims.strokeStyle = '#f8f4ec'; dims.lineWidth = 4; dims.setLineDash([14, 12]); dims.beginPath(); dims.moveTo(ax + 8, yy); dims.lineTo(gx0 - 8, yy); dims.moveTo(gx1 + 8, yy); dims.lineTo(bx - 8, yy); dims.stroke(); dims.setLineDash([]);
  for (const x of [ax, bx]) { dims.beginPath(); dims.moveTo(x, yy - 18); dims.lineTo(x, yy + 18); dims.stroke(); }
  for (const [col, o] of [['#0c1a52', 3], ['#fffaf0', 0]]) {
    dims.strokeStyle = col; dims.lineWidth = 7; dims.beginPath(); dims.moveTo(gx0 + o, yy + o); dims.lineTo(gx1 + o, yy + o);
    for (const [x, d] of [[gx0, 1], [gx1, -1]]) { dims.moveTo(x + o, yy - 26 + o); dims.lineTo(x + o, yy + 26 + o); dims.moveTo(x + d * 16 + o, yy - 11 + o); dims.lineTo(x + 3 * d + o, yy + o); dims.lineTo(x + d * 16 + o, yy + 11 + o); }
    dims.stroke();
  }
  dims.strokeStyle = '#fffaf0'; dims.lineWidth = 5; dims.beginPath(); dims.moveTo(gx1 + 10, yy + 16); dims.quadraticCurveTo(gx1 + 36, yy + 70, 594, 866); dims.stroke();
  dims.beginPath(); dims.moveTo(578, 852); dims.lineTo(596, 868); dims.lineTo(574, 874); dims.stroke();

  k.text(words, k.say('{}%', odds), 604, 930, { font: 'number', size: 150, color: '#fffaf0', fit: 300 });
  k.text(words, 'CHANCE TO MAKE', 612, 972, { font: 'label', size: 36, color: '#fffaf0', track: .04, fit: 330 });
  k.text(words, 'THE PLAYOFFS', 612, 1008, { font: 'label', size: 36, color: '#fffaf0', track: .04, fit: 330 });

  /* the name and the question, chalked on the concrete in front */
  k.text(hand, 'Still a playoff path?', 510, 1100, { font: 'label', size: 58, align: 'center', color: '#2b55c8', fit: 700 });
  k.text(blk, 'RAMS', 510, 1356, { font: 'number', size: k.fill('RAMS', 680), align: 'center', color: '#2b55c8' });

  /* people on the boardwalk past the drawing, a cyclist, gulls */
  const walker = (X, Z, c, ph) => {
    const s2 = FL / Z, [x, y] = P(X, 0, Z), hgt = 1.7 * s2, sw = Math.sin(t * 5 + ph) * .25;
    live.fillStyle = 'rgba(40,40,70,.28)'; live.beginPath(); live.ellipse(x - hgt * .55, y, hgt * .6, Math.max(1.2, hgt * .05), 0, 0, 7); live.fill();
    live.strokeStyle = '#2a2a38'; live.lineWidth = Math.max(1.4, s2 * .14); live.lineCap = 'round';
    live.beginPath(); live.moveTo(x, y - hgt * .48); live.lineTo(x + sw * hgt * .3, y); live.moveTo(x, y - hgt * .48); live.lineTo(x - sw * hgt * .3, y); live.stroke();
    live.fillStyle = c; live.beginPath(); live.roundRect(x - hgt * .12, y - hgt * .86, hgt * .24, hgt * .42, hgt * .06); live.fill();
    live.fillStyle = 'rgba(255,240,210,.6)'; live.fillRect(x + hgt * .06, y - hgt * .84, hgt * .05, hgt * .38);
    live.fillStyle = '#6a4a38'; live.beginPath(); live.arc(x, y - hgt * .93, hgt * .075, 0, 7); live.fill();
  };
  for (const [X, Z0, v, c, ph] of [[-1.6, 24, .5, '#e0563a', 0], [1.2, 30, -.6, '#f4f0e6', 1], [.2, 46, .4, '#1d3fa8', 2], [-2.4, 38, -.3, '#ffb81c', 3], [2.1, 60, .5, '#4a8a6a', 4], [-.6, 80, -.4, '#f4f0e6', 5], [2.8, 19, .2, '#3a6ac8', 6]]) walker(X, Z0 + v * t, c, ph);
  const bz = 70 - t * 6, [cx, cy] = P(9.4, 0, bz), cs = FL / bz;                                                // a cyclist on the bike path
  live.strokeStyle = '#2a2a38'; live.lineWidth = Math.max(1, cs * .06); live.beginPath(); live.arc(cx - cs * .45, cy - cs * .35, cs * .33, 0, 7); live.arc(cx + cs * .45, cy - cs * .35, cs * .33, 0, 7); live.stroke();
  live.fillStyle = '#e0563a'; live.beginPath(); live.roundRect(cx - cs * .2, cy - cs * 1.6, cs * .35, cs * .7, cs * .1); live.fill();
  live.strokeStyle = '#3a3a48'; live.lineWidth = 2.4; for (let i = 0; i < 3; i++) { const gx = (200 + i * 170 + t * (20 + i * 6)) % 1200 - 60, gy = 250 + i * 70 + 10 * Math.sin(t * 2 + i), wv = 6 * Math.sin(t * 6 + i * 2); live.beginPath(); live.moveTo(gx - 16, gy - wv); live.quadraticCurveTo(gx - 6, gy - 8, gx, gy); live.quadraticCurveTo(gx + 6, gy - 8, gx + 16, gy - wv); live.stroke(); }

  front.drawImage(s.props, 0, 0, W, H);
  const scene = k.pass(SCENE, { world: s.world, stand: s.stand, shadows: s.shadows, words, hand, blk, dims, hy: HY, vx: VX, fl: FL, ch: CH, hw: HW, z1: Z1, z2: Z2, near: NEAR, far: FAR, p0, p1 }, { to: 'scene' });
  k.finish([scene, live, front], { print: .22, paper: .2, grain: .03, vignette: .2, glow: .2, from: .8 });
}
