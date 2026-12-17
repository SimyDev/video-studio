/* The flyover. An LA freeway at dusk, seen from above and behind the traffic: four lanes jammed solid with cars in royal blue,
   their brake lights a red river toward downtown. Out of every hundred cars, only as many as the playoff odds, in sol gold, get
   away: up the flyover ramp that swings right, climbs, and crosses back over the jam toward the last light.
   Everything is drawn in perspective from one camera, so the camera can fly: along the jam, up onto the ramp, over the city. */
const W = 1080, H = 1920, HZ = 900, F = 760, HC = 24, CX = -1.5, CARS = 100;
const P = (X, Z, Y = 0) => [540 + (X - CX) * F / Z, HZ + (HC - Y) * F / Z];
const LANES = [-9, -5.4, -1.8, 1.8];
const RAMP = [[5.4, 18, 0], [5.6, 28, .4], [9, 38, 3], [15, 52, 7], [16, 66, 11], [8, 80, 13.5], [-8, 86, 14], [-35, 90, 14], [-90, 95, 14]];

/* The ramp: a smooth curve through its points, sampled finely, with the way it heads at each sample. */
function rampPath() {
  const out = [], cr = (a, b, c, d, u) => .5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u);
  for (let i = 0; i < RAMP.length - 1; i++) for (let u = 0; u < 1; u += .05) {
    const a = RAMP[Math.max(0, i - 1)], b = RAMP[i], c = RAMP[i + 1], d = RAMP[Math.min(RAMP.length - 1, i + 2)];
    out.push([0, 1, 2].map((j) => cr(a[j], b[j], c[j], d[j], u)));
  }
  out.push(RAMP[RAMP.length - 1]); let len = 0;
  return out.map((p, i) => { const q = out[Math.min(out.length - 1, i + 1)], o = out[Math.max(0, i - 1)], hx = q[0] - o[0], hz = q[1] - o[1], m = Math.hypot(hx, hz) || 1; if (i) len += Math.hypot(p[0] - out[i - 1][0], p[1] - out[i - 1][1]); return { X: p[0], Z: p[1], Y: p[2], hx: hx / m, hz: hz / m, len }; });
}
const poly = (g, pts, fill) => { g.fillStyle = fill; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.fill(); };

/* A car, as a small box with a cabin, heading along (hx, hz). Faces turned away from the camera are left out. */
function car(k, g, glow, X, Z, Y, hx, hz, body, beam) {
  const rx = hz, rz = -hx, pt = (a, b, y) => P(X + hx * a + rx * b, Z + hz * a + rz * b, Y + y);
  const seen = (nx, nz, a, b) => { const x = X + hx * a + rx * b, z = Z + hz * a + rz * b; return nx * (CX - x) + nz * (0 - z) > 0; };
  poly(g, [pt(-.3, -1.15, 0), pt(4.9, -1.15, 0), pt(4.9, 1.15, 0), pt(-.3, 1.15, 0)], 'rgba(2,6,24,.45)');
  const box = (a0, a1, b, y0, y1, side, top) => {
    for (const [nx, nz, pts] of [[-hx, -hz, [[a0, -b], [a0, b]]], [hx, hz, [[a1, b], [a1, -b]]], [-rx, -rz, [[a1, -b], [a0, -b]]], [rx, rz, [[a0, b], [a1, b]]]]) {
      const [[a, bb], [c, d]] = pts; if (!seen(nx, nz, (a + c) / 2, (bb + d) / 2)) continue;
      poly(g, [pt(a, bb, y0), pt(c, d, y0), pt(c, d, y1), pt(a, bb, y1)], side);
    }
    poly(g, [pt(a0, -b, y1), pt(a1, -b, y1), pt(a1, b, y1), pt(a0, b, y1)], top);
  };
  box(0, 4.6, .95, .3, 1.0, k.blend(body, '#02061a', .45), k.blend(body, '#ffd9a0', .12));
  box(1.35, 3.5, .82, 1.0, 1.42, '#0a1236', k.blend(body, '#fff0d0', .22));
  if (seen(-hx, -hz, 0, 0)) for (const b of [-.62, .62]) { poly(g, [pt(0, b - .22, .62), pt(0, b + .22, .62), pt(0, b + .22, .82), pt(0, b - .22, .82)], '#ff3b30'); const [x, y] = pt(0, b, .72); const r = .45 * F / Z; glow.fillStyle = k.ball(glow, x, y, r * 2.2, [[0, 'rgba(255,50,30,.4)'], [.4, 'rgba(255,50,30,.1)'], [1, 'rgba(255,50,30,0)']], x, y); glow.fillRect(x - r * 2.4, y - r * 2.4, r * 4.8, r * 4.8); }
  if (beam) { const p = [pt(4.6, -.7, .05), pt(4.6, .7, .05), pt(16, 3.2, 0), pt(16, -3.2, 0)]; const [x0, y0] = pt(4.6, 0, 0), [x1, y1] = pt(16, 0, 0); glow.fillStyle = k.ramp(glow, x0, y0, x1, y1, [[0, 'rgba(255,214,140,.5)'], [1, 'rgba(255,214,140,0)']]); glow.beginPath(); p.forEach((q, i) => (i ? glow.lineTo(...q) : glow.moveTo(...q))); glow.fill(); }
}

/* What stays: the mountains, downtown on the horizon, and the city's lights on the plain. */
function city(k) {
  return k.canvas(W, H, (g) => {
    const r = k.rng(4);
    k.land(g, (x) => HZ - 120 + k.hill(x * 1.4, 3, 46) + Math.max(0, 60 - Math.abs(x - 760) * .2), 0, W, HZ + 2, '#6a6aa8');
    k.land(g, (x) => HZ - 70 + k.hill(x * 2, 7, 26), 0, W, HZ + 2, '#4a4f96');
    for (let x = 120; x < 470;) { const w = 14 + r() * 26, h = 30 + r() * 70 + (x > 220 && x < 380 ? 60 + r() * 120 : 0); g.fillStyle = '#2c3a86'; g.fillRect(x, HZ - h, w, h + 2); const top = r(); if (h > 110 && top < .35) { g.beginPath(); g.moveTo(x, HZ - h); g.lineTo(x + w / 2, HZ - h - 26); g.lineTo(x + w, HZ - h); g.fill(); } else if (h > 110 && top < .6) { g.fillRect(x + w * .2, HZ - h - 12, w * .6, 12); g.fillRect(x + w / 2 - 1, HZ - h - 40, 2, 28); } g.fillStyle = k.alpha('#ffb860', .5); g.fillRect(x, HZ - h, 2, h); for (let i = 0; i < h / 9; i++) if (r() < .35) { g.fillStyle = k.alpha('#ffd8a0', .6); g.fillRect(x + 3 + r() * (w - 6), HZ - h + 4 + r() * (h - 8), 2, 2); } x += w + 1 + r() * 4; }
    g.fillStyle = k.ramp(g, 0, HZ, 0, H, [[0, '#2a3478'], [.08, '#141f52'], [.4, '#0b1338'], [1, '#060a24']]); g.fillRect(0, HZ, W, H - HZ);
    for (let X = -620; X < 620; X += 34) for (let Z = 26; Z < 760; Z *= 1.035) { if (X > -16 && X < 24 && Z < 130) continue; if (r() < .25) continue; const [x, y] = P(X + (r() - .5) * 2, Z); g.fillStyle = k.alpha('#ffb760', .5 + r() * .4); const s = Math.max(1, 2.6 * 30 / Z); g.fillRect(x, y, s, s * .8); }   // the street grid: avenues toward the horizon
    for (let Z = 30; Z < 700; Z *= 1.16) for (let X = -620; X < 620; X += 4.5) { if (X > -16 && X < 24 && Z < 130) continue; if (r() < .45) continue; const [x, y] = P(X, Z); g.fillStyle = k.alpha('#ffd6a0', .35 + r() * .4); const s = Math.max(1, 2.2 * 30 / Z); g.fillRect(x, y, s, s * .7); }   // and the cross streets
    for (let i = 0; i < 1800; i++) { const X = (r() - .5) * 700, Z = 30 + Math.pow(r(), 1.8) * 700; if (X > -14 && X < 22 && Z < 120) continue; const [x, y] = P(X, Z); if (y < HZ) continue; g.fillStyle = k.alpha(r() < .75 ? '#ffc070' : '#dfe8ff', .35 + r() * .6); const s = Math.max(1, 3.4 * 30 / Z); g.fillRect(x, y, s * 1.4, s); }
    g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = k.ramp(g, 0, HZ - 150, 0, HZ + 160, [[0, 'rgba(255,170,110,0)'], [.45, 'rgba(255,170,110,.5)'], [.55, 'rgba(255,170,110,.42)'], [1, 'rgba(255,170,110,0)']]); g.fillRect(0, HZ - 150, W, 320); g.restore();   // haze on the horizon
    // the freeway itself: asphalt, the edge lines, dashes, and the gore where the ramp leaves
    poly(g, [P(-11.6, 400), P(4.2, 400), P(4.2, 34), P(7.6, 24), P(7.6, 14), P(-11.6, 14)], '#1c2350');
    poly(g, [P(-13, 400), P(-11.6, 400), P(-11.6, 14), P(-13, 14)], '#3a4278');                   // the median barrier
    poly(g, [P(-13, 400, 1), P(-12.6, 400, 1), P(-12.6, 14, 1), P(-13, 14, 1)], '#8a8ec0');
    const line = (X, z0, z1, c, w = .18) => poly(g, [P(X - w, z1), P(X + w, z1), P(X + w, z0), P(X - w, z0)], c);
    line(-11.2, 14, 400, '#e8d27a'); line(4.0, 34, 400, '#e8e8f0');
    for (const X of [-7.2, -3.6, 0, 3.6]) for (let z = 14; z < 400; z += 12) if (X < 3 || z < 30) line(X, z, z + 3.6, '#c8cce8', .1);
    for (let z = 22; z < 34; z += 2.2) poly(g, [P(4.2, z), P(4.8, z + .5), P(6.6, z - 1.2), P(6.0, z - 1.7)], '#d8dcf0');
    k.stipple(g, k.rng(6), 60000, (x, y) => [y > HZ ? .4 : 0, '#000010', .25]);
  }, 1);
}

export function setup(k) { return { odds: k.stat('rams_playoff_odds'), city: city(k), ramp: rampPath() }; }

const SKY = `
vec4 pixel(vec2 p){
  float q=clamp(p.y/hz,0.,1.);
  vec3 c=mix(vec3(.02,.05,.20),vec3(.06,.16,.48),smoothstep(0.,.55,q)); c=mix(c,vec3(.55,.42,.62),smoothstep(.55,.85,q)); c=mix(c,vec3(1.,.66,.25),smoothstep(.8,1.,q));
  c+=vec3(1.,.6,.2)*exp(-length((p-vec2(sun,hz-10.))*vec2(.6,2.2))/260.)*.7;
  float cl=fb(vec2(p.x*.0022+t*.008,p.y*.016)); c=mix(c,mix(vec3(.18,.18,.45),vec3(1.,.55,.35),smoothstep(.45,.95,q)),smoothstep(.56,.8,cl)*.55*smoothstep(.25,.75,q));
  vec2 g=floor(p/5.); c+=step(.997,h(g))*(1.-q)*(1.-q)*.8*smoothstep(.5,.1,length(fract(p/5.)-.5));
  c=over(c,at(far,p)); c=over(c,at(road,p)); c+=at(glow,p).rgb; return vec4(c,1.); }`;

export function draw(k, t, s) {
  const { odds, ramp } = s, far = k.layer('far'), road = k.layer('road'), glow = k.layer('glow'), type = k.layer('type');
  far.drawImage(s.city, 0, 0, W, H); glow.globalCompositeOperation = 'lighter';
  const items = [], free = Math.round(odds.value * CARS / 100), stuck = CARS - free, r = k.rng(11);
  const BLUES = ['#003594', '#1a4bb8', '#0c2a78', '#2d5fc8', '#e9e4d6', '#003594', '#163f9e'];
  for (let i = 0; i < stuck; i++) {                                       // the jam: crawling, a little, lane by lane
    const lane = i % 4, n = Math.floor(i / 4), Z = 20 + n * 7.6 + r() * 1.8 + (lane % 2) * 3.4 + ((t * .35 + lane * .7) % 1) * .4, c = BLUES[Math.floor(r() * BLUES.length)], dx = (r() - .5) * .3;
    items.push({ z: Z, go: () => car(k, road, glow, LANES[lane] + dx, Z, 0, 0, 1, c, false) });
  }
  const end = ramp[ramp.length - 1].len;
  for (let i = 0; i < free; i++) {                                        // the few that get away, gold, moving
    const d = ((i + .35) / free * end * .94 + t * 6) % (end * .97), j = ramp.findIndex((p) => p.len >= d), p = ramp[Math.max(0, j)];
    items.push({ z: p.Z + .5, go: () => car(k, road, glow, p.X, p.Z, p.Y, p.hx, p.hz, i % 3 ? '#ffa300' : '#ffc21a', true) });
  }
  for (let i = 0; i < ramp.length - 1; i++) {                             // the ramp, in pieces, so it sorts with the cars
    const a = ramp[i], b = ramp[i + 1], e = (p, s) => [p.X + p.hz * 4 * s, p.Z - p.hx * 4 * s];
    const [al, bl, ar, br] = [e(a, -1), e(b, -1), e(a, 1), e(b, 1)];
    items.push({ z: (a.Z + b.Z) / 2 + .8, go: () => {
      for (const [p, q] of [[al, bl], [ar, br]]) poly(road, [P(...p, a.Y), P(...q, b.Y), P(...q, b.Y - 1.7), P(...p, a.Y - 1.7)], '#24306a');
      poly(road, [P(...al, a.Y), P(...bl, b.Y), P(...br, b.Y), P(...ar, a.Y)], '#2a3264');
      for (const [p, q] of [[al, bl], [ar, br]]) poly(road, [P(...p, a.Y + .9), P(...q, b.Y + .9), P(...q, b.Y), P(...p, a.Y)], k.alpha('#c8c4e0', .9));
      poly(road, [P(...ar, a.Y + .9), P(...br, b.Y + .9), P(...br, b.Y + .75), P(...ar, a.Y + .75)], '#ffcf8a');
    } });
    if (i % 4 === 0 && a.Y > 2.6) items.push({ z: a.Z + .2, go: () => { const [x0, y0] = P(a.X - .8, a.Z, 0), [x1] = P(a.X + .8, a.Z, 0), [, y1] = P(a.X, a.Z, a.Y - 1.7); road.fillStyle = k.ramp(road, x0, 0, x1, 0, [[0, '#4a5090'], [.4, '#6a6aa8'], [1, '#1e2658']]); road.fillRect(x0, y1, x1 - x0, y0 - y1); } });
  }
  items.sort((a, b) => b.z - a.z).forEach((o) => o.go());

  k.text(type, 'RAMS', 520, 470, { font: 'number', size: 330, align: 'center', color: '#ffa300', track: .04 });
  k.text(type, 'ANY ROAD TO THE PLAYOFFS?', 520, 552, { font: 'label', size: 50, align: 'center', color: '#fff2dc', track: .06, fit: 820 });
  k.text(type, k.say('{}%', odds), 955, 760, { font: 'number', size: 190, align: 'right', color: '#ffffff', edge: '#07123d' });
  k.text(type, 'chance to make the playoffs', 955, 812, { font: 'label', size: 40, align: 'right', color: '#ffffff', edge: '#07123d' });
  const view = k.pass(SKY, { far, road, glow, hz: HZ, sun: 760 }, { to: 'scene' });
  k.finish([view, type], { print: .3, paper: .2, grain: .03, vignette: .32, glow: .35, from: .72 });
}
