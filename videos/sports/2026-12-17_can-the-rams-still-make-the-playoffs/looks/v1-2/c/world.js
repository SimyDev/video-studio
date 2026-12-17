/* Rams Brand lemons. A packing house in old Los Angeles citrus country: a wooden crate on the sorting table, seen from the front
   and a little above, the afternoon sun coming in through a window on the left. On the crate's end, a lithographed label in
   royal blue and sol gold: groves, the mountains, a sunburst. On top, a hundred lemons. Most are still wrapped in blue tissue;
   only as many as the playoff odds lie bare and gold, the front row first.
   Room for the camera: down over the lemons, into the label's groves and mountains, or back through the packing house. */
const W = 1080, H = 1920, N = 10, Y0 = -947, A = 1777, B = 400, FAR = 1.3;
const at = (X, d) => [540 + X * B / d, Y0 + A / d];                       // a point on the crate's top, X across, d how far
const LABEL = [120, 892, 840, 440];

function lemon(g, k, x, y, r, rot, bare, seed) {
  const rr = k.rng(seed);
  g.save(); g.filter = 'blur(6px)'; g.fillStyle = 'rgba(20,10,0,.45)'; g.beginPath(); g.ellipse(x + r * .28, y + r * .34, r * 1.02, r * .72, rot, 0, 7); g.fill(); g.restore();
  g.save(); g.translate(x, y); g.rotate(rot);
  if (bare) {
    const p = new Path2D(); p.moveTo(-r * 1.12, 0); p.bezierCurveTo(-r * .9, -r * .82, r * .9, -r * .82, r * 1.12, 0); p.bezierCurveTo(r * .9, r * .82, -r * .9, r * .82, -r * 1.12, 0);
    g.fillStyle = k.ball(g, 0, 0, r * 1.1, [[0, '#fff6b0'], [.3, '#ffd23a'], [.75, '#f0a400'], [1, '#a86400']], -r * .35, -r * .4); g.fill(p);
    for (let i = 0; i < 60; i++) { const a = rr() * 6.28, d = Math.sqrt(rr()) * .85; g.fillStyle = k.alpha(rr() < .5 ? '#c88000' : '#fff6c0', .35); g.fillRect(Math.cos(a) * r * d, Math.sin(a) * r * .7 * d, 1.4, 1.4); }
    g.fillStyle = k.alpha('#ffffff', .55); g.beginPath(); g.ellipse(-r * .38, -r * .32, r * .22, r * .1, -.4, 0, 7); g.fill();
    g.fillStyle = '#8a7a20'; g.beginPath(); g.arc(r * 1.1, 0, 2.2, 0, 7); g.fill();
  } else {
    const p = new Path2D(); for (let i = 0; i <= 28; i++) { const a = i / 28 * 6.28, w = 1.12 + (rr() - .5) * .18, x1 = Math.cos(a) * r * w, y1 = Math.sin(a) * r * .86 * w; i ? p.lineTo(x1, y1) : p.moveTo(x1, y1); } p.closePath();
    g.fillStyle = k.ball(g, 0, 0, r * 1.15, [[0, '#6a96e8'], [.35, '#2f62c8'], [.8, '#0f3a96'], [1, '#08245e']], -r * .35, -r * .45); g.fill(p);
    g.fillStyle = k.alpha('#ffc21a', .1); g.beginPath(); g.ellipse(0, 0, r * .7, r * .5, 0, 0, 7); g.fill();          // the lemon, through the paper
    g.save(); g.clip(p); for (let i = 0; i < 7; i++) { const a = rr() * 6.28, l = r * (.4 + rr() * .6); g.strokeStyle = k.alpha(i % 2 ? '#9ec0ff' : '#061a48', .55); g.lineWidth = 1.3; g.beginPath(); g.moveTo(r * .95, (rr() - .5) * r * .4); g.quadraticCurveTo(Math.cos(a) * l * .5, Math.sin(a) * l * .5, Math.cos(a) * l, Math.sin(a) * l * .8); g.stroke(); } g.restore();
    g.save(); g.clip(p); for (let i = 0; i < 4; i++) { const a = rr() * 6.28; g.fillStyle = k.alpha('#a8c8ff', .28); g.beginPath(); g.moveTo(-r * .2, -r * .2); g.lineTo(Math.cos(a) * r * 1.2, Math.sin(a) * r); g.lineTo(Math.cos(a + .25) * r * 1.2, Math.sin(a + .25) * r); g.fill(); } g.restore();   // light on the folds
    g.fillStyle = k.ramp(g, r * .9, 0, r * 1.5, 0, [[0, '#1a4ab0'], [1, '#6a96e8']]); g.beginPath(); g.moveTo(r * .9, -r * .22); g.lineTo(r * 1.45, -r * .34); g.lineTo(r * 1.55, -r * .05); g.lineTo(r * 1.42, r * .3); g.lineTo(r * .9, r * .22); g.fill();   // the twist
  }
  g.restore();
}

function crate(k, bareCount) {
  return k.canvas(W, H, (g) => {
    const r = k.rng(5);
    // the floor of the room is the sorting table: worn planks, lit from the left
    g.fillStyle = k.ramp(g, 0, 1360, W, 1360, [[0, '#a87a48'], [1, '#5a3a20']]); g.fillRect(0, 1340, W, H - 1340);
    for (let y = 1360; y < H; y += 70 + (y - 1360) * .08) { g.fillStyle = k.alpha('#2a1808', .5); g.fillRect(0, y, W, 3); for (let i = 0; i < 30; i++) { g.strokeStyle = k.alpha('#3a2410', .18); g.lineWidth = 1; g.beginPath(); const yy = y + 8 + r() * 50; g.moveTo(0, yy); g.bezierCurveTo(300, yy + (r() - .5) * 10, 700, yy + (r() - .5) * 10, W, yy + (r() - .5) * 8); g.stroke(); } }
    // the crate's shadow, to the right
    g.save(); g.filter = 'blur(26px)'; g.fillStyle = 'rgba(20,8,0,.6)'; g.beginPath(); g.moveTo(130, 1360); g.lineTo(1000, 1360); g.lineTo(1120, 1450); g.lineTo(260, 1460); g.fill(); g.restore();
    const wood = (p, light) => { g.fillStyle = k.ramp(g, 0, 0, W, 0, [[0, k.blend('#e8c890', '#fff0d0', light)], [1, '#a8804a']]); g.fill(p); g.save(); g.clip(p); for (let i = 0; i < 70; i++) { const y = r() * H; g.strokeStyle = k.alpha('#7a5428', .25); g.lineWidth = .8 + r(); g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(300, y + (r() - .5) * 14, 700, y + (r() - .5) * 14, W, y + (r() - .5) * 10); g.stroke(); } g.restore(); };
    const quad = (pts) => { const p = new Path2D(); pts.forEach((q, i) => (i ? p.lineTo(...q) : p.moveTo(...q))); p.closePath(); return p; };
    // inside: the far board, and the dark between the lemons
    g.fillStyle = '#3a2410'; g.fill(quad([at(-1.1, FAR + .03), at(1.1, FAR + .03), at(1.1, .99), at(-1.1, .99)]));
    wood(quad([at(-1.1, FAR + .03), at(1.1, FAR + .03), at(1.1, FAR + .01), at(-1.1, FAR + .01)]), .1);
    // the lemons, far rows first
    for (let j = 0; j < N; j++) {
      const d = FAR - (j + .5) / N * (FAR - 1), row = N - 1 - j;                   // row 0 is the front one
      for (let i = 0; i < N; i++) { const X = -1 + (i + .5) / N * 2 + (r() - .5) * .03, [x, y] = at(X, d), n = row * N + i; lemon(g, k, x, y + (r() - .5) * 3, 37 / d, (r() - .5) * .9, n < bareCount, 50 + n); }
    }
    // the side boards' top edges and the front board's
    wood(quad([at(-1.1, FAR + .03), at(-1.0, FAR + .03), at(-1.0, .99), at(-1.1, .99)]), .5);
    wood(quad([at(1.0, FAR + .03), at(1.1, FAR + .03), at(1.1, .99), at(1.0, .99)]), .1);
    wood(quad([at(-1.1, 1.0), at(1.1, 1.0), at(1.1, .982), at(-1.1, .982)]), .6);
    // the front: two boards, the seam between them, nail heads
    const [fx0, fy0] = at(-1.1, .982), [fx1] = at(1.1, .982);
    wood(quad([[fx0, fy0], [fx1, fy0], [fx1, 1350], [fx0, 1350]]), .35);
    g.fillStyle = k.alpha('#2a1808', .6); g.fillRect(fx0, 1112, fx1 - fx0, 4);
    for (const [x, y] of [[fx0 + 16, fy0 + 20], [fx1 - 16, fy0 + 20], [fx0 + 16, 1330], [fx1 - 16, 1330], [fx0 + 16, 1100], [fx1 - 16, 1100]]) { g.fillStyle = '#4a4440'; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); g.fillStyle = '#9a948c'; g.beginPath(); g.arc(x - 1, y - 1, 1.6, 0, 7); g.fill(); }
    g.fillStyle = k.ramp(g, fx0, 0, fx0 + 40, 0, [[0, 'rgba(255,240,200,.35)'], [1, 'rgba(255,240,200,0)']]); g.fillRect(fx0, fy0, 40, 1350 - fy0);
  }, 1);
}

/* The label: a lithograph, before its words are printed on it. */
function label(k) {
  const [, , w, h] = LABEL;
  return k.canvas(w, h, (g) => {
    const r = k.rng(8), cx = w * .62, cy = h * .66;
    g.fillStyle = k.ramp(g, 0, 0, 0, h, [[0, '#06205e'], [.7, '#0d3a96'], [1, '#1a4ab0']]); g.fillRect(0, 0, w, h);
    for (let i = 0; i < 28; i++) { const a0 = Math.PI + i / 28 * Math.PI, a1 = a0 + Math.PI / 56; g.fillStyle = i % 2 ? k.alpha('#ffb21a', .9) : k.alpha('#ffd256', .55); g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, 900, a0, a1); g.fill(); }
    g.fillStyle = k.ramp(g, 0, 0, 0, h, [[0, 'rgba(6,32,94,.85)'], [.45, 'rgba(6,32,94,.15)'], [1, 'rgba(6,32,94,0)']]); g.fillRect(0, 0, w, h);
    g.fillStyle = k.ball(g, cx, cy, 90, [[0, '#fff2b0'], [.6, '#ffc21a'], [1, '#ffa300']]); g.beginPath(); g.arc(cx, cy, 90, Math.PI, 0); g.fill();
    const range = (base, amp, span, seed, c, snow) => {
      const tri = (x) => { const u = x / span + seed, f = u - Math.floor(u), top = .45 + .55 * Math.abs(Math.sin(Math.floor(u) * 12.99 + seed)); return (1 - Math.abs(f * 2 - 1)) * top; };
      const p = new Path2D(); p.moveTo(0, h); for (let x = 0; x <= w; x += 3) p.lineTo(x, base - amp * tri(x)); p.lineTo(w, h); p.closePath(); g.fillStyle = c; g.fill(p);
      if (snow) { g.save(); g.clip(p); g.fillStyle = '#eef2ff'; g.beginPath(); g.moveTo(0, 0); for (let x = 0; x <= w; x += 3) g.lineTo(x, base - amp * tri(x) * .78 + 4 * Math.sin(x * .3)); g.lineTo(w, 0); g.fill(); g.restore(); }
      g.save(); g.clip(p); g.fillStyle = 'rgba(0,10,40,.28)'; for (let x = 0; x < w; x += 3) { const f = (x / span + seed) % 1; if (f > .5) g.fillRect(x, base - amp * tri(x), 3, amp + 10); } g.restore();   // the shaded faces
    };
    range(h * .64, 90, 120, 2.3, '#3d63c4', true); range(h * .72, 52, 80, 6.1, '#1d3f94', false);
    // the groves, rows of round trees running to the mountains
    for (let row = 0; row < 6; row++) { const y = h * .72 + row * row * 1.6 + row * 5, s = 4 + row * 2.2; for (let x = -20 + (row % 2) * s; x < w + 20; x += s * 2.4) { g.fillStyle = '#0a2a5a'; g.beginPath(); g.arc(x, y, s, 0, 7); g.fill(); g.fillStyle = '#1e4a8a'; g.beginPath(); g.arc(x - s * .3, y - s * .3, s * .5, 0, 7); g.fill(); if (r() < .6) { g.fillStyle = '#ffc21a'; g.beginPath(); g.arc(x + (r() - .5) * s, y + (r() - .5) * s * .6, Math.max(1.2, s * .16), 0, 7); g.fill(); } } }
    // the printed frame
    g.strokeStyle = '#f4e6c4'; g.lineWidth = 10; g.strokeRect(12, 12, w - 24, h - 24); g.strokeStyle = '#ffa300'; g.lineWidth = 3; g.strokeRect(24, 24, w - 48, h - 48);
    // age: rubbed edges, a scuff, the wood's grain coming through
    k.stipple(g, k.rng(3), 60000, (x, y) => [Math.max(0, .55 - Math.min(x, y, w - x, h - y) / 50), '#e8d8b0', .35]);
    k.stipple(g, k.rng(4), 30000, () => [.6, '#000000', .06]);
  }, 2);
}

export function setup(k) { const odds = k.stat('rams_playoff_odds'); return { odds, crate: crate(k, odds.value), label: label(k) }; }

const ROOM = `
vec3 wall(vec2 p){ float b=fract(p.x/96.); vec3 c=mix(vec3(.05,.16,.40),vec3(.08,.22,.50),n(vec2(p.x*.01,p.y*.002))); c*=.82+.18*smoothstep(0.,.03,b)*smoothstep(1.,.96,b); c*=.9+.12*fb(p*vec2(.02,.003)); return c; }
vec4 pixel(vec2 p){
  vec3 c=over(wall(p),at(room,p)); c=over(c,at(type,p));
  float shaft=smoothstep(-60.,60.,p.y*.55-p.x+200.)*smoothstep(-60.,60.,-(p.y*.55-p.x-380.));       /* the sun through the window, falling right and down */
  float u=p.y*.55-p.x+200.; shaft*=1.-.4*smoothstep(26.,6.,abs(u-290.))-.4*smoothstep(26.,6.,abs(mod(p.y+p.x*.35,420.)-210.));   /* the window's bars */
  c*=.62+.62*shaft; c+=vec3(1.,.75,.4)*shaft*.06;
  vec2 q=(p+vec2(t*9.,-t*14.))/16., g=floor(q); float m=step(.996,h(g))*shaft*smoothstep(.35,.0,length(fract(q)-.5)); c+=vec3(1.,.9,.7)*m*.35;   /* dust in the light */
  return vec4(c,1.); }`;

export function draw(k, t, s) {
  const { odds } = s, room = k.layer('room'), type = k.layer('type');
  room.drawImage(s.crate, 0, 0, W, H);
  const [lx, ly, lw, lh] = LABEL;
  room.drawImage(s.label, lx, ly, lw, lh);
  // the seal: a gold medallion with a scalloped edge, printed on the label
  const sx = lx + 150, sy = ly + 300, R = 128;
  type.save(); type.fillStyle = 'rgba(0,10,40,.35)'; type.beginPath(); type.arc(sx + 5, sy + 7, R + 6, 0, 7); type.fill(); type.restore();
  type.fillStyle = '#ffa300'; type.beginPath(); for (let i = 0; i <= 48; i++) { const a = i / 48 * 6.283, q = R + (i % 2 ? 8 : 0); type.lineTo(sx + Math.cos(a) * q, sy + Math.sin(a) * q); } type.fill();
  type.fillStyle = k.ball(type, sx, sy, R, [[0, '#ffe68a'], [.7, '#ffc21a'], [1, '#e89000']], sx - 40, sy - 50); type.beginPath(); type.arc(sx, sy, R - 8, 0, 7); type.fill();
  type.strokeStyle = '#0b2560'; type.lineWidth = 3; type.beginPath(); type.arc(sx, sy, R - 18, 0, 7); type.stroke();
  // the ribbon along the bottom, its ends folded
  const rx0 = lx + 300, rx1 = lx + lw - 50, ry = ly + lh - 92;
  type.fillStyle = '#c8a66a'; for (const [a, b] of [[rx0 - 40, rx0 + 10], [rx1 - 10, rx1 + 40]]) { type.beginPath(); type.moveTo(a, ry + 12); type.lineTo(b, ry + 12); type.lineTo(b, ry + 66); type.lineTo(a, ry + 66); type.lineTo(a + (a < rx0 ? 18 : -18 + (b - a)) , ry + 39); type.fill(); }
  type.fillStyle = '#f4e6c4'; type.fillRect(rx0, ry, rx1 - rx0, 56); type.strokeStyle = '#0b2560'; type.lineWidth = 2; type.strokeRect(rx0 + 6, ry + 6, rx1 - rx0 - 12, 44);

  k.text(type, 'STILL A PLAYOFF SHOT?', 540, 262, { font: 'stencil', size: 58, align: 'center', color: '#f4e6c4', fit: 840, opacity: .82 });
  k.text(type, 'RAMS', 560, ly + 170, { font: 'number', size: k.fill('RAMS', 560), align: 'center', color: '#fff1cc', edge: '#0b2560', edgeWidth: 9 });
  k.text(type, 'B R A N D', 560, ly + 216, { font: 'label', size: 32, align: 'center', color: '#fff1cc', edge: '#0b2560', edgeWidth: 5 });
  k.text(type, k.say('{}%', odds), sx, sy + 32, { font: 'number', size: 84, align: 'center', color: '#0b2560', fit: 196 });
  k.text(type, 'chance to make the playoffs', (rx0 + rx1) / 2, ry + 38, { font: 'label', size: 30, align: 'center', color: '#0b2560', fit: rx1 - rx0 - 30 });
  const view = k.pass(ROOM, { room, type }, { to: 'scene' });
  k.finish([view], { print: .35, paper: .35, grain: .03, vignette: .38, glow: .1, from: .9 });
}
