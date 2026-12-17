/* Cheese still life. Cheeseheads, painted like a Dutch old master: a long stone ledge under a window, with a wheel of cheese for every
   team in the race. A wheel is cut into as many wedges as games played: a wedge still there is a win, a wedge cut away is a loss,
   its place on the board left empty. Seattle's black-waxed wheel has a wedge more than Green Bay's cheddar, and that missing wedge
   is outlined in gold leaf. The numbers are written on cartellini, the paper notes old masters pinned to the front of the ledge.
   The camera walks the ledge: Green Bay, Seattle and the Rams on the left, then the four games still to play on small wheels on
   the right, and back. Every wedge count comes from data/stats.json. */
const BACK = 690, EDGE = 1135, WW = 4300, Y0 = -700, RH = 3300;
const GB = { x: 390, y: 974, rx: 330, ry: 122, H: 140 }, SEA = { x: 800, y: 838, rx: 228, ry: 84, H: 100 }, LAR = { x: 1420, y: 958, rx: 290, ry: 108, H: 124 };
const SM = { rx: 165, ry: 60, H: 68, y: 962 }, SX = [2500, 2880, 3260, 3640];
const GAMES = [['mia', 'MIAMI', 'vs'], ['chi', 'CHICAGO', 'at'], ['hou', 'HOUSTON', 'vs'], ['det', 'DETROIT', 'vs']];
const PAL = {
  gb: { rind: '#e0a048', rindDark: '#4a2808', paste: '#f4aa36', pasteDark: '#8a4a0c' },
  sea: { rind: '#4e5c6c', rindDark: '#0a0d12', paste: '#f2e4b8', pasteDark: '#8a7a54' },
  lar: { rind: '#4a6cb0', rindDark: '#0c1a3a', paste: '#f4e2a8', pasteDark: '#8a7a4c' },
  mia: { rind: '#3a9a9a', rindDark: '#0a2a2a', paste: '#f6dcb0', pasteDark: '#8a6a4a' },
  chi: { rind: '#c8601e', rindDark: '#3a1808', paste: '#f4d8a0', pasteDark: '#8a5a2a' },
  hou: { rind: '#a8343a', rindDark: '#2a0a0c', paste: '#f2dcaa', pasteDark: '#8a6a44' },
  det: { rind: '#5a9ac8', rindDark: '#0c2238', paste: '#f4e4b8', pasteDark: '#8a7a56' },
};
const GOLD = '#f6cc6a', CREAM = '#d8bf90', INKB = '#3a2412';
const VIEW = [54, 150, 966, 1360];                                  // where words may stand: the safe area, above the source line

/* A wheel of cheese, painted once: the board under it, the empty places of the wedges that are gone, the rind, the cut faces, and the
   wedges that are left, each with a knife's score line, so they can be counted. `future` slots are empty too, but not lost yet.
   Light from the upper left. */
function wheel(k, seed, { rx, ry, H, wins, losses, future = 0, A = null, rind, rindDark, paste, pasteDark, dots = 110000 }) {
  const r = k.rng(seed), gone = losses + future, n = wins + gone, step = Math.PI * 2 / n, W = rx * 2 + 160, HH = ry * 2 + H + 140, cx = W / 2, cy = ry + H + 60;
  const gap1 = A ?? (Math.PI / 2 + .45 + gone * step / 2), gap0 = gap1 - gone * step;           // the wedges that are gone face us, a little to the right
  const P = (a, rr, h) => [cx + Math.cos(a) * rx * rr, cy + Math.sin(a) * ry * rr - h];
  const c = k.canvas(W, HH, (g) => {
    g.save(); g.filter = k.blur(14); g.fillStyle = k.alpha('#000000', .7); g.beginPath(); g.ellipse(cx + 60, cy + 26, rx * 1.15, ry * 1.1 + 8, 0, 0, 7); g.fill(); g.restore();
    g.fillStyle = '#2a170b'; g.beginPath(); g.ellipse(cx, cy + 18, rx * 1.13, ry * 1.13, 0, 0, 7); g.fill();
    g.fillStyle = k.ramp(g, cx - rx, 0, cx + rx, 0, [[0, '#b07a42'], [.5, '#6e4520'], [1, '#341e0e']]); g.beginPath(); g.ellipse(cx, cy + 5, rx * 1.13, ry * 1.13, 0, 0, 7); g.fill();
    g.strokeStyle = k.alpha('#2a170b', .4); g.lineWidth = 1.5; for (let i = 0; i < 16; i++) { g.beginPath(); g.ellipse(cx, cy + 5, rx * (1.11 - i * .065), ry * (1.11 - i * .065), 0, 0, 7); g.stroke(); }
    for (let i = 0; i < 26; i++) { const a = r() * 6.3, d = .2 + r() * .8; g.strokeStyle = k.alpha('#2a170b', .5); g.lineWidth = 1; g.beginPath(); g.moveTo(cx + Math.cos(a) * rx * d, cy + 5 + Math.sin(a) * ry * d); g.lineTo(cx + Math.cos(a) * rx * d + 30 * (r() - .5), cy + 5 + Math.sin(a) * ry * d + 6 * (r() - .5)); g.stroke(); }
    // where the lost wedges stood: their outline scored into the board, and crumbs
    for (let i = 0; i < losses; i++) {
      const a = gap0 + (future + i) * step, b = a + step; g.strokeStyle = k.alpha('#2a170b', .6); g.lineWidth = 2; g.setLineDash([6, 6]);
      g.beginPath(); g.moveTo(...P(a, 0, 0)); g.lineTo(...P(a, 1, 0)); for (let q = 0; q <= 1.001; q += .1) g.lineTo(...P(a + step * q, 1, 0)); g.lineTo(...P(b, 0, 0)); g.stroke(); g.setLineDash([]);
      for (let j = 0; j < 12; j++) { const [x, y] = P(a + r() * step, .3 + r() * .75, 0); g.fillStyle = k.alpha(paste, .85); g.beginPath(); g.ellipse(x, y, 2 + r() * 4, 1.5 + r() * 2.5, r() * 3, 0, 7); g.fill(); g.fillStyle = k.alpha('#000000', .35); g.beginPath(); g.ellipse(x + 2, y + 2, 2 + r() * 3, 1, 0, 0, 7); g.fill(); }
    }
    const band = (a0, a1) => { for (let a = a0; a < a1 - 1e-6; a += .015) { const b = Math.min(a + .017, a1); if (Math.sin(a + .008) <= 0) continue;
      const lit = k.sat(.12 + .88 * (1 - (Math.cos(a) + 1) / 2) ** 1.5), seg = Math.floor((a - gap1 + 20 * Math.PI) / step) % 2; g.fillStyle = k.blend(rindDark, rind, lit * (seg ? .93 : 1));
      g.beginPath(); g.moveTo(...P(a, 1, H)); g.lineTo(...P(b, 1, H)); g.lineTo(...P(b, 1, 0)); g.lineTo(...P(a, 1, 0)); g.fill(); } };
    const face = (a, lit) => { const q = [P(a, 0, H), P(a, 1, H), P(a, 1, 0), P(a, 0, 0)];
      g.fillStyle = k.ramp(g, ...q[0], ...q[2], lit ? [[0, k.blend(paste, '#fff6dc', .4)], [1, paste]] : [[0, pasteDark], [1, k.blend(pasteDark, '#000000', .4)]]);
      g.beginPath(); q.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.fill();
      g.fillStyle = k.alpha(rindDark, .95); g.beginPath(); g.moveTo(...P(a, .94, H)); g.lineTo(...P(a, 1, H)); g.lineTo(...P(a, 1, 0)); g.lineTo(...P(a, .94, 0)); g.fill();
      for (let j = 0; j < 12; j++) { const u = .15 + r() * .72, v = .15 + r() * .7, [x0, y0] = P(a, u, H * (1 - v)), rr = (2 + r() * 5) * Math.min(1, rx / 250 + .3); g.fillStyle = k.alpha(lit ? '#7a4206' : '#1a0c02', .45); g.beginPath(); g.ellipse(x0, y0, rr, rr * .8, 0, 0, 7); g.fill(); g.fillStyle = k.alpha('#fff8e0', lit ? .5 : .15); g.beginPath(); g.ellipse(x0 + rr * .3, y0 + rr * .3, rr * .5, rr * .3, 0, 0, 7); g.fill(); } };
    face(gap1, false); face(gap0, true);
    band(gap1, gap0 + Math.PI * 2); band(gap1 - Math.PI * 2, gap0);
    const top = () => { g.beginPath(); g.moveTo(...P(0, 0, H)); for (let a = gap1; a <= gap0 + Math.PI * 2 + 1e-6; a += .015) g.lineTo(...P(a, 1, H)); g.closePath(); };
    g.fillStyle = k.ramp(g, cx - rx, cy - ry - H, cx + rx, cy + ry - H, [[0, k.blend(paste, '#fff6dc', .5)], [.55, paste], [1, pasteDark]]); top(); g.fill();
    g.strokeStyle = rindDark; g.lineWidth = 12 * Math.min(1, rx / 250 + .3); g.beginPath(); for (let a = gap1; a <= gap0 + Math.PI * 2 + 1e-6; a += .015) { const p = P(a, .982, H); a === gap1 ? g.moveTo(...p) : g.lineTo(...p); } g.stroke();
    g.strokeStyle = k.alpha(rind, .9); g.lineWidth = 3.5; g.stroke();
    for (let i = 1; i < wins; i++) {
      const a = gap1 + i * step; g.lineCap = 'round';
      g.strokeStyle = k.alpha('#2a1002', .8); g.lineWidth = 4; g.beginPath(); g.moveTo(...P(a, .03, H)); g.lineTo(...P(a, .99, H)); g.stroke();
      g.strokeStyle = k.alpha('#fff3d0', .65); g.lineWidth = 1.5; g.beginPath(); g.moveTo(...P(a + .012, .05, H - 2)); g.lineTo(...P(a + .012, .97, H - 2)); g.stroke();
      if (Math.sin(a) > .05) { g.strokeStyle = k.alpha('#1a0a02', .75); g.lineWidth = 2.5; g.beginPath(); g.moveTo(...P(a, 1, H)); g.lineTo(...P(a, 1, H * .82)); g.stroke(); }
    }
    g.fillStyle = k.ball(g, ...P(Math.PI * 1.2, .45, H), rx * .6, [[0, k.alpha('#fffbe8', .38)], [1, k.alpha('#fffbe8', 0)]]); top(); g.fill();
  }, 1.5);
  k.stipple(c.getContext('2d'), r, dots, (x, y) => [.06 + .35 * k.sat((x - cx) / rx * .5 + .3), '#1a0c02', .3]);
  c.cx = cx; c.cy = cy; c.P = P; c.step = step; c.gap0 = gap0; c.future = future; return c;
}

/* The room: a dark wall lit from the window, a velvet drape, the stone ledge and its front face, a glass of beer, grapes, a knife.
   Painted wide, as the camera walks the ledge. */
const room = (k) => k.canvas(WW, RH, (g) => {
  const r = k.rng(5); g.translate(0, -Y0);
  g.fillStyle = '#0d0905'; g.fillRect(0, Y0, WW, BACK + 20 - Y0);
  for (const [x, y, R, a] of [[120, 200, 1300, 1], [1400, 260, 1000, .55], [2650, 240, 1100, .6], [3800, 260, 1000, .5]]) { g.fillStyle = k.ball(g, x, y, R, [[0, k.alpha('#5e4e30', a)], [.25, k.alpha('#2e2416', a * .9)], [.6, k.alpha('#120d08', a * .5)], [1, k.alpha('#050403', 0)]], x, y); g.fillRect(0, Y0, WW, BACK + 20 - Y0); }
  g.filter = 'blur(7px)';
  for (let i = 0; i < 1400; i++) { const x = r() * WW, y = Y0 + r() * (BACK - Y0), lit = k.sat(1 - Math.hypot(x % 1250 - 120, y - 200) / 900); g.fillStyle = k.alpha(r() < .5 ? '#8a7046' : '#050403', .05 + .07 * lit); g.beginPath(); g.ellipse(x, y, 40 + r() * 100, 14 + r() * 34, -.6 + r() * .4, 0, 7); g.fill(); }
  g.filter = 'none';
  const drape = new Path2D(); drape.moveTo(760, -10); drape.bezierCurveTo(745, 180, 800, 380, 950, 560); drape.quadraticCurveTo(1010, 610, 1090, 590); drape.lineTo(1090, -10); drape.lineTo(1090, Y0); drape.lineTo(760, Y0); drape.closePath();
  g.save(); g.clip(drape); g.fillStyle = '#2a0806'; g.fillRect(740, Y0, 360, 640 - Y0);
  for (let i = 0; i < 9; i++) { const x0 = 748 + i * 38, w = 34 + r() * 14, bend = (y) => x0 + (Math.max(0, y) / 600) ** 1.6 * (180 - i * 12);
    g.fillStyle = k.ramp(g, x0, 0, x0 + w, 0, [[0, '#1e0504'], [.35, '#6a150e'], [.55, i < 3 ? '#b8361f' : '#82200f'], [.8, '#4a0e08'], [1, '#1e0504']]);
    g.beginPath(); g.moveTo(x0, Y0); for (let y = Y0; y <= 640; y += 20) g.lineTo(bend(y), y); for (let y = 640; y >= Y0; y -= 20) g.lineTo(bend(y) + w, y); g.closePath(); g.fill(); }
  g.fillStyle = k.ramp(g, 760, 0, 1080, 0, [[0, k.alpha('#000000', 0)], [1, k.alpha('#000000', .55)]]); g.fillRect(740, Y0, 360, 640 - Y0); g.restore();
  g.strokeStyle = k.alpha('#e0a050', .5); g.lineWidth = 3; g.beginPath(); g.moveTo(760, Y0); g.lineTo(760, -10); g.bezierCurveTo(745, 180, 800, 380, 950, 560); g.stroke();
  // the ledge: grey-brown stone, its top receding, its front edge lit, its front face in shade
  g.fillStyle = k.ramp(g, 0, BACK, 0, EDGE, [[0, '#1e1810'], [.5, '#3a2e20'], [1, '#4a3a28']]); g.fillRect(0, BACK, WW, EDGE - BACK);
  for (let i = 0; i < 150; i++) { const y = BACK + r() * (EDGE - BACK); g.strokeStyle = k.alpha(r() < .5 ? '#6a5640' : '#120c08', .22); g.lineWidth = 1 + r() * 2; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(900, y + r() * 8 - 4, 2800, y + r() * 8 - 4, WW, y + r() * 6 - 3); g.stroke(); }
  for (const x of [220, 1420, 2650, 3750]) { g.fillStyle = k.ball(g, x, BACK + 200, 560, [[0, k.alpha('#e0b070', x < 400 ? .3 : .16)], [1, k.alpha('#e0b070', 0)]], x, BACK + 200); g.fillRect(x - 600, BACK, 1200, EDGE - BACK); }
  g.fillStyle = '#b08a5a'; g.fillRect(0, EDGE, WW, 4); g.fillStyle = k.ramp(g, 0, EDGE + 4, 1080, EDGE + 4, [[0, '#3a2c1e'], [1, '#140e09']]); g.fillRect(0, EDGE + 4, WW, 2600 - EDGE);
  g.fillStyle = k.ramp(g, 0, EDGE + 4, 0, EDGE + 40, [[0, k.alpha('#000000', 0)], [1, k.alpha('#000000', .3)]]); g.fillRect(0, EDGE + 4, WW, 40);
  for (let i = 0; i < 6400; i++) { const x = r() * WW, y = EDGE + 6 + r() * 1000; g.fillStyle = k.alpha(r() < .5 ? '#5a4632' : '#0a0705', .25); g.fillRect(x, y, 1 + r() * 3, 1 + r() * 2); }
  g.fillStyle = k.ramp(g, 0, EDGE + 300, 0, 2000, [[0, k.alpha('#000000', 0)], [1, k.alpha('#000000', .75)]]); g.fillRect(0, EDGE + 300, WW, 2600 - EDGE - 300);
  // a tall glass of beer at the back left, the window caught in it
  g.save(); g.translate(170, BACK + 50);
  const glass = new Path2D(); glass.moveTo(-58, -260); glass.lineTo(58, -260); glass.bezierCurveTo(60, -120, 44, -40, 40, 0); glass.lineTo(46, 70); glass.lineTo(-46, 70); glass.lineTo(-40, 0); glass.bezierCurveTo(-44, -40, -60, -120, -58, -260); glass.closePath();
  g.fillStyle = k.alpha('#000000', .55); g.beginPath(); g.ellipse(60, 72, 90, 14, 0, 0, 7); g.fill();
  g.save(); g.clip(glass);
  g.fillStyle = k.ramp(g, -60, 0, 60, 0, [[0, '#f8c060'], [.3, '#d08a20'], [.75, '#6a3408'], [1, '#2a1004']]); g.fillRect(-70, -200, 140, 280);
  g.fillStyle = k.ramp(g, 0, -270, 0, -195, [[0, '#fffaf0'], [.6, '#efe0c0'], [1, '#c8a878']]); g.fillRect(-70, -275, 140, 80);
  for (let i = 0; i < 40; i++) { g.fillStyle = k.alpha('#fff4d0', .4 + r() * .4); g.beginPath(); g.arc(-40 + r() * 80, -190 + r() * 250, .8 + r() * 1.4, 0, 7); g.fill(); }
  g.fillStyle = k.alpha('#ffffff', .65); g.fillRect(-44, -250, 8, 230); g.fillStyle = k.alpha('#ffffff', .3); g.fillRect(-30, -240, 3, 200);
  g.fillStyle = k.alpha('#fff8e8', .55); g.beginPath(); g.ellipse(-36, -150, 9, 30, 0, 0, 7); g.fill(); g.fillStyle = k.alpha('#ffffff', .9); g.beginPath(); g.ellipse(-38, -156, 3.5, 14, 0, 0, 7); g.fill();
  g.fillStyle = k.ramp(g, -60, 0, 60, 0, [[0, k.alpha('#000000', 0)], [.6, k.alpha('#000000', 0)], [1, k.alpha('#000000', .55)]]); g.fillRect(-70, -280, 140, 360);
  g.restore(); g.strokeStyle = k.alpha('#fff4e0', .35); g.lineWidth = 2; g.stroke(glass); g.restore();
  // grapes, further along the ledge between the Rams and the small wheels
  const gx = 1910, grapes = [[935, 930], [975, 915], [955, 960], [1000, 950], [915, 965], [985, 990], [945, 1000], [1025, 985], [965, 1030]].map(([x, y]) => [x - 935 + gx, y - 25]);
  g.fillStyle = k.alpha('#000000', .5); g.beginPath(); g.ellipse(gx + 55, 1025, 110, 22, 0, 0, 7); g.fill();
  for (const [x, y] of grapes) { g.fillStyle = k.ball(g, x, y, 26, [[0, '#6a4a7a'], [.4, '#2e1838'], [1, '#08040a']]); g.beginPath(); g.arc(x, y, 26, 0, 7); g.fill(); g.fillStyle = k.alpha('#fff0e0', .7); g.beginPath(); g.ellipse(x - 9, y - 10, 5, 3, -.6, 0, 7); g.fill(); }
  g.strokeStyle = '#4a3418'; g.lineWidth = 4; g.beginPath(); g.moveTo(gx + 30, 875); g.bezierCurveTo(gx + 35, 845, gx + 55, 835, gx + 75, 825); g.stroke();
  // the knife, on the ledge in front, its blade catching the window
  g.save(); g.translate(1990, EDGE - 20); g.rotate(-.04);
  g.fillStyle = k.alpha('#000000', .5); g.beginPath(); g.ellipse(170, 18, 200, 9, 0, 0, 7); g.fill();
  g.fillStyle = k.ramp(g, 0, -12, 0, 14, [[0, '#4a2c16'], [.4, '#8a5a30'], [1, '#2a170b']]); g.beginPath(); g.roundRect(0, -12, 120, 24, 11); g.fill();
  g.fillStyle = '#d8c8a0'; for (const x of [30, 80]) { g.beginPath(); g.arc(x, 0, 4, 0, 7); g.fill(); }
  g.fillStyle = k.ramp(g, 0, -10, 0, 12, [[0, '#f4f4ee'], [.4, '#a8acb0'], [1, '#3c4044']]); g.beginPath(); g.moveTo(120, -9); g.lineTo(340, -6); g.quadraticCurveTo(372, -2, 374, 8); g.lineTo(120, 11); g.closePath(); g.fill();
  g.fillStyle = k.alpha('#ffffff', .75); g.fillRect(126, -8, 210, 2); g.restore();
}, .75);

/* A cartellino: a slip of paper pinned to the front of the ledge (or to the wall), its corners curling. */
const slip = (k, w, h, seed) => k.canvas(w, h, (g) => {
  const r = k.rng(seed), sheet = new Path2D(); sheet.moveTo(14, 18); sheet.quadraticCurveTo(w / 2, 4, w - 18, 12); sheet.lineTo(w - 8, h - 30); sheet.quadraticCurveTo(w - 30, h - 8, w - 70, h - 14); sheet.quadraticCurveTo(w / 2, h - 2, 10, h - 18); sheet.closePath();
  g.save(); g.filter = k.blur(10); g.fillStyle = k.alpha('#000000', .7); g.translate(16, 16); g.fill(sheet); g.restore();
  g.save(); g.clip(sheet);
  g.fillStyle = k.ramp(g, 0, 0, w, h, [[0, '#efe0bc'], [.5, '#e0cc9e'], [1, '#b89c6c']]); g.fillRect(0, 0, w, h);
  for (let i = 0; i < w * h / 130; i++) { g.fillStyle = k.alpha(r() < .6 ? '#8a6a3a' : '#fff8e0', .12); g.fillRect(r() * w, r() * h, 1 + r() * 2, 1); }
  g.fillStyle = k.ramp(g, w - 120, 0, w, 0, [[0, k.alpha('#5a3a18', 0)], [1, k.alpha('#5a3a18', .35)]]); g.fillRect(0, 0, w, h);
  g.restore();
  g.fillStyle = k.ramp(g, w - 70, h - 60, w - 10, h - 10, [[0, '#f6ead0'], [1, '#a88a5a']]); g.beginPath(); g.moveTo(w - 8, h - 30); g.quadraticCurveTo(w - 24, h - 54, w - 64, h - 60); g.quadraticCurveTo(w - 50, h - 30, w - 70, h - 14); g.quadraticCurveTo(w - 30, h - 8, w - 8, h - 30); g.fill();
  for (const x of [40, w - 44]) { g.fillStyle = '#2a1e12'; g.beginPath(); g.arc(x, 34, 6, 0, 7); g.fill(); g.fillStyle = k.alpha('#ffffff', .5); g.beginPath(); g.arc(x - 2, 32, 2, 0, 7); g.fill(); }
}, 1.5);

/* A sprig of holly, for the game on Christmas. */
const holly = (k) => k.canvas(150, 100, (g) => {
  const leaf = (x, y, a) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = k.ramp(g, 0, -14, 0, 14, [[0, '#4f8a4a'], [1, '#1d4a24']]); g.beginPath(); g.moveTo(0, 0); for (let i = 0; i <= 6; i++) g.lineTo(i * 10, -14 + (i % 2) * 6 - Math.sin(i / 6 * Math.PI) * 4); for (let i = 6; i >= 0; i--) g.lineTo(i * 10, 14 - (i % 2) * 6 + Math.sin(i / 6 * Math.PI) * 4); g.fill(); g.strokeStyle = k.alpha('#bfe0a0', .6); g.lineWidth = 1; g.beginPath(); g.moveTo(2, 0); g.lineTo(58, 0); g.stroke(); g.restore(); };
  leaf(70, 50, -2.6); leaf(80, 52, -.3); leaf(76, 56, 1.1);
  for (const [x, y] of [[70, 46], [84, 44], [77, 58]]) { g.fillStyle = k.ball(g, x, y, 9, [[0, '#ff8070'], [.5, '#c0201a'], [1, '#600808']]); g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); }
}, 3);

export function setup(k) {
  const gbW = k.stat('gb_wins').value, gbL = k.stat('gb_losses').value, seaW = k.stat('sea_wins').value, seaL = k.stat('sea_losses').value, larW = k.stat('lar_wins').value, larL = k.stat('lar_losses').value;
  const maxW = k.stat('gb_max_wins').value, left = maxW - gbW, rm = room(k); k.stipple(rm.getContext('2d'), k.rng(9), 400000, () => [.2, '#050302', .35]);
  const big = (seed, o, w, l, f = 0, A = null) => wheel(k, seed, { ...o, ...PAL[o.id], wins: w, losses: l, future: f, A });
  const gbO = { id: 'gb', ...GB }, seaO = { id: 'sea', ...SEA }, larO = { id: 'lar', ...LAR };
  const stepX = Math.PI * 2 / (maxW + gbL), anchor = Math.PI / 2 + .45 + (left + gbL) * stepX / 2;       // the same place for every wedge, as wins come in
  const gbX = []; for (let v = gbW; v <= maxW; v++) gbX.push(big(3, gbO, v, gbL, maxW - v, anchor));
  const small = GAMES.map(([id], i) => { const w = k.stat(`${id}_wins`).value, l = k.stat(`${id}_losses`).value; return wheel(k, 20 + i, { ...PAL[id], rx: SM.rx, ry: SM.ry, H: SM.H, wins: w, losses: l, dots: 40000 }); });
  return {
    room: rm, note: slip(k, 860, 212, 8), tag: slip(k, 380, 150, 11), holly: holly(k), left, maxW, gbW, gbL,
    gb: big(3, gbO, gbW, gbL), gbX, sea: [big(4, seaO, seaW, seaL), big(4, seaO, seaW, seaL + 1)], lar: [big(6, larO, larW, larL), big(6, larO, larW, larL + 1)], small,
  };
}

/* Varnish and craquelure: the whole picture as an old painting. */
const PAINT = `
vec4 pixel(vec2 p){
  vec3 c = at(scene, p).rgb;
  vec2 q = p * .016; vec2 w = vec2(fb(q), fb(q + 7.3)) * 2.;
  float cr = abs(n(q * 2.2 + w) - .5); float crack = smoothstep(.02, .0, cr) * (.4 + .6 * n(p * .01));
  c *= 1. - crack * .3; c += crack * .015;
  c = mix(c, c * vec3(1.07, .98, .80), .5);
  float l = dot(c, vec3(.3, .5, .2)); c = mix(vec3(l), c, 1.1);
  c += vec3(1.,.8,.5) * .05 * exp(-length(p - vec2(120., 200.)) / 500.);
  return vec4(c, 1.);
}`;

/* Words in the world, which fade where the frame or the captions would cut them. */
function put(k, g, words, x, y, o = {}) {
  const font = o.font ?? 'label', track = o.track ?? 0; let size = o.size ?? 40, m = k.measure(String(words), { font, size, track });
  if (o.fit && m.width > o.fit) { size *= o.fit / m.width; m = k.measure(String(words), { font, size, track }); }
  const x0 = o.align === 'center' ? -m.width / 2 : o.align === 'right' ? -m.width : 0, T = g.getTransform();
  let lx = 1e9, ly = 1e9, hx = -1e9, hy = -1e9;
  for (const [px, py] of [[x0, -m.up], [x0 + m.width, -m.up], [x0, m.down], [x0 + m.width, m.down]]) {
    const u = x + px, v = y + py, sx = T.a * u + T.c * v + T.e, sy = T.b * u + T.d * v + T.f;
    lx = Math.min(lx, sx); ly = Math.min(ly, sy); hx = Math.max(hx, sx); hy = Math.max(hy, sy);
  }
  const over = Math.max(VIEW[0] - lx, VIEW[1] - ly, hx - VIEW[2], hy - VIEW[3]), keep = 1 - k.sat((over + 8) / 40);
  const { fit, ...rest } = o; return k.text(g, words, x, y, { edge: '#120d08', edgeWidth: 3, ...rest, size, opacity: (o.opacity ?? 1) * keep });
}
function view(g, c) { g.translate(540, 1000); g.scale(c.z, c.z); g.translate(-c.x, -c.y); }

/* The camera: which point of the ledge is in the middle of the frame, and how close. */
function camera(k, t) {
  const { cue } = k, S = (n) => k.start(n), C = (x, y, z) => ({ x, y, z });
  const keys = [
    [0, 0, C(400, 1010, 1.25)],
    [S('record') - .3, 1.0, C(420, 1000, 1.0)],
    [S('spot') - .2, 1.0, C(540, 1000, 1.0)],
    [cue.rams - .5, 1.1, C(1330, 1000, 1.0)],
    [cue.november - .5, 1.0, C(1720, 1090, 1.3)],
    [S('tie') - .3, 1.1, C(900, 960, .62)],
    [cue.path - .3, 1.5, C(3130, 960, .64)],
    [S('mia') - .35, .9, C(2500, 1090, 1.5)],
    [S('chi') - .35, .9, C(2880, 1090, 1.5)],
    [S('hou') - .3, .8, C(3260, 1090, 1.5)],
    [S('det') - .3, .8, C(3640, 1090, 1.5)],
    [S('home') - .3, 1.2, C(3130, 960, .64)],
    [S('step2') - .3, 1.8, C(1110, 940, .72)],
    [S('lose') - .2, .8, C(1110, 960, .9)],
    [S('table') - .3, 1.2, C(400, 1060, 1.2)],
    [S('help') - .3, 1.2, C(900, 960, .62)],
    [S('close') - .3, 1.8, C(3130, 960, .64)],
    [cue.christmas - .5, 1.0, C(2880, 1090, 1.4)],
    [cue.can - .5, 1.4, C(500, 1000, 1.0)],
  ];
  let c = { ...keys[0][2] };
  for (const [a, len, to] of keys.slice(1)) { const q = k.move(t, a, len); if (q > 0) c = { x: k.mix(c.x, to.x, q), y: k.mix(c.y, to.y, q), z: k.mix(c.z, to.z, q) }; }
  const z = c.z * (1 + .01 * Math.sin(t * .27));
  return { x: Math.max(c.x + 12 * Math.sin(t * .23), 540 / z + 6), y: c.y + 6 * Math.cos(t * .31), z };     // never past the left end of the room
}

/* A wedge's place on the board and on the top, outlined in gold leaf. P maps the wheel to the ledge. */
function wedgeOutline(k, g, P, a, b, H, glow, t) {
  const arc = (h) => { const p = []; for (let q = 0; q <= 1.001; q += .1) p.push(P(a + (b - a) * q, 1, h)); return p; };
  g.save(); g.lineJoin = 'round';
  g.beginPath(); g.moveTo(...P(a, 0, H)); arc(H).forEach((p) => g.lineTo(...p)); g.closePath(); g.fillStyle = k.alpha('#f0c060', .16 * glow); g.fill();
  g.beginPath(); arc(H).forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); arc(0).reverse().forEach((p) => g.lineTo(...p)); g.closePath(); g.fillStyle = k.alpha('#f0c060', .1 * glow); g.fill();
  g.strokeStyle = k.alpha(GOLD, glow); g.lineWidth = 4; g.setLineDash([12, 7]); g.lineDashOffset = -t * 16;
  g.beginPath(); g.moveTo(...P(a, 0, H)); arc(H).forEach((p) => g.lineTo(...p)); g.lineTo(...P(b, 0, H));
  g.moveTo(...P(a, 1, H)); g.lineTo(...P(a, 1, 0)); arc(0).forEach((p) => g.lineTo(...p)); g.lineTo(...P(b, 1, H)); g.stroke(); g.restore();
}

export function draw(k, t, s) {
  const { cue } = k, S = (n) => k.start(n), E = (n) => k.end(n), cam = camera(k, t), scene = k.layer('scene'), type = k.layer('type');
  scene.save(); view(scene, cam); type.save(); view(type, cam);
  const seen = (x, half) => Math.abs(x - cam.x) < 540 / cam.z + half, glow = .8 + .2 * Math.sin(t * 2.5);
  scene.drawImage(s.room, 0, Y0, WW, RH);
  const place = (w, x, y, a = 1, bright = 1) => {
    if (a > .003) { scene.save(); scene.globalAlpha = a; if (bright < .999) scene.filter = `brightness(${bright})`; scene.drawImage(w, x - w.cx, y - w.cy, w.w, w.h); scene.restore(); }
    return (an, rr, h) => { const [px, py] = w.P(an, rr, h); return [px - w.cx + x, py - w.cy + y]; };
  };

  /* the wheels. Green Bay's grows wedge by wedge when it wins out. Seattle's and the Rams' lose a wedge */
  const left = s.left, step = (cue.max - cue.runs - .1) / left;
  let level = 0; for (let i = 0; i < left; i++) level += k.ease(t, cue.runs + .1 + i * step - .2, cue.runs + .1 + i * step + .15);
  const fam = k.ease(t, S('table') - .35, S('table') + .05), lo = Math.min(left, Math.floor(level)), fr = lo < left ? level - lo : 0;
  const gbP = (an, rr, h) => { const [px, py] = s.gb.P(an, rr, h); return [px - s.gb.cx + GB.x, py - s.gb.cy + GB.y]; };
  const seaP = (an, rr, h) => { const [px, py] = s.sea[0].P(an, rr, h); return [px - s.sea[0].cx + SEA.x, py - s.sea[0].cy + SEA.y]; };
  const larP = (an, rr, h) => { const [px, py] = s.lar[0].P(an, rr, h); return [px - s.lar[0].cx + LAR.x, py - s.lar[0].cy + LAR.y]; };
  if (seen(SEA.x, 300)) { const q = k.ease(t, cue.sealoss - .2, cue.sealoss + .15); place(s.sea[0], SEA.x, SEA.y, 1 - q); place(s.sea[1], SEA.x, SEA.y, q); }
  if (seen(GB.x, 400)) {
    place(s.gb, GB.x, GB.y, 1 - fam);
    if (fam > 0) { place(s.gbX[lo], GB.x, GB.y, fam * (1 - fr)); if (fr > 0) place(s.gbX[lo + 1], GB.x, GB.y, fam * fr); }
  }
  if (seen(LAR.x, 350)) { const q = k.ease(t, cue.ramloss - .2, cue.ramloss + .15); place(s.lar[0], LAR.x, LAR.y, 1 - q); place(s.lar[1], LAR.x, LAR.y, q); }
  const lit = [];                                                         // how much each small wheel is in the light: it comes up when it is named
  const names = [cue.miami, cue.bears, cue.houston, cue.detroit], records = [cue.mia112, cue.chi112, cue.hou58, cue.det103];
  const all = k.ease(t, S('home') - .2, S('home') + .3);
  GAMES.forEach((_, i) => { lit.push(Math.max(all, .4 + .6 * k.out(t, names[i] - .2, .5))); if (seen(SX[i], 250)) place(s.small[i], SX[i], SM.y, 1, lit[i]); });

  // a fly, resting on Seattle's rind, its wings catching the light now and then
  const [fx, fy] = seaP(-Math.PI * .62, .7, SEA.H), buzz = Math.sin(t * 40) > .7 ? 1 : 0;
  scene.fillStyle = '#0a0806'; scene.beginPath(); scene.ellipse(fx, fy, 7, 4.5, .3, 0, 7); scene.fill(); scene.beginPath(); scene.arc(fx - 7, fy - 2, 3.5, 0, 7); scene.fill();
  scene.fillStyle = k.alpha('#d8e0e8', .45 + .2 * buzz); scene.beginPath(); scene.ellipse(fx + 3, fy - 5, 7, 3, -.5 - buzz * .3, 0, 7); scene.fill(); scene.beginPath(); scene.ellipse(fx + 5, fy - 1, 7, 3, .3, 0, 7); scene.fill();
  // warm light on the three wheels at home
  if (all > 0) for (const i of [0, 2, 3]) { scene.save(); scene.globalCompositeOperation = 'lighter'; scene.fillStyle = k.ball(scene, SX[i], SM.y - 30, 230, [[0, k.alpha('#ffb860', .3 * all * glow)], [1, k.alpha('#ffb860', 0)]], SX[i], SM.y - 30); scene.fillRect(SX[i] - 420, SM.y - 450, 840, 780); scene.restore(); }
  // holly on the Bears' wheel, for Christmas
  if (t >= cue.xmas - .2) { const p = k.pop(t, cue.xmas - .2, .5), [hx, hy] = [SX[1] + 70, SM.y - SM.H - 26]; scene.save(); scene.translate(hx, hy); scene.scale(p * .8, p * .8); scene.drawImage(s.holly, -75, -50, 150, 100); scene.restore(); }

  /* the cartellini on the front of the ledge */
  const pin = (img, x, y, w, h, rot = -.012) => { scene.save(); scene.translate(x, y); scene.rotate(rot); scene.drawImage(img, 0, 0, w, h); scene.restore(); };
  pin(s.note, 110, EDGE + 12, 860, 212); pin(s.note, 1150, EDGE + 12, 860, 212, .01);
  GAMES.forEach((_, i) => { if (seen(SX[i], 260)) pin(s.tag, SX[i] - 190, EDGE + 16, 380, 150, -.01 + i * .007); });
  const slipGone = 1 - k.leave(t, S('table') - .4, .3), slipUp = [k.pop(t, cue.seahawks - .1, .5) * slipGone, k.pop(t, cue.twice - .1, .5) * slipGone];
  if (cam.x < 1900) [[860, 520, 0], [1360, 520, 1]].forEach(([x, y, i]) => { if (slipUp[i] > 0) { scene.save(); scene.translate(x, y); scene.scale(slipUp[i], slipUp[i]); scene.rotate(i ? .02 : -.02); scene.drawImage(s.tag, -150, -58, 300, 118); scene.restore(); } });

  /* the numbers, in brown ink on the first two notes */
  // a number is only written while its shot is on, so the source line under the shot stays short while the camera passes other notes
  const win = (...spans) => Math.max(...spans.map(([a, b]) => k.sat((t - a) / .12) * k.sat((b - t) / .12)));
  const gSea = win([S('spot'), E('tie')]), gSea1 = win([S('record'), E('spot')]), gN1 = win([S('record'), E('tie')], [S('table'), E('table')]), gN2 = win([S('rams'), E('tie')]);
  const gSm = GAMES.map(([id]) => win([S(id), E(id)])), gGames = win([S('step1'), E('step1')], [cue.fourgames, cue.christmas - .5]);
  const rank = k.stat('gb_nfc_rank'), gbS = k.say('{}-{}', k.stat('gb_wins'), k.stat('gb_losses')), seaS = k.say('{}-{}', k.stat('sea_wins'), k.stat('sea_losses')), larS = k.say('{}-{}', k.stat('lar_wins'), k.stat('lar_losses'));
  type.save(); type.translate(110, EDGE + 12); type.rotate(-.012);
  put(k, type, 'Packers', 70, 70, { size: 42, color: INKB, edge: null, opacity: k.out(t, .2, .4) });
  put(k, type, gbS, 62, 178, { font: 'number', size: 108, color: '#7a4a10', edge: null, opacity: k.out(t, cue.rec - .1, .35) * gN1 });
  const toSea = k.ease(t, cue.seattle - .1, cue.seattle + .3);
  put(k, type, 'In the NFC', 470, 70, { size: 42, color: INKB, edge: null, opacity: k.out(t, cue.ninth - .3, .4) * (1 - toSea) * gSea1 });
  put(k, type, k.say('{}th', rank), 462, 178, { font: 'number', size: 108, color: '#2e3a48', edge: null, opacity: k.out(t, cue.ninth - .1, .35) * (1 - toSea) * gSea1 });
  put(k, type, 'Seahawks', 470, 70, { size: 42, color: INKB, edge: null, opacity: toSea * gSea });
  put(k, type, seaS, 462, 178, { font: 'number', size: 108, color: '#2e3a48', edge: null, opacity: toSea * k.out(t, cue.sea85 - .15, .3) * gSea });
  type.fillStyle = k.alpha(INKB, .5); type.fillRect(425, 50, 2, 135);
  type.restore();
  type.save(); type.translate(1150, EDGE + 12); type.rotate(.01);
  put(k, type, 'Rams', 70, 70, { size: 42, color: INKB, edge: null, opacity: k.out(t, cue.rams - .1, .4) });
  put(k, type, larS, 62, 178, { font: 'number', size: 108, color: '#2e3a60', edge: null, opacity: k.out(t, cue.also - .1, .35) * gN2 });
  const q = k.ease(t, cue.beat, cue.score + .05);
  put(k, type, 'November', 470, 70, { size: 42, color: INKB, edge: null, opacity: k.out(t, cue.november - .2, .4) });
  put(k, type, k.say('{}-{}', k.stat('lar_score_vs_gb').show(q), k.stat('gb_score_vs_lar').show(q)), 462, 178, { font: 'number', size: 100, color: '#7a2a1a', edge: null, opacity: k.out(t, cue.november - .1, .35) * gN2 });
  type.fillStyle = k.alpha(INKB, .5); type.fillRect(425, 50, 2, 135);
  type.restore();
  // the four games: a slip under each small wheel
  const homeAt = [cue.lambeau - .25, null, cue.lambeau - .07, cue.lambeau + .11];
  GAMES.forEach(([id, name, where], i) => {
    const on = seen(SX[i], 260); if (!on) return;
    type.save(); type.translate(SX[i] - 190, EDGE + 16); type.rotate(-.01 + i * .007);
    put(k, type, k.say('GAME {}', k.rank(i + 1)), 190, 34, { size: 20, track: .25, align: 'center', color: INKB, edge: null, opacity: k.out(t, cue.step1 + .3 + i * .12, .35) });
    const n = k.out(t, names[i] - .12, .35);
    put(k, type, `${where} ${name}`, 190, 76, { font: 'number', size: 36, fit: 330, align: 'center', color: INKB, edge: null, opacity: n });
    put(k, type, k.say('{}-{}', k.stat(`${id}_wins`), k.stat(`${id}_losses`)), 190, 136, { font: 'number', size: 62, align: 'center', color: '#7a4a10', edge: null, opacity: k.out(t, records[i] - .12, .3) * gSm[i] });
    type.restore();
    put(k, type, id === 'chi' ? 'on the road, on Christmas' : 'at Lambeau Field', SX[i], EDGE + 206, { size: 30, align: 'center', color: id === 'chi' ? '#d98a6a' : GOLD, opacity: id === 'chi' ? k.out(t, cue.xmas - .15, .35) : homeAt[i] === null ? 0 : k.out(t, homeAt[i], .3) });
  });

  /* words on the wall, in gold leaf */
  const wall = (words, x, y, o) => put(k, type, words, x, y, { align: 'center', color: GOLD, ...o });
  const hookA = 1 - k.leave(t, S('record') - .1, .5);
  wall('out of the playoffs right now', 480, 376, { size: 42, color: CREAM, opacity: k.out(t, cue.out - .1, .5) * hookA });
  wall('NOT DEAD', 500, 486, { font: 'number', size: 120, fit: 600, opacity: k.out(t, cue.dead - .1, .4) * hookA });
  wall('not yet.', 510, 586, { size: 64, opacity: k.out(t, cue.notyet - .1, .4) * hookA });
  const rule = k.out(t, cue.green - .1, .5) * (1 - k.leave(t, cue.rams - .6, .4));
  put(k, type, 'A wedge left for every win,', 84, 206, { size: 42, color: CREAM, opacity: rule });
  put(k, type, 'a wedge cut away for every loss', 84, 258, { size: 42, color: '#a89070', opacity: rule });
  wall('defending champs', 800, 585, { size: 42, opacity: k.out(t, cue.champs - .1, .4) * (1 - k.leave(t, cue.rams - .6, .4)) });
  // the wedge Green Bay is missing to match Seattle: its place on the board, outlined in gold leaf
  const gap = s.gb.gap0, st = s.gb.step, miss = k.out(t, cue.dead, .5) * (1 - fam);
  if (miss > 0) {
    wedgeOutline(k, type, gbP, gap, gap + st, GB.H, glow * miss, t);
    const tip = gbP(gap + st, 1, GB.H * .4), a = k.out(t, cue.ahead - .1, .4) * (1 - k.leave(t, cue.rams - .6, .4)) * miss;
    type.save(); type.strokeStyle = k.alpha('#f0c060', a); type.lineWidth = 2; type.beginPath(); type.moveTo(tip[0] + 10, tip[1]); type.lineTo(tip[0] + 50, tip[1] + 22); type.lineTo(tip[0] + 74, tip[1] + 22); type.stroke(); type.restore();
    put(k, type, 'a wedge short', tip[0] + 82, tip[1] + 34, { size: 40, color: GOLD, edgeWidth: 4, opacity: a });
  }
  // the tie, and who comes out on top
  const tieA = 1 - k.leave(t, S('step1') + .1, .4);
  wall('TWO-WAY TIE', 800, 520, { font: 'number', size: 100, fit: 760, opacity: k.out(t, cue.tie - .1, .4) * tieA });
  wall('LA comes out on top', 1250, 640, { size: 64, opacity: k.out(t, cue.la - .1, .4) * tieA });
  wall(k.say('{} head-to-head win', k.stat('lar_gb_h2h_wins')), 1250, 700, { size: 46, color: CREAM, opacity: k.out(t, cue.top - .1, .4) * tieA * win([S('tie'), E('tie')]) });
  // step 1: win out, on the wall above the four games
  wall(k.say('STEP {}', k.rank(1)), 3070, 250, { font: 'number', size: 80, color: CREAM, track: .2, opacity: k.out(t, cue.step1 - .1, .4) });
  wall('WIN OUT', 3070, 440, { font: 'number', size: 230, fit: 980, opacity: k.pop(t, cue.winout - .1, .45) });
  wall(k.say('{} games', k.stat('gb_games_left')), 3070, 530, { size: 92, opacity: k.out(t, cue.four - .1, .4) * gGames });
  const homeText = k.out(t, cue.three - .1, .4) * (1 - k.leave(t, E('home') - .4, .3));
  wall(k.say('{} of {} at Lambeau', k.stat('gb_home_games_left'), k.stat('gb_games_left')), 3070, 640, { font: 'number', size: 110, fit: 1250, opacity: homeText });
  wall('no room for error', 3070, 650, { size: 90, color: '#e8a080', opacity: k.out(t, cue.room - .1, .4) * (1 - k.leave(t, cue.christmas - .6, .4)) });
  wall('Christmas in Chicago', 2880, 690, { size: 52, opacity: k.out(t, cue.christmas - .1, .4) * (1 - k.leave(t, cue.can - .6, .4)) });
  // step 2: get help, with Seattle and the Rams on two slips
  wall(k.say('STEP {}', k.rank(2)), 1110, 250, { font: 'number', size: 46, color: CREAM, track: .2, opacity: k.out(t, cue.steptwo - .1, .4) * (1 - k.leave(t, S('table') - .4, .3)) });
  wall('GET HELP', 1110, 370, { font: 'number', size: 130, fit: 700, opacity: k.pop(t, cue.gethelp - .05, .5) * (1 - k.leave(t, S('table') - .4, .3)) });
  const meet = 1 - k.leave(t, S('table') - .4, .3);
  wall("here's the twist", 1110, 425, { size: 40, color: CREAM, opacity: k.out(t, cue.twist - .1, .3) * (1 - k.ease(t, cue.twice - .35, cue.twice - .1)) });
  wall(k.say('they meet {} times', k.stat('sea_lar_games_left')), 1110, 425, { size: 40, color: CREAM, opacity: k.out(t, cue.twice - .1, .3) * meet });
  [[860, 520, 0], [1360, 520, 1]].forEach(([x, y, i]) => { if (slipUp[i] > 0 && cam.x < 1900) {
    type.save(); type.translate(x, y); type.scale(slipUp[i], slipUp[i]); type.rotate(i ? .02 : -.02);
    put(k, type, k.say('GAME {}', k.rank(i + 1)), 0, -22, { size: 18, track: .25, align: 'center', color: INKB, edge: null });
    put(k, type, 'SEAHAWKS', 0, 8, { font: 'number', size: 30, align: 'center', color: INKB, edge: null });
    put(k, type, 'v RAMS', 0, 42, { font: 'number', size: 30, align: 'center', color: '#2e3a60', edge: null });
    type.restore(); } });
  // somebody has to lose: a gold ring that goes from one wheel to the other
  const lose = k.out(t, cue.somebody, .3) * (1 - k.ease(t, cue.lose + .6, cue.lose + 1.0));
  if (lose > 0) {
    const flip = .5 + .5 * Math.sin((t - cue.somebody) * 7), hit = k.hit(t, cue.lose, 4);
    for (const [x, y, rx, ry, w] of [[SEA.x, SEA.y + 5, SEA.rx * 1.2, SEA.ry * 1.2, 1 - flip], [LAR.x, LAR.y + 5, LAR.rx * 1.18, LAR.ry * 1.18, flip]]) { const a = lose * Math.min(1, (t < cue.lose ? .3 + .7 * w : 1) + hit); type.save(); type.strokeStyle = k.alpha(GOLD, a); type.lineWidth = 5; type.setLineDash([14, 8]); type.lineDashOffset = -t * 20; type.beginPath(); type.ellipse(x, y, rx, ry, 0, 0, 7); type.stroke(); type.restore(); }
  }
  wall('a loss', SEA.x, 585, { size: 44, opacity: k.out(t, cue.sealoss - .1, .4) * (1 - k.leave(t, S('close') - .4, .3)) });
  wall('a loss', LAR.x, 640, { size: 44, opacity: k.out(t, cue.ramloss - .1, .4) * (1 - k.leave(t, S('close') - .4, .3)) });
  // the table: Green Bay's own wheel, wedge by wedge, its next places outlined in gold leaf
  if (fam > 0) {
    const v = lo + (fr > .5 ? 1 : 0), g = s.gbX[Math.min(left, v)], futures = left - lo;
    for (let j = 0; j < futures; j++) wedgeOutline(k, type, gbP, g.gap0 + j * g.step, g.gap0 + (j + 1) * g.step, GB.H, glow * fam * (j === 0 ? 1 : .7), t);
  }
  const wonNow = s.gbW + Math.min(left, Math.floor(level + .5)), tableA = k.out(t, cue.runs - .2, .4) * (1 - k.leave(t, S('help') - .3, .4));
  wall('if they win out', 400, 400, { size: 46, color: CREAM, opacity: tableA });
  wall(k.say('{}-{}', k.stat('gb_max_wins').at(wonNow), k.stat('gb_losses')), 520, 560, { font: 'number', size: 200, fit: 640, opacity: tableA });
  // help: every loss for them is a wedge for Green Bay
  const gbwin = k.out(t, cue.gbwin - .1, .4) * (1 - k.leave(t, S('close') - .4, .3));
  wall('every loss is a Packers win', 560, 470, { size: 44, opacity: gbwin });
  if (gbwin > 0) { const p = k.hit(t, cue.gbwin, 2.5); type.save(); type.strokeStyle = k.alpha(GOLD, .8 * p); type.lineWidth = 6; type.beginPath(); type.ellipse(GB.x, GB.y + 5, GB.rx * 1.15, GB.ry * 1.15, 0, 0, 7); type.stroke(); type.restore(); }
  // the end
  wall('CAN THEY DO IT?', 480, 340, { font: 'number', size: 100, fit: 720, opacity: k.out(t, cue.can - .1, .4) });
  wall('drop your prediction', 480, 420, { size: 50, color: CREAM, opacity: k.out(t, cue.drop - .1, .4) });
  scene.restore(); type.restore();

  const view2 = k.pass(PAINT, { scene }, { to: 'paint' });
  k.finish([view2, 'type'], { print: .15, paper: .55, grain: .03, vignette: .42, glow: .12 });
}
