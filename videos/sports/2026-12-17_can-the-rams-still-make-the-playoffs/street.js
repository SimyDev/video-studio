/* The pieces of the freeway world: a camera, the land and the city, roads, cars, signs over the road, signals, cones and lamps.
   Everything stands in one world: X across, Z away from the camera, Y up, in metres or so. A camera (a "rig") looks down +Z
   from (x, y, z), with the horizon at screen height hz and a lens f. The low sun is ahead and a little to the right. */
export const W = 1080, H = 1920;
export const rig = (x, y, z, hz, f) => ({ x, y, z, hz, f });
export const proj = (c) => (X, Z, Y = 0) => { const d = Math.max(.25, Z - c.z); return [540 + (X - c.x) * c.f / d, c.hz + (c.y - Y) * c.f / d]; };
export const poly = (g, pts, fill) => { g.fillStyle = fill; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fill(); };
export const BLUES = ['#003594', '#1a4bb8', '#0c2a78', '#2d5fc8', '#e9e4d6', '#003594', '#163f9e'];
export const GOLDS = ['#ffa300', '#ffc21a', '#ffb31a', '#f59a00'];

/* The flyover ramp of the still: a smooth curve through its points, sampled finely, with the way it heads at each sample. */
const RAMP = [[5.4, 18, 0], [5.6, 28, .4], [9, 38, 3], [15, 52, 7], [16, 66, 11], [8, 80, 13.5], [-8, 86, 14], [-35, 90, 14], [-90, 95, 14]];
export function rampPath() {
  const out = [], cr = (a, b, c, d, u) => .5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u);
  for (let i = 0; i < RAMP.length - 1; i++) for (let u = 0; u < 1; u += .05) {
    const a = RAMP[Math.max(0, i - 1)], b = RAMP[i], c = RAMP[i + 1], d = RAMP[Math.min(RAMP.length - 1, i + 2)];
    out.push([0, 1, 2].map((j) => cr(a[j], b[j], c[j], d[j], u)));
  }
  out.push(RAMP[RAMP.length - 1]); let len = 0;
  return out.map((p, i) => { const q = out[Math.min(out.length - 1, i + 1)], o = out[Math.max(0, i - 1)], hx = q[0] - o[0], hz = q[1] - o[1], m = Math.hypot(hx, hz) || 1; if (i) len += Math.hypot(p[0] - out[i - 1][0], p[1] - out[i - 1][1]); return { X: p[0], Z: p[1], Y: p[2], hx: hx / m, hz: hz / m, len }; });
}

/* A light with its halo, on the glow layer (which adds). */
export function halo(k, glow, x, y, r, rgb, a = .4) {
  if (r < .3) return;
  glow.fillStyle = k.ball(glow, x, y, r, [[0, `rgba(${rgb},${a})`], [.4, `rgba(${rgb},${a * .25})`], [1, `rgba(${rgb},0)`]], x, y); glow.fillRect(x - r * 1.1, y - r * 1.1, r * 2.2, r * 2.2);
}

/* A car, as a small box with a cabin and wheels, heading along (hx, hz). Faces turned away from the camera are left out.
   o: size, roof (a team stripe on the cabin), brake (how bright the brake lights are), hazard (0 or 1: the amber flashers),
   beam (headlights on the road ahead), heads (headlights seen from the front). */
export function car(k, g, glow, c, X, Z, Y, hx, hz, body, o = {}) {
  const s = o.size ?? 1; if (Z - c.z < 1.5 * s) return;
  const P = proj(c), rx = hz, rz = -hx, at = (a, b) => [X + (hx * a + rx * b) * s, Z + (hz * a + rz * b) * s];
  const pt = (a, b, y) => { const [x, z] = at(a, b); return P(x, z, Y + y * s); };
  const seen = (nx, nz, a, b) => { const [x, z] = at(a, b); return nx * (c.x - x) + nz * (c.z - z) > 0; };
  const R = .45 * c.f / (Z - c.z) * s;
  poly(g, [pt(-.3, -1.15, 0), pt(4.9, -1.15, 0), pt(4.9, 1.15, 0), pt(-.3, 1.15, 0)], 'rgba(2,6,24,.45)');
  const box = (a0, a1, b, y0, y1, side, end, top) => {
    for (const [nx, nz, pts, fill] of [[-hx, -hz, [[a0, -b], [a0, b]], end], [hx, hz, [[a1, b], [a1, -b]], end], [-rx, -rz, [[a1, -b], [a0, -b]], side], [rx, rz, [[a0, b], [a1, b]], side]]) {
      const [[a, bb], [cc, d]] = pts; if (!seen(nx, nz, (a + cc) / 2, (bb + d) / 2)) continue;
      poly(g, [pt(a, bb, y0), pt(cc, d, y0), pt(cc, d, y1), pt(a, bb, y1)], fill);
    }
    poly(g, [pt(a0, -b, y1), pt(a1, -b, y1), pt(a1, b, y1), pt(a0, b, y1)], top);
  };
  box(0, 4.6, .95, .3, 1.0, k.blend(body, '#02061a', .38), k.blend(body, '#02061a', .5), k.blend(body, '#ffd9a0', .12));
  for (const side of [-1, 1]) {                                     // the wheels, on the side that shows
    if (!seen(rx * side, rz * side, 2.3, .95 * side)) continue;
    for (const a of [.95, 3.65]) { const pts = []; for (let i = 0; i < 12; i++) { const th = i / 12 * Math.PI * 2; pts.push(pt(a + .36 * Math.cos(th), .97 * side, .36 + .36 * Math.sin(th))); } poly(g, pts, '#04061a'); }
    poly(g, [pt(.2, .96 * side, .62), pt(4.4, .96 * side, .62), pt(4.4, .96 * side, .68), pt(.2, .96 * side, .68)], k.alpha('#ffe2b0', .22));
  }
  box(1.35, 3.5, .82, 1.0, 1.42, '#0a1236', '#0a1236', k.blend(o.roof ?? body, '#fff0d0', .22));
  if (seen(-hx, -hz, 0, 0)) for (const b of [-.62, .62]) {         // the back: brake lights, or the flashers
    const amber = o.hazard > 0, col = amber ? '#ffb020' : '#ff3b30';
    poly(g, [pt(0, b - .22, .62), pt(0, b + .22, .62), pt(0, b + .22, .82), pt(0, b - .22, .82)], o.hazard === 0 ? '#5a1a10' : col);
    if (o.hazard !== 0) { const [x, y] = pt(0, b, .72); halo(k, glow, x, y, R * (amber ? 3.4 : 2.2), amber ? '255,170,40' : '255,50,30', (amber ? .7 : .4) * (o.brake ?? 1)); }
  }
  if (seen(hx, hz, 4.6, 0)) for (const b of [-.6, .6]) {            // the front: headlights
    poly(g, [pt(4.6, b - .22, .6), pt(4.6, b + .22, .6), pt(4.6, b + .22, .78), pt(4.6, b - .22, .78)], o.hazard > 0 ? '#ffb020' : '#fff4d8');
    const [x, y] = pt(4.6, b, .7); halo(k, glow, x, y, R * 2.6, o.hazard > 0 ? '255,170,40' : '255,236,200', .5);
  }
  if (o.beam) { const p = [pt(4.6, -.7, .05), pt(4.6, .7, .05), pt(16, 3.2, 0), pt(16, -3.2, 0)]; const [x0, y0] = pt(4.6, 0, 0), [x1, y1] = pt(16, 0, 0); glow.fillStyle = k.ramp(glow, x0, y0, x1, y1, [[0, `rgba(255,214,140,${.5 * o.beam})`], [1, 'rgba(255,214,140,0)']]); glow.beginPath(); p.forEach((q, i) => (i ? glow.lineTo(q[0], q[1]) : glow.moveTo(q[0], q[1]))); glow.fill(); }
}

/* What stays for one camera: the mountains, downtown on the horizon, and the city's lights on the plain. */
export function city(k, c, { road = false, skyline = true, seed = 4 } = {}) {
  const P = proj(c), HZ = c.hz;
  return k.canvas(W, H, (g) => {
    const r = k.rng(seed);
    k.land(g, (x) => HZ - 120 + k.hill(x * 1.4, 3, 46) + Math.max(0, 60 - Math.abs(x - 760) * .2), 0, W, HZ + 2, '#6a6aa8');
    k.land(g, (x) => HZ - 70 + k.hill(x * 2, 7, 26), 0, W, HZ + 2, '#4a4f96');
    if (skyline) for (let x = 120; x < 470;) { const w = 14 + r() * 26, h = 30 + r() * 70 + (x > 220 && x < 380 ? 60 + r() * 120 : 0); g.fillStyle = '#2c3a86'; g.fillRect(x, HZ - h, w, h + 2); const top = r(); if (h > 110 && top < .35) { g.beginPath(); g.moveTo(x, HZ - h); g.lineTo(x + w / 2, HZ - h - 26); g.lineTo(x + w, HZ - h); g.fill(); } else if (h > 110 && top < .6) { g.fillRect(x + w * .2, HZ - h - 12, w * .6, 12); g.fillRect(x + w / 2 - 1, HZ - h - 40, 2, 28); } g.fillStyle = k.alpha('#ffb860', .5); g.fillRect(x, HZ - h, 2, h); for (let i = 0; i < h / 9; i++) if (r() < .35) { g.fillStyle = k.alpha('#ffd8a0', .6); g.fillRect(x + 3 + r() * (w - 6), HZ - h + 4 + r() * (h - 8), 2, 2); } x += w + 1 + r() * 4; }
    g.fillStyle = k.ramp(g, 0, HZ, 0, H, [[0, '#2a3478'], [.08, '#141f52'], [.4, '#0b1338'], [1, '#060a24']]); g.fillRect(0, HZ, W, H - HZ);
    const keep = (X, Z) => !(road && X > -16 && X < 24 && Z < 130) && Z - c.z > 4;
    for (let X = -620; X < 620; X += 34) for (let Z = 26; Z < 760; Z *= 1.035) { if (!keep(X, Z) || r() < .25) continue; const [x, y] = P(X + (r() - .5) * 2, Z); g.fillStyle = k.alpha('#ffb760', .5 + r() * .4); const s = Math.max(1, 2.6 * 30 / (Z - c.z)); g.fillRect(x, y, s, s * .8); }   // the avenues toward the horizon
    for (let Z = 30; Z < 700; Z *= 1.16) for (let X = -620; X < 620; X += 4.5) { if (!keep(X, Z) || r() < .45) continue; const [x, y] = P(X, Z); g.fillStyle = k.alpha('#ffd6a0', .35 + r() * .4); const s = Math.max(1, 2.2 * 30 / (Z - c.z)); g.fillRect(x, y, s, s * .7); }   // the cross streets
    for (let i = 0; i < 1800; i++) { const X = (r() - .5) * 700, Z = 30 + Math.pow(r(), 1.8) * 700; if (!keep(X, Z)) continue; const [x, y] = P(X, Z); if (y < HZ) continue; g.fillStyle = k.alpha(r() < .75 ? '#ffc070' : '#dfe8ff', .35 + r() * .6); const s = Math.max(1, 3.4 * 30 / (Z - c.z)); g.fillRect(x, y, s * 1.4, s); }
    g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = k.ramp(g, 0, HZ - 150, 0, HZ + 160, [[0, 'rgba(255,170,110,0)'], [.45, 'rgba(255,170,110,.5)'], [.55, 'rgba(255,170,110,.42)'], [1, 'rgba(255,170,110,0)']]); g.fillRect(0, HZ - 150, W, 320); g.restore();   // haze on the horizon
    if (road) {                                                       // the freeway of the still: asphalt, edge lines, dashes, the gore
      poly(g, [P(-11.6, 400), P(4.2, 400), P(4.2, 34), P(7.6, 24), P(7.6, 14), P(-11.6, 14)], '#1c2350');
      poly(g, [P(-13, 400), P(-11.6, 400), P(-11.6, 14), P(-13, 14)], '#3a4278');
      poly(g, [P(-13, 400, 1), P(-12.6, 400, 1), P(-12.6, 14, 1), P(-13, 14, 1)], '#8a8ec0');
      const line = (X, z0, z1, col, w = .18) => poly(g, [P(X - w, z1), P(X + w, z1), P(X + w, z0), P(X - w, z0)], col);
      line(-11.2, 14, 400, '#e8d27a'); line(4.0, 34, 400, '#e8e8f0');
      for (const X of [-7.2, -3.6, 0, 3.6]) for (let z = 14; z < 400; z += 12) if (X < 3 || z < 30) line(X, z, z + 3.6, '#c8cce8', .1);
      for (let z = 22; z < 34; z += 2.2) poly(g, [P(4.2, z), P(4.8, z + .5), P(6.6, z - 1.2), P(6.0, z - 1.7)], '#d8dcf0');
    }
    k.stipple(g, k.rng(6), 60000, (x, y) => [y > HZ ? .4 : 0, '#000010', .25]);
  }, 1);
}
/* That picture for a camera that has zoomed by z: it grows around the horizon's middle, as the lens does. */
export const backdrop = (g, bg, c, z = 1) => g.drawImage(bg, 540 * (1 - z), c.hz * (1 - z), W * z, H * z);

/* A stretch of road from xl to xr, z0 to z1: asphalt, the edges, and dashes that stay put in the world, so a moving camera
   passes them. lines: [X, 'solid' | 'dash', colour]. */
export function road(k, g, c, xl, xr, z0, z1, lines = [], fill = '#1c2350') {
  const P = proj(c); z0 = Math.max(z0, c.z + .6); if (z1 <= z0) return;
  poly(g, [P(xl, z1), P(xr, z1), P(xr, z0), P(xl, z0)], fill);
  const strip = (X, a, b, col, w) => poly(g, [P(X - w, b), P(X + w, b), P(X + w, a), P(X - w, a)], col);
  for (const [X, kind, col] of lines) {
    if (kind === 'solid') strip(X, z0, z1, col, .16);
    else for (let z = Math.floor(z0 / 12) * 12; z < z1; z += 12) { const a = Math.max(z, z0), b = Math.min(z + 3.6, z1); if (b > a) strip(X, a, b, col, .1); }
  }
}

/* A sign over the road, flat toward the camera, from x0 to x1 and y0 to y1 at Z. Returns where it is on screen and its scale. */
export function sign(k, g, c, x0, x1, y0, y1, Z, fill, { rim = '#eef0f6', round = .35 } = {}) {
  const P = proj(c), [a, b] = P(x0, Z, y1), [e, f] = P(x1, Z, y0), s = c.f / (Z - c.z);
  if (Z - c.z < .8) return null;
  g.save(); g.fillStyle = k.alpha('#02061a', .5); g.beginPath(); g.roundRect(a + .25 * s, b + .3 * s, e - a, f - b, round * s); g.fill();
  g.fillStyle = fill; g.beginPath(); g.roundRect(a, b, e - a, f - b, round * s); g.fill();
  g.strokeStyle = rim; g.lineWidth = Math.max(1, .13 * s); g.beginPath(); g.roundRect(a + .22 * s, b + .22 * s, e - a - .44 * s, f - b - .44 * s, round * .6 * s); g.stroke();
  g.fillStyle = k.ramp(g, a, b, a, f, [[0, k.alpha('#ffffff', .14)], [.5, k.alpha('#ffffff', 0)], [1, k.alpha('#000010', .18)]]); g.beginPath(); g.roundRect(a, b, e - a, f - b, round * s); g.fill();
  g.restore(); return { x: a, y: b, w: e - a, h: f - b, s, cx: (a + e) / 2 };
}
/* The steel that holds signs over the road: two posts and a truss across at height y. */
export function gantry(k, g, c, xl, xr, y, Z) {
  const P = proj(c); if (Z - c.z < .8) return; const s = c.f / (Z - c.z);
  for (const X of [xl, xr]) { const [x0, y0] = P(X - .3, Z, 0), [x1, y1] = P(X + .3, Z, y + .9); g.fillStyle = k.ramp(g, x0, 0, x1, 0, [[0, '#6a70b0'], [.35, '#3a4278'], [1, '#1a2050']]); g.fillRect(x0, y1, x1 - x0, y0 - y1); }
  const [a, top] = P(xl, Z, y + .9), [e, bot] = P(xr, Z, y); g.fillStyle = '#2a3168'; g.fillRect(a, top, e - a, .14 * s); g.fillRect(a, bot - .14 * s, e - a, .14 * s);
  g.strokeStyle = '#3a4278'; g.lineWidth = Math.max(1, .1 * s); g.beginPath(); for (let X = xl, i = 0; X < xr; X += .9, i++) { const [x0, y0] = P(X, Z, i % 2 ? y : y + .9), [x1, y1] = P(X + .9, Z, i % 2 ? y + .9 : y); g.moveTo(x0, y0); g.lineTo(x1, y1); } g.stroke();
  g.fillStyle = k.alpha('#ffcf8a', .5); g.fillRect(a, top, e - a, Math.max(1, .04 * s));
}

/* A traffic signal hanging at (X, Y) over the road, its three lamps lit as much as red, amber and green say. */
export function signal(k, g, glow, c, X, Z, Y, red, amber, green, size = 1.5) {
  const P = proj(c); if (Z - c.z < 1) return; const s = c.f / (Z - c.z) * size;
  const [x, y] = P(X, Z, Y), w = .62 * s, h = 1.9 * s;
  g.fillStyle = '#0a0f26'; g.beginPath(); g.roundRect(x - w / 2, y - h, w, h, .1 * s); g.fill();
  g.fillStyle = k.alpha('#ffcf8a', .35); g.fillRect(x - w / 2, y - h, Math.max(1, .03 * s), h);
  [[red, '#ff3b30', '255,60,40'], [amber, '#ffb020', '255,170,40'], [green, '#3dffa8', '60,255,170']].forEach(([on, col, rgb], i) => {
    const cy = y - h + (.34 + i * .61) * s;
    g.fillStyle = '#05081a'; g.beginPath(); g.arc(x, cy - .06 * s, .27 * s, Math.PI, 0); g.fill();                // the visor
    g.fillStyle = on > .02 ? k.blend('#161a2c', col, on) : '#161a2c'; g.beginPath(); g.arc(x, cy, .2 * s, 0, Math.PI * 2); g.fill();
    if (on > .02) halo(k, glow, x, cy, 1.6 * s, rgb, .75 * on);
  });
}
/* An orange cone, with its white band. */
export function cone(k, g, c, X, Z, q = 1) {
  if (q <= 0 || Z - c.z < 1) return; const P = proj(c), [x, y] = P(X, Z, 0), s = c.f / (Z - c.z) * q, w = .5 * s, h = .95 * s;
  g.fillStyle = 'rgba(2,6,24,.5)'; g.beginPath(); g.ellipse(x + .15 * s, y, w * .8, w * .25, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#ff7a1a'; g.beginPath(); g.moveTo(x - w / 2, y); g.lineTo(x - w * .08, y - h); g.lineTo(x + w * .08, y - h); g.lineTo(x + w / 2, y); g.fill();
  g.fillStyle = '#fff1dc'; g.beginPath(); g.moveTo(x - w * .33, y - h * .38); g.lineTo(x - w * .22, y - h * .62); g.lineTo(x + w * .22, y - h * .62); g.lineTo(x + w * .33, y - h * .38); g.fill();
  g.fillStyle = '#c2440a'; g.fillRect(x - w * .6, y - .08 * s, w * 1.2, .08 * s);
}
/* A street lamp at the roadside: a pole, an arm toward the road, the lamp and the pool of light under it. */
export function lamp(k, g, glow, c, X, Z, toward = 1, high = 10) {
  const P = proj(c); if (Z - c.z < 1.2) return; const s = c.f / (Z - c.z);
  const [x0, y0] = P(X, Z, 0), [, y1] = P(X, Z, high), [x2, y2] = P(X + toward * 2.2, Z, high + .3);
  g.fillStyle = '#2a3168'; g.fillRect(x0 - .1 * s, y1, .2 * s, y0 - y1); g.strokeStyle = '#2a3168'; g.lineWidth = Math.max(1, .14 * s); g.beginPath(); g.moveTo(x0, y1); g.quadraticCurveTo(x0, y2, x2, y2); g.stroke();
  g.fillStyle = '#ffe2a8'; g.fillRect(x2 - .35 * s, y2, .7 * s, .14 * s); halo(k, glow, x2, y2 + .1 * s, 3.2 * s, '255,200,120', .55);
  const [gx, gy] = P(X + toward * 2.2, Z, 0); glow.save(); glow.translate(gx, gy); glow.scale(1, .22); halo(k, glow, 0, 0, 5 * s, '255,190,110', .16); glow.restore();
}
