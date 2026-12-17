/* Owner's certificate. The Packers are the team the fans own, and owners keep an engraved share certificate in a drawer. Here it
   lies on a desk under a lamp, with the rest of the season's papers around it, and the camera moves from one to the next:
   - the certificate: green intaglio ink, guilloché borders, an engraved view of a frozen field, and one coupon per game for every
     team in the race. A gold seal pressed into a coupon is a win, a red LOSS stamp is a loss. Seattle's row has a seal more.
   - a ticket stub from the November game against the Rams.
   - a sheet of four coupons, one per game left: step 1. At its foot, a line for the owner's prediction.
   - a notice to owners, with two Seahawks v Rams tickets on it and a rubber stamp over them: step 2.
   Every count of seals, stamps, coupons and tickets comes from data/stats.json. */
const PW = 920, PH = 1170, INK = '#1f4a34', INK2 = '#2f6a4a', RED = '#b2342a', CREAM = '#f6eed6', GREY = '#3a4a38';
const CX0 = 104, ROWW = PW - 2 * CX0;
const DESK = { x: -900, y: -900, w: 4500, h: 5000 };
const CERT = { x: 740, y: 260, w: PW, h: PH, r: -.012 };
const STUB = { x: 140, y: 820, w: 440, h: 760, r: .1 };
const STRIP = { x: 520, y: 1980, w: 1040, h: 920, r: .008 };
const HELP = { x: 1700, y: 1600, w: 760, h: 1000, r: -.02 };
const CPN = { x0: 40, y0: 215, w: 240, h: 480 };                       // the four coupons on the strip
const TICKETS = [[60, 380, -.05], [400, 392, .05]], TW = 300, TH = 520;   // the two tickets on the notice
const LAMP = [740, 172];                                               // where the lamp stands over the desk
const VIEW = [54, 144, 966, 1380];                                     // where words may stand: the safe area, above the source line
const GAMES = [['mia', 'MIAMI', 'vs'], ['chi', 'CHICAGO', 'at'], ['hou', 'HOUSTON', 'vs'], ['det', 'DETROIT', 'vs']];

/* A point on a sheet, in desk units. */
const at = (O, x, y) => { const c = Math.cos(O.r), s = Math.sin(O.r), dx = x - O.w / 2, dy = y - O.h / 2; return [O.x + O.w / 2 + dx * c - dy * s, O.y + O.h / 2 + dx * s + dy * c]; };

/* ---------- engraving and printing, painted once ---------- */
function guilloche(g, x0, y0, x1, y1, amp, waves, lines, color, width = .7) {
  g.strokeStyle = color; g.lineWidth = width;
  const horiz = x1 - x0 > y1 - y0, len = horiz ? x1 - x0 : y1 - y0, mid = horiz ? (y0 + y1) / 2 : (x0 + x1) / 2;
  for (let j = 0; j < lines; j++) {
    const ph = j / lines * Math.PI * 2; g.beginPath();
    for (let s = 0; s <= len; s += 2) { const u = s / len * Math.PI * 2 * waves, o = amp * Math.sin(u + ph) * Math.cos(u * .5 - ph * .5); horiz ? g.lineTo(x0 + s, mid + o) : g.lineTo(mid + o, y0 + s); }
    g.stroke();
  }
}
function rosette(g, x, y, R, color) {
  g.strokeStyle = color; g.lineWidth = .7;
  for (let j = 0; j < 24; j++) { g.beginPath(); for (let a = 0; a <= Math.PI * 2 + .01; a += .03) { const rr = R * (.55 + .45 * Math.cos(a * 7 + j * .26)); g.lineTo(x + Math.cos(a + j * .13) * rr, y + Math.sin(a + j * .13) * rr); } g.stroke(); }
}
function seal(k, g, x, y, R) {
  g.save(); g.fillStyle = k.alpha('#3a2a10', .35); g.beginPath(); for (let a = 0; a < 6.29; a += .05) { const rr = R * (1 + .07 * Math.cos(a * 18)); g.lineTo(x + 3 + Math.cos(a) * rr, y + 4 + Math.sin(a) * rr); } g.fill();
  g.fillStyle = k.ball(g, x, y, R * 1.05, [[0, '#fff2b8'], [.35, '#e8be58'], [.75, '#a87420'], [1, '#6a4410']]); g.beginPath(); for (let a = 0; a < 6.29; a += .05) { const rr = R * (1 + .07 * Math.cos(a * 18)); g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.fill();
  for (let a = 0; a < 6.28; a += Math.PI / 24) { const lit = Math.cos(a + 2.3) * .5 + .5; g.strokeStyle = k.alpha(lit > .5 ? '#fff6d0' : '#5a3a0c', .45); g.lineWidth = 1; g.beginPath(); g.moveTo(x + Math.cos(a) * R * .55, y + Math.sin(a) * R * .55); g.lineTo(x + Math.cos(a) * R * .9, y + Math.sin(a) * R * .9); g.stroke(); }
  g.strokeStyle = k.alpha('#5a3a0c', .6); g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, R * .52, 0, 7); g.stroke();
  g.fillStyle = k.ball(g, x, y, R * .5, [[0, '#ffeaa0'], [1, '#b88428']]); g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? R * .2 : R * .44; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.fill();
  g.strokeStyle = k.alpha('#fffbe0', .8); g.lineWidth = 1.2; g.beginPath(); g.arc(x, y, R * .98, Math.PI * 1.05, Math.PI * 1.55); g.stroke(); g.restore();
}
/* The red rubber stamp: a box with LOSS in it, uneven ink. A shape, not text, so it stays part of the paper. */
function ink(k, g, w, h, r) {
  g.save(); g.globalAlpha = .85;
  g.strokeStyle = RED; g.lineWidth = 3.5; g.strokeRect(-w / 2, -h / 2, w, h); g.lineWidth = 1.5; g.strokeRect(-w / 2 + 5, -h / 2 + 5, w - 10, h - 10);
  g.lineWidth = Math.max(2, h * .075); g.lineCap = 'square'; const s = h * .26, gap = w * .2, x0 = -w / 2 + w * .14;
  const L = (o) => { g.beginPath(); g.moveTo(o, -s); g.lineTo(o, s); g.lineTo(o + s * .8, s); g.stroke(); };
  const O = (o) => { g.beginPath(); g.ellipse(o + s * .45, 0, s * .45, s, 0, 0, 7); g.stroke(); };
  const S = (o) => { g.beginPath(); g.moveTo(o + s * .85, -s * .75); g.bezierCurveTo(o + s * .6, -s * 1.1, o - s * .1, -s * 1.0, o + s * .05, -s * .3); g.bezierCurveTo(o + s * .2, s * .1, o + s * 1.0, -s * .05, o + s * .85, s * .55); g.bezierCurveTo(o + s * .7, s * 1.1, o, s * 1.0, o, s * .7); g.stroke(); };
  L(x0); O(x0 + gap); S(x0 + gap * 2.05); S(x0 + gap * 3);
  g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 70; i++) { g.fillStyle = k.alpha('#000000', .5 + r() * .5); g.beginPath(); g.arc((r() - .5) * w, (r() - .5) * h, .8 + r() * 2.2, 0, 7); g.fill(); }
  g.restore();
}
/* Paper with a guilloché frame, fine rules and a rosette in each corner. */
function sheet(k, g, w, h, seed, band = 48, amp = 16) {
  const r = k.rng(seed), o = 22, b = o + band;
  g.fillStyle = k.ramp(g, 0, 0, w, h, [[0, '#f8f0da'], [.6, '#efe3c4'], [1, '#e2d2ac']]); g.fillRect(0, 0, w, h);
  for (let i = 0; i < w * h / 410; i++) { const x = r() * w, y = r() * h, a = r() * 3; g.strokeStyle = k.alpha(r() < .5 ? '#c8b48a' : '#ffffff', .25); g.lineWidth = .6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * (4 + r() * 8), y + Math.sin(a) * (4 + r() * 8)); g.stroke(); }
  g.fillStyle = k.alpha('#d9e4d4', .55); g.fillRect(o, o, w - 2 * o, h - 2 * o); g.fillStyle = CREAM; g.fillRect(b, b, w - 2 * b, h - 2 * b);
  for (const [x0, y0, x1, y1] of [[o, o, w - o, b], [o, h - b, w - o, h - o], [o, o, b, h - o], [w - b, o, w - o, h - o]]) guilloche(g, x0, y0, x1, y1, amp, Math.round(Math.max(x1 - x0, y1 - y0) / (band + 0)), 9, k.alpha(INK, .75));
  g.strokeStyle = INK; g.lineWidth = 2; g.strokeRect(o - 2, o - 2, w - 2 * o + 4, h - 2 * o + 4); g.lineWidth = 1; g.strokeRect(b + 2, b + 2, w - 2 * b - 4, h - 2 * b - 4); g.strokeRect(b + 8, b + 8, w - 2 * b - 16, h - 2 * b - 16);
  const c = o + band / 2, R = band * .8; for (const [x, y] of [[c, c], [w - c, c], [c, h - c], [w - c, h - c]]) { g.fillStyle = CREAM; g.beginPath(); g.arc(x, y, R + 2, 0, 7); g.fill(); rosette(g, x, y, R, INK); }
  return r;
}
/* The engraved view: a stadium bowl on a winter evening, the goalposts on the snow, in lines only. Centred on (460, 215). */
function engrave(k, g, r) {
  const vx = 190, vy = 110, vw = 540, vh = 210, cx = 460, cy = vy + vh / 2; g.save(); g.beginPath(); g.ellipse(cx, cy, vw / 2, vh / 2, 0, 0, 7); g.clip();
  g.fillStyle = CREAM; g.fillRect(vx, vy, vw, vh);
  const rim = (x) => vy + vh * .50 - Math.pow(Math.abs(x - cx) / (vw / 2), 1.6) * vh * .26, field = (x) => vy + vh * .64 - Math.pow(Math.abs(x - cx) / (vw / 2), 2) * vh * .05;
  for (let y = vy; y < vy + vh * .6; y += 3.6) { const d = 1 - (y - vy) / (vh * .6); g.strokeStyle = INK; g.lineWidth = .25 + d * 1.5; g.beginPath(); g.moveTo(vx, y); g.lineTo(vx + vw, y); g.stroke(); }
  g.fillStyle = CREAM; g.beginPath(); g.moveTo(vx, field(vx)); for (let x = vx; x <= vx + vw; x += 4) g.lineTo(x, rim(x)); g.lineTo(vx + vw, field(vx + vw)); g.closePath(); g.fill();
  for (let x = vx; x <= vx + vw; x += 3) { const top = rim(x), bot = field(x), lit = x < cx ? .5 : 1; g.strokeStyle = INK; g.lineWidth = .9 * lit + .3; g.beginPath(); g.moveTo(x, top); g.lineTo(x, bot); g.stroke(); }
  for (let j = 1; j < 6; j++) { g.strokeStyle = CREAM; g.lineWidth = 1.2; g.beginPath(); for (let x = vx; x <= vx + vw; x += 4) { const y = rim(x) + (field(x) - rim(x)) * j / 6; x === vx ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); }
  g.strokeStyle = INK; g.lineWidth = 2.2; g.beginPath(); for (let x = vx; x <= vx + vw; x += 4) g.lineTo(x, rim(x)); g.stroke();
  for (const lx of [vx + 70, vx + vw - 70]) { const top = rim(lx) - 70; g.fillStyle = INK; g.fillRect(lx - 1.5, top, 3, rim(lx) - top); g.fillRect(lx - 16, top - 12, 32, 12); for (let i = 0; i < 4; i++) { g.fillStyle = CREAM; g.fillRect(lx - 14 + i * 8, top - 10, 5, 8); }
    for (let a = 0; a < 14; a++) { g.strokeStyle = k.alpha(INK, .45); g.lineWidth = .5; g.beginPath(); g.moveTo(lx, top - 6); g.lineTo(lx + Math.cos(a * .45) * 50, top - 6 + Math.sin(a * .45) * 50); g.stroke(); } }
  for (let y = vy + vh * .6; y < vy + vh; y += 3) { const d = (y - vy - vh * .6) / (vh * .4); g.strokeStyle = INK; g.lineWidth = .15 + d * .7; g.beginPath(); for (let x = vx; x <= vx + vw; x += 6) g.lineTo(x, Math.max(y, field(x)) + Math.sin(x * .05 + y) * .6); g.stroke(); }
  const px = cx + 10, py = vy + vh * .9;
  g.strokeStyle = k.alpha(INK, .55); g.lineWidth = 2; g.beginPath(); g.moveTo(px, py); g.lineTo(px + 70, py + 6); g.moveTo(px + 20, py + 6); g.lineTo(px + 120, py + 6); g.stroke();
  g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(px, py); g.lineTo(px, py - 40); g.lineTo(px - 10, py - 50); g.moveTo(px - 60, py - 50); g.lineTo(px + 60, py - 50); g.moveTo(px - 60, py - 50); g.lineTo(px - 60, py - 150); g.moveTo(px + 60, py - 50); g.lineTo(px + 60, py - 150); g.stroke();
  g.strokeStyle = CREAM; g.lineWidth = 1.2; g.beginPath(); g.moveTo(px - 61.5, py - 52); g.lineTo(px - 61.5, py - 148); g.moveTo(px - 1.5, py - 2); g.lineTo(px - 1.5, py - 40); g.stroke();
  for (let i = 0; i < 70; i++) { const x = vx + r() * vw, y = vy + r() * vh; g.fillStyle = CREAM; g.beginPath(); g.arc(x, y, .8 + r() * 1.4, 0, 7); g.fill(); }
  g.restore(); g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.ellipse(cx, cy, vw / 2, vh / 2, 0, 0, 7); g.stroke(); g.lineWidth = .8; g.beginPath(); g.ellipse(cx, cy, vw / 2 + 8, vh / 2 + 8, 0, 0, 7); g.stroke();
  for (const sx of [-1, 1]) { g.strokeStyle = INK; g.lineWidth = 1; for (let j = 0; j < 5; j++) { g.beginPath(); for (let u = 0; u <= 1; u += .02) g.lineTo(cx + sx * (vw / 2 + 14 + u * 70), cy + Math.sin(u * Math.PI * 2 + j * .6) * (12 + j * 3) * (1 - u)); g.stroke(); } }
}
/* A field of fine wavy lines, like security printing. */
function field(k, g, x, y, w, h, n, color = INK2, a = .07) { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); for (let j = 0; j < n; j++) { g.strokeStyle = k.alpha(color, a); g.lineWidth = .8; g.beginPath(); for (let xx = x; xx <= x + w; xx += 3) g.lineTo(xx, y + 20 + j * 15 + Math.sin(xx * .02 + j * .4) * 10 + Math.sin(xx * .007) * 14); g.stroke(); } g.restore(); }
const dotted = (k, g, x, y, R, color = INK, a = .55, width = 1.4) => { g.save(); g.strokeStyle = k.alpha(color, a); g.lineWidth = width; g.setLineDash([3, 4]); g.beginPath(); g.arc(x, y, R, 0, 7); g.stroke(); g.restore(); };

export function setup(k) {
  const team = (id) => ({ wins: k.stat(`${id}_wins`).value, losses: k.stat(`${id}_losses`).value });
  const gb = team('gb'), sea = team('sea'), lar = team('lar'), left = k.stat('gb_games_left').value;

  const desk = k.canvas(DESK.w, DESK.h, (g) => {
    const r = k.rng(4); g.fillStyle = k.ramp(g, 0, 0, DESK.w * .3, DESK.h, [[0, '#d9b888'], [.5, '#b88e5c'], [1, '#7a5430']]); g.fillRect(0, 0, DESK.w, DESK.h);
    for (let i = 0; i < 700; i++) { const y = r() * DESK.h; g.strokeStyle = k.alpha(r() < .5 ? '#f0d4a8' : '#6a4424', .14 + r() * .18); g.lineWidth = .8 + r() * 2.5; g.beginPath(); g.moveTo(-10, y); g.bezierCurveTo(1500, y + r() * 50 - 25, 3000, y + r() * 50 - 25, DESK.w + 10, y + r() * 40 - 20); g.stroke(); }
    for (let i = 0; i < 14; i++) { const y = 340 + i * 360 + r() * 60; g.strokeStyle = k.alpha('#3a2010', .35); g.lineWidth = 1.6; g.beginPath(); g.moveTo(0, y); g.lineTo(DESK.w, y + r() * 8 - 4); g.stroke(); }      // the joins between boards
    const lx = LAMP[0] - DESK.x, ly = LAMP[1] - DESK.y;
    g.fillStyle = k.ball(g, lx, ly, 3000, [[0, k.alpha('#ffcf8a', .35)], [.5, k.alpha('#ffcf8a', .06)], [1, k.alpha('#000000', .35)]], lx, ly); g.fillRect(0, 0, DESK.w, DESK.h);
  }, .5);
  k.stipple(desk.getContext('2d'), k.rng(7), 420000, () => [.18, '#4a2c14', .3]);

  const cert = k.canvas(PW, PH, (g) => { const r = sheet(k, g, PW, PH, 21); field(k, g, 80, 80, PW - 160, 690, 46); engrave(k, g, r); }, 2.4);
  const stub = k.canvas(STUB.w, STUB.h, (g) => {
    const r = sheet(k, g, STUB.w, STUB.h, 31, 30, 9); field(k, g, 60, 60, STUB.w - 120, STUB.h - 120, 44, INK2, .05);
    g.save(); g.translate(220 - 460 * .55, 285 - 215 * .55); g.scale(.55, .55); engrave(k, g, r); g.restore();
    g.strokeStyle = INK; g.lineWidth = 1.2; for (const y of [125, 395, 520, 625]) { g.beginPath(); g.moveTo(66, y); g.lineTo(STUB.w - 66, y); g.stroke(); }
    g.globalCompositeOperation = 'destination-out'; for (let x = 10; x < STUB.w; x += 22) { g.beginPath(); g.arc(x, 0, 6, 0, 7); g.fill(); }      // torn off along its perforation
  }, 2);
  const strip = k.canvas(STRIP.w, STRIP.h, (g) => {
    sheet(k, g, STRIP.w, STRIP.h, 41, 30, 9); field(k, g, 60, 60, STRIP.w - 120, 140, 9);
    g.strokeStyle = INK; g.lineWidth = 1.2; g.beginPath(); g.moveTo(70, 202); g.lineTo(STRIP.w - 70, 202); g.moveTo(70, 708); g.lineTo(STRIP.w - 70, 708); g.stroke();
    for (let i = 0; i < 4; i++) {
      const x = CPN.x0 + i * CPN.w + 30, y = CPN.y0, w = CPN.w - 6, h = CPN.h - 18;
      g.fillStyle = k.alpha('#dfe8d8', .6); g.fillRect(x - 24, y, w, h); g.strokeStyle = k.alpha(INK, .7); g.lineWidth = 1; g.strokeRect(x - 18, y + 6, w - 12, h - 12);
      for (let j = 0; j < 9; j++) { g.strokeStyle = k.alpha(INK2, .16); g.beginPath(); for (let yy = y + 10; yy < y + h - 10; yy += 3) g.lineTo(x - 24 + w / 2 + Math.sin(yy * .05 + j) * (w * .36), yy); g.stroke(); }
      dotted(k, g, CPN.x0 + i * CPN.w + CPN.w / 2, y + 375, 34);
      if (i) { g.fillStyle = INK; for (let yy = y + 4; yy < y + h; yy += 8) { g.beginPath(); g.arc(CPN.x0 + i * CPN.w, yy, 1.6, 0, 7); g.fill(); } }
    }
    g.strokeStyle = INK; g.lineWidth = 1.4; g.beginPath(); g.moveTo(90, 862); g.lineTo(950, 862); g.stroke();
  }, 1.8);
  const notice = k.canvas(HELP.w, HELP.h, (g) => { sheet(k, g, HELP.w, HELP.h, 51, 36, 11); field(k, g, 70, 70, HELP.w - 140, 290, 18); g.strokeStyle = INK; g.lineWidth = 1.2; g.beginPath(); g.moveTo(80, 356); g.lineTo(HELP.w - 80, 356); g.stroke(); }, 1.8);
  const ticket = [61, 62].map((seed) => k.canvas(TW, TH, (g) => {
    sheet(k, g, TW, TH, seed, 20, 6); field(k, g, 46, 46, TW - 92, TH - 92, 32, INK2, .06);
    g.strokeStyle = INK; g.lineWidth = 1; g.beginPath(); g.moveTo(60, 80); g.lineTo(TW - 60, 80); g.moveTo(60, 290); g.lineTo(TW - 60, 290); g.stroke(); dotted(k, g, TW / 2, 380, 52, INK, .6, 1.6);
  }, 2));

  const slot = k.canvas(60, 122, (g) => { g.strokeStyle = k.alpha(INK, .6); g.lineWidth = .7; g.strokeRect(5, 6, 50, 110); for (let j = 0; j < 7; j++) { g.strokeStyle = k.alpha(INK2, .22); g.beginPath(); for (let yy = 8; yy < 114; yy += 3) g.lineTo(30 + Math.sin(yy * .12 + j) * 18, yy); g.stroke(); } }, 3);
  const gold = k.canvas(90, 90, (g) => seal(k, g, 45, 45, 36), 3);
  const r = k.rng(9), stamps = [0, 1, 2, 3, 4, 5].map(() => k.canvas(118, 58, (g) => { g.translate(59, 29); ink(k, g, 98, 38, r); }, 3));
  const wax = k.canvas(90, 90, (g) => {
    const q = k.rng(12); g.fillStyle = k.alpha('#2a0a06', .4); g.beginPath(); for (let a = 0; a < 6.29; a += .1) { const rr = 38 + q() * 4; g.lineTo(47 + Math.cos(a) * rr, 49 + Math.sin(a) * rr); } g.fill();
    g.fillStyle = k.ball(g, 45, 45, 40, [[0, '#e0584a'], [.6, '#9a2218'], [1, '#5a0e08']]); g.beginPath(); for (let a = 0; a < 6.29; a += .1) { const rr = 37 + q() * 4; g.lineTo(45 + Math.cos(a) * rr, 45 + Math.sin(a) * rr); } g.fill();
    g.strokeStyle = k.alpha('#ffb0a0', .5); g.lineWidth = 1.6; g.beginPath(); g.arc(45, 45, 27, Math.PI, Math.PI * 1.6); g.stroke(); g.strokeStyle = k.alpha('#3a0604', .5); g.beginPath(); g.arc(45, 45, 27, 0, Math.PI * .7); g.stroke();
  }, 3);
  const holly = k.canvas(150, 100, (g) => {
    const leaf = (x, y, a) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = k.ramp(g, 0, -14, 0, 14, [[0, '#4f8a4a'], [1, '#1d4a24']]); g.beginPath(); g.moveTo(0, 0); for (let i = 0; i <= 6; i++) g.lineTo(i * 10, -14 + (i % 2) * 6 - Math.sin(i / 6 * Math.PI) * 4); for (let i = 6; i >= 0; i--) g.lineTo(i * 10, 14 - (i % 2) * 6 + Math.sin(i / 6 * Math.PI) * 4); g.fill(); g.strokeStyle = k.alpha('#bfe0a0', .6); g.lineWidth = 1; g.beginPath(); g.moveTo(2, 0); g.lineTo(58, 0); g.stroke(); g.restore(); };
    leaf(70, 50, -2.6); leaf(80, 52, -.3); leaf(76, 56, 1.1);
    for (const [x, y] of [[70, 46], [84, 44], [77, 58]]) { g.fillStyle = k.ball(g, x, y, 9, [[0, '#ff8070'], [.5, '#c0201a'], [1, '#600808']]); g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); }
  }, 3);
  const pen = k.canvas(560, 60, (g) => {
    g.translate(10, 13);
    g.fillStyle = k.ramp(g, 0, 0, 0, 34, [[0, '#4a6a58'], [.3, '#1c3428'], [1, '#08140e']]); g.beginPath(); g.roundRect(0, 0, 420, 34, 17); g.fill();
    g.fillStyle = k.ramp(g, 0, 0, 0, 34, [[0, '#fff0c0'], [.4, '#c9962c'], [1, '#5a3a0c']]); g.fillRect(300, 0, 14, 34); g.fillRect(150, -4, 160, 6);
    g.fillStyle = k.ramp(g, 0, 4, 0, 30, [[0, '#f0e0b0'], [1, '#8a6a20']]); g.beginPath(); g.moveTo(420, 4); g.lineTo(520, 15); g.lineTo(520, 19); g.lineTo(420, 30); g.fill();
    g.fillStyle = k.alpha('#ffffff', .5); g.fillRect(20, 6, 380, 3);
  }, 2);
  const penShadow = k.canvas(560, 60, (g) => { g.translate(10, 13); g.fillStyle = '#000'; g.beginPath(); g.roundRect(0, 0, 420, 34, 17); g.fill(); g.beginPath(); g.moveTo(420, 4); g.lineTo(520, 15); g.lineTo(520, 19); g.lineTo(420, 30); g.fill(); });
  const tool = k.canvas(230, 150, (g) => {
    g.fillStyle = '#7a1a12'; g.beginPath(); g.roundRect(14, 22, 202, 116, 10); g.fill();                                     // the red rubber, just showing under the block
    g.fillStyle = k.ramp(g, 0, 10, 0, 130, [[0, '#c89a64'], [.5, '#8a5a30'], [1, '#4a2c14']]); g.beginPath(); g.roundRect(10, 10, 210, 120, 12); g.fill();
    const q = k.rng(14); for (let i = 0; i < 30; i++) { const y = 14 + q() * 112; g.strokeStyle = k.alpha(q() < .5 ? '#e0b880' : '#4a2c14', .3); g.lineWidth = 1; g.beginPath(); g.moveTo(14, y); g.lineTo(216, y + q() * 6 - 3); g.stroke(); }
    g.strokeStyle = k.alpha('#ffe0b0', .6); g.lineWidth = 2; g.beginPath(); g.moveTo(22, 12); g.lineTo(208, 12); g.stroke();
    g.fillStyle = k.ball(g, 115, 70, 44, [[0, '#d8a070'], [.4, '#7a3a1a'], [1, '#2a1008']]); g.beginPath(); g.arc(115, 70, 44, 0, 7); g.fill();
  }, 2);
  const toolShadow = k.canvas(230, 150, (g) => { g.fillStyle = '#000'; g.beginPath(); g.roundRect(10, 10, 210, 120, 12); g.fill(); });
  const speckle = k.canvas(300, 120, (g) => { const q = k.rng(17); for (let i = 0; i < 260; i++) { g.fillStyle = k.alpha('#000000', .3 + q() * .6); g.beginPath(); g.arc(q() * 300, q() * 120, .6 + q() * 2.2, 0, 7); g.fill(); } });
  return { gb, sea, lar, left, desk, cert, stub, strip, notice, ticket, slot, gold, stamps, wax, holly, pen, penShadow, tool, toolShadow, speckle };
}

/* Words in the world, which fade where the frame or the captions would cut them. */
function put(k, g, words, x, y, o = {}) {
  const font = o.font ?? 'label', track = o.track ?? 0; let size = o.size ?? 40, m = k.measure(String(words), { font, size, track });
  if (o.fit && m.width > o.fit) { size *= o.fit / m.width; m = k.measure(String(words), { font, size, track }); }
  const x0 = o.align === 'center' ? -m.width / 2 : o.align === 'right' ? -m.width : 0, T = g.getTransform(), a = (o.turn ?? 0) * Math.PI / 180, c = Math.cos(a), sn = Math.sin(a);
  let lx = 1e9, ly = 1e9, hx = -1e9, hy = -1e9;
  for (const [px, py] of [[x0, -m.up], [x0 + m.width, -m.up], [x0, m.down], [x0 + m.width, m.down]]) {
    const u = x + px * c - py * sn, v = y + px * sn + py * c, sx = T.a * u + T.c * v + T.e, sy = T.b * u + T.d * v + T.f;
    lx = Math.min(lx, sx); ly = Math.min(ly, sy); hx = Math.max(hx, sx); hy = Math.max(hy, sy);
  }
  const over = Math.max(VIEW[0] - lx, VIEW[1] - ly, hx - VIEW[2], hy - VIEW[3]), keep = 1 - .85 * k.sat((over + 14) / 14);
  const { fit, ...rest } = o; return k.text(g, words, x, y, { ...rest, size, opacity: (o.opacity ?? 1) * keep });
}

/* The camera: which point of the desk is at the middle of the frame, how close, and how turned. */
function camera(k, t) {
  const { cue } = k, S = (n) => k.start(n);
  const aim = (O, x, y, z, tilt = 0) => { const [wx, wy] = at(O, x, y); return { x: wx, y: wy, z, r: -O.r + tilt }; };
  const coupon = (i, z, tilt) => aim(STRIP, CPN.x0 + i * CPN.w + CPN.w / 2, CPN.y0 + CPN.h / 2 - 6, z, tilt);
  const keys = [
    [0, 0, aim(CERT, 460, 300, 1.64, .004)],
    [0, 3.4, aim(CERT, 460, 292, 1.54, -.006)],
    [S('record') - .35, 1.1, aim(CERT, 460, 640, 1.22, -.012)],
    [S('spot') - .15, 1.0, aim(CERT, 460, 632, 1.0, -.006)],
    [cue.rams - .45, .9, aim(CERT, 468, 840, 1.1, -.004)],
    [cue.november - .45, 1.0, aim(STUB, 220, 400, 1.3, .03)],
    [S('tie') - .3, .9, aim(CERT, 470, 945, 1.2, .012)],
    [cue.path - .25, 1.2, aim(STRIP, 520, 330, 1.0, 0)],
    [S('mia') - .3, .8, coupon(0, 1.8, .02)],
    [S('chi') - .3, .8, coupon(1, 1.9, -.025)],
    [S('hou') - .25, .7, coupon(2, 1.75, .02)],
    [S('det') - .25, .7, coupon(3, 1.85, -.015)],
    [S('home') - .25, 1.0, aim(STRIP, 520, 480, .84, -.035)],
    [S('step2') - .3, 1.3, aim(HELP, 380, 300, 1.12, .02)],
    [cue.steptwo, cue.twist - cue.steptwo, aim(HELP, 380, 340, 1.22, -.01)],
    [cue.seahawks - .5, 1.0, aim(HELP, 380, 620, .98, 0)],
    [S('lose') - .1, .7, aim(HELP, 380, 650, 1.22, -.02)],
    [S('table') - .3, 1.0, aim(CERT, 600, 990, 1.45, -.05)],
    [S('help') - .25, .9, aim(CERT, 460, 905, 1.08, .015)],
    [S('close') - .3, 1.3, aim(STRIP, 520, 420, .9, .02)],
    [cue.christmas - .45, 1.0, coupon(1, 1.6, -.03)],
    [cue.can - .45, 1.0, aim(STRIP, 520, 620, 1.05, 0)],
  ];
  let c = { ...keys[0][2] };
  for (const [a, len, to] of keys.slice(1)) { const q = k.move(t, a, len); if (q > 0) c = { x: k.mix(c.x, to.x, q), y: k.mix(c.y, to.y, q), z: k.mix(c.z, to.z, q), r: k.mix(c.r, to.r, q) }; }
  return { x: c.x + 9 * Math.sin(t * .37), y: c.y + 6 * Math.cos(t * .29), z: c.z * (1 + .012 * Math.sin(t * .23)), r: c.r + .003 * Math.sin(t * .31) };
}

/* A row of coupons on the certificate. items: {slot, kind: seal | stamp | empty, q (arrived), a (opacity), v (which stamp)}. */
function row(k, s, g, y, ch, games, items, a) {
  if (a <= .002) return;
  const w = ROWW / games, n = Math.ceil(games - .001); g.save(); g.globalAlpha = a;
  g.fillStyle = k.alpha('#dfe8d8', .6); g.fillRect(CX0, y, ROWW, ch);
  for (let i = 0; i < n; i++) g.drawImage(s.slot, CX0 + i * w, y, Math.min(w, CX0 + ROWW - (CX0 + i * w)), ch);
  g.strokeStyle = INK; g.lineWidth = 1.5; g.strokeRect(CX0, y, ROWW, ch);
  g.fillStyle = INK; for (let i = 1; i < n; i++) { const x = CX0 + i * w; for (let yy = y + 4; yy < y + ch - 2; yy += 7) { g.beginPath(); g.arc(x, yy, 1.4, 0, 7); g.fill(); } }
  for (const it of items) {
    const x = CX0 + (it.slot + .5) * w, cy = y + ch / 2; if (x > CX0 + ROWW || !(it.q > 0)) continue;
    g.globalAlpha = a * (it.a ?? 1);
    if (it.kind === 'seal') { const R = Math.min(w * .4, ch * .36) * it.q; g.drawImage(s.gold, x - R * 1.25, cy - R * 1.25, R * 2.5, R * 2.5); }
    else if (it.kind === 'stamp') { const sc = 1 + .4 * (1 - k.sat(it.q)); g.globalAlpha = a * (it.a ?? 1) * k.sat(it.q * 1.6); stampAt(g, s.stamps[it.v % s.stamps.length], x, cy, ch * .8 * sc, w * .66 * sc, it.v); }
    else if (it.kind === 'empty') dotted(k, g, x, cy, Math.min(w * .36, ch * .3), INK, .6 * it.q);
  }
  g.restore();
}
function stampAt(g, c, x, y, L, S, v, turn = -Math.PI / 2) { g.save(); g.translate(x, y); g.rotate(turn + ((v * 37) % 11 / 11 - .5) * .14); const sx = L / 98, sy = S / 38; g.drawImage(c, -c.w / 2 * sx, -c.h / 2 * sy, c.w * sx, c.h * sy); g.restore(); }
/* A rubber-stamped word on the ink layer: a box, the word, and the uneven ink. */
function inked(k, s, g, words, x, y, { size = 40, color = RED, turn = -6, q = 1, pad = 18 } = {}) {
  if (q <= 0) return; const sc = 1 + .5 * (1 - k.sat(q)), m = k.measure(String(words), { font: 'number', size, track: .08 }), w = m.width + pad * 2, h = size * 1.25;
  g.save(); g.translate(x, y); g.rotate(turn * Math.PI / 180); g.scale(sc, sc); g.globalAlpha = k.sat(q * 1.6) * .9;
  g.strokeStyle = color; g.lineWidth = 4; g.strokeRect(-w / 2, -h / 2, w, h); g.lineWidth = 1.5; g.strokeRect(-w / 2 + 6, -h / 2 + 6, w - 12, h - 12);
  put(k, g, words, 0, size * .36, { font: 'number', size, align: 'center', color, track: .08 });
  g.globalCompositeOperation = 'destination-out'; g.globalAlpha = 1; g.drawImage(s.speckle, -w / 2 - 4, -h / 2 - 4, w + 8, h + 8); g.restore();
}
/* A line in red pencil, a little uneven. */
function pencil(g, pts, q = 1, color = RED, width = 3) {
  const n = Math.min(pts.length, Math.max(2, Math.round(pts.length * k_sat(q)))); if (q <= 0 || n < 2) return; g.save(); g.strokeStyle = color; g.lineWidth = width; g.lineCap = 'round'; g.lineJoin = 'round'; g.globalAlpha *= .85;
  g.beginPath(); for (let i = 0; i < n; i++) g.lineTo(pts[i][0], pts[i][1]); g.stroke(); g.restore();
}
const k_sat = (x) => Math.min(1, Math.max(0, x));

/* ---------- the certificate ---------- */
function certificate(k, t, s, L) {
  const { cue } = k, { paper, type, ink } = L, S = (n) => k.start(n), E = (n) => k.end(n);
  const lay = k.move(t, cue.rams - .15, .8), ch = k.mix(122, 88, lay), Y = { sea: k.mix(790, 742, lay), lar: 872, gb: k.mix(965, 1002, lay) };
  const help = t >= S('help') - .3, table = t >= S('table') - .3 && !help, left = s.left;

  /* the coupons */
  const pressed = (t0, i, gap, kind, slot, v = i) => ({ slot, kind, q: kind === 'seal' ? k.pop(t, t0 + i * gap, .35) : k.out(t, t0 + i * gap, .25), v });
  const seaItems = [], larItems = [], gbItems = [];
  for (let i = 0; i < s.sea.wins; i++) seaItems.push(pressed(cue.seattle + .15, i, .08, 'seal', i));
  for (let j = 0; j < s.sea.losses; j++) seaItems.push(pressed(cue.seattle + .15 + s.sea.wins * .08, j, .06, 'stamp', s.sea.wins + j, j + 2));
  for (let i = 0; i < s.lar.wins; i++) larItems.push(pressed(cue.rams + .25, i, .05, 'seal', i));
  for (let j = 0; j < s.lar.losses; j++) larItems.push(pressed(cue.rams + .25 + s.lar.wins * .05, j, .05, 'stamp', s.lar.wins + j, j + 4));
  const extra = help || table ? k.ease(t, S('table') + .05, cue.runs + .35) * left : 0;
  for (let i = 0; i < s.gb.wins; i++) gbItems.push(pressed(cue.green + .1, i, .07, 'seal', i));
  for (let j = 0; j < s.gb.losses; j++) gbItems.push({ ...pressed(cue.rec + .1, j, .05, 'stamp', 0, j + 1), slot: s.gb.wins + extra + j });
  const step = (cue.max - cue.runs - .1) / left;
  for (let n = 0; n < left && extra > 0; n++) {
    const slot = s.gb.wins + n, when = cue.runs + .1 + n * step, empty = { slot, kind: 'empty', q: k.sat(extra - n) };
    if (table) gbItems.push(t >= when ? { slot, kind: 'seal', q: k.pop(t, when, .35) } : empty);
    else gbItems.push(n === 0 && t >= cue.gbwin ? { slot, kind: 'seal', q: k.pop(t, cue.gbwin, .4), a: .55 } : empty);
  }
  const ifLoss = (cueAt, wins, losses, v) => ({ slot: wins + losses, kind: 'stamp', q: k.out(t, cueAt + .1, .25), a: .6, v });
  const seaGames = s.sea.wins + s.sea.losses + (help ? k.ease(t, cue.sealoss - .35, cue.sealoss) : 0), larGames = s.lar.wins + s.lar.losses + (help ? k.ease(t, cue.ramloss - .35, cue.ramloss) : 0);
  if (help && t >= cue.sealoss - .35) seaItems.push(ifLoss(cue.sealoss, s.sea.wins, s.sea.losses, 5));
  if (help && t >= cue.ramloss - .35) larItems.push(ifLoss(cue.ramloss, s.lar.wins, s.lar.losses, 3));

  paper.save(); on(paper, CERT, L.cam);
  paper.drawImage(s.cert, 0, 0, PW, PH);
  // snow over the engraved field while it is near
  if (t < S('spot') + 1) { paper.save(); paper.beginPath(); paper.ellipse(460, 215, 270, 105, 0, 0, 7); paper.clip(); const r = k.rng(99); for (let i = 0; i < 46; i++) { const x = 190 + r() * 540 + Math.sin(t * .8 + i) * 6, y = 110 + ((r() * 210 + t * (18 + r() * 22)) % 210); paper.fillStyle = CREAM; paper.beginPath(); paper.arc(x, y, .9 + r() * 1.5, 0, 7); paper.fill(); } paper.restore(); }
  // the ribbon over the field, with the standing on it
  ribbon(k, paper, 460, 214, 520, 50);
  row(k, s, paper, Y.sea, ch, seaGames, seaItems, k.out(t, cue.seattle - .25, .4));
  row(k, s, paper, Y.lar, ch, larGames, larItems, k.out(t, cue.rams - .1, .5) * k.sat(lay * 1.4));
  row(k, s, paper, Y.gb, ch, s.gb.wins + s.gb.losses + extra, gbItems, 1);
  // the Rams' wax seal for the head-to-head win
  if (t >= cue.la - .05) { const q = k.pop(t, cue.la - .05, .4), R = 21 * q; paper.drawImage(s.wax, 318 - R * 1.4, Y.lar - 24 - R * 1.4, R * 2.8, R * 2.8); }
  paper.restore();

  /* words and pencil */
  type.save(); on(type, CERT, L.cam); type.globalAlpha = 1 - k.ease(t, S('close') - .35, S('close') - .02);     // the camera leaves for the coupons
  const rank = k.stat('gb_nfc_rank'), gbS = k.say('{}-{}', k.stat('gb_wins'), k.stat('gb_losses'));
  put(k, type, k.say('{}TH IN THE NFC', rank), 460, 228, { font: 'number', size: 34, track: .12, align: 'center', color: INK });
  put(k, type, 'ONE SPOT OUT', 460, 356, { size: 26, track: .3, align: 'center', color: RED, opacity: k.out(t, .1, .4) * (1 - k.leave(t, S('spot') - .1, .35)) });
  put(k, type, 'THIS CERTIFIES THAT THE', 460, 404, { size: 27, track: .2, align: 'center', color: INK });
  put(k, type, 'PACKERS', 460, 478, { font: 'number', size: 74, track: .12, align: 'center', color: INK });
  put(k, type, 'have a record of', 460, 528, { font: 'small', size: 34, align: 'center', color: GREY, opacity: k.out(t, cue.green - .2, .4) });
  const big = k.pop(t, cue.rec - .1, .5); if (big > 0) { type.save(); type.translate(460, 676); type.scale(big, big); put(k, type, gbS, 0, 0, { font: 'number', size: 165, align: 'center', color: INK, edge: CREAM, edgeWidth: 3 }); type.restore(); }
  put(k, type, 'a gold seal for each win, a red stamp for each loss', 460, 728, { font: 'small', size: 27, align: 'center', color: GREY, opacity: k.out(t, cue.green + .3, .5) * (1 - lay) });

  const lab = k.mix(32, 26, lay), num = k.mix(50, 40, lay), leftA = 1 - k.ease(t, S('table') - .3, S('table') + .2) * (1 - k.ease(t, S('help') - .3, S('help') + .2));
  put(k, type, 'SEAHAWKS', CX0 + 2, Y.sea - 14, { font: 'number', size: lab, track: .1, color: INK, opacity: k.out(t, cue.seattle - .2, .4) * leftA });
  put(k, type, 'defending champs', k.mix(345, 300, lay), Y.sea - 14, { font: 'small', size: k.mix(28, 24, lay), color: GREY, opacity: k.out(t, cue.champs, .4) * (1 - k.leave(t, S('tie') - .2, .3)) });
  put(k, type, k.say('{}-{}', k.stat('sea_wins'), k.stat('sea_losses')), PW - CX0 - 2, Y.sea - 12, { font: 'number', size: num, align: 'right', color: INK, opacity: k.out(t, cue.sea85 - .15, .35) });
  put(k, type, 'RAMS', CX0 + 2, Y.lar - 10, { font: 'number', size: lab, track: .1, color: INK, opacity: k.out(t, cue.rams - .05, .4) * k.sat(lay * 1.4) * leftA });
  put(k, type, k.say('{}-{}', k.stat('lar_wins'), k.stat('lar_losses')), PW - CX0 - 2, Y.lar - 8, { font: 'number', size: num, align: 'right', color: INK, opacity: k.out(t, cue.also - .1, .35) });
  put(k, type, 'PACKERS', CX0 + 2, Y.gb - k.mix(14, 10, lay), { font: 'number', size: lab, track: .1, color: INK, opacity: k.out(t, cue.green - .2, .4) * leftA });
  put(k, type, 'a seal short', PW - CX0 - 2, Y.gb - 14, { font: 'small', size: 34, align: 'right', color: RED, opacity: k.out(t, cue.ahead - .1, .4) * (1 - k.leave(t, cue.rams - .4, .3)) });
  // Green Bay's record at the end of its row: now, if they win out, and now again
  const gbNum = k.out(t, S('tie') + .05, .4);
  if (table) { const v = s.gb.wins + Math.min(left, Math.max(0, Math.floor((t - cue.runs - .1) / step) + 1)); put(k, type, k.say('{}-{}', k.stat('gb_max_wins').at(v), k.stat('gb_losses')), PW - CX0 - 2, Y.gb - 8, { font: 'number', size: num * 1.1, align: 'right', color: RED }); }
  else put(k, type, gbS, PW - CX0 - 2, Y.gb - 8, { font: 'number', size: num, align: 'right', color: INK, opacity: gbNum });

  // the red ring around the coupon where Seattle has a seal and Green Bay a stamp
  const ring = k.out(t, cue.ahead - .1, .5) * (1 - k.leave(t, cue.rams - .4, .3));
  if (ring > 0) { const w = ROWW / (s.gb.wins + s.gb.losses), cx = CX0 + s.gb.wins * w + w / 2, cy = Y.gb + ch / 2, pts = []; for (let a = -.3; a < 6.1; a += .08) pts.push([cx + Math.cos(a) * w * .78 * (1 + a * .012), cy + Math.sin(a) * ch * .62 * (1 + a * .012)]); pencil(type, pts, ring, RED, 3.5); }
  // the playoff line: cut along the dots under the last team in
  const cutA = k.out(t, cue.spot - .1, .5), cutY = Y.sea + ch + 7;
  if (cutA > 0) {
    type.save(); type.globalAlpha = cutA; type.strokeStyle = RED; type.lineWidth = 2; type.setLineDash([10, 7]); type.beginPath(); type.moveTo(CX0 - 6, cutY); type.lineTo(CX0 - 6 + (ROWW + 12) * k.ease(t, cue.spot - .1, cue.spot + .6), cutY); type.stroke(); type.setLineDash([]);
    scissors(type, CX0 - 20, cutY); type.restore();
    const lab2 = cutA * (1 - k.ease(t, S('tie') - .2, S('tie') + .1) * (1 - k.ease(t, S('step1') + .05, S('step1') + .3))); type.fillStyle = k.alpha(CREAM, lab2); type.fillRect(388, cutY - 9, 144, 18);
    put(k, type, 'PLAYOFF LINE', 460, cutY + 5.5, { size: 15, track: .25, align: 'center', color: RED, opacity: lab2 });
  }
  // the tie, and who comes out on top
  const tieA = k.out(t, cue.tie - .1, .4) * (1 - k.leave(t, E('tie') - .25, .3));
  if (tieA > 0) {
    put(k, type, 'two-way tie', 460, Y.gb - 12, { font: 'small', size: 28, align: 'center', color: RED, opacity: tieA });
    const x = PW - CX0 + 14, pts = [[x - 6, Y.lar - 30], [x, Y.lar - 26], [x + 2, (Y.lar + Y.gb) / 2 - 20], [x + 10, (Y.lar + Y.gb) / 2 - 12], [x + 2, (Y.lar + Y.gb) / 2 - 4], [x, Y.gb - 26], [x - 6, Y.gb - 22]]; pencil(type, pts, k.ease(t, cue.tie, cue.tie + .5) * tieA);
  }
  put(k, type, k.say('{} head-to-head win', k.stat('lar_gb_h2h_wins')), 360, Y.lar - 14, { font: 'small', size: 26, color: RED, opacity: k.out(t, cue.la, .4) * (1 - k.leave(t, E('tie') - .25, .3)) });
  if (t >= cue.la - .05) { const q = k.pop(t, cue.la - .05, .4); type.save(); type.translate(318, Y.lar - 24); type.scale(q, q); put(k, type, k.say('{}-{}', k.stat('lar_score_vs_gb'), k.stat('gb_score_vs_lar')), 0, 4, { font: 'number', size: 11, align: 'center', color: '#ffd8c8', opacity: 1 - k.leave(t, E('tie') - .25, .3) }); type.restore(); }
  // if Green Bay wins out: a dashed line on to the last coupon
  if (table) { const w = ROWW / (s.gb.wins + s.gb.losses + extra), y = Y.gb - 30, x0 = CX0 + (s.gb.wins - .5) * w, x1 = CX0 + (s.gb.wins + left - .5) * w, q = k.ease(t, cue.runs, cue.max); type.save(); type.strokeStyle = RED; type.lineWidth = 2.5; type.setLineDash([8, 6]); type.beginPath(); type.moveTo(x0, y); type.lineTo(k.mix(x0, x1, q), y); type.stroke(); type.setLineDash([]); type.beginPath(); type.moveTo(x0, y - 6); type.lineTo(x0, y + 6); type.stroke(); type.restore(); }
  // every loss for them is basically a win for Green Bay: pencil arrows from their stamps to its next coupon
  if (help) {
    const gw = ROWW / (s.gb.wins + s.gb.losses + left), gx = CX0 + (s.gb.wins + .5) * gw, gy = Y.gb + ch * .2;
    for (const [who, y, games, cueAt] of [['sea', Y.sea, seaGames, cue.sealoss], ['lar', Y.lar, larGames, cue.ramloss]]) {
      const w = ROWW / games, x = CX0 + (games - .5) * w, sy = y + ch * .8, q = k.ease(t, Math.max(cueAt + .2, cue.gbwin - .6), cue.gbwin + .1), pts = [];
      for (let u = 0; u <= 1.001; u += .05) pts.push([k.mix(x, gx, u) + Math.sin(u * Math.PI) * (who === 'sea' ? -60 : -30), k.mix(sy, gy, u) - Math.sin(u * Math.PI) * 10]);
      pencil(type, pts, q, RED, 2.5); if (q >= 1) { type.save(); type.strokeStyle = RED; type.lineWidth = 2.5; type.beginPath(); type.moveTo(gx - 10, gy - 12); type.lineTo(gx, gy); type.lineTo(gx + 12, gy - 8); type.stroke(); type.restore(); }
    }
  }
  type.restore();

  ink.save(); on(ink, CERT, L.cam); inked(k, s, ink, 'NOT DEAD YET', 460, 280, { size: 40, q: k.out(t, cue.dead - .05, .22) * (1 - k.leave(t, S('spot') - .15, .35)) }); ink.restore();
}
function ribbon(k, g, x, y, w, h) {
  g.save(); g.translate(x, y);
  for (const sx of [-1, 1]) { g.fillStyle = k.blend(CREAM, '#8a7a58', .35); g.beginPath(); g.moveTo(sx * (w / 2 - 20), -h / 2 + 12); g.lineTo(sx * (w / 2 + 40), -h / 2 + 12); g.lineTo(sx * (w / 2 + 22), 6 + 12); g.lineTo(sx * (w / 2 + 40), h / 2 + 12); g.lineTo(sx * (w / 2 - 20), h / 2 + 12); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.2; g.stroke(); }
  g.fillStyle = k.ramp(g, 0, -h / 2, 0, h / 2, [[0, '#fbf5e4'], [1, '#e8dcbc']]); g.beginPath(); g.moveTo(-w / 2, -h / 2); g.quadraticCurveTo(0, -h / 2 - 10, w / 2, -h / 2); g.lineTo(w / 2, h / 2); g.quadraticCurveTo(0, h / 2 - 10, -w / 2, h / 2); g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.6; g.stroke();
  g.lineWidth = .6; g.beginPath(); g.moveTo(-w / 2 + 8, -h / 2 + 5); g.quadraticCurveTo(0, -h / 2 - 5, w / 2 - 8, -h / 2 + 5); g.moveTo(-w / 2 + 8, h / 2 - 5); g.quadraticCurveTo(0, h / 2 - 15, w / 2 - 8, h / 2 - 5); g.stroke();
  g.restore();
}
function scissors(g, x, y) {
  g.save(); g.translate(x, y); g.strokeStyle = RED; g.lineWidth = 2; g.beginPath(); g.arc(-10, -6, 5, 0, 7); g.moveTo(-5.5, 6 + 0); g.arc(-10, 6, 5, 0, 7); g.stroke();
  g.beginPath(); g.moveTo(-6, -4); g.lineTo(10, 4); g.moveTo(-6, 4); g.lineTo(10, -4); g.stroke(); g.restore();
}
function on(g, O, cam) { view(g, cam); g.translate(O.x + O.w / 2, O.y + O.h / 2); g.rotate(O.r); g.translate(-O.w / 2, -O.h / 2); }
function view(g, cam) { g.translate(540, 780); g.rotate(cam.r); g.scale(cam.z, cam.z); g.translate(-cam.x, -cam.y); }

/* ---------- the ticket stub from November ---------- */
function stub(k, t, s, L) {
  const { cue } = k, { paper, type, ink } = L;
  paper.save(); on(paper, STUB, L.cam); paper.drawImage(s.stub, 0, 0, STUB.w, STUB.h); paper.restore();
  type.save(); on(type, STUB, L.cam);
  put(k, type, 'GAME TICKET', 220, 100, { size: 26, track: .3, align: 'center', color: INK });
  put(k, type, 'NOVEMBER', 220, 182, { font: 'number', size: 42, track: .12, align: 'center', color: INK, opacity: k.out(t, cue.november - .2, .4) });
  const q = k.ease(t, cue.beat, cue.score + .05);
  put(k, type, 'RAMS', 66, 478, { font: 'number', size: 40, track: .08, color: INK, opacity: k.out(t, cue.beat - .3, .3) });
  put(k, type, k.stat('lar_score_vs_gb').show(q), 374, 486, { font: 'number', size: 84, align: 'right', color: INK, opacity: k.out(t, cue.beat - .3, .3) });
  put(k, type, 'PACKERS', 66, 594, { font: 'number', size: 38, track: .06, color: INK, opacity: k.out(t, cue.beat - .3, .3) });
  put(k, type, k.stat('gb_score_vs_lar').show(q), 374, 602, { font: 'number', size: 84, align: 'right', color: INK, opacity: k.out(t, cue.beat - .3, .3) });
  type.restore();
  ink.save(); on(ink, STUB, L.cam); inked(k, s, ink, 'FINAL', 220, 688, { size: 46, turn: -8, q: k.out(t, cue.score + .05, .2) }); ink.restore();
}

/* ---------- the four games left, on a sheet of coupons ---------- */
function coupons(k, t, s, L) {
  const { cue } = k, { paper, type, ink } = L, S = (n) => k.start(n);
  const left = k.stat('gb_games_left'), home = k.stat('gb_home_games_left');
  const focus = k.in(t, 'mia') ? 0 : k.in(t, 'chi') ? 1 : k.in(t, 'hou') ? 2 : k.in(t, 'det') ? 3 : t >= cue.christmas - .45 && t < cue.can - .45 ? 1 : -1;
  const names = [cue.miami, cue.bears, cue.houston, cue.detroit], records = [cue.mia112, cue.chi112, cue.hou58, cue.det103];
  const homeAt = [cue.lambeau - .25, null, cue.lambeau - .07, cue.lambeau + .11];

  paper.save(); on(paper, STRIP, L.cam); paper.drawImage(s.strip, 0, 0, STRIP.w, STRIP.h);
  GAMES.forEach(([id], i) => {
    const x = CPN.x0 + i * CPN.w, dim = focus < 0 || focus === i ? 1 : .22, w = k.stat(`${id}_wins`).value, l = k.stat(`${id}_losses`).value;
    paper.save(); paper.globalAlpha = dim;
    for (let m = 0; m < w + l; m++) {                                          // the opponent's season in small: seals and stamps
      const q = k.out(t, records[i] - .1 + m * .03, .25), c = m < 7 ? m : m - 7, mx = x + CPN.w / 2 + (c - (m < 7 ? 3 : 2.5)) * 26, my = CPN.y0 + (m < 7 ? 290 : 318);
      if (q <= 0) continue;
      if (m < w) { const R = 9 * k.pop(t, records[i] - .1 + m * .03, .3); paper.drawImage(s.gold, mx - R * 1.25, my - R * 1.25, R * 2.5, R * 2.5); }
      else { paper.globalAlpha = dim * q; stampAt(paper, s.stamps[m % 6], mx, my, 22, 10, m, 0); paper.globalAlpha = dim; }
    }
    if (id === 'chi' && t >= cue.xmas - .2) { const p = k.pop(t, cue.xmas - .2, .5) * (1 + .06 * Math.sin(t * 3) * (t > cue.christmas - .3 ? 1 : 0)); paper.save(); paper.translate(x + CPN.w - 46, CPN.y0 + 46); paper.scale(p, p); paper.drawImage(s.holly, -75, -50, 150, 100); paper.restore(); }
    // no room for error: the empty seal on every coupon goes red
    if (t >= cue.room - .1 && t < cue.can + .5) { const q = k.out(t, cue.room - .1 + i * .1, .3) * (.75 + .25 * Math.sin(t * 6 + i)); dotted(k, paper, x + CPN.w / 2, CPN.y0 + 375, 34 + 3 * q, RED, .9 * q, 2.4); }
    paper.restore();
  });
  paper.restore();

  ink.save(); on(ink, STRIP, L.cam);
  GAMES.forEach(([, ], i) => { if (homeAt[i] !== null) inked(k, s, ink, 'HOME', CPN.x0 + i * CPN.w + CPN.w / 2, CPN.y0 + 446, { size: 30, color: INK2, turn: -7 + i * 3, q: k.out(t, homeAt[i], .2), pad: 14 }); });
  ink.restore();
  if (k.in(t, 'table', 'help')) return;           // the camera is on the certificate: the coupons' words stay out of it
  type.save(); on(type, STRIP, L.cam);
  const head = k.out(t, cue.step1 - .1, .4);
  put(k, type, k.say('STEP {}', k.rank(1)), 100, 88, { size: 32, track: .25, color: INK, opacity: head });
  const win = k.pop(t, cue.winout - .1, .45); if (win > 0) { type.save(); type.translate(100, 170); type.scale(win, win); put(k, type, 'WIN OUT', 0, 0, { font: 'number', size: 76, track: .06, color: INK }); type.restore(); }
  put(k, type, left.show(), 895, 152, { font: 'number', size: 120, align: 'right', color: INK, opacity: k.out(t, cue.four - .1, .35) });
  put(k, type, 'games left', 900, 190, { font: 'small', size: 28, align: 'right', color: GREY, opacity: k.out(t, cue.four, .35) });
  put(k, type, 'no room for error', 690, 150, { font: 'small', size: 30, align: 'center', color: RED, opacity: k.out(t, cue.room - .1, .4) });
  GAMES.forEach(([id, name, where], i) => {
    const cx = CPN.x0 + i * CPN.w + CPN.w / 2, y = CPN.y0, dim = focus < 0 || focus === i ? 1 : .22;
    put(k, type, k.say('GAME {}', k.rank(i + 1)), cx, y + 50, { size: 22, track: .25, align: 'center', color: INK, opacity: k.out(t, cue.step1 + .3 + i * .12, .35) * dim });
    const n = k.out(t, names[i] - .12, .35) * dim;
    put(k, type, where, cx, y + 96, { font: 'small', size: 28, align: 'center', color: GREY, opacity: n });
    put(k, type, name, cx, y + 146, { font: 'number', size: 36, fit: 200, track: .06, align: 'center', color: INK, opacity: n });
    if (id === 'chi') put(k, type, 'on Christmas', cx, y + 182, { font: 'small', size: 25, align: 'center', color: RED, opacity: k.out(t, cue.xmas - .15, .35) * dim });
    put(k, type, k.say('{}-{}', k.stat(`${id}_wins`), k.stat(`${id}_losses`)), cx, y + 256, { font: 'number', size: 62, align: 'center', color: INK, opacity: focus === i ? k.out(t, records[i] - .12, .3) : 0 });
    if (id === 'chi') put(k, type, 'away', cx, y + 452, { font: 'small', size: 30, align: 'center', color: RED, opacity: k.out(t, cue.three, .35) });
  });
  put(k, type, k.say('{} OF {} AT LAMBEAU', home, left), 520, 820, { font: 'number', size: 76, track: .04, align: 'center', color: INK, fit: 820, opacity: k.out(t, cue.three - .1, .4) * (1 - k.leave(t, S('step2') - .3, .3)) });
  put(k, type, 'CAN THEY DO IT?', 90, 796, { font: 'number', size: 58, track: .06, color: INK, opacity: k.out(t, cue.can - .15, .4) });
  put(k, type, 'your prediction', 90, 852, { font: 'small', size: 26, color: GREY, opacity: k.out(t, cue.drop - .2, .4) });
  // the owner signs: a quick, loopy hand along the line
  const wq = k.ease(t, cue.drop, cue.drop + 1.4); if (wq > 0) pencil(type, sign(wq), 1, '#0e2a1c', 3.2);
  type.restore();
}
const sign = (q) => { const pts = []; for (let u = 0; u <= q; u += .006) pts.push(signAt(u)); return pts; };
const signAt = (u) => [330 + 580 * u + 14 * Math.sin(u * Math.PI * 9), 842 - 14 * Math.sin(u * Math.PI * 7) * (1 - u * .4) - 6 * Math.sin(u * Math.PI * 2.3) + 6 * Math.cos(u * Math.PI * 9)];

/* ---------- step 2: the notice, with Seattle and the Rams on two tickets ---------- */
function notice(k, t, s, L) {
  const { cue } = k, { paper, type, top } = L, games = k.stat('sea_lar_games_left');
  const arrive = (i) => (i === 0 ? cue.seahawks : cue.twice) - .15;
  paper.save(); on(paper, HELP, L.cam); paper.drawImage(s.notice, 0, 0, HELP.w, HELP.h);
  for (let i = 0; i < games.value; i++) {
    const [x, y, r] = TICKETS[Math.min(i, 1)], q = k.out(t, arrive(i), .5); if (q <= 0) continue;
    paper.save(); paper.translate(x + TW / 2 + (1 - q) * 500, y + TH / 2 - (1 - q) * 80); paper.rotate(r + (1 - q) * .3);
    paper.fillStyle = k.alpha('#000000', .25); paper.filter = k.blur(6 * L.cam.z); paper.fillRect(-TW / 2 + 8, -TH / 2 + 12, TW, TH); paper.filter = 'none';
    paper.drawImage(s.ticket[i % 2], -TW / 2, -TH / 2, TW, TH); paper.restore();
  }
  if (t >= cue.lose) { const q = k.out(t, cue.lose, .12); paper.globalAlpha = q; stampAt(paper, s.stamps[2], 380, 756, 230 * (1 + .2 * (1 - q)), 90 * (1 + .2 * (1 - q)), 3, -.12); paper.globalAlpha = 1; }
  paper.restore();

  const words = t < k.start('table');                 // after that the camera is back on the certificate
  type.save(); on(type, HELP, L.cam);
  put(k, type, k.say('STEP {}', k.rank(2)), 380, 130, { size: 34, track: .25, align: 'center', color: INK, opacity: k.out(t, cue.steptwo - .1, .4) });
  const gh = k.pop(t, cue.gethelp - .05, .5); if (gh > 0) { type.save(); type.translate(380, 252); type.scale(gh, gh); put(k, type, 'GET HELP', 0, 0, { font: 'number', size: 104, fit: 620, track: .04, align: 'center', color: INK }); type.restore(); }
  const u = k.ease(t, cue.needhelp - .1, cue.needhelp + .5); if (u > 0) { const pts = []; for (let x = 0; x <= u; x += .02) pts.push([80 + 600 * x, 274 + Math.sin(x * 9) * 2.5 + x * 4]); pencil(type, pts, 1, RED, 3.5); }
  put(k, type, "here's the twist", 380, 330, { font: 'small', size: 34, align: 'center', color: RED, opacity: k.out(t, cue.twist - .1, .3) * (1 - k.leave(t, cue.twice - .35, .15)) });
  put(k, type, k.say('they meet {} times', games), 380, 330, { font: 'small', size: 34, align: 'center', color: RED, opacity: words ? k.out(t, cue.twice - .1, .25) : 0 });
  for (let i = 0; i < games.value; i++) {
    const [x, y, r] = TICKETS[Math.min(i, 1)], q = k.out(t, arrive(i), .5); if (q <= .02) continue;
    type.save(); type.translate(x + TW / 2 + (1 - q) * 500, y + TH / 2 - (1 - q) * 80); type.rotate(r + (1 - q) * .3); type.translate(-TW / 2, -TH / 2);
    put(k, type, k.say('GAME {}', k.rank(i + 1)), TW / 2, 62, { size: 22, track: .25, align: 'center', color: INK });
    put(k, type, 'SEAHAWKS', TW / 2, 142, { font: 'number', size: 34, fit: 230, track: .06, align: 'center', color: INK });
    put(k, type, 'v', TW / 2, 196, { font: 'small', size: 36, align: 'center', color: GREY });
    put(k, type, 'RAMS', TW / 2, 262, { font: 'number', size: 46, track: .08, align: 'center', color: INK });
    type.restore();
  }
  type.restore();

  // the rubber stamp: it comes in, hovers between the two, and comes down on both
  if (t >= cue.somebody - .6 && t < k.end('lose') + .6) {
    const enter = k.out(t, cue.somebody - .6, .6), press = k.ease(t, cue.lose - .18, cue.lose), lift = k.out(t, cue.lose + .2, .5), away = k.ease(t, k.end('lose') - .3, k.end('lose') + .5);
    const sway = Math.sin((t - cue.somebody) * 5.2) * 140 * (1 - press), hx = k.mix(900, 380 + sway, enter) + away * 500, hy = k.mix(1150, 640, enter) + 116 - lift * 40 + away * 300;
    const h = (1 - press) * .9 + lift * .5, [wx, wy] = at(HELP, hx, hy);
    top.save(); view(top, L.cam); top.translate(wx, wy); top.rotate(HELP.r - .12);
    top.save(); top.globalAlpha = .4 - .15 * h; top.filter = k.blur((6 + 26 * h) * L.cam.z); top.drawImage(s.toolShadow, -115 + 20 + 60 * h, -75 + 26 + 80 * h, 230, 150); top.restore();
    const sc = 1 + .28 * h; top.scale(sc, sc); top.drawImage(s.tool, -115, -75, 230, 150); top.restore();
  }
}

/* ---------- the pen: lying by the certificate, and at the end it signs ---------- */
function pen(k, t, s, L) {
  const { cue } = k, { top } = L, rest = [1658, 1668, -.42];
  const pick = k.move(t, cue.can - .35, 1.0), wq = k.ease(t, cue.drop, cue.drop + 1.4), done = k.out(t, cue.drop + 1.5, .7);
  const tip = at(STRIP, ...signAt(wq)), nib = [k.mix(rest[0], tip[0], pick), k.mix(rest[1], tip[1], pick)], a = k.mix(rest[2], 2.3, pick);
  const h = Math.sin(pick * Math.PI) * .7 + (pick > .99 ? .08 + done * .5 : 0);
  top.save(); view(top, L.cam); top.translate(nib[0] - done * 40, nib[1] - done * 60); top.rotate(a);
  top.save(); top.globalAlpha = .5 - .2 * h; top.filter = k.blur((4 + 18 * h) * L.cam.z); top.rotate(-a); top.translate(14 + 50 * h, 18 + 60 * h); top.rotate(a); top.drawImage(s.penShadow, -530, -30, 560, 60); top.restore();
  top.scale(1 + .12 * h, 1 + .12 * h); top.drawImage(s.pen, -530, -30, 560, 60); top.restore();
}

/* Lamp light across the paper, a slow glint over the gold, and the paper's own tooth. */
const LIGHT = `
vec4 pixel(vec2 p){
  vec3 c = at(desk, p).rgb;
  vec4 s = at(shade, p); c *= 1. - s.a*.55;
  vec4 q = at(paper, p);
  vec3 pc = q.rgb;
  float tooth = fb(p*.09)*.06 + fb(p*.012)*.05;
  pc *= 1. - tooth + .03;
  float near = exp(-length(p - lampAt)/(1900.*lz));
  pc *= mix(.72, 1.12, near);
  float gold = smoothstep(.15,.5, pc.r - pc.b) * smoothstep(.45,.75, pc.r) * smoothstep(.35,.55, pc.g);
  float band = exp(-pow((p.x + p.y*.55 - mod(t*360., 2400.) + 400.)/60., 2.));
  pc += gold * band * vec3(1.,.85,.5) * .55 * q.a;
  c = c*(1. - q.a) + pc;
  return vec4(c,1.);
}`;

export function draw(k, t, s) {
  const cam = camera(k, t), desk = k.layer('desk'), shade = k.layer('shade'), paper = k.layer('paper'), type = k.layer('type'), ink = k.layer('ink'), top = k.layer('top');
  const L = { cam, paper, type, ink, top };
  desk.save(); view(desk, cam); desk.drawImage(s.desk, DESK.x, DESK.y, DESK.w, DESK.h); desk.restore();
  shade.save(); view(shade, cam); shade.filter = k.blur(20 * cam.z); shade.fillStyle = '#000';
  for (const O of [CERT, STUB, STRIP, HELP]) { shade.save(); shade.translate(O.x + O.w / 2 + 18, O.y + O.h / 2 + 26); shade.rotate(O.r); shade.fillRect(-O.w / 2, -O.h / 2, O.w, O.h); shade.restore(); }
  shade.restore();
  stub(k, t, s, L); coupons(k, t, s, L); notice(k, t, s, L); certificate(k, t, s, L); pen(k, t, s, L);
  const c = Math.cos(cam.r), sn = Math.sin(cam.r), dx = (LAMP[0] - cam.x) * cam.z, dy = (LAMP[1] - cam.y) * cam.z;
  const lit = k.pass(LIGHT, { desk, shade, paper, lampAt: [540 + dx * c - dy * sn, 780 + dx * sn + dy * c], lz: cam.z }, { to: 'lit' });
  k.finish([lit, 'ink', 'type', 'top'], { print: .3, paper: .35, grain: .025, vignette: .26, glow: .12 });
}
