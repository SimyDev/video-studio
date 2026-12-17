/* Exit 144. A sunset travel poster: the interstate runs straight along the lake toward a low sun on the left, and over it hangs
   the green sign for his exit. The pick is the exit number; the long road behind is the wait. Flat bands of colour, printed in dots.
   Room for the camera: down the road under the sign, along the lake, into the city on the horizon. */
const W = 1080, H = 1920, HZ = 1060, VX = 540;                       // the horizon, and where the road meets it
const SUN = [250, 1032, 160];
const along = (X, Z) => [VX + X / Z, HZ + (H - HZ) / Z];                 // a point on the ground, X across the road, Z how far away

const SKY = ['#f8ead0', '#f7ddb2', '#f6cd98', '#f4b87f', '#f09c6a', '#ea7d58', '#e2644c'];

/* Everything that stays: sky, sun, lake, the far city, the land, the road and its lines. */
const scene = (k) => k.canvas(W, H, (g) => {
  const r = k.rng(11);
  // the sky in flat bands, narrower toward the horizon
  let y = 0; for (let i = 0; i < SKY.length; i++) { const hgt = (HZ - 0) * [.3, .2, .15, .12, .1, .08, .05][i]; g.fillStyle = SKY[i]; g.fillRect(0, y, W, hgt + 2); y += hgt; }
  // the sun, with the bands of the sky cut through its lower half
  const [sx, sy, sr] = SUN;
  g.save(); g.filter = 'blur(40px)'; g.fillStyle = k.alpha('#fff3c8', .55); g.beginPath(); g.arc(sx, sy, sr * 1.7, 0, 7); g.fill(); g.restore();
  g.save(); g.beginPath(); g.arc(sx, sy, sr, 0, 7); g.clip();
  g.fillStyle = k.ramp(g, 0, sy - sr, 0, sy, [[0, '#fff6d8'], [1, '#ffd77a']]); g.fillRect(sx - sr, sy - sr, sr * 2, sr * 2);
  for (let i = 0; i < 6; i++) { const yy = sy - sr * .42 + i * i * 7 + i * 14; g.fillStyle = SKY[6 - Math.min(i, 3)]; g.fillRect(sx - sr, yy, sr * 2, 3 + i * 2.2); }
  g.restore();
  // long flat clouds, lit from below by the sun
  for (const [cx, cy, w] of [[150, 690, 420], [620, 760, 520], [880, 640, 300], [380, 900, 360], [760, 930, 260]]) {
    g.fillStyle = '#f9e0bc'; g.beginPath(); g.roundRect(cx - w / 2, cy, w, 14, 7); g.fill();
    g.fillStyle = '#f3b090'; g.beginPath(); g.roundRect(cx - w / 2 + 30, cy + 10, w - 60, 8, 4); g.fill();
  }
  // the city far away on the right, blue in the haze
  let x = 630; const bx = r;
  while (x < 1060) { const w = 18 + bx() * 30, hgt = 20 + bx() * 60 + (x > 760 && x < 880 ? 70 + bx() * 60 : 0); g.fillStyle = '#9c86a8'; g.fillRect(x, HZ - hgt, w, hgt + 2); g.fillStyle = '#b79cb0'; g.fillRect(x, HZ - hgt, 4, hgt); x += w + 2 + bx() * 6; }
  g.fillStyle = '#9c86a8'; g.fillRect(812, HZ - 200, 22, 200); g.beginPath(); g.moveTo(812, HZ - 200); g.lineTo(823, HZ - 236); g.lineTo(834, HZ - 200); g.fill();
  // the lake on the left, out to the horizon
  g.fillStyle = k.ramp(g, 0, HZ, 0, 1500, [[0, '#8a8ab8'], [.4, '#5e6ea4'], [1, '#33456f']]); g.fillRect(0, HZ, W, H - HZ);
  for (let i = 0; i < 90; i++) { const yy = HZ + 4 + Math.pow(r(), 1.6) * 420, w = 20 + r() * 120 * (1 + (yy - HZ) / 200); g.fillStyle = k.alpha('#b7bde0', .35); g.fillRect(r() * 600 - 60, yy, w, 2 + (yy - HZ) / 140); }
  // the land on the right of the road: ochre fields, a dark embankment near
  g.fillStyle = k.ramp(g, 0, HZ, 0, H, [[0, '#c89a62'], [.3, '#a77a44'], [1, '#5a3e28']]);
  g.beginPath(); g.moveTo(...along(1500, 60)); g.lineTo(W, HZ - 2); g.lineTo(W, H); g.lineTo(...along(1500, 1)); g.fill();
  for (let i = 1; i < 30; i++) { const z = 1 + i * i * .12; const [, yy] = along(0, z); g.fillStyle = k.alpha(i % 2 ? '#d6a86c' : '#8a6038', .45); g.fillRect(along(1500, z)[0], yy, W, Math.max(1, 18 / z)); }
  // the bank between the road and the lake
  g.fillStyle = k.ramp(g, 0, HZ, 0, H, [[0, '#b0905e'], [1, '#6a4a2a']]);
  g.beginPath(); g.moveTo(...along(-1500, 60)); g.lineTo(...along(-2400, 60)); g.lineTo(...along(-2400, 1)); g.lineTo(...along(-1500, 1)); g.fill();
  // the road: asphalt, darker near, a soft warm sheen where the sun hits it
  g.fillStyle = k.ramp(g, 0, HZ, 0, H, [[0, '#8a7088'], [.25, '#5a4a62'], [1, '#2a2434']]);
  g.beginPath(); g.moveTo(...along(-1300, 200)); g.lineTo(...along(1300, 200)); g.lineTo(...along(1300, 1)); g.lineTo(...along(-1300, 1)); g.fill();
  g.save(); g.filter = 'blur(30px)'; g.fillStyle = k.alpha('#f0a070', .35); g.beginPath(); g.ellipse(420, 1180, 160, 70, -.2, 0, 7); g.fill(); g.restore();
  // the edge lines, solid, and the lane lines, dashed: the long road toward the exit
  const quad = (X0, X1, z0, z1, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(...along(X0, z0)); g.lineTo(...along(X1, z0)); g.lineTo(...along(X1, z1)); g.lineTo(...along(X0, z1)); g.fill(); };
  quad(-1250, -1215, 1, 400, '#f2e4c0'); quad(1215, 1250, 1, 400, '#f2e4c0');
  for (let i = 0; i < 80; i++) { const z0 = 1 + i * .62, z1 = z0 + .3; for (const X of [-450, 450]) quad(X - 18, X + 18, z0, z1, '#f6ecd0'); }
  // the guard rail along the lake side
  for (let i = 0; i < 60; i++) { const z = 1.05 + i * .35, [px, py] = along(-1420, z), hh = 120 / z; g.fillStyle = '#3a2e3a'; g.fillRect(px - 6 / z, py - hh, 12 / z, hh); }
  g.strokeStyle = '#c8b8b0'; g.lineWidth = 2; g.beginPath(); for (let i = 0; i <= 80; i++) { const z = 1.05 + i * .3, [px, py] = along(-1420, z); g.lineTo(px, py - 110 / z); } g.stroke();
  g.lineWidth = 10; g.strokeStyle = '#d8ccc4'; g.beginPath(); for (let i = 0; i <= 10; i++) { const z = 1.05 + i * .1, [px, py] = along(-1420, z); g.lineTo(px, py - 110 / z); } g.stroke();
  // dots in the shade, as in print
  k.stipple(g, k.rng(5), 60000, (x, y) => y > HZ ? [.5 + (y - HZ) / 1700, '#1d1830', .18] : [.25, '#c86a4a', .12]);
}, 1);

/* The gantry and the sign that hangs from it: green panels with a white border, the sun warming their left edges. */
const SIGN = { x0: 180, x1: 900, y0: 560, y1: 830, tx0: 440, ty0: 400 };
const gantry = (k) => k.canvas(W, H, (g) => {
  const { x0, x1, y0, y1, tx0, ty0 } = SIGN;
  // the posts on both shoulders, and their long shadows across the road toward the viewer
  for (const [px, foot] of [[110, 1248], [962, 1248]]) {
    g.fillStyle = k.alpha('#1a1424', .35); g.beginPath(); g.moveTo(px - 8, foot); g.lineTo(px + 14, foot); g.lineTo(px + 260, 1920); g.lineTo(px + 180, 1920); g.fill();
    g.fillStyle = k.ramp(g, px - 14, 0, px + 14, 0, [[0, '#e9b48a'], [.35, '#6a5a6a'], [1, '#3a3040']]); g.fillRect(px - 14, 470, 28, foot - 470);
    g.fillStyle = '#2a2230'; g.fillRect(px - 26, foot - 10, 52, 12);
  }
  // the truss across the road
  g.fillStyle = '#4a3e4c'; g.fillRect(96, 492, 880, 14); g.fillRect(96, 850, 880, 14);
  g.strokeStyle = '#5a4e5c'; g.lineWidth = 6; g.beginPath(); for (let x = 124; x < 900; x += 60) { g.moveTo(x, 506); g.lineTo(x + 60, 850); g.moveTo(x + 60, 506); g.lineTo(x, 850); } g.stroke();
  const panel = (a, b, c, d) => {
    g.save(); g.filter = 'blur(12px)'; g.fillStyle = k.alpha('#1a1020', .45); g.beginPath(); g.roundRect(a + 16, b + 18, c - a, d - b, 18); g.fill(); g.restore();
    g.fillStyle = k.ramp(g, a, b, c, d, [[0, '#3c8a5c'], [.35, '#1f6b45'], [1, '#164f34']]); g.beginPath(); g.roundRect(a, b, c - a, d - b, 18); g.fill();
    g.strokeStyle = '#f4f2ea'; g.lineWidth = 8; g.beginPath(); g.roundRect(a + 12, b + 12, c - a - 24, d - b - 24, 10); g.stroke();
    g.fillStyle = k.alpha('#ffc890', .5); g.fillRect(a, b + 18, 5, d - b - 36);                                  // the sun on its left edge
    for (const [bx, by] of [[a + 30, b + 30], [c - 30, b + 30], [a + 30, d - 30], [c - 30, d - 30]]) { g.fillStyle = '#c8d0c4'; g.beginPath(); g.arc(bx, by, 4, 0, 7); g.fill(); }
  };
  g.save(); g.filter = 'blur(50px)'; g.fillStyle = k.alpha('#fff0b0', .55); g.beginPath(); g.ellipse((tx0 + x1) / 2, ty0 + 80, 300, 110, 0, 0, 7); g.fill(); g.restore();   // the low sun lights the tab
  panel(tx0, ty0, x1, y0 + 6);
  panel(x0, y0, x1, y1);
  // the arrow: up and to the right, off the road
  g.save(); g.translate(808, 720); g.rotate(Math.PI / 4); g.fillStyle = '#f4f2ea';
  g.fillRect(-12, -10, 24, 70); g.beginPath(); g.moveTo(-34, -6); g.lineTo(0, -52); g.lineTo(34, -6); g.fill(); g.restore();
  // the plate under the sign, yellow, on two straps
  g.fillStyle = '#4a3e4c'; g.fillRect(300, 860, 8, 30); g.fillRect(772, 860, 8, 30);
  g.save(); g.filter = 'blur(8px)'; g.fillStyle = k.alpha('#1a1020', .4); g.fillRect(262, 896, 560, 90); g.restore();
  g.fillStyle = k.ramp(g, 250, 0, 830, 0, [[0, '#ffe07a'], [.3, '#f4c430'], [1, '#d9a414']]); g.beginPath(); g.roundRect(250, 884, 580, 90, 10); g.fill();
  g.strokeStyle = '#1d1a20'; g.lineWidth = 5; g.beginPath(); g.roundRect(260, 894, 560, 70, 6); g.stroke();
  k.stipple(g, k.rng(9), 9000, (x, y) => (x > SIGN.x0 && x < SIGN.x1 && y > SIGN.ty0 && y < SIGN.y1) ? [.3 + (x - 180) / 1400, '#0a2a1a', .25] : [0, '#000000', 0]);
}, 1);

/* A car from behind: dark body, red lights. */
function car(g, k, X, z, c) {
  const [x, y] = along(X, z), w = 360 / z, h = 210 / z;
  g.fillStyle = k.alpha('#120e18', .45); g.beginPath(); g.ellipse(x + w * .2, y, w * .7, h * .12, 0, 0, 7); g.fill();
  g.fillStyle = c; g.beginPath(); g.roundRect(x - w / 2, y - h * .62, w, h * .55, h * .08); g.fill();
  g.fillStyle = '#2a2234'; g.beginPath(); g.roundRect(x - w * .38, y - h, w * .76, h * .42, h * .1); g.fill();
  g.fillStyle = '#e8a878'; g.fillRect(x - w * .38, y - h * .96, w * .12, h * .34);                                 // the sun in its side window
  g.fillStyle = '#111'; g.fillRect(x - w * .44, y - h * .1, w * .14, h * .12); g.fillRect(x + w * .3, y - h * .1, w * .14, h * .12);
  for (const s of [-1, 1]) { g.fillStyle = '#ff3a2a'; g.fillRect(x + s * w * .38 - w * .07, y - h * .5, w * .14, h * .1); g.save(); g.filter = 'blur(6px)'; g.fillStyle = k.alpha('#ff5a3a', .5); g.beginPath(); g.arc(x + s * w * .38, y - h * .45, w * .12, 0, 7); g.fill(); g.restore(); }
}

export function setup(k) { return { scene: scene(k), gantry: gantry(k) }; }

export function draw(k, t, s) {
  const pick = k.stat('shedeur_draft_pick');
  const back = k.layer('back'), life = k.layer('life'), front = k.layer('front'), type = k.layer('type');
  back.drawImage(s.scene, 0, 0, W, H);
  // the sun's road on the water, shimmering, only on the lake
  life.save(); life.beginPath(); life.moveTo(0, HZ); life.lineTo(...along(-2400, 200)); life.lineTo(...along(-2400, 1)); life.lineTo(0, H); life.clip();
  for (let i = 0; i < 40; i++) { const r = k.rng(30 + i), yy = HZ + 6 + Math.pow(r(), 1.4) * 360, w = (10 + r() * 50) * (1 + (yy - HZ) / 120) * (.6 + .4 * Math.sin(t * 2.4 + i)); life.fillStyle = k.alpha('#ffe3a0', .75); life.fillRect(SUN[0] - w / 2 + (r() - .5) * (yy - HZ) * .4, yy, w, 2 + (yy - HZ) / 110); }
  life.restore();
  // haze where the land meets the sky
  life.save(); life.filter = 'blur(26px)'; life.fillStyle = k.alpha('#f8c8a0', .5); life.fillRect(-40, HZ - 30, W + 80, 60); life.restore();
  // gulls over the lake
  for (let i = 0; i < 5; i++) { const r = k.rng(50 + i), x = 60 + r() * 320 + t * (14 + r() * 10), y = 700 + r() * 140 + 6 * Math.sin(t * 2 + i), f = Math.sin(t * 7 + i * 2) * 6, sz = 10 + r() * 8; life.strokeStyle = '#3a2e48'; life.lineWidth = 3; life.beginPath(); life.moveTo(x - sz, y - f); life.quadraticCurveTo(x - sz / 2, y - 6, x, y); life.quadraticCurveTo(x + sz / 2, y - 6, x + sz, y - f); life.stroke(); }
  // traffic, driving away from us toward the exit
  const cars = [[-880, .1, '#c8402a'], [0, .45, '#2c5a8a'], [880, .7, '#e8d6b0'], [-880, .82, '#3a3a48'], [0, .05, '#7a2a3a']];
  const order = cars.map(([X, p, c]) => [X, 2.6 + Math.pow((p + t * .035) % 1, 1.4) * 16, c]).sort((a, b) => b[1] - a[1]);
  for (const [X, z, c] of order) car(life, k, X, z, c);
  front.drawImage(s.gantry, 0, 0, W, H);
  // tall grass right in front of us, dark, swaying at the edges of the frame
  for (let i = 0; i < 70; i++) {
    const r = k.rng(90 + i), left = i < 40, x = left ? r() * 260 - 40 : 860 + r() * 260, base = 1940, hgt = 140 + r() * 260 * (left ? 1 : .7), lean = (left ? -1 : 1) * (10 + r() * 40) + 10 * Math.sin(t * 1.3 + i);
    front.fillStyle = r() < .3 ? '#3a2430' : '#1c1420'; front.beginPath(); front.moveTo(x - 7, base); front.quadraticCurveTo(x + lean * .3, base - hgt * .6, x + lean, base - hgt); front.quadraticCurveTo(x + lean * .3 + 3, base - hgt * .6, x + 7, base); front.fill();
    if (r() < .4) { front.strokeStyle = k.alpha('#f0a070', .7); front.lineWidth = 2; front.beginPath(); front.moveTo(x - 5, base - hgt * .3); front.quadraticCurveTo(x + lean * .3 - 2, base - hgt * .6, x + lean - 1, base - hgt + 2); front.stroke(); }
  }
  // the headline in the sky, and what is on the sign
  const sway = 3 * Math.sin(t * .8);
  k.text(type, 'SHEDEUR', 510, 330 + sway, { font: 'number', size: 230, color: '#1d2440', align: 'center', fit: 840, track: .02 });
  k.text(type, k.say('EXIT {}', pick), (SIGN.tx0 + SIGN.x1) / 2, 526, { font: 'label', size: 140, color: '#fff6dc', align: 'center', track: .03, fit: 400, edge: '#0e3a24', edgeWidth: 3 });
  k.text(type, 'THE NEXT', 222, 654, { font: 'label', size: 96, color: '#f4f2ea', align: 'left', track: .03 });
  k.text(type, 'PURDY?', 222, 770, { font: 'label', size: 112, color: '#f4f2ea', align: 'left', track: .03 });
  k.text(type, pick.label, 540, 941, { font: 'label', size: 40, color: '#1d1a20', align: 'center', track: .06, fit: 520 });
  k.finish(['back', 'life', 'front', 'type'], { print: .45, paper: .5, grain: .03, vignette: .14, glow: .12, from: .86 });
}
