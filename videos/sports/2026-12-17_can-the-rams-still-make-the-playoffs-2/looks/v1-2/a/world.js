/* Pinned deep. SoFi Stadium in Inglewood late on a December afternoon, seen from high in the stands behind the Rams' own end zone.
   The long oval LED screen hangs over the field with the name on it, on cables that go up to the roof. Down on the turf the Rams
   line up on their own yard line that is the playoff odds, out of the hundred yards to go, and the gold PLAYOFFS end zone lies the
   whole field away, in the last sun coming in low through the open west side. The near field is in the roof's shade.
   A place for a film: the camera can crane down under the screen to the line, fly down the field to the end zone, or turn to the
   stands on the sunny side. */
const W = 1080, H = 1920, FW = 80 / 3;                  // half the field's width, in yards
const CY = -70, CH = 45, TH = Math.atan2(45, 125);      // the eye: so far behind the goal line, so high, looking down at the 55
const FL = 2200, Y0 = 865;                              // the lens, and the row where the eye's axis meets the picture
const CT = Math.cos(TH), ST = Math.sin(TH);
const BD = { y: 55, a: 33, b: 21, lo: 30, hi: 48, n: 3 };     // the screen: its middle, half its length and width, bottom and top, how square
const P = (X, Y, Z = 0) => { const vy = Y - CY, vh = Z - CH, z = vy * CT - vh * ST, u = vy * ST + vh * CT; return [540 + FL * X / z, Y0 - FL * u / z, z]; };
const path = (g, pts) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
const flat = (g, x0, x1, y0, y1, fill, z = 0) => { path(g, [P(x0, y0, z), P(x1, y0, z), P(x1, y1, z), P(x0, y1, z)]); g.fillStyle = fill; g.fill(); };
const seg = (g, a, b) => { const p = P(...a), q = P(...b); g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke(); };
const se = (v) => Math.sign(v) * Math.abs(v) ** (2 / BD.n);
const ring = (f, z) => P(BD.b * se(Math.cos(f)), BD.y + BD.a * se(Math.sin(f)), z);
const run = (z, f0, f1) => Array.from({ length: 97 }, (_, i) => ring(f0 + (f1 - f0) * i / 96, z));

/* The turf: mowed in bands of five yards, the white border, the lines, the hash marks, and the two end zones. */
function field(g) {
  flat(g, -46, 46, -24, 121, '#2a552b');
  for (let i = 0; i < 20; i++) flat(g, -FW, FW, i * 5, i * 5 + 5, i % 2 ? '#3a7536' : '#438140');
  flat(g, -FW, FW, -10, 0, '#1b3c98'); flat(g, -FW, FW, 100, 110, '#f2b52c');
  g.save(); path(g, [P(-FW, 100), P(FW, 100), P(FW, 110), P(-FW, 110)]); g.clip(); g.strokeStyle = 'rgba(255,236,170,.35)'; g.lineWidth = 3;
  for (let x = -40; x < 40; x += 2.6) seg(g, [x, 100], [x + 10, 110]); g.restore();                 // the gold end zone's diagonal stripes
  for (const s of [-1, 1]) flat(g, s * FW, s * (FW + 2), -12, 112, '#f2efe4');
  flat(g, -FW - 2, FW + 2, -12, -10, '#f2efe4'); flat(g, -FW - 2, FW + 2, 110, 112, '#f2efe4');
  for (let y = 0; y <= 100; y += 5) flat(g, -FW, FW, y - .11, y + .11, 'rgba(250,248,238,.95)');
  for (let y = 1; y < 100; y++) if (y % 5) for (const x of [-FW + .3, -3.41, 2.75, FW - 1]) flat(g, x, x + .7, y - .07, y + .07, 'rgba(250,248,238,.85)');
  for (const s of [-1, 1]) flat(g, s * (FW + 3), s * (FW + 9), 30, 70, 'rgba(10,20,40,.35)');         // the benches' shade on the sidelines
}

/* A stand: rows of seats that rise back from a padded wall, in three tiers with a ribbon board on each fascia, aisles of concrete,
   and a crowd in Rams blue, gold and bone. at(u, d) is where a seat is: u along the stand, d back from the wall. */
function stand(k, g, r, at, u0, u1, deep, people, { dark = false } = {}) {
  const tier = (d) => (d > 22 ? 2.4 : 0) + (d > 40 ? 2.4 : 0), Z = (d) => 1.6 + d * .58 + tier(d), S = (u, d, up = 0) => P(...at(u, d), Z(d) + up);
  const quad = (a, b, c, e, fill) => { path(g, [a, b, c, e]); g.fillStyle = fill; g.fill(); };
  quad(S(u0, 0), S(u1, 0), S(u1, deep), S(u0, deep), dark ? '#141a2c' : '#252b40');
  for (let d = .5; d < deep; d += 1.05) { const [, , z] = S(u0, d); g.strokeStyle = dark ? 'rgba(0,0,0,.55)' : 'rgba(6,10,22,.6)'; g.lineWidth = Math.max(.7, .22 * FL / z); seg(g, [...at(u0, d), Z(d)], [...at(u1, d), Z(d)]); }
  const aisles = []; for (let u = u0 + 9; u < u1; u += 17) aisles.push(u);
  for (const u of aisles) { g.strokeStyle = '#5a5e6c'; const [, , z] = S(u, deep / 2); g.lineWidth = .9 * FL / z; seg(g, [...at(u, 0), Z(0)], [...at(u, deep), Z(deep)]); }
  for (let i = 0; i < people; i++) {
    const u = u0 + r() * (u1 - u0), d = .3 + r() * (deep - .6); if (aisles.some((a) => Math.abs(a - u) < .7) || Math.abs(d - 22) < .8 || Math.abs(d - 40) < .8) continue;
    const [x, y, z] = S(u, d, .75), rad = .24 * FL / z, c = ['#2149c0', '#f2b52c', '#e8dcc2', '#1a2f70', '#d8d4cc', '#e8a020', '#3a62d0', '#7a7e8c', '#2149c0', '#f2b52c'][Math.floor(r() * 10)];
    g.fillStyle = dark ? k.blend(c, '#05070e', .82) : c; g.beginPath(); g.ellipse(x, y + rad * .35, rad * 1.05, rad * .75, 0, 0, 7); g.fill();
    g.fillStyle = dark ? '#0a0806' : ['#2a1a12', '#5a3a26', '#8a6040', '#1a120e'][Math.floor(r() * 4)]; g.beginPath(); g.arc(x, y - rad * .55, rad * .5, 0, 7); g.fill();
  }
  for (const d of [0, 22, 40]) {                       // the walls between the tiers, each with its ribbon board
    const lo = Z(d) - (d ? 2.4 : 1.6), hi = Z(d) - (d ? 0 : 0);
    quad(S(u0, d, lo - Z(d)), S(u1, d, lo - Z(d)), S(u1, d), S(u0, d), dark ? '#0a0e1a' : '#10162c');
    const a = P(...at(u0, d), lo + (hi - lo) * .3), b = P(...at(u1, d), lo + (hi - lo) * .3), c = P(...at(u1, d), lo + (hi - lo) * .75), e = P(...at(u0, d), lo + (hi - lo) * .75);
    g.fillStyle = k.ramp(g, a[0], a[1], b[0], b[1], [[0, '#ffc72c'], [.3, '#ffb020'], [.5, '#2a5ad0'], [.7, '#ffc72c'], [1, '#1f45b5']]); path(g, [a, b, c, e]); g.fill();
  }
}

/* The long screen, from the end: its housing, its curved face of LEDs, and the cables it hangs from. Its face also goes on m. */
function screen(k, g, m) {
  g.strokeStyle = 'rgba(8,10,22,.85)'; g.lineWidth = 2.5;
  for (const f of [.08, .3, .5, .7, .92, 1.06, 1.22, 1.38, 1.62, 1.78, 1.94]) { const X = BD.b * se(Math.cos(f * Math.PI)), Y = BD.y + BD.a * se(Math.sin(f * Math.PI)); seg(g, [X, Y, BD.hi], [X * .7, Y, 140]); }
  path(g, [...run(BD.hi + .5, 0, Math.PI), ...run(BD.lo - .5, Math.PI, 0)]); g.fillStyle = '#070a16'; g.fill();          // the far half, behind
  const shell = [...run(BD.hi + .7, Math.PI, Math.PI * 2), ...run(BD.lo - .7, Math.PI * 2, Math.PI)];
  path(g, shell); g.fillStyle = '#0a0d1c'; g.fill();
  const face = [...run(BD.hi - .6, Math.PI, Math.PI * 2), ...run(BD.lo + .6, Math.PI * 2, Math.PI)], [, top] = ring(Math.PI * 1.5, BD.hi), [, low] = ring(Math.PI * 1.5, BD.lo);
  path(g, face); g.fillStyle = k.ramp(g, 0, top, 0, low, [[0, '#0e1c52'], [.55, '#0a1542'], [1, '#06102e']]); g.fill();
  path(m, face); m.fillStyle = '#ffffff'; m.fill();
  g.strokeStyle = 'rgba(255,214,150,.55)'; g.lineWidth = 3; g.beginPath(); run(BD.lo - .6, Math.PI, Math.PI * 2).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();   // the sun on its lower edge
  g.strokeStyle = 'rgba(150,170,230,.25)'; g.lineWidth = 2; g.beginPath(); run(BD.hi + .6, Math.PI, Math.PI * 2).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
}

export function setup(k) {
  const odds = k.stat('rams_playoff_odds'), los = odds.value / 100 * 100, r = k.rng(17);
  const mask = k.canvas(W, H, null);
  const base = k.canvas(W, H, (g) => {
    g.fillStyle = k.ramp(g, 0, 0, 0, 420, [[0, '#f4dcb0'], [.5, '#a88a78'], [1, '#2a2c40']]); g.fillRect(0, 0, W, 420);     // the roof's glow, high up
    field(g);
    stand(k, g, r, (u, d) => [u, 118 + d], -110, 110, 58, 15000);
    for (const s of [-1, 1]) stand(k, g, r, (u, d) => [s * (36 + d), u], -26, 128, 62, 16000);
    screen(k, g, mask.getContext('2d'));
    k.stipple(g, k.rng(4), 70000, (x, y) => [.3, '#05070e', .3]);
  }, 2);
  /* the stand under the eye, near and out of focus: the backs of heads and a glass rail, in the shade */
  const near = k.canvas(W, H, (g) => {
    const rr = k.rng(9); g.filter = k.blur(5);
    g.fillStyle = k.ramp(g, 0, 1600, 0, H, [[0, '#0c1226'], [1, '#04060e']]); g.fillRect(0, 1612, W, H);
    g.fillStyle = 'rgba(150,180,230,.18)'; g.fillRect(0, 1606, W, 10);
    for (let row = 0; row < 4; row++) for (let i = 0; i < 16; i++) {
      const y = 1700 + row * 86 + rr() * 16, x = (i + (row % 2) * .5 + (rr() - .5) * .4) * 74, rad = 26 + row * 7;
      g.fillStyle = ['#101a3c', '#1a2a5c', '#3a2a10', '#141820'][Math.floor(rr() * 4)]; g.beginPath(); g.ellipse(x, y + rad * 1.3, rad * 1.5, rad * .9, 0, 0, 7); g.fill();
      g.fillStyle = '#05060a'; g.beginPath(); g.arc(x, y, rad * .62, 0, 7); g.fill();
    }
  });
  const sun = k.canvas(W, H, (g) => {
    g.filter = k.blur(12); g.fillStyle = '#ffffff';
    path(g, [P(-46, 94), P(46, 46), P(46, 121), P(-46, 121)]); g.fill();                    // the field, from the long diagonal of the roof's shadow on
    path(g, [P(38, 8, 2), P(100, 8, 40), P(100, 128, 40), P(38, 128, 2)]); g.fill();         // the east stand, facing the low sun
    path(g, [P(-24, 118, 2), P(110, 118, 2), P(110, 176, 40), P(10, 176, 40)]); g.fill();    // most of the north stand
    g.filter = k.blur(2); g.globalCompositeOperation = 'destination-out'; g.strokeStyle = 'rgba(0,0,0,.55)';     // the roof's lattice, in shadow on the turf
    for (const a of [0, Math.PI / 3, -Math.PI / 3]) for (let o = -160; o < 160; o += 7) {
      const dx = Math.cos(a), dy = Math.sin(a), cx = -o * dy, cy = 80 + o * dx, span = (c, d, lo, hi) => (Math.abs(d) < 1e-6 ? (c >= lo && c <= hi ? [-1e9, 1e9] : [1, -1]) : [(lo - c) / d, (hi - c) / d].sort((p, q) => p - q));
      const [a0, a1] = span(cy, dy, 30, 121), [b0, b1] = span(cx, dx, -50, 50), s0 = Math.max(a0, b0), s1 = Math.min(a1, b1);
      if (s1 <= s0) continue;
      const [, , z] = P(cx + dx * (s0 + s1) / 2, cy + dy * (s0 + s1) / 2); g.lineWidth = Math.max(1, .45 * FL / z); seg(g, [cx + dx * s0, cy + dy * s0], [cx + dx * s1, cy + dy * s1]);
    }
    g.filter = 'none'; g.globalCompositeOperation = 'destination-out'; g.drawImage(mask, 0, 0, W, H);
  });
  return { odds, los, base, mask, sun, near };
}

/* A player, from behind or in front: helmet, pads, jersey, pants and legs, with his shadow on the turf. Linemen are down in their stance. */
function player(k, g, X, Y, kit, low, t, i) {
  const [x, y, z] = P(X, Y), [, top] = P(X, Y, low ? 1.35 : 1.95), L = y - top, s = FL / z, sway = low ? 0 : Math.sin(t * 2.2 + i * 1.7) * .02 * L;
  g.fillStyle = 'rgba(4,16,6,.42)'; g.beginPath(); g.ellipse(x + .1 * s, y, .55 * s, .2 * s, 0, 0, 7); g.fill();
  g.strokeStyle = kit.socks; g.lineCap = 'round'; g.lineWidth = .11 * L * (low ? 1.3 : 1);
  for (const side of [-1, 1]) { g.beginPath(); g.moveTo(x + side * .08 * L, top + .62 * L); g.lineTo(x + side * (low ? .22 : .12) * L, y - .02 * L); g.stroke(); }
  g.fillStyle = kit.pants; g.beginPath(); g.roundRect(x - .17 * L, top + .5 * L, .34 * L, .2 * L, .05 * L); g.fill();
  g.fillStyle = kit.jersey; g.beginPath(); g.roundRect(x - .19 * L + sway, top + .2 * L, .38 * L, .36 * L, .08 * L); g.fill();
  g.fillStyle = kit.jersey; g.beginPath(); g.ellipse(x + sway, top + .24 * L, (low ? .34 : .28) * L, .1 * L, 0, 0, 7); g.fill();
  g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.ellipse(x - .08 * L + sway, top + .2 * L, .14 * L, .04 * L, 0, 0, 7); g.fill();
  g.fillStyle = kit.helmet; g.beginPath(); g.arc(x + sway, top + .1 * L, .11 * L, 0, 7); g.fill();
  g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.arc(x - .04 * L + sway, top + .07 * L, .04 * L, 0, 7); g.fill();
}

const SCENE = `
vec4 pixel(vec2 p){
  vec3 c=at(base,p).rgb;
  vec4 pa=at(paint,p); float tx=.86+.14*n(p*vec2(.6,1.7))+.08*(h(floor(p*.5))-.5); c=over(c,vec4(pa.rgb*tx,pa.a)*.96);
  c=over(c,at(players,p));
  float s=at(sun,p).a, m=at(mask,p).a;
  c*=mix(vec3(1.),mix(vec3(.56,.63,.82),vec3(1.38,1.12,.82),s),(1.-m)*(1.-.6*pa.a*(1.-s)));   // fresh white paint keeps its white in the shade
  vec2 cell=(floor(p/4.5)+.5)*4.5; vec4 l=at(led,cell); float d=smoothstep(2.4,1.1,length(p-cell));
  float cur=1.-.38*pow(abs(p.x-540.)/400.,2.);                                                          // the screen curves away at its ends
  c+=m*(l.rgb*(1.35*d+.12)*cur+vec3(.02,.04,.12)*d);
  c+=m*vec3(.10,.12,.2)*smoothstep(90.,0.,abs(p.y-60.-.18*(p.x-540.)))*(.6+.4*n(p*vec2(.01,.2)));      // and the light from the roof slides along its glass
  vec2 dir=normalize(vec2(.9,1.)), q=p-vec2(-300.,-200.); float along=dot(q,dir), across=dot(q,vec2(dir.y,-dir.x));
  float beam=smoothstep(330.,0.,abs(across+170.))*.7+smoothstep(150.,0.,abs(across-260.))*.45;
  beam*=(.55+.45*fb(vec2(across*.006,along*.0016-t*.05)))*(1.-m*.8);
  c+=vec3(1.,.72,.44)*beam*.11;
  c+=vec3(1.,.86,.62)*step(.9986,h(floor(p/3.)+floor(t*3.)))*beam*.9;
  c=mix(c,vec3(.92,.76,.60),smoothstep(900.,250.,p.y)*.12*(1.-m));
  c+=vec3(1.,.86,.66)*smoothstep(260.,0.,p.y)*.22*(1.-m);
  return vec4(c,1.); }`;

export function draw(k, t, s) {
  const { odds, los } = s, paint = k.layer('paint'), players = k.layer('players'), led = k.layer('led');
  const sq = (X, Y) => (P(X, Y - .5)[1] - P(X, Y + .5)[1]) / (P(X + .5, Y)[0] - P(X - .5, Y)[0]);     // how flat the turf lies here

  /* painted on the turf: the odds on their own yard line, and PLAYOFFS in the far end zone */
  const [nx, ny] = P(-11.6, los - 8.4), q = sq(-11.6, los - 8.4);
  paint.save(); paint.translate(nx, ny); paint.scale(1, q * 1.1);
  k.text(paint, k.say('{}%', odds), 0, 0, { font: 'yard', size: 300, align: 'center', color: '#fbf8ee', fit: 350 });
  paint.restore();
  for (const [i, words] of [[0, 'CHANCE TO MAKE'], [1, 'THE PLAYOFFS']]) {
    const [lx, ly] = P(-11.6, los - 11.4 - i * 2.3), ql = sq(-11.6, los - 11.4 - i * 2.3);
    paint.save(); paint.translate(lx, ly); paint.scale(1, ql * 1.2);
    k.text(paint, words, 0, 0, { font: 'field', size: 34, align: 'center', color: '#fbf8ee', track: .04, fit: 330 }); paint.restore();
  }
  const [ex, ey] = P(0, 103.4), qe = sq(0, 105);
  paint.save(); paint.translate(ex, ey); paint.scale(1, qe * 1.25);
  k.text(paint, 'PLAYOFFS', 0, 0, { font: 'field', size: k.fill('PLAYOFFS', 500, 'field'), align: 'center', color: '#143a9a', edge: '#fff6dc', edgeWidth: 5 }); paint.restore();

  /* the line of scrimmage, the ball, and the two teams lined up on it */
  const [ax, ay] = P(-FW, los), [bx, by] = P(FW, los);
  players.strokeStyle = 'rgba(70,150,255,.75)'; players.lineWidth = 7; players.beginPath(); players.moveTo(ax, ay); players.lineTo(bx, by); players.stroke();
  const rams = { jersey: '#2149c0', pants: '#ffc72c', helmet: '#1a3a9c', socks: '#1a3a9c' }, them = { jersey: '#eef0f4', pants: '#1c2a48', helmet: '#aeb6c6', socks: '#1c2a48' };
  const HASH = 3.08;                                     // the ball is spotted on the right hash mark, and the teams line up around it
  const D = [[-3, .9, 1], [-1, .9, 1], [1, .9, 1], [3, .9, 1], [-4.5, 4.6, 0], [.6, 5, 0], [5, 4.6, 0], [-24.7, 6, 0], [16.2, 6.4, 0], [-8, 12, 0], [7.4, 12.5, 0]];
  const O = [[-25, -.6, 0], [7.5, -1.2, 0], [-2.3, -.7, 1], [-1.15, -.7, 1], [0, -.6, 1], [1.15, -.7, 1], [2.3, -.7, 1], [3.6, -.8, 1], [16, -1, 0], [0, -5.2, 0], [1.4, -5.4, 0]];
  D.sort((a, b) => b[1] - a[1]).forEach(([X, dy, low], i) => player(k, players, X + HASH, los + dy, them, low, t, i));
  const [fx, fy, fz] = P(HASH, los + .05); players.fillStyle = '#6a3a1a'; players.beginPath(); players.ellipse(fx, fy - .1 * FL / fz, .2 * FL / fz, .12 * FL / fz, 0, 0, 7); players.fill();
  O.sort((a, b) => b[1] - a[1]).forEach(([X, dy, low], i) => player(k, players, X + HASH, los + dy, rams, low, t, i + 20));

  /* the screen: the name, and the question */
  led.fillStyle = 'rgba(255,190,60,.10)'; led.fillRect(0, 0, W, H);
  for (const [f0, f1, c] of [[1.0, 1.16, '#ffc72c'], [1.84, 2.0, '#ffc72c'], [1.17, 1.21, '#2a5ad0'], [1.79, 1.83, '#2a5ad0']]) { path(led, [...run(BD.hi, f0 * Math.PI, f1 * Math.PI), ...run(BD.lo, f1 * Math.PI, f0 * Math.PI)]); led.fillStyle = c; led.globalAlpha = .55; led.fill(); led.globalAlpha = 1; }
  k.text(led, 'RAMS', 540, 368, { font: 'number', size: 236, align: 'center', color: '#ffc72c', fit: 640 });
  k.text(led, 'Still a playoff path?', 540, 424, { font: 'label', size: 44, align: 'center', color: '#fff4e0' });

  const scene = k.pass(SCENE, { base: s.base, paint, players, led, sun: s.sun, mask: s.mask }, { to: 'scene' });
  const near = k.layer('near'); near.drawImage(s.near, 0, 0, W, H);
  k.finish([scene, near], { print: .25, paper: .15, grain: .03, vignette: .32, glow: .4, from: .72 });
}
