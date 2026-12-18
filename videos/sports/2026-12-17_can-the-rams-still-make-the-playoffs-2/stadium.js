/* SoFi Stadium as a place a camera can move through. In yards: X across the field (0 is the middle, the west sideline at -26.7),
   Y along it (0 is the Rams' own goal line, 100 the PLAYOFFS goal line), Z up. The low sun comes in from the west.
   The bowl (stands, crowd, ribbon boards, the roof) is traced in GLSL for every pixel, so any camera works. The turf's paint, the
   players and the long screen are drawn on 2D layers every frame with the same camera, and the shader puts it all together. */
export const FW = 80 / 3, D2R = Math.PI / 180, U = 20;          // half the field's width; U is how many text units make one yard
export const BD = { y: 55, a: 33, b: 21, lo: 30, hi: 48, n: 3 };  // the long screen: middle, half length and width, bottom and top, how square
export const SAFE = [60, 150, 960, 1570];
const NEAR = .35;

/* A camera: where it is, where it looks (yaw 0 looks up the field, pitch is down from level), its lens and roll. */
export function camera(c) {
  const ps = c.yaw * D2R, th = c.pitch * D2R, ro = (c.roll ?? 0) * D2R, fx = Math.sin(ps), fy = Math.cos(ps), ct = Math.cos(th), st = Math.sin(th);
  const view = [fx * ct, fy * ct, -st], up0 = [fx * st, fy * st, ct], r0 = [fy, -fx, 0], cr = Math.cos(ro), sr = Math.sin(ro);
  const right = r0.map((v, i) => v * cr + up0[i] * sr), up = up0.map((v, i) => v * cr - r0[i] * sr), y0 = c.y0 ?? 865;
  const space = (X, Y, Z = 0) => { const a = X - c.x, b = Y - c.y, d = Z - c.z; return [a * right[0] + b * right[1] + d * right[2], a * up[0] + b * up[1] + d * up[2], a * view[0] + b * view[1] + d * view[2]]; };
  const P = (X, Y, Z = 0) => { const [a, u, z] = space(X, Y, Z), q = Math.max(z, 1e-3); return [540 + c.fl * a / q, y0 - c.fl * u / q, z]; };
  return { ...c, y0, view, right, up, space, P };
}
export const blendCam = (a, b, q) => Object.fromEntries(Object.keys(a).map((key) => [key, a[key] + ((b[key] ?? a[key]) - a[key]) * q]));

/* A flat shape in the world, cut where it passes behind the camera. */
export function poly(g, cam, pts) {
  const v = pts.map((p) => cam.space(...p)), out = [];
  for (let i = 0; i < v.length; i++) {
    const a = v[i], b = v[(i + 1) % v.length], ia = a[2] >= NEAR, ib = b[2] >= NEAR;
    if (ia) out.push(a);
    if (ia !== ib) { const q = (NEAR - a[2]) / (b[2] - a[2]); out.push([a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q, NEAR]); }
  }
  if (out.length < 3) return false;
  const pts2 = out.map(([a, u, z]) => [540 + cam.fl * a / z, cam.y0 - cam.fl * u / z]);
  if (pts2.every((p) => p[0] < -200) || pts2.every((p) => p[0] > 1280) || pts2.every((p) => p[1] < -200) || pts2.every((p) => p[1] > 2120)) return false;
  g.beginPath(); pts2.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); return true;
}
export const fill = (g, cam, pts, color) => { if (poly(g, cam, pts)) { g.fillStyle = color; g.fill(); } };
export const flat = (g, cam, x0, x1, y0, y1, color, z = 0) => fill(g, cam, [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], color);
export function line3(g, cam, a, b) {
  let p = cam.space(...a), q = cam.space(...b); if (p[2] < NEAR && q[2] < NEAR) return;
  if (p[2] < NEAR) { const s = (NEAR - p[2]) / (q[2] - p[2]); p = p.map((v, i) => v + (q[i] - v) * s); }
  if (q[2] < NEAR) { const s = (NEAR - q[2]) / (p[2] - q[2]); q = q.map((v, i) => v + (p[i] - v) * s); }
  g.beginPath(); g.moveTo(540 + cam.fl * p[0] / p[2], cam.y0 - cam.fl * p[1] / p[2]); g.lineTo(540 + cam.fl * q[0] / q[2], cam.y0 - cam.fl * q[1] / q[2]); g.stroke();
}

/* How much of the low sun reaches a point. The roof's shadow crosses the field on a long diagonal, and moves east as the sun sinks. */
export function sunAt(X, Y, Z, sunk) { const s = (Y - 70 + .52 * X + 1.1 * Z - sunk) / 6 + .5; return Math.min(1, Math.max(0, s)); }
const SHADE = [.56, .63, .82], SUN = [1.38, 1.12, .82];
export function lit(k, hex, s, dim = 0) {
  const c = k.rgb(hex).map((v, i) => Math.min(255, v * (SHADE[i] + (SUN[i] - SHADE[i]) * s) * (1 - dim)));
  return '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
}

/* Words that lie on the turf, or stand on a wall, at a place in the world. Local units are 1/U yard; they read along `turn` degrees
   (0 is +X), and `lift` stands them up a little, like paint that is made to be read from the stands. Words that the camera takes
   past the edge of the safe area fade, so nothing that is meant to be read is ever cut off. */
function frame(g, cam, p, pu, pv, e, lift, upright = false) {
  const ux = (pu[0] - p[0]) / e / U, uy = (pu[1] - p[1]) / e / U; let vx = (pv[0] - p[0]) / e / U * lift, vy = (pv[1] - p[1]) / e / U * lift;
  if (upright) { const L = Math.hypot(ux, uy), nx = uy / L, ny = -ux / L, d = vx * nx + vy * ny; vx = nx * d; vy = ny * d; }   // no lean: as if painted to be read from here
  g.setTransform(ux, uy, -vx, -vy, p[0], p[1]);
}
function safely(k, g, words, o) {
  const size = o.size * U, m = k.measure(String(words), { font: o.font ?? 'label', size, track: o.track ?? 0 }), q = o.fit && m.width > o.fit * U ? o.fit * U / m.width : 1;
  const w = m.width * q, x0 = o.align === 'left' ? 0 : o.align === 'right' ? -w : -w / 2, at = g.getTransform();
  const pts = [[x0, -m.up * q], [x0 + w, -m.up * q], [x0 + w, m.down * q], [x0, m.down * q]].map(([a, b]) => [at.a * a + at.c * b + at.e, at.b * a + at.d * b + at.f]);
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), out = Math.max(0, SAFE[0] - Math.min(...xs), SAFE[1] - Math.min(...ys), Math.max(...xs) - SAFE[2], Math.max(...ys) - (o.bottom ?? 1370));
  const wide = Math.max(...xs) - Math.min(...xs), high = Math.max(...ys) - Math.min(...ys);
  if (wide < 4 || high < 4 || wide > 4000) return;
  k.text(g, words, 0, 0, { ...o, turn: 0, size, fit: o.fit ? o.fit * U : 0, edgeWidth: (o.edgeWidth ?? 0) * U, opacity: (o.opacity ?? 1) * (1 - Math.min(1, out / 8)) });     // gone before it reaches the app's buttons
}
export function onTurf(k, g, cam, words, X, Y, o = {}) {
  const a = (o.turn ?? 0) * D2R, ux = Math.cos(a), uy = Math.sin(a), e = .25, p = cam.P(X, Y, o.z ?? 0);
  if (p[2] < 2) return;
  frame(g, cam, p, cam.P(X + ux * e, Y + uy * e, o.z ?? 0), cam.P(X - uy * e, Y + ux * e, o.z ?? 0), e, o.lift ?? 1, o.upright ?? true);
  safely(k, g, words, o); g.resetTransform();
}
/* On a wall that faces the field along (nx, ny): the words read left to right for someone who looks at it. */
export function onWall(k, g, cam, words, X, Y, Z, nx, ny, o = {}) {
  const e = .25, p = cam.P(X, Y, Z); if (p[2] < 2) return;
  frame(g, cam, p, cam.P(X + ny * e, Y - nx * e, Z), cam.P(X, Y, Z + e), e, 1);
  safely(k, g, words, o); g.resetTransform();
}

/* ---------- the turf ---------- */
export function field(g, cam, { squeeze = 0, gold = '#f2b52c', blue = '#1b3c98' } = {}) {
  flat(g, cam, -FW, FW, -10, 0, blue); flat(g, cam, -FW, FW, 100, 110, gold);
  if (poly(g, cam, [[-FW, 100, 0], [FW, 100, 0], [FW, 110, 0], [-FW, 110, 0]])) {
    g.save(); g.clip(); g.strokeStyle = 'rgba(255,236,170,.35)'; g.lineWidth = Math.max(1, 3 * cam.fl / 2200);
    for (let x = -40; x < 40; x += 2.6) line3(g, cam, [x, 100, 0], [x + 10, 110, 0]); g.restore();
  }
  const paint = 'rgba(250,248,238,.95)', w = FW - squeeze;
  for (const s of [-1, 1]) flat(g, cam, s * FW, s * (FW + 2), -12, 112, '#f2efe4');
  flat(g, cam, -FW - 2, FW + 2, -12, -10, '#f2efe4'); flat(g, cam, -FW - 2, FW + 2, 110, 112, '#f2efe4');
  for (let y = 0; y <= 100; y += 5) flat(g, cam, -w, w, y - .11, y + .11, paint);
  for (let y = 1; y < 100; y++) if (y % 5) for (const x of [-FW + .3, -3.41, 2.75, FW - 1]) if (Math.abs(x) < w - .5) flat(g, cam, x, x + .7, y - .07, y + .07, 'rgba(250,248,238,.85)');
}

/* ---------- the long screen ---------- */
const se = (v) => Math.sign(v) * Math.abs(v) ** (2 / BD.n);
export const ringXY = (f, inset = 0) => [(BD.b - inset) * se(Math.cos(f)), BD.y + (BD.a - inset) * se(Math.sin(f))];
/* The ring of LEDs that hangs over the field, drawn far to near: the inside of the ring is dark, the outside is the face. Its face also
   goes on `mask`, for the shader to light up with what is on `led`. */
export function screen(k, cam, g, mask, led, { tint = 'rgba(255,190,60,.10)', inner = false } = {}) {
  const N = 120, seg = [];
  for (let i = 0; i < N; i++) {
    const f0 = i / N * Math.PI * 2, f1 = (i + 1) / N * Math.PI * 2, [x0, y0] = ringXY(f0), [x1, y1] = ringXY(f1), nx = y1 - y0, ny = -(x1 - x0);
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, front = nx * (cam.x - mx) + ny * (cam.y - my) > 0, depth = cam.space(mx, my, 39)[2];
    seg.push({ f0, f1, x0, y0, x1, y1, front, depth });
  }
  g.strokeStyle = 'rgba(8,10,22,.85)'; g.lineWidth = Math.max(1, 2.5 * cam.fl / 2200);
  for (let i = 0; i < 12; i++) { const f = (i + .5) / 12 * Math.PI * 2, [X, Y] = ringXY(f); line3(g, cam, [X, Y, BD.hi], [X * .7, Y, 140]); }
  seg.sort((a, b) => b.depth - a.depth);
  const quad = (s, lo, hi) => poly(g, cam, [[s.x0, s.y0, lo], [s.x1, s.y1, lo], [s.x1, s.y1, hi], [s.x0, s.y0, hi]]);
  for (const s of seg) {
    if (!s.front) {
      if (quad(s, BD.lo - .7, BD.hi + .7)) { g.fillStyle = '#070a16'; g.fill(); }
      if (poly(mask, cam, [[s.x0, s.y0, BD.lo - .7], [s.x1, s.y1, BD.lo - .7], [s.x1, s.y1, BD.hi + .7], [s.x0, s.y0, BD.hi + .7]])) { mask.save(); mask.globalCompositeOperation = 'destination-out'; mask.fillStyle = '#000'; mask.fill(); mask.restore(); }
      if (inner) {                                       // the screen has LEDs on the inside too
        if (quad(s, BD.lo + .6, BD.hi - .6)) { g.fillStyle = '#0a1542'; g.fill(); }
        if (poly(mask, cam, [[s.x0, s.y0, BD.lo + .6], [s.x1, s.y1, BD.lo + .6], [s.x1, s.y1, BD.hi - .6], [s.x0, s.y0, BD.hi - .6]])) { mask.fillStyle = '#fff'; mask.fill(); }
        if (poly(led, cam, [[s.x0, s.y0, BD.lo + .6], [s.x1, s.y1, BD.lo + .6], [s.x1, s.y1, BD.hi - .6], [s.x0, s.y0, BD.hi - .6]])) { led.fillStyle = tint; led.fill(); }
      }
      continue;
    }
    if (quad(s, BD.lo - .7, BD.hi + .7)) { g.fillStyle = '#0a0d1c'; g.fill(); }
    if (quad(s, BD.lo + .6, BD.hi - .6)) { g.fillStyle = '#0a1542'; g.fill(); }
    if (poly(mask, cam, [[s.x0, s.y0, BD.lo + .6], [s.x1, s.y1, BD.lo + .6], [s.x1, s.y1, BD.hi - .6], [s.x0, s.y0, BD.hi - .6]])) { mask.fillStyle = '#fff'; mask.fill(); }
    if (poly(led, cam, [[s.x0, s.y0, BD.lo + .6], [s.x1, s.y1, BD.lo + .6], [s.x1, s.y1, BD.hi - .6], [s.x0, s.y0, BD.hi - .6]])) { led.fillStyle = tint; led.fill(); }
    g.strokeStyle = 'rgba(255,214,150,.55)'; g.lineWidth = Math.max(1, 3 * cam.fl / 2200); line3(g, cam, [s.x0, s.y0, BD.lo - .6], [s.x1, s.y1, BD.lo - .6]);
    g.strokeStyle = 'rgba(150,170,230,.25)'; g.lineWidth = Math.max(1, 2 * cam.fl / 2200); line3(g, cam, [s.x0, s.y0, BD.hi + .6], [s.x1, s.y1, BD.hi + .6]);
  }
  if (cam.z < BD.lo) for (const s of seg) {             // seen from below: the underside of the ring
    const [a0, b0] = ringXY(s.f0, 1.6), [a1, b1] = ringXY(s.f1, 1.6);
    if (poly(g, cam, [[s.x0, s.y0, BD.lo - .7], [s.x1, s.y1, BD.lo - .7], [a1, b1, BD.lo - .7], [a0, b0, BD.lo - .7]])) { g.fillStyle = '#05070f'; g.fill(); }
  }
}
/* Stripes of colour on the face, between two angles of the ring (in turns of pi), on `led`. */
export function band(g, cam, f0, f1, color, alpha = .55) {
  const pts = []; for (let i = 0; i <= 16; i++) { const [X, Y] = ringXY((f0 + (f1 - f0) * i / 16) * Math.PI); pts.push([X, Y, BD.hi - .6]); }
  for (let i = 16; i >= 0; i--) { const [X, Y] = ringXY((f0 + (f1 - f0) * i / 16) * Math.PI); pts.push([X, Y, BD.lo + .6]); }
  if (poly(g, cam, pts)) { g.globalAlpha = alpha; g.fillStyle = color; g.fill(); g.globalAlpha = 1; }
}
/* Words on the face of the screen, at angle f (in turns of pi) and height Z: only where the camera can see that side of it. */
export function onScreen(k, g, cam, words, f, Z, o = {}) {
  if (faces(cam, f) === !!o.inner) return;
  if (faceFrame(g, cam, f, Z, o.inner)) safely(k, g, words, { bottom: 1570, ...o }); g.resetTransform();
}
/* How big an LED dot is here: 4.5 pixels from the still's seat (88.6 yards from the south face), and bigger as the camera gets near. */
export function dotSize(cam, f, inset = 0) { const [X, Y] = ringXY(f * Math.PI, inset), z = cam.space(X, Y, 39)[2]; return Math.min(14, Math.max(3.4, 4.5 * cam.fl / 2200 * 88.6 / Math.max(10, z))); }
/* Whether the camera sees the outside of the ring at angle f, or its inside. */
export function faces(cam, f) { const [x0, y0] = ringXY(f * Math.PI - .01), [x1, y1] = ringXY(f * Math.PI + .01), nx = y1 - y0, ny = -(x1 - x0); return nx * (cam.x - (x0 + x1) / 2) + ny * (cam.y - (y0 + y1) / 2) > 0; }
/* Sets g to the face of the ring at angle f and height Z, in units of 1/U yard, read from outside or, with inner, from inside. */
export function faceFrame(g, cam, f, Z, inner = false) {
  const ins = inner ? 1.4 : 0, [X, Y] = ringXY(f * Math.PI, ins), [X1, Y1] = ringXY(f * Math.PI + .01, ins), L = Math.hypot(X1 - X, Y1 - Y), sg = inner ? -1 : 1, tx = sg * (X1 - X) / L, ty = sg * (Y1 - Y) / L;
  const e = .25, p = cam.P(X, Y, Z); if (p[2] < 2) return false;
  frame(g, cam, p, cam.P(X + tx * e, Y + ty * e, Z), cam.P(X, Y, Z + e), e, 1); return true;
}

/* ---------- people ---------- */
/* A player, upright to the camera: helmet, pads, jersey, pants, legs and arms, and his shadow. Linemen are down in their stance.
   run is how much he runs, at step `phase`; fall tips him over; from straight above he is a helmet on a pair of shoulders. */
export function player(k, g, cam, X, Y, kit, { low = false, run = 0, phase = 0, fall = 0, sway = 0, sunk = 0, facing = 1, size = 1, dim = 0, air = 0, alpha = 1 } = {}) {
  const [gx, gy, z] = cam.P(X, Y, 0); if (z < 1.2 || alpha <= .01) return;
  const [x, y] = cam.P(X, Y, air), tall = (low ? 1.35 : 1.95) * size, [tx, ty] = cam.P(X, Y, air + tall), s = cam.fl / z, L = Math.hypot(tx - x, ty - y), Wd = .62 * s * size;
  if (x < -Wd * 3 || x > 1080 + Wd * 3 || y < -L * 2 || y > 1920 + L * 2) return;
  g.save(); g.globalAlpha = alpha;
  const sun = sunAt(X, Y, 1, sunk), c = (hex) => lit(k, hex, sun, dim), cos = L / (tall * s), sinE = Math.sqrt(Math.max(0, 1 - Math.min(1, cos) ** 2));
  g.fillStyle = `rgba(4,16,6,${.42 * (1 - dim) / (1 + air)})`; g.beginPath(); g.ellipse(gx + .12 * s, gy, .55 * s * size, Math.max(.12, sinE) * .55 * s * size, 0, 0, 7); g.fill();
  if (cos < .3 && fall > .5) {                             // from above, down on the turf: helmet at (X, Y), body along +X
    const [fx, fy] = cam.P(X + 1.9 * size, Y - .2, 0), a = Math.atan2(fy - y, fx - x), len = Math.hypot(fx - x, fy - y);
    g.translate(x, y); g.rotate(a); g.lineCap = 'round';
    g.strokeStyle = c(kit.socks); g.lineWidth = .1 * len;
    g.beginPath(); g.moveTo(.55 * len, -.05 * len); g.lineTo(.98 * len, -.12 * len); g.moveTo(.55 * len, .05 * len); g.quadraticCurveTo(.78 * len, .16 * len, .9 * len, .06 * len); g.stroke();
    g.fillStyle = c(kit.pants); g.beginPath(); g.roundRect(.4 * len, -.09 * len, .2 * len, .18 * len, .05 * len); g.fill();
    g.strokeStyle = c(kit.jersey); g.lineWidth = .08 * len;
    g.beginPath(); g.moveTo(.16 * len, -.14 * len); g.lineTo(.02 * len, -.26 * len); g.moveTo(.18 * len, .14 * len); g.lineTo(.36 * len, .2 * len); g.stroke();
    g.fillStyle = c(kit.jersey); g.beginPath(); g.roundRect(.1 * len, -.15 * len, .34 * len, .3 * len, .07 * len); g.fill();
    if (kit.trim) { g.fillStyle = c(kit.trim); g.fillRect(.38 * len, -.15 * len, .025 * len, .3 * len); }
    g.fillStyle = c(kit.helmet); g.beginPath(); g.arc(0, 0, .1 * len, 0, 7); g.fill();
    if (kit.stripe) { g.strokeStyle = c(kit.stripe); g.lineWidth = .022 * len; g.beginPath(); g.moveTo(-.09 * len, 0); g.lineTo(.09 * len, 0); g.stroke(); }
    g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.arc(-.03 * len, -.03 * len, .035 * len, 0, 7); g.fill(); g.restore(); return;
  }
  if (cos < .3) {                                          // from above
    g.fillStyle = c(kit.jersey); g.beginPath(); g.ellipse(x, y, .36 * s * size, .2 * s * size, 0, 0, 7); g.fill();
    g.fillStyle = c(kit.helmet); g.beginPath(); g.arc(x, y - .04 * s * size, .13 * s * size, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.arc(x - .04 * s * size, y - .08 * s * size, .05 * s * size, 0, 7); g.fill(); g.restore(); return;
  }
  const mv = cam.P(X, Y + facing, 0), mx = (mv[0] - x) / Math.max(1, Math.hypot(mv[0] - x, mv[1] - y)), angle = Math.atan2(ty - y, tx - x) + Math.PI / 2;
  g.save(); g.translate(x, y); g.rotate(angle + fall * 1.45 * (mx >= 0 ? 1 : -1)); g.translate(0, -fall * .1 * L);
  const st = Math.sin(phase), sw = (low ? 0 : Math.sin(sway) * .02) * L, legW = .11 * L * (low ? 1.3 : 1);
  g.strokeStyle = c(kit.socks); g.lineCap = 'round'; g.lineWidth = legW;
  for (const side of [-1, 1]) {
    const swing = run * side * st, fxp = side * (low ? .22 : .1) * Wd * 1.6 + swing * mx * .42 * L, lift = run * Math.max(0, swing) * .16 * L * (1 - Math.abs(mx) * .5);
    g.beginPath(); g.moveTo(side * .08 * L, -.38 * L); g.quadraticCurveTo(side * .09 * L + swing * mx * .3 * L, -.2 * L - lift * .6, fxp, -.02 * L - lift); g.stroke();
  }
  g.fillStyle = c(kit.pants); g.beginPath(); g.roundRect(-.17 * L, -.5 * L, .34 * L, .2 * L, .05 * L); g.fill();
  if (run > 0) {
    g.strokeStyle = c(kit.jersey); g.lineWidth = .085 * L;
    for (const side of [-1, 1]) { const swing = -run * side * st; g.beginPath(); g.moveTo(side * .19 * L, -.74 * L); g.lineTo(side * .24 * L + swing * mx * .3 * L, -.5 * L - Math.max(0, swing) * .1 * L); g.stroke(); }
  }
  g.fillStyle = c(kit.jersey); g.beginPath(); g.roundRect(-.19 * L + sw, -.8 * L, .38 * L, .36 * L, .08 * L); g.fill();
  g.beginPath(); g.ellipse(sw, -.76 * L, (low ? .34 : .28) * L, .1 * L, 0, 0, 7); g.fill();
  if (kit.trim) { g.fillStyle = c(kit.trim); g.fillRect(-.19 * L + sw, -.52 * L, .38 * L, .03 * L); }
  g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.ellipse(-.08 * L + sw, -.8 * L, .14 * L, .04 * L, 0, 0, 7); g.fill();
  g.fillStyle = c(kit.helmet); g.beginPath(); g.arc(sw, -.9 * L, .11 * L, 0, 7); g.fill();
  if (kit.stripe) { g.strokeStyle = c(kit.stripe); g.lineWidth = .025 * L; g.beginPath(); g.arc(sw, -.9 * L, .1 * L, -Math.PI * .95, -Math.PI * .05); g.stroke(); }
  g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.arc(-.04 * L + sw, -.93 * L, .04 * L, 0, 7); g.fill();
  g.restore(); g.restore();
}

/* ---------- the shader that puts the stadium together ---------- */
export const WORLD = `
float Zof(float d){ return 1.6+.58*d+(d>22.?2.4:0.)+(d>40.?2.4:0.); }
vec3 rayOf(vec2 p){ return normalize(cv+cr*((p.x-540.)/fl)+cu*((y0-p.y)/fl)); }
vec2 scr(vec3 w){ vec3 d=w-cp; float z=max(dot(d,cv),.01); return vec2(540.+fl*dot(d,cr)/z, y0-fl*dot(d,cu)/z); }
/* one stand: nn points away from the field, its wall is w0 from the middle, it runs from u0 to u1 and has deep yards of rows */
void stand(vec3 ro, vec3 rd, vec2 nn, float w0, float u0, float u1, float deep, float id, inout vec4 hit, inout vec4 info){
  vec2 aa=vec2(abs(nn.y),abs(nn.x)); float d0=dot(ro.xy,nn)-w0, dd=dot(rd.xy,nn), uo=dot(ro.xy,aa), ud=dot(rd.xy,aa), den=rd.z-.58*dd;
  for(int k=0;k<3;k++){
    float lo=k==0?0.:(k==1?22.:40.), hi=k==0?22.:(k==1?40.:deep), c0=1.6+2.4*float(k);
    if(den>=0.) continue;
    float tt=(c0+.58*d0-ro.z)/den; if(tt<=0.||tt>=hit.x) continue;
    float d=d0+tt*dd, u=uo+tt*ud; if(d<lo||d>hi||u<u0||u>u1) continue;
    hit=vec4(tt,1.,u,d); info=vec4(id,nn,w0);
  }
  if(dd>1e-5) for(int k=0;k<4;k++){
    float dk=k==0?0.:(k==1?22.:(k==2?40.:deep)), tt=(dk-d0)/dd; if(tt<=0.||tt>=hit.x) continue;
    float z=ro.z+tt*rd.z, lo=k==0?0.:(k==3?Zof(deep):Zof(dk-.01)), hi=k==3?Zof(deep)+9.:Zof(dk+.01), u=uo+tt*ud;
    if(z<lo||z>hi||u<u0||u>u1) continue;
    hit=vec4(tt,2.+float(k),u,(z-lo)/(hi-lo)); info=vec4(id,nn,w0);
  }
}
vec3 shirt(float k){ k=fract(k)*10.; return k<2.?vec3(.13,.29,.75):k<3.6?vec3(.95,.71,.17):k<4.6?vec3(.91,.86,.76):k<5.6?vec3(.10,.18,.44):k<6.4?vec3(.85,.83,.80):k<7.2?vec3(.91,.63,.13):k<8.4?vec3(.23,.38,.82):vec3(.48,.49,.55); }
/* the crowd, seat by seat, and a smooth mix of them where the seats are smaller than a pixel */
vec3 crowd(float u, float d, vec4 info, vec2 fw){
  float id=info.x, row=floor(d/1.05), fy=fract(d/1.05)*1.05, off=h(vec2(row,id))*7., sx=u/.62+off, seat=floor(sx), fx=(fract(sx)-.5)*.62;
  float k=h(vec2(seat,row*1.3+id*17.)), there=step(k,.84);
  float am=mod(u+(id<2.5?16.:0.),17.), aisle=step(am,.7)+step(16.3,am);
  float jump=cheer*max(0.,sin(t*11.+k*40.))*.24*step(.45,h(vec2(seat,row)+3.));
  float body=length(vec2(fx/.27,(fy-.40-jump)/.30)), head=length(vec2(fx,fy-.80-jump))/.13;
  vec3 seatc=vec3(.145,.17,.25)*(.75+.5*fy/1.05), s=shirt(h(vec2(seat*1.7,row+id*5.))), hair=mix(vec3(.16,.10,.07),vec3(.55,.38,.25),h(vec2(seat,row*2.)));
  vec2 nn=info.yz, aa=vec2(abs(nn.y),abs(nn.x)); float uc=(seat+.5-off)*.62, dc=(row+.5)*1.05;
  vec4 card=at(cards,scr(vec3(nn*(info.w+dc)+aa*uc,Zof(dc)+.7))); vec3 cc=card.rgb/max(card.a,.001);
  vec3 near=seatc; if(there>.5){ near=mix(near,s,smoothstep(1.05,.8,body)); near=mix(near,hair,smoothstep(1.1,.75,head)); }
  near=mix(near,cc,card.a*(there>.5?smoothstep(1.3,.9,body):.85));
  float f=max(fw.x/.62,fw.y/1.05);
  vec3 cell=mix(seatc,mix(s,hair,.25),there*.8); cell=mix(cell,cc*.95,card.a);
  vec3 far=mix(seatc,shirt(h(floor(vec2(u/1.9,d/2.1))+id)),.48)*.94+.05*(h(floor(vec2(u/.62,d/1.05)))-.5); far=mix(far,cc*.95,card.a);
  vec3 c=mix(mix(near,cell,smoothstep(.14,.32,f)),far,smoothstep(.75,1.6,f));
  return mix(c,vec3(.33,.34,.38),clamp(aisle,0.,1.)*(1.-card.a));
}
vec3 ribbon(float u){ float q=fract(u/70.-t*.02); return q<.3?mix(vec3(1.,.78,.17),vec3(1.,.69,.13),q/.3):q<.5?mix(vec3(1.,.69,.13),vec3(.16,.35,.82),(q-.3)/.2):q<.7?mix(vec3(.16,.35,.82),vec3(1.,.78,.17),(q-.5)/.2):mix(vec3(1.,.78,.17),vec3(.12,.27,.71),(q-.7)/.3); }
float lattice(vec2 xy, float soft){ float l=0.; for(int i=0;i<3;i++){ float a=float(i)*1.0472; float e=dot(xy,vec2(-sin(a),cos(a)))/7.; l=max(l,smoothstep(.06+soft,.02,abs(fract(e)-.5))); } return l; }
float sunlit(vec3 w, float kind){
  float s=smoothstep(-3.,3.,w.y-70.+.52*w.x+1.1*w.z-sunk);
  if(kind>.5&&kind<5.5){ s=max(s,smoothstep(37.,40.,w.x)*smoothstep(-26.,10.,w.y)*(1.-smoothstep(20.,60.,sunk))); s=max(s,step(118.,w.y)*smoothstep(-2.,2.,w.x+24.-(w.y-118.)*.59-sunk*.8)); }
  return s;
}
vec4 pixel(vec2 p){
  vec3 rd=rayOf(p), ro=cp; vec4 hit=vec4(1e6,-1.,0.,0.), info=vec4(0.);
  stand(ro,rd,vec2(0.,1.),118.,-110.,110.,58.,1.,hit,info);
  stand(ro,rd,vec2(0.,-1.),18.,-110.,110.,58.,2.,hit,info);
  stand(ro,rd,vec2(1.,0.),36.,-26.,128.,62.,3.,hit,info);
  stand(ro,rd,vec2(-1.,0.),36.,-26.,128.,62.,4.,hit,info);
  if(rd.z<0.){ float tt=-ro.z/rd.z; if(tt<hit.x) hit=vec4(tt,0.,0.,0.); }
  vec3 c, w=ro+rd*hit.x; float dist=hit.x, pa=0., rib=0., kind=hit.y; vec3 rcol=vec3(0.);
  float troof=(66.-ro.z)/max(rd.z,1e-4); vec3 rw=ro+rd*troof; float fwr=fwidth(rw.x), fwy=fwidth(w.y), fwx=fwidth(w.x);
  vec2 fws=vec2(length(vec2(dFdx(hit.z),dFdy(hit.z))),length(vec2(dFdx(hit.w),dFdy(hit.w))));
  if(kind==0.){
    bool inside=abs(w.x)<26.67&&w.y>-10.&&w.y<110.; float band=mod(floor(w.y/5.),2.);
    c=inside?mix(vec3(.263,.506,.251),vec3(.227,.459,.212),band):vec3(.165,.333,.169);
    c*=.9+.16*n(w.xy*vec2(3.,.8))+.07*(h(floor(w.xy*9.))-.5)*(1.-smoothstep(.04,.15,fwy));
    c*=1.-.35*smoothstep(29.5,30.,abs(w.x))*smoothstep(36.,35.5,abs(w.x))*step(30.,w.y)*step(w.y,70.);
    vec4 ps=at(paint,p); float tx=.86+.14*n(p*vec2(.6,1.7))+.08*(h(floor(p*.5))-.5); c=over(c,vec4(ps.rgb*tx,ps.a)*.96); pa=ps.a;
  } else if(kind==1.){
    c=crowd(hit.z,hit.w,info,fws);
  } else if(kind<4.5){
    float vv=hit.w; c=vec3(.04,.055,.11)*(.8+.4*vv);
    float lo=kind==2.?.18:.3, hi=kind==2.?.88:.75; rib=step(lo,vv)*step(vv,hi); rcol=ribbon(hit.z+info.x*37.)*ribbons;
  } else {
    float vv=hit.w, win=step(.42,vv)*step(vv,.56)*step(.55,fract(hit.z/1.6))*(1.-smoothstep(.3,1.,fws.x/1.6));
    c=mix(vec3(.05,.06,.1),vec3(1.,.78,.52)*(.35+.4*h(vec2(floor(hit.z/1.6),info.x))),win*.6);
  }
  if(kind<0.){
    if(rd.z>0.){ dist=troof; float r2=length(rw.xy-vec2(0.,55.)), fw=fwr;
      c=mix(vec3(.50,.42,.36),vec3(.22,.20,.25),smoothstep(30.,150.,r2-rw.x*.5)); c+=vec3(.30,.20,.10)*smoothstep(-20.,-130.,rw.x);
      c*=.85+.3*fb(rw.xy*.03);
      c=mix(c,c*.5,lattice(rw.xy,min(.4,fw*.6))*.55*(1.-smoothstep(.5,2.,fw)));
      c=mix(c,vec3(.98,.80,.62),smoothstep(150.,260.,r2)); }
    else c=vec3(.98,.80,.62);
    c=mix(c,vec3(.12,.13,.22),dusk*.55);
  }
  float s=kind>=0.?sunlit(w,kind):1., lat=kind>=0.&&kind<1.5?lattice(w.xy,min(.4,fwx*.7))*(1.-smoothstep(.3,1.2,fwx)):0., m=at(mask,p).a;
  s*=1.-.55*lat;
  if(kind>=0.){ vec3 shade=mix(vec3(.56,.63,.82),vec3(.62,.66,.80),lamps), sun=mix(vec3(1.38,1.12,.82),vec3(1.30,.86,.62),dusk);
    c*=mix(vec3(1.),mix(shade,sun,s),1.-.6*pa*(1.-s)); }
  c=mix(c,vec3(.55,.52,.62),(1.-exp(-dist/700.))*.25*haze);
  vec4 pl=at(players,p); c=over(c,pl); vec4 sh=at(scrn,p); c=over(c,sh); rib*=(1.-sh.a)*(1.-pl.a);
  vec2 cell=(floor(p/dots)+.5)*dots; vec4 l=at(led,cell); float dd=smoothstep(dots*.53,dots*.24,length(p-cell));
  float cur=1.-.38*pow(min(1.,abs(p.x-sc.x)/max(200.,sc.y)),2.);
  c+=m*(l.rgb*(1.35*dd+.12)*cur+vec3(.02,.04,.12)*dd);
  vec3 lr=mix(rcol,l.rgb/max(l.a,.001),l.a); c=mix(c,lr*(1.25*dd+.18),rib);
  vec2 dir=normalize(vec2(.9,1.)), q=p-vec2(-300.,-200.)-bo; float along=dot(q,dir), across=dot(q,vec2(dir.y,-dir.x));
  float beam=smoothstep(330.,0.,abs(across+170.))*.7+smoothstep(150.,0.,abs(across-260.))*.45;
  beam*=(.55+.45*fb(vec2(across*.006,along*.0016-t*.05)))*(1.-m*.8)*beams;
  c+=vec3(1.,.72,.44)*beam*.11; c+=vec3(1.,.86,.62)*step(.9986,h(floor(p/3.)+floor(t*3.)))*beam*.9;
  c=mix(c,vec3(.92,.76,.60),smoothstep(900.,250.,p.y)*.12*(1.-m)*topg);
  c+=vec3(1.,.86,.66)*smoothstep(260.,0.,p.y)*.22*(1.-m)*topg;
  c+=vec3(1.,.5,.25)*flash;
  return vec4(c,1.); }`;
