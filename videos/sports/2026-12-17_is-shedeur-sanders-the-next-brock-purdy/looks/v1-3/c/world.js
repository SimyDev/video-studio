/* The draft in the stars. An old engraved star chart, navy and gold, the light of a lamp from the upper left. The draft class
   is a constellation in the shape of a quarterback: one star for every pick, in order, from his front foot up through the body
   to the throwing hand. The lines join them pick by pick. The last and brightest star is the ball: him.
   Room for the camera: along the line of stars, pick by pick, up to the ball. */
const W = 1080, H = 1920;
const C = [510, 760];                       // the middle of the plate
const PL = [90, 330, 930, 1190];            // the plate: left, top, right, bottom
const O = [560, 800], S = 1.4;              // where the figure stands on the plate, and how big

/* The figure in its own units (feet at the bottom, ball at the top), turned to face left, so the throwing hand is on the right. */
const P = (x, y) => [O[0] - x * S, O[1] + y * S];
const head = []; for (let i = 0; i <= 22; i++) { const a = Math.PI / 2 + i / 22 * Math.PI * 2; head.push(P(6 + 40 * Math.cos(a), -212 + 40 * Math.sin(a))); }
const STROKES = [
  [P(112, 222), P(76, 112), P(24, 30), P(-18, 34), P(-66, 116), P(-140, 190)],   // front cleat, knee, hips, knee, back cleat
  [P(4, 32), P(2, -60), P(6, -150)],                                             // up the back to the neck
  head,                                                                          // round the helmet, from the chin
  [P(6, -150), P(66, -140), P(116, -126), P(176, -148)],                         // the lead arm, pointing downfield
  [P(6, -150), P(-60, -150), P(-108, -160), P(-118, -236), P(-108, -278)],       // the throwing arm, up to the ball
];

/* The engraved figure behind the stars: shoulder pads, helmet with its facemask, the arms, the legs and the ball. */
function quarterback(g, k, ink) {
  g.fillStyle = ink; g.strokeStyle = ink; g.lineCap = 'round'; g.lineJoin = 'round';
  const limb = (pts, w0, w1) => { for (let i = 1; i < pts.length; i++) { g.lineWidth = k.mix(w0, w1, i / (pts.length - 1)); g.beginPath(); g.moveTo(...pts[i - 1]); g.lineTo(...pts[i]); g.stroke(); } };
  g.beginPath(); g.moveTo(-74, -146); g.bezierCurveTo(-70, -176, -20, -186, 10, -184); g.bezierCurveTo(50, -186, 82, -170, 84, -140); g.bezierCurveTo(84, -116, 66, -100, 58, -84);
  g.bezierCurveTo(52, -40, 46, -6, 40, 22); g.lineTo(-24, 26); g.bezierCurveTo(-34, -10, -44, -60, -56, -96); g.bezierCurveTo(-70, -110, -76, -126, -74, -146); g.fill();
  g.beginPath(); g.moveTo(-36, -196); g.bezierCurveTo(-36, -246, 30, -256, 44, -214); g.bezierCurveTo(50, -196, 46, -180, 34, -172); g.lineTo(-22, -168); g.bezierCurveTo(-34, -174, -36, -186, -36, -196); g.fill();
  g.lineWidth = 5; for (const [a, b, c, d] of [[40, -210, 64, -204], [42, -194, 66, -190], [36, -180, 60, -178], [62, -206, 62, -176]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); }
  g.lineWidth = 22; g.beginPath(); g.moveTo(0, -176); g.lineTo(6, -150); g.stroke();
  limb([[-60, -150], [-108, -160], [-118, -236]], 44, 32); g.beginPath(); g.ellipse(-116, -246, 20, 16, 0, 0, 7); g.fill();
  limb([[66, -140], [116, -126], [164, -144]], 40, 26); g.beginPath(); g.ellipse(176, -148, 16, 12, -.3, 0, 7); g.fill();
  g.beginPath(); g.moveTo(-34, 8); g.bezierCurveTo(-10, -4, 30, -4, 48, 10); g.lineTo(54, 56); g.lineTo(-40, 56); g.fill();
  limb([[24, 30], [76, 112], [92, 206]], 56, 34); g.beginPath(); g.moveTo(74, 200); g.lineTo(130, 214); g.quadraticCurveTo(136, 228, 120, 230); g.lineTo(76, 228); g.fill();
  limb([[-18, 34], [-66, 116], [-128, 186]], 56, 32); g.beginPath(); g.moveTo(-150, 172); g.lineTo(-104, 196); g.lineTo(-118, 212); g.lineTo(-162, 196); g.fill();
}

/* Where each pick's star sits: spread evenly along the strokes by length, a little off the line, the last one on the ball. */
function stars(k, n) {
  const segs = []; let total = 0;
  STROKES.forEach((s, si) => { for (let i = 1; i < s.length; i++) { const len = Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]); segs.push({ a: s[i - 1], b: s[i], len, at: total, si }); total += len; } });
  const r = k.rng(21), out = [];
  for (let i = 0; i < n; i++) {
    const d = i / (n - 1) * total, sg = segs.find((q) => d <= q.at + q.len + 1e-6) ?? segs[segs.length - 1], f = (d - sg.at) / sg.len;
    const nx = -(sg.b[1] - sg.a[1]) / sg.len, ny = (sg.b[0] - sg.a[0]) / sg.len, off = i === n - 1 ? 0 : (r() - .5) * 14;
    out.push({ x: sg.a[0] + (sg.b[0] - sg.a[0]) * f + nx * off, y: sg.a[1] + (sg.b[1] - sg.a[1]) * f + ny * off, si: sg.si, mag: r() < .1 ? 2 : r() < .35 ? 1 : 0, ph: r() * 7 });
  }
  return out;
}

/* The chart itself: the paper, the rings with their ticks, the meridians and the ecliptic, the engraved figure, faint. */
const chart = (k) => k.canvas(W, H, (g) => {
  const gold = '#c8a456', [cx, cy] = C, [x0, y0, x1, y1] = PL;
  // the sky of the plate: a little lighter than the page, the meridians and parallels of the projection, fine and pale
  g.save(); g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); g.clip();
  g.fillStyle = k.ramp(g, x0, y0, x1, y1, [[0, '#1a2a50'], [.6, '#111e3c'], [1, '#0a1428']]); g.fillRect(x0, y0, x1 - x0, y1 - y0);
  g.strokeStyle = k.alpha('#7f90c0', .26); g.lineWidth = 1.2;
  for (let i = 1; i < 10; i++) { g.beginPath(); g.ellipse(cx, cy + 900, 300 + i * 120, 900 + i * 40, 0, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
  for (let i = -6; i <= 6; i++) { g.beginPath(); g.moveTo(cx, cy + 1500); g.lineTo(cx + i * 150, y0 - 10); g.stroke(); }
  // the ecliptic: a dotted gold curve across the sky
  g.setLineDash([3, 9]); g.strokeStyle = k.alpha(gold, .55); g.lineWidth = 2.5; g.beginPath(); for (let x = x0; x <= x1; x += 8) g.lineTo(x, 1040 - 380 * Math.sin((x - x0) / (x1 - x0) * Math.PI * .9)); g.stroke(); g.setLineDash([]);
  // the old figure engraved behind the stars, as the atlases draw them: its lit edge in gold, its body hatched, more on the right
  const fig = k.canvas(W, H, (q) => {
    q.save(); q.translate(...O); q.scale(-S, S); quarterback(q, k, '#1a2850'); q.restore();
    q.globalCompositeOperation = 'source-atop';
    q.strokeStyle = '#6a80c0'; q.lineWidth = 1.8; for (let x = -900; x < 1200; x += 7) { q.beginPath(); q.moveTo(x, 300); q.lineTo(x + 900, 1300); q.stroke(); }
    q.strokeStyle = '#4a5c98'; q.lineWidth = 1.4; for (let x = -900; x < 1400; x += 9) { q.beginPath(); q.moveTo(x, 1300); q.lineTo(x + 900, 300); q.stroke(); }
    q.fillStyle = k.ramp(q, 360, 420, 760, 1100, [[0, k.alpha('#9ab0e8', .25)], [.45, k.alpha('#1a2850', .2)], [1, k.alpha('#0a1430', .85)]]); q.fillRect(0, 0, W, H);
  });
  const rim = k.canvas(W, H, (q) => { q.save(); q.translate(O[0] - 3, O[1] - 3); q.scale(-S, S); quarterback(q, k, '#d8b868'); q.restore(); });
  g.globalAlpha = .6; g.drawImage(rim, 0, 0, W, H); g.globalAlpha = .62; g.drawImage(fig, 0, 0, W, H); g.globalAlpha = 1;
  g.restore();
  // the frame of the plate: a thick and a thin gold line, and between them the graduated band, its blocks dark and gold in turn
  g.strokeStyle = gold; g.lineWidth = 3; g.strokeRect(x0, y0, x1 - x0, y1 - y0); g.lineWidth = 1.5; g.strokeRect(x0 - 22, y0 - 22, x1 - x0 + 44, y1 - y0 + 44); g.lineWidth = 3; g.strokeRect(x0 - 28, y0 - 28, x1 - x0 + 56, y1 - y0 + 56);
  g.fillStyle = k.alpha(gold, .75);
  for (let x = x0, i = 0; x < x1; x += 30, i++) if (i % 2) { g.fillRect(x, y0 - 22, 30, 8); g.fillRect(x, y1 + 14, 30, 8); }
  for (let y = y0, i = 0; y < y1; y += 30, i++) if (i % 2) { g.fillRect(x0 - 22, y, 8, 30); g.fillRect(x1 + 14, y, 8, 30); }
  g.strokeStyle = gold; g.lineWidth = 1; for (let x = x0; x <= x1; x += 6) { const l = (x - x0) % 30 === 0 ? 12 : 5; g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y0 - l); g.moveTo(x, y1); g.lineTo(x, y1 + l); g.stroke(); }
  for (let y = y0; y <= y1; y += 6) { const l = (y - y0) % 30 === 0 ? 12 : 5; g.beginPath(); g.moveTo(x0, y); g.lineTo(x0 - l, y); g.moveTo(x1, y); g.lineTo(x1 + l, y); g.stroke(); }
  // the shade of the lamp: darker toward the lower right, in engraved lines and dots
  k.stipple(g, k.rng(4), 40000, (x, y) => [Math.max(0, ((x - 300) + (y - 600)) / 1600), '#050a18', .5]);
}, 1);

/* Corner ornaments and the cartouche at the foot of the chart, where the constellation's name is lettered. */
const frame = (k) => k.canvas(W, H, (g) => {
  const gold = '#c8a456';
  // the cartouche: a scroll with curled ends, shaded on its right
  const y0 = 1236, y1 = 1384, x0 = 120, x1 = 900;
  g.save(); g.filter = 'blur(14px)'; g.fillStyle = k.alpha('#000', .55); g.fillRect(x0 + 14, y0 + 18, x1 - x0, y1 - y0); g.restore();
  g.fillStyle = k.ramp(g, x0, 0, x1, 0, [[0, '#1e2e58'], [.5, '#162448'], [1, '#0c1630']]); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y0); g.quadraticCurveTo(x1 + 40, (y0 + y1) / 2, x1, y1); g.lineTo(x0, y1); g.quadraticCurveTo(x0 - 40, (y0 + y1) / 2, x0, y0); g.fill();
  g.strokeStyle = gold; g.lineWidth = 3; g.stroke(); g.lineWidth = 1.2; g.strokeRect(x0 + 14, y0 + 12, x1 - x0 - 28, y1 - y0 - 24);
  for (const [x, d] of [[x0 - 6, -1], [x1 + 6, 1]]) { g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 3.2, r = 30 - i * .6; g.lineTo(x + d * (14 + Math.cos(a) * r * .6), (y0 + y1) / 2 + Math.sin(a) * r); } g.stroke(); }
  // a lamp-lit sheen on the upper left of the page
  g.save(); g.filter = 'blur(120px)'; g.fillStyle = k.alpha('#f0c878', .10); g.beginPath(); g.arc(220, 380, 360, 0, 7); g.fill(); g.restore();
  // a small compass star at each corner of the plate
  for (const [x, y] of [[PL[0] - 25, PL[1] - 25], [PL[2] + 25, PL[1] - 25], [PL[0] - 25, PL[3] + 25], [PL[2] + 25, PL[3] + 25]]) {
    g.fillStyle = '#0c1830'; g.beginPath(); g.arc(x, y, 20, 0, 7); g.fill(); g.strokeStyle = gold; g.lineWidth = 2; g.stroke();
    g.fillStyle = gold; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 5 : 16; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.fill();
  }
}, 1);

/* The paper: deep navy, engraved horizontal lines that thicken in the shade, a little foxing. */
const PAPER = `
vec4 pixel(vec2 p){
  float shade=clamp(((p.x-200.)+(p.y-500.))/2200.,0.,1.);
  vec3 c=mix(vec3(.075,.125,.235),vec3(.035,.06,.13),shade);
  float line=abs(fract(p.y/5.)-.5)*2.; c*=1.-.25*smoothstep(.55-shade*.4,.2,line);
  c+=vec3(.05,.04,.02)*smoothstep(.6,.9,fb(p*.004));
  c=over(c,at(chart,p)); c=over(c,at(sky,p)); c=over(c,at(frame,p));
  return vec4(c,1.); }`;

/* One star: a glow, a hard core, and for the bright ones four fine rays, as the engravers drew them. */
function star(g, k, x, y, size, a) {
  g.fillStyle = k.alpha('#f6dca0', .22 * a); g.beginPath(); g.arc(x, y, size * 3.2, 0, 7); g.fill();
  g.fillStyle = k.alpha('#fff4d8', a); g.beginPath(); g.arc(x, y, size, 0, 7); g.fill();
  if (size > 3.4) { g.strokeStyle = k.alpha('#fff0c8', .8 * a); g.lineWidth = 1.4; g.beginPath(); g.moveTo(x - size * 3.4, y); g.lineTo(x + size * 3.4, y); g.moveTo(x, y - size * 3.4); g.lineTo(x, y + size * 3.4); g.stroke(); }
}

export function setup(k) { return { chart: chart(k), frame: frame(k) }; }

export function draw(k, t, s) {
  const pick = k.stat('shedeur_draft_pick'), n = pick.value, all = stars(k, n);
  const chartL = k.layer('chart'), sky = k.layer('sky'), frameL = k.layer('frame'), type = k.layer('type');
  chartL.drawImage(s.chart, 0, 0, W, H);
  frameL.drawImage(s.frame, 0, 0, W, H);
  sky.save();
  // the lines from pick to pick, in gold; a light runs along them toward the ball
  sky.lineCap = 'round';
  for (let i = 1; i < n; i++) {
    const a = all[i - 1], b = all[i]; if (a.si !== b.si && Math.hypot(a.x - b.x, a.y - b.y) > 40) continue;
    const q = i / n, run = Math.exp(-Math.pow(((t * .35) % 1.2 - q) * 9, 2));
    sky.strokeStyle = k.alpha(run > .05 ? '#ffe6a8' : '#c8a456', .5 + .5 * run); sky.lineWidth = 2 + 2 * run; sky.beginPath(); sky.moveTo(a.x, a.y); sky.lineTo(b.x, b.y); sky.stroke();
  }
  // the stars, twinkling; the last one is him, and it is the ball
  all.forEach((p, i) => { if (i === n - 1) return; const tw = .75 + .25 * Math.sin(t * 3 + p.ph); star(sky, k, p.x, p.y, [2.4, 3.4, 4.8][p.mag] * (i === 0 ? 1.4 : 1), tw); });
  const last = all[n - 1], pulse = 1 + .08 * Math.sin(t * 2.4);
  sky.save(); sky.filter = 'blur(18px)'; sky.fillStyle = k.alpha('#ffd884', .55); sky.beginPath(); sky.arc(last.x, last.y, 56 * pulse, 0, 7); sky.fill(); sky.restore();
  sky.strokeStyle = k.alpha('#fff2cc', .9); sky.lineWidth = 2.4; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + t * .05, l = (i % 2 ? 34 : 72) * pulse; sky.beginPath(); sky.moveTo(last.x + Math.cos(a) * 10, last.y + Math.sin(a) * 10); sky.lineTo(last.x + Math.cos(a) * l, last.y + Math.sin(a) * l); sky.stroke(); }
  star(sky, k, last.x, last.y, 11, 1);
  // a dotted leader from the note in the corner of the plate to his star, as an atlas marks a named star
  const LX = 130, LY = 448;
  sky.setLineDash([2, 8]); sky.strokeStyle = k.alpha('#d8c08a', .8); sky.lineWidth = 2; sky.beginPath(); sky.moveTo(LX + 330, LY - 30); sky.quadraticCurveTo((LX + last.x) / 2 + 60, LY - 110, last.x - 40, last.y - 14); sky.stroke(); sky.setLineDash([]);
  sky.restore();
  // the question across the top, the pick in the corner of the plate, his name in the cartouche
  k.text(type, 'THE NEXT PURDY?', 510, 268, { font: 'label', size: 64, color: '#f2c862', align: 'center', track: .14, fit: 820 });
  k.text(type, k.say('{}TH', pick), LX, LY, { font: 'number', size: 100, color: '#fff2d0', align: 'left', track: .04, fit: 320 });
  k.text(type, pick.label.upper(), LX + 2, LY + 44, { font: 'label', size: 24, color: '#d8c08a', align: 'left', track: .06, fit: 330 });
  k.text(type, 'SHEDEUR', 510, 1350, { font: 'number', size: 150, color: '#f1e4c2', align: 'center', track: .12, fit: 720 });
  const view = k.pass(PAPER, { chart: chartL, sky, frame: frameL }, { to: 'view' });
  k.finish([view, type], { print: .2, paper: .3, grain: .04, vignette: .35, glow: .3, from: .7 });
}
