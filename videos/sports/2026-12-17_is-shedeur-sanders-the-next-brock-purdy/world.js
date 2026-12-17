/* Varsity patch. Every number in the film is sewn onto a varsity jacket: chenille numbers with felt borders, names in satin
   stitch, wins as chenille stars, the rest in felt, thread and pin-back buttons. One lamp from the upper left.
   The camera moves over Shedeur's brown jacket (chest, sleeve, left panel, lower front, the cuff), whips to the jackets of the
   two who came before him (Brady in navy, Purdy in scarlet), and comes back for the comparison, the standings and the question.

   How the cloth is made: shapes and words are written on four layers, and the CLOTH pass turns them into material.
     patch   colour-coded felt patches: blue is the cream outer felt, green the inner felt, red the chenille. sew() writes all three
     tint    the chenille's colour where it isn't the shot's own
     emb     satin stitch and thread, in the thread's colour
     art     what is painted once in setup(): collars, sleeves, snaps, felt strips, buttons, ribbons
   The wool is the shader's, under all of it, and moves with the camera. */
const W = 1080, H = 1920;
const PIN = [792, 336, 124];                       // the button on the collar, from the picked still
const BROWN = { wool: '#54301c', felt1: '#f2e6cc', felt2: '#5c331f', chen: '#f77019' };
const NAVY = { wool: '#212a4a', felt1: '#e4e8ee', felt2: '#18203a', chen: '#c8202e' };
const SCARLET = { wool: '#7c1517', felt1: '#f4ead2', felt2: '#4c0c0e', chen: '#e2a63c' };
const ORANGE = '#ff8c2e', SILVER = '#e6eaf2', GOLD = '#f4c662', CREAM = '#f4e6cc', INK = '#4a2a18';
const ORDER = ['hook', 'hot', 'slide', 'rookie', 'brady', 'purdy', 'now', 'streak', 'twist', 'race', 'ask'];
const FROM = { hot: [1, 0], slide: [-1, 0], rookie: [1, 0], brady: [-1, 0], purdy: [1, 0], now: [-1, 0], streak: [0, 1], twist: [1, 0], race: [0, 1], ask: [0, -1] };

/* ---------- painted once ---------- */

/* The chest of a jacket, as in the still: the knit collar with two stripes, the front edge with its snaps, the leather sleeve. */
const jacket = (k, P) => k.canvas(W, H, (g) => {
  const r = k.rng(P.seed);
  if (P.mirror) { g.translate(W, 0); g.scale(-1, 1); }
  const collar = () => { g.beginPath(); g.moveTo(-10, -10); g.lineTo(W + 10, -10); g.lineTo(W + 10, 120); g.bezierCurveTo(700, 190, 330, 170, 200, 300); g.bezierCurveTo(150, 350, 130, 420, 124, 470); g.lineTo(-10, 470); g.closePath(); };
  g.save(); g.filter = 'blur(10px)'; g.fillStyle = k.alpha('#000000', .6); g.translate(8, 14); collar(); g.fill(); g.restore();
  g.save(); collar(); g.clip();
  g.fillStyle = P.collar; g.fillRect(0, 0, W, H);
  P.stripes.forEach(([a, b, c]) => { g.strokeStyle = c; g.lineWidth = b - a; g.beginPath(); g.moveTo(-20, 420 + a * .2); g.bezierCurveTo(140 - a, 200 - a * .4, 600, 120 - a * .9, W + 20, 40 - a * .6); g.stroke(); });
  for (let x = -60; x < W + 60; x += 9) { g.strokeStyle = k.alpha('#000000', .32); g.lineWidth = 3; g.beginPath(); g.moveTo(x, -10); g.lineTo(x - 70, 480); g.stroke(); g.strokeStyle = k.alpha('#ffd8b0', .07); g.lineWidth = 2; g.beginPath(); g.moveTo(x + 4, -10); g.lineTo(x - 66, 480); g.stroke(); }
  g.fillStyle = k.ramp(g, 0, 0, W, 300, [[0, k.alpha('#ffe0b0', .12)], [1, k.alpha('#000000', .35)]]); g.fillRect(0, 0, W, 480);
  g.restore();
  edge(k, g, 470, H, 600, P.snap);
  g.save(); g.beginPath(); g.moveTo(900, 140); g.bezierCurveTo(940, 600, 960, 1300, 1000, 1960); g.lineTo(W + 10, 1960); g.lineTo(W + 10, 100); g.closePath(); g.clip();
  g.fillStyle = k.ramp(g, 900, 0, 1080, 0, P.sleeve); g.fillRect(880, 0, 220, H);
  g.filter = 'blur(22px)'; for (let i = 0; i < 4; i++) { g.strokeStyle = k.alpha(P.fold, .3); g.lineWidth = 18 + r() * 20; const y = 420 + i * 380 + r() * 120; g.beginPath(); g.moveTo(900, y); g.quadraticCurveTo(990, y + 50, W + 20, y + 10 + r() * 60); g.stroke(); } g.filter = 'none';
  g.restore();
  g.strokeStyle = k.alpha('#1a0c06', .65); g.lineWidth = 7; g.beginPath(); g.moveTo(900, 140); g.bezierCurveTo(940, 600, 960, 1300, 1000, 1960); g.stroke();
  g.setLineDash([10, 8]); g.strokeStyle = P.seam; g.lineWidth = 2.5; g.beginPath(); g.moveTo(918, 150); g.bezierCurveTo(958, 600, 978, 1300, 1018, 1960); g.stroke(); g.setLineDash([]);
}, 1);

/* The front edge: a shadow, a line of stitching, and brass (or silver) snaps every 380. */
function edge(k, g, y0, y1, first, snap) {
  g.fillStyle = k.alpha('#000000', .35); g.fillRect(120, y0, 10, y1 - y0);
  g.strokeStyle = k.alpha('#d8b890', .35); g.setLineDash([9, 7]); g.lineWidth = 2; g.beginPath(); g.moveTo(108, y0 + 10); g.lineTo(108, y1); g.stroke(); g.setLineDash([]);
  for (let y = first; y < y1; y += 380) { g.fillStyle = k.alpha('#000000', .5); g.beginPath(); g.arc(72, y + 8, 28, 0, 7); g.fill(); g.fillStyle = k.ball(g, 64, y, 28, snap); g.beginPath(); g.arc(64, y, 28, 0, 7); g.fill(); g.strokeStyle = k.alpha('#000000', .45); g.lineWidth = 2.5; g.beginPath(); g.arc(64, y, 14, 0, 7); g.stroke(); }
}

/* Knit ribbing: a waistband or a cuff, with stripes across it. */
function rib(k, g, x, y, w, h, base, stripes) {
  g.save(); g.translate(x, y);
  g.save(); g.filter = 'blur(12px)'; g.fillStyle = k.alpha('#000000', .55); g.fillRect(0, -6, w, 30); g.restore();
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (const [a, b, c] of stripes) { g.fillStyle = c; g.fillRect(0, a, w, b - a); }
  for (let i = 0; i < w; i += 11) { g.fillStyle = k.alpha('#000000', .30); g.fillRect(i, 0, 3, h); g.fillStyle = k.alpha('#ffe6c8', .08); g.fillRect(i + 5, 0, 2, h); }
  g.fillStyle = k.ramp(g, 0, 0, 0, 60, [[0, k.alpha('#000000', .45)], [1, k.alpha('#000000', 0)]]); g.fillRect(0, 0, w, 60);
  g.restore();
}

/* The lower front of a jacket, under the chest: the edge and snaps go on, a leather welt pocket, the waistband. */
const lower = (k, P) => k.canvas(W, 1500, (g) => {
  if (P.mirror) { g.translate(W, 0); g.scale(-1, 1); }
  edge(k, g, 0, 1000, 200, P.snap);
  g.save(); g.beginPath(); g.moveTo(1000, -10); g.bezierCurveTo(1010, 300, 1030, 700, 1050, 1010); g.lineTo(W + 10, 1010); g.lineTo(W + 10, -10); g.closePath(); g.clip();
  g.fillStyle = k.ramp(g, 900, 0, 1080, 0, P.sleeve); g.fillRect(990, 0, 100, 1010); g.restore();
  g.strokeStyle = k.alpha('#1a0c06', .65); g.lineWidth = 7; g.beginPath(); g.moveTo(1000, -10); g.bezierCurveTo(1010, 300, 1030, 700, 1050, 1010); g.stroke();
  g.setLineDash([10, 8]); g.strokeStyle = P.seam; g.lineWidth = 2.5; g.beginPath(); g.moveTo(1018, -10); g.bezierCurveTo(1028, 300, 1048, 700, 1068, 1010); g.stroke(); g.setLineDash([]);
  rib(k, g, -10, 1000, W + 20, 500, P.collar, P.band);
  if (P.pocket === false) return;
  // the welt pocket
  g.save(); g.translate(740, 600); g.rotate(-.16);
  g.save(); g.filter = 'blur(9px)'; g.fillStyle = k.alpha('#000000', .5); g.fillRect(-196, -18, 400, 62); g.restore();
  g.fillStyle = k.ramp(g, 0, -28, 0, 28, P.welt); g.fillRect(-200, -28, 400, 56);
  g.fillStyle = k.alpha('#000000', .55); g.fillRect(-190, -2, 380, 5);
  g.setLineDash([8, 6]); g.strokeStyle = P.seam; g.lineWidth = 2; g.strokeRect(-192, -21, 384, 42); g.setLineDash([]);
  g.restore();
}, 1);

/* Cream leather, filling the frame right of a seam: the sleeve, seen close. Pebbled, with a soft sheen. */
const leather = (k, w, h, seam, stops) => k.canvas(w, h, (g) => {
  const r = k.rng(11), x = (y) => seam + 40 * Math.sin(y * .0016 + 1);
  const shape = (dx) => { g.beginPath(); g.moveTo(x(0) + dx, -10); for (let y = 0; y <= h + 20; y += 20) g.lineTo(x(y) + dx, y); g.lineTo(w + 10, h + 20); g.lineTo(w + 10, -10); g.closePath(); };
  g.save(); g.filter = 'blur(16px)'; g.fillStyle = k.alpha('#000000', .6); shape(-14); g.fill(); g.restore();
  g.save(); shape(0); g.clip();
  g.fillStyle = k.ramp(g, seam, 0, w, 0, stops); g.fillRect(0, 0, w, h);
  g.filter = 'blur(40px)'; for (let i = 0; i < 6; i++) { const y = r() * h; g.strokeStyle = k.alpha(i % 2 ? '#ffffff' : '#6a5438', .22); g.lineWidth = 40 + r() * 60; g.beginPath(); g.moveTo(seam, y); g.bezierCurveTo(w * .4, y + 120, w * .7, y - 80, w + 40, y + 60 * r()); g.stroke(); } g.filter = 'none';
  k.stipple(g, r, 420000, () => [.55, '#7a6648', .16]); k.stipple(g, r, 160000, () => [.5, '#ffffff', .18]);
  g.restore();
  g.strokeStyle = k.alpha('#1a0c06', .7); g.lineWidth = 7; g.beginPath(); for (let y = 0; y <= h; y += 20) y ? g.lineTo(x(y), y) : g.moveTo(x(y), y); g.stroke();
  g.setLineDash([12, 9]); g.strokeStyle = '#8a7250'; g.lineWidth = 3; g.beginPath(); for (let y = 0; y <= h; y += 20) y ? g.lineTo(x(y) + 22, y) : g.moveTo(x(y) + 22, y); g.stroke(); g.setLineDash([]);
}, 1);

/* A sleeve seen from the front, as a band: round, so lit in the middle and dark at both edges, with a seam down each side. */
const sleeve = (k, w, h, stops) => k.canvas(w + 60, h, (g) => {
  const r = k.rng(21);
  g.save(); g.filter = 'blur(18px)'; g.fillStyle = k.alpha('#000000', .7); g.fillRect(18, 0, w + 24, h); g.restore();
  g.save(); g.translate(30, 0); g.beginPath(); g.rect(0, 0, w, h); g.clip();
  g.fillStyle = k.ramp(g, 0, 0, w, 0, stops); g.fillRect(0, 0, w, h);
  g.filter = 'blur(36px)'; for (let i = 0; i < 7; i++) { const y = r() * h; g.strokeStyle = k.alpha(i % 2 ? '#fffaf0' : '#5e4a30', .2); g.lineWidth = 30 + r() * 50; g.beginPath(); g.moveTo(-20, y); g.quadraticCurveTo(w / 2, y + 90 * (r() - .5), w + 20, y + 40); g.stroke(); } g.filter = 'none';
  k.stipple(g, r, 380000, () => [.55, '#7a6648', .16]); k.stipple(g, r, 140000, () => [.5, '#ffffff', .16]);
  g.setLineDash([12, 9]); g.strokeStyle = '#8a7250'; g.lineWidth = 3; for (const x of [22, w - 22]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } g.setLineDash([]);
  g.restore();
}, 1);

/* A strip of cream felt with stitched edges, for words. */
const strip = (k, w, h) => k.canvas(w + 60, h + 60, (g) => {
  g.translate(30, 30);
  g.fillStyle = k.alpha('#000000', .4); g.filter = 'blur(8px)'; g.fillRect(8, 10, w, h); g.filter = 'none';
  g.fillStyle = k.ramp(g, 0, 0, w, h, [[0, '#f6ead2'], [1, '#d8c6a4']]); g.fillRect(0, 0, w, h);
  g.setLineDash([9, 7]); g.strokeStyle = '#7a4a2a'; g.lineWidth = 2.5; g.strokeRect(12, 12, w - 24, h - 24); g.setLineDash([]);
}, 1);

/* A pin-back button: a shadow on the wool, a rim, a face, a ring. The gloss goes over its words, in draw(). */
const button = (k, R, rim, face) => k.canvas(2 * R + 80, 2 * R + 80, (g) => {
  const c = R + 40;
  g.save(); g.filter = 'blur(14px)'; g.fillStyle = k.alpha('#000000', .6); g.beginPath(); g.arc(c + 16, c + 22, R, 0, 7); g.fill(); g.restore();
  g.fillStyle = rim; g.beginPath(); g.arc(c, c, R, 0, 7); g.fill();
  g.fillStyle = k.ramp(g, c - R, c - R, c + R, c + R, face); g.beginPath(); g.arc(c, c, R - R * .13, 0, 7); g.fill();
  g.strokeStyle = k.alpha('#fff4e0', .8); g.lineWidth = 2; g.beginPath(); g.arc(c, c, R - R * .065, 0, 7); g.stroke();
  g.fillStyle = k.ramp(g, c - R, c - R, c + R, c + R, [[0, k.alpha('#ffffff', 0)], [.5, k.alpha('#000000', 0)], [1, k.alpha('#000000', .25)]]); g.beginPath(); g.arc(c, c, R, 0, 7); g.fill();
}, 1);

/* A felt pennant ribbon with a notched end and stitched edges, as long as its number says. */
const ribbon = (k, len, h, base, stitch) => k.canvas(len + 60, h + 60, (g) => {
  const r = k.rng(len | 0), shape = () => { g.beginPath(); g.moveTo(0, 0); g.lineTo(len, 0); g.lineTo(len - 44, h / 2); g.lineTo(len, h); g.lineTo(0, h); g.closePath(); };
  g.translate(10, 30);
  g.save(); g.filter = 'blur(9px)'; g.fillStyle = k.alpha('#000000', .55); g.translate(9, 12); shape(); g.fill(); g.restore();
  g.save(); shape(); g.clip();
  g.fillStyle = k.ramp(g, 0, 0, 0, h, [[0, k.blend(base, '#ffffff', .12)], [1, k.blend(base, '#000000', .25)]]); g.fillRect(0, 0, len, h);
  k.stipple(g, r, 90000, () => [.6, '#000000', .12]); k.stipple(g, r, 50000, () => [.5, '#ffffff', .08]);
  g.restore();
  g.setLineDash([10, 8]); g.strokeStyle = stitch; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 12); g.lineTo(len - 14, 12); g.lineTo(len - 52, h / 2); g.lineTo(len - 14, h - 12); g.lineTo(0, h - 12); g.stroke(); g.setLineDash([]);
}, 1);

/* A woven garment label. */
const woven = (k, w, h) => k.canvas(w + 40, h + 40, (g) => {
  g.translate(20, 20);
  g.save(); g.filter = 'blur(6px)'; g.fillStyle = k.alpha('#000000', .45); g.fillRect(6, 8, w, h); g.restore();
  g.fillStyle = '#f4f1ea'; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 3) { g.fillStyle = k.alpha('#8a8070', .12); g.fillRect(0, y, w, 1); }
  for (let x = 0; x < w; x += 3) { g.fillStyle = k.alpha('#8a8070', .06); g.fillRect(x, 0, 1, h); }
  g.fillStyle = '#c84a1a'; g.fillRect(0, 0, w, 8); g.fillRect(0, h - 8, w, 8);
  g.setLineDash([7, 6]); g.strokeStyle = '#7a6a58'; g.lineWidth = 2; for (const x of [10, w - 10]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } g.setLineDash([]);
}, 1);

/* ---------- sewing, every frame ---------- */

/** Words sewn on as chenille with a cream and an inner felt border. */
function sew(k, L, words, x, y, { size = 200, font = 'number', align = 'center', fit = 0, turn = 0, hue = null, ow = null, iw = null } = {}) {
  let fs = size; if (fit) { const w = k.measure(String(words), { font, size }).width; if (w > fit) fs = size * fit / w; }
  const O = ow ?? fs * .085, I = iw ?? fs * .042, o = { font, size: fs, align, turn };
  k.text(L.patch, words, x, y, { ...o, color: '#0000ff', edge: '#0000ff', edgeWidth: O });
  k.text(L.patch, words, x, y, { ...o, color: '#ff0000', edge: '#00ff00', edgeWidth: I });
  if (hue) k.text(L.tint, words, x, y, { ...o, color: hue });
}
/** A shape sewn on: chenille in felt borders, or felt alone. */
function patch(L, path, O, I, { chenille = true, hue = null } = {}) {
  const g = L.patch; g.save(); g.lineJoin = 'round';
  g.fillStyle = g.strokeStyle = '#0000ff'; g.lineWidth = 2 * O; g.stroke(path); g.fill(path);
  if (I > 0) { g.strokeStyle = '#00ff00'; g.lineWidth = 2 * I; g.stroke(path); }
  g.fillStyle = chenille ? '#ff0000' : '#00ff00'; g.fill(path); g.restore();
  if (hue && chenille) { L.tint.fillStyle = hue; L.tint.fill(path); }
}
/** Thread: a stroke in satin, or dashed for a running stitch. */
function thread(L, path, color, width, dash = null) { const g = L.emb; g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = color; g.lineWidth = width; if (dash) g.setLineDash(dash); g.stroke(path); g.restore(); }
/** Script stitched in, from left to right as q goes from 0 to 1. */
function stitch(k, L, words, x, y, q, { size = 180, color = ORANGE, turn = 0, align = 'center', fit = 0 } = {}) {
  if (q <= 0) return; const w = k.measure(String(words), { font: 'script', size }).width + 80, x0 = align === 'center' ? x - w / 2 : x - 40;
  L.emb.save(); L.emb.beginPath(); L.emb.rect(x0, y - size * 1.4, w * q, size * 2.4); L.emb.clip();
  k.text(L.emb, words, x, y, { font: 'script', size, color, align, turn, fit }); L.emb.restore();
}
/** Grows what fn draws out of (x, y), by q: a pop. */
function grow(gs, x, y, q, fn) { if (q <= .001) return; for (const g of gs) { g.save(); g.translate(x, y); g.scale(q, q); g.translate(-x, -y); } fn(); for (const g of gs) g.restore(); }
const put = (g, c, x, y, turn = 0) => { g.save(); g.translate(x, y); g.rotate(turn); g.drawImage(c, -c.w / 2, -c.h / 2, c.w, c.h); g.restore(); };
const gloss = (k, g, x, y, R) => { g.save(); g.fillStyle = k.alpha('#ffffff', .22); g.beginPath(); g.ellipse(x - R * .32, y - R * .48, R * .56, R * .24, -.5, 0, 7); g.fill(); g.restore(); };
const star = (x, y, r, turn = 0) => { const p = new Path2D(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + turn + i * Math.PI / 5, q = i % 2 ? r * .46 : r; i ? p.lineTo(x + q * Math.cos(a), y + q * Math.sin(a)) : p.moveTo(x + q * Math.cos(a), y + q * Math.sin(a)); } p.closePath(); return p; };
const disc = (x, y, r) => { const p = new Path2D(); p.arc(x, y, r, 0, Math.PI * 2); return p; };
const bar = (x, y, w, h) => { const p = new Path2D(); p.roundRect(x, y, w, h, h / 2); return p; };
const line = (pts) => { const p = new Path2D(); pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); return p; };
const ball = (x, y, w, h, turn) => { const c = Math.cos(turn), s = Math.sin(turn), P = (a, b) => [x + a * c - b * s, y + a * s + b * c], p = new Path2D(); p.moveTo(...P(-w / 2, 0)); p.quadraticCurveTo(...P(0, -h), ...P(w / 2, 0)); p.quadraticCurveTo(...P(0, h), ...P(-w / 2, 0)); p.closePath(); return { p, P }; };
/** A needle, on top of everything, with its eye at the back. */
function needle(k, g, x, y, turn) {
  g.save(); g.translate(x, y); g.rotate(turn);
  g.fillStyle = k.alpha('#000000', .35); g.beginPath(); g.ellipse(8, 12, 120, 6, 0, 0, 7); g.fill();
  g.fillStyle = k.ramp(g, 0, -6, 0, 6, [[0, '#ffffff'], [.4, '#c8ccd4'], [1, '#5a5e66']]); g.beginPath(); g.moveTo(-120, 0); g.quadraticCurveTo(-60, -5, 110, -4); g.quadraticCurveTo(116, 0, 110, 4); g.quadraticCurveTo(-60, 5, -120, 0); g.fill();
  g.fillStyle = '#2a1a10'; g.beginPath(); g.ellipse(88, 0, 9, 2, 0, 0, 7); g.fill(); g.restore();
}

/* ---------- the shots ---------- */

/* The chest from the still: the pick in chenille, the name in satin, the felt strip, the button. */
function chest(k, t, s, L, { pin = 1 } = {}) {
  const pick = k.stat('shedeur_draft_pick');
  L.art.drawImage(s.brown, 0, 0, W, H);
  put(L.art, s.strip680, 512, 1214, -.012);
  sew(k, L, pick.show(), 452, 868, { size: 480, fit: 660, ow: 36, iw: 18 });
  k.text(L.emb, 'Shedeur', 476, 1074, { font: 'script', size: 190, color: ORANGE, align: 'center', fit: 560, turn: -5 });
  k.text(L.type, pick.label.upper(), 512, 1229, { font: 'label', size: 40, color: INK, align: 'center', track: .08, fit: 600, turn: -.7 });
  grow([L.art, L.type], PIN[0], PIN[1], pin, () => {
    put(L.art, s.pin124, PIN[0], PIN[1]);
    k.text(L.type, 'THE NEXT', PIN[0], PIN[1] - 6, { font: 'label', size: 44, color: INK, align: 'center', track: .06, fit: 172, turn: 6 });
    k.text(L.type, 'PURDY?', PIN[0] - 4, PIN[1] + 56, { font: 'number', size: 54, color: '#c8501a', align: 'center', fit: 164, turn: 6 });
    gloss(k, L.type, PIN[0], PIN[1], PIN[2]);
  });
}

const SHOTS = {
  /* 144, sewn on his chest: the picked still. */
  hook: {
    cam: (k, t) => { const q = k.ease(t, 0, k.end('hook')); return { x: 540 - 14 * q, y: 960 - 34 * q, z: 1 + .045 * q }; },
    draw: (k, t, s, L) => chest(k, t, s, L),
  },
  /* 81%: a round patch on the leather sleeve, its satin ring sewn 81 percent of the way around. */
  hot: {
    cam: (k, t) => { const q = k.ease(t, k.start('hot'), k.end('hot')); return { x: 590, y: 830 + 20 * q, z: 1.1 - .1 * q, r: .035 - .045 * q }; },
    draw: (k, t, s, L) => {
      const cmp = k.stat('shedeur_last2_cmp_pct'), starts = k.stat('shedeur_last2_starts'), { cue } = k, cx = 600, cy = 760, R = 330;
      L.art.drawImage(s.leather, -170, -260, s.leather.w, s.leather.h);
      patch(L, disc(cx, cy, R - 34), 34, 0, { chenille: false });
      const q = k.ease(t, cue.completing - .1, cue.pct + .55), a0 = -Math.PI / 2, full = Math.PI * 2 * cmp.value / 100;
      const rest = new Path2D(); rest.arc(cx, cy, R - 17, a0 + full, a0 + Math.PI * 2); thread(L, rest, '#7a4426', 5, [14, 11]);
      if (q > 0) { const done = new Path2D(); done.arc(cx, cy, R - 17, a0, a0 + full * q); thread(L, done, ORANGE, 22); }
      grow([L.patch, L.tint], cx, cy, k.pop(t, cue.completing - .15, .45), () => sew(k, L, k.say('{}%', cmp.show(q)), cx, cy + 70, { size: 230, fit: 470 }));
      stitch(k, L, k.say('{} starts in', starts), cx, cy + 205, k.ease(t, cue.starts - .1, cue.starts + .55), { size: 100, turn: -4 });
      put(L.art, s.strip560, cx, 1150, .012);
      k.text(L.type, 'OF HIS PASSES COMPLETED', cx, 1164,{ font: 'label', size: 36, color: INK, align: 'center', track: .08, fit: 480, turn: .7 });
    },
  },
  /* Top 5 pinned up by the collar, and a thread that runs all the way down the panel to the 5th round. */
  slide: {
    cam: (k, t) => { const { cue } = k, a = k.ease(t, k.start('slide'), cue.slid), m = k.move(t, cue.slid - .15, cue.round - cue.slid + .55); return { x: 540 + 12 * a, y: k.mix(790 - 40 * a, 2480, m), z: k.mix(1.07 - .06 * a, 1.0, m) }; },
    draw: (k, t, s, L) => {
      const { cue } = k, round = k.stat('shedeur_draft_round'), proj = k.stat('shedeur_projected_high'), X = (y) => 500 + 60 * Math.sin((y - 960) * .004);
      L.art.drawImage(s.brownL, 0, 0, W, H); L.art.drawImage(s.lowerL, 0, H, W, 1500);
      stitch(k, L, 'Sanders', 500, 470, k.ease(t, cue.sanders - .1, cue.sanders + .5), { size: 170, turn: -6 });
      const q = k.ease(t, cue.slid - .05, cue.round + .15), y1 = k.mix(980, 2600, q);
      if (q > 0) { const pts = []; for (let y = 980; y <= y1; y += 12) pts.push([X(y), y]); thread(L, line(pts), ORANGE, 9, [26, 16]); if (q < 1) needle(k, L.type, X(y1), y1 + 70, Math.PI / 2 + .2); }
      grow([L.art, L.type], 500, 800, k.pop(t, cue.top - .15, .5), () => {
        put(L.art, s.pin150, 500, 800);
        k.text(L.type, 'PROJECTED', 500, 742, { font: 'label', size: 34, color: INK, align: 'center', track: .1, fit: 210 });
        k.text(L.type, proj.show().upper(), 500, 846, { font: 'number', size: 92, color: '#c8501a', align: 'center', fit: 230 });
        gloss(k, L.type, 500, 800, 150);
      });
      grow([L.patch, L.tint], 520, 2740, k.pop(t, cue.round + .05, .5), () => sew(k, L, k.say('ROUND {}', round), 520, 2800, { size: 200, fit: 800 }));
    },
  },
  /* The sleeve, at an angle: seven chenille stripes for touchdowns, ten felt ones for interceptions. */
  rookie: {
    cam: (k, t) => { const q = k.ease(t, k.start('rookie'), k.end('rookie')); return { x: 540, y: 840 + 50 * q, z: 1.03 + .06 * q, r: -.12 + .05 * q }; },
    draw: (k, t, s, L) => {
      const { cue } = k, td = k.stat('shedeur_2025_td'), int = k.stat('shedeur_2025_int');
      L.art.drawImage(s.sleeve, 80, -500, s.sleeve.w, s.sleeve.h);
      L.art.drawImage(s.cuff, 110, 1460, s.cuff.w, s.cuff.h);
      put(L.art, s.label, 540, 230, -.02);
      k.text(L.type, 'ROOKIE SEASON · 2025', 540, 244, { font: 'label', size: 34, color: '#3a2a20', align: 'center', track: .12, fit: 380, turn: -1.1 });
      const a = k.ease(t, cue.td7 - .05, cue.td7 + .7), b = k.ease(t, cue.int10 - .05, cue.int10 + .85);
      k.text(L.type, 'TOUCHDOWNS', 640, 370, { font: 'label', size: 34, color: '#6a4a2a', align: 'center', track: .14, opacity: k.out(t, cue.td7 - .1, .4) });
      for (let i = 0; i < Math.floor(a * td.value + 1e-6); i++) patch(L, bar(400, 400 + i * 46, 480, 24), 6, 3);
      if (a > 0) sew(k, L, td.show(a), 250, 640, { size: 230 });
      k.text(L.type, 'INTERCEPTIONS', 640, 770, { font: 'label', size: 34, color: '#6a4a2a', align: 'center', track: .14, opacity: k.out(t, cue.int10 - .1, .4) });
      for (let i = 0; i < Math.floor(b * int.value + 1e-6); i++) patch(L, bar(400, 800 + i * 42, 480, 22), 6, 0, { chenille: false });
      if (b > 0) sew(k, L, int.show(b), 240, 1110, { size: 210 });
    },
  },
  /* Brady's jacket, navy: the camera comes down it, 199 is sewn on, then eleven stars and three empty ones. */
  brady: {
    u: NAVY,
    cam: (k, t) => { const { cue } = k, a = k.move(t, k.start('brady') + .2, cue.brady - k.start('brady') - .1), b = k.move(t, cue.shot - .1, 1.1); return { x: k.mix(430, 580, a), y: k.mix(k.mix(470, 900, a), 1180, b), z: k.mix(1.32, 1.0, a), r: k.mix(.05, -.03, a) }; },
    draw: (k, t, s, L) => {
      const { cue } = k, pick = k.stat('brady_draft_pick'), w = k.stat('brady_2001_wins'), l = k.stat('brady_2001_losses');
      L.art.drawImage(s.navy, 0, 0, W, H); L.art.drawImage(s.lowerN, 0, H, W, 1500);
      grow([L.art, L.type], 330, 330, k.pop(t, k.start('brady') + .35, .5) * (1 - k.ease(t, cue.b199, cue.b199 + .35)), () => {
        put(L.art, s.pin124, 330, 330);
        k.text(L.type, 'SEEN THIS', 330, 318, { font: 'label', size: 40, color: INK, align: 'center', track: .06, fit: 180, turn: -6 });
        k.text(L.type, 'BEFORE?', 334, 374, { font: 'number', size: 50, color: '#c8202e', align: 'center', fit: 170, turn: -6 });
        gloss(k, L.type, 330, 330, 124);
      });
      stitch(k, L, 'Brady', 600, 1012, k.ease(t, cue.brady - .1, cue.brady + .45), { size: 190, color: SILVER, turn: -4 });
      const q = k.ease(t, cue.b199 - .3, cue.b199 + .45);
      grow([L.patch, L.tint], 600, 700, k.pop(t, cue.b199 - .35, .4), () => sew(k, L, pick.show(q), 600, 830, { size: 430, fit: 600 }));
      grow([L.art, L.type], 600, 1130, k.out(t, cue.b199 + .3, .4), () => { put(L.art, s.strip680, 600, 1130, .012); k.text(L.type, pick.label.upper(), 600, 1143, { font: 'label', size: 34, color: '#1e2846', align: 'center', track: .06, fit: 600, turn: .7 }); });
      grow([L.art, L.type], 600, 1245, k.out(t, cue.shot + .4, .4), () => { put(L.art, s.strip420, 600, 1245, -.01); k.text(L.type, 'RECORD AS A STARTER', 600, 1257, { font: 'label', size: 30, color: '#1e2846', align: 'center', track: .1, fit: 360, turn: -.6 }); });
      grow([L.patch, L.tint], 600, 1380, k.pop(t, cue.b113 - .1, .45), () => sew(k, L, k.say('{}-{}', w, l), 600, 1440, { size: 150 }));
      for (let i = 0; i < w.value + l.value; i++) {
        const x = 600 + ((i % 7) - 3) * 64, y = 1510 + Math.floor(i / 7) * 60, p = k.pop(t, cue.b113 + i * .06, .35);
        if (p <= 0) continue;
        if (i < w.value) grow([L.patch, L.tint], x, y, p, () => patch(L, star(x, y, 25), 5, 2.5, { hue: SILVER }));
        else grow([L.emb], x, y, p, () => thread(L, star(x, y, 24), SILVER, 3, [6, 5]));
      }
    },
  },
  /* Purdy's jacket, scarlet: the camera sinks to 262 at the bottom, then rises to the pins and five gold stars. */
  purdy: {
    u: SCARLET,
    cam: (k, t) => { const { cue } = k, a = k.move(t, cue.last - .35, 1.0), b = k.move(t, cue.week - .45, 1.1), q = k.ease(t, k.start('purdy'), k.end('purdy')); return { x: 540 + 20 * q, y: k.mix(k.mix(690, 990, a), 945, b), z: k.mix(k.mix(1.06, 1.0, a), .98, b) }; },
    draw: (k, t, s, L) => {
      const { cue } = k, pick = k.stat('purdy_draft_pick'), wk = k.stat('purdy_took_over_week'), w = k.stat('purdy_2022_wins'), l = k.stat('purdy_2022_losses');
      L.art.drawImage(s.scarlet, 0, 0, W, H); L.art.drawImage(s.lowerS, 0, H, W, 1500);
      stitch(k, L, 'Purdy', 520, 380, k.ease(t, cue.purdy - .1, cue.purdy + .45), { size: 220, color: GOLD, turn: -6 });
      const q = k.ease(t, cue.p262 - .35, cue.p262 + .5);
      grow([L.patch, L.tint], 520, 1100, k.pop(t, cue.p262 - .4, .45), () => sew(k, L, pick.show(q), 520, 1235, { size: 460, fit: 700 }));
      grow([L.art, L.type], 250, 730, k.pop(t, cue.week - .1, .5), () => {
        put(L.art, s.pin124, 250, 730);
        k.text(L.type, 'TOOK OVER', 250, 695, { font: 'label', size: 30, color: INK, align: 'center', track: .08, fit: 180 });
        k.text(L.type, k.say('WEEK {}', wk), 250, 765, { font: 'number', size: 52, color: '#b01e22', align: 'center', fit: 190 });
        gloss(k, L.type, 250, 730, 124);
      });
      grow([L.art, L.type], 515, 760, k.pop(t, cue.same - .1, .5), () => {
        put(L.art, s.pinOrange124, 515, 760);
        k.text(L.type, 'SAME AS', 515, 742, { font: 'label', size: 36, color: CREAM, align: 'center', track: .08, fit: 180, turn: -5 });
        k.text(L.type, 'SHEDEUR', 518, 794, { font: 'number', size: 44, color: '#fff6e4', align: 'center', fit: 196, turn: -5 });
        gloss(k, L.type, 515, 760, 124);
      });
      for (let i = 0; i < w.value; i++) { const x = 280 + i * 120, y = 540 - 18 * Math.sin(Math.PI * i / (w.value - 1)); grow([L.patch, L.tint], x, y, k.pop(t, cue.p50 + i * .09, .4), () => patch(L, star(x, y, 42), 7, 3.5, { hue: GOLD })); }
      grow([L.patch, L.tint], 775, 760, k.pop(t, cue.p50 + .45, .45), () => sew(k, L, k.say('{}-{}', w, l), 775, 805, { size: 120 }));
    },
  },
  /* Back on his jacket, and down it, past where Watson went down: two footballs, two wins, three stripes, and no interceptions. */
  now: {
    cam: (k, t) => { const { cue } = k, a = k.ease(t, k.start('now'), cue.down), m = k.move(t, cue.down - .7, 1.15); return { x: 540 - 20 * a, y: k.mix(960 + 60 * a, 2250, m), z: k.mix(1.0 + .08 * a, 1.0, m) }; },
    draw: (k, t, s, L) => {
      const { cue } = k, st = k.stat('shedeur_last2_starts'), wi = k.stat('shedeur_last2_wins'), td = k.stat('shedeur_last2_td'), int = k.stat('shedeur_last2_int');
      chest(k, t, s, L); L.art.drawImage(s.lower, 0, H, W, 1500);
      for (let i = 0; i < st.value; i++) {
        const x = 330 + i * 300, y = 1800, p = k.pop(t, cue.two_starts - .1 + i * .15, .45);
        grow([L.patch, L.tint, L.emb], x, y, p, () => { const { p: f, P } = ball(x, y, 230, 120, -.22); patch(L, f, 9, 4.5, { hue: '#a8541e' }); thread(L, line([P(-60, 0), P(60, 0)]), '#fff6e8', 6); for (let j = -2; j <= 2; j++) thread(L, line([P(j * 22, -16), P(j * 22, 16)]), '#fff6e8', 5); });
        if (i < wi.value) { const sx = x + 110, sy = 1690; grow([L.patch, L.tint], sx, sy, k.pop(t, cue.two_wins - .1 + i * .15, .4), () => patch(L, star(sx, sy, 38), 6, 3, { hue: '#ffc04a' })); }
      }
      grow([L.art, L.type], 540, 1950, k.out(t, cue.two_starts - .1, .4), () => {
        put(L.art, s.strip560, 540, 1950, -.01);
        k.text(L.type, t < cue.two_wins - .05 ? k.say('{} STARTS', st) : k.say('{} STARTS · {} WINS', st, wi), 540, 1964, { font: 'label', size: 38, color: INK, align: 'center', track: .1, fit: 480, turn: -.6 });
      });
      grow([L.patch, L.tint], 300, 2180, k.pop(t, cue.three - .1, .45), () => sew(k, L, k.say('{} TD', td), 300, 2230, { size: 150 }));
      for (let i = 0; i < td.value; i++) { const p = k.pop(t, cue.three + .15 + i * .1, .35); grow([L.patch, L.tint], 300, 2290 + i * 44, p, () => patch(L, bar(180, 2280 + i * 44, 240, 22), 6, 3)); }
      grow([L.patch, L.tint], 720, 2180, k.pop(t, cue.zero - .1, .45), () => sew(k, L, k.say('{} INT', int), 720, 2230, { size: 150 }));
      grow([L.emb], 720, 2320, k.out(t, cue.zero + .2, .4), () => { const r = new Path2D(); r.roundRect(600, 2280, 240, 110, 14); thread(L, r, '#d8c09a', 4, [10, 8]); });
    },
  },
  /* 16 cross-stitches in an unbroken row, sewn one per completion. */
  streak: {
    cam: (k, t) => { const q = k.ease(t, k.start('streak'), k.end('streak')); return { x: 540 + 30 * q, y: 880, z: 1.08 - .08 * q, r: .05 - .035 * q }; },
    draw: (k, t, s, L) => {
      const { cue } = k, rec = k.stat('shedeur_record_streak'), q = k.ease(t, cue.atlanta - .1, cue.n16 + .1), P = (i) => [140 + i * 52, 1240 - 320 * Math.pow(i / (rec.value - 1), 1.25) + 16 * Math.sin(i * 1.3)];
      if (q > 0) sew(k, L, rec.show(q), 470, 620, { size: 400, fit: 520 });
      put(L.art, s.strip680, 520, 760, .015);
      k.text(L.type, 'STRAIGHT COMPLETIONS TO START A GAME', 520, 773, { font: 'label', size: 34, color: INK, align: 'center', track: .06, fit: 600, turn: .9 });
      const n = Math.floor(q * rec.value + 1e-6), pts = [];
      for (let i = 0; i < n; i++) { const [x, y] = P(i); pts.push([x, y]); thread(L, line([[x - 20, y - 20], [x + 20, y + 20]]), ORANGE, 10); thread(L, line([[x + 20, y - 20], [x - 20, y + 20]]), ORANGE, 10); }
      if (q > 0 && q < 1) { const [x, y] = P(n); needle(k, L.type, x + 40, y - 70, -.9); }
      grow([L.art, L.type], 850, 330, k.pop(t, cue.record - .2, .5), () => {
        put(L.art, s.pin124, 850, 330);
        k.text(L.type, 'BROWNS', 850, 322, { font: 'label', size: 44, color: INK, align: 'center', track: .06, fit: 180, turn: 6 });
        k.text(L.type, 'RECORD', 846, 378, { font: 'number', size: 50, color: '#c8501a', align: 'center', fit: 170, turn: 6 });
        gloss(k, L.type, 850, 330, 124);
      });
    },
  },
  /* Three felt ribbons, as long as each draft pick: the two that came from nowhere slide in, and the light finds him. */
  twist: {
    cam: (k, t) => { const q = k.ease(t, k.start('twist'), k.end('twist')); return { x: 540 + 10 * q, y: 820 + 40 * q, z: 1.0 + .05 * q }; },
    draw: (k, t, s, L, cam) => {
      const { cue } = k, proj = k.stat('shedeur_projected_high');
      put(L.art, s.strip560, 540, 230, -.01);
      k.text(L.type, 'OVERALL DRAFT PICK', 540, 244, { font: 'label', size: 38, color: INK, align: 'center', track: .12, fit: 480, turn: -.6 });
      for (const r of s.rows) {
        const slide = r.late ? k.move(t, cue.nowhere - 1.0, 1.0) : 1, q = r.late ? k.ease(t, cue.nowhere - 1.0, cue.nowhere + .1) : 1, dx = -(1 - slide) * (r.len + 160);
        if (slide <= 0) continue;
        L.art.drawImage(r.art, 70 + dx, r.y - 30, r.art.w, r.art.h);
        for (const g of [L.patch, L.tint, L.emb]) { g.save(); g.translate(dx, 0); }
        k.text(L.emb, r.name, 96, r.y - 26, { font: 'script', size: 120, color: r.thread, turn: -3 });
        sew(k, L, r.pick.show(q), 80 + r.len - 70, r.y + 106, { size: 116, align: 'right', hue: r.hue });
        for (const g of [L.patch, L.tint, L.emb]) g.restore();
      }
      grow([L.art, L.type], 800, 1010, k.pop(t, cue.biggest - .1, .5), () => {
        put(L.art, s.pin124, 800, 1010);
        k.text(L.type, 'PROJECTED', 800, 978, { font: 'label', size: 30, color: INK, align: 'center', track: .1, fit: 180, turn: 5 });
        k.text(L.type, proj.show().upper(), 798, 1046, { font: 'number', size: 62, color: '#c8501a', align: 'center', fit: 180, turn: 5 });
        gloss(k, L.type, 800, 1010, 124);
      });
      grow([L.patch, L.tint], 420, 1120, k.pop(t, cue.doubted - .15, .5), () => sew(k, L, 'DOUBTED', 420, 1165, { size: 110, turn: -6, hue: '#e8482a' }));
      const sx = (300 - cam.x) * cam.z + 540, sy = (1000 - cam.y) * cam.z + 960;
      return { spot: [sx, sy, 640], spotk: k.ease(t, cue.nobody - .1, cue.nobody + .6) };
    },
  },
  /* The season in felt: eight chenille wins, five felt losses, his two among them; the playoff line; four games still to sew. */
  race: {
    cam: (k, t) => { const { cue } = k, a = k.move(t, cue.browns - .55, 1.1), b = k.move(t, cue.afc - .6, 1.1), c = k.ease(t, cue.left4, k.end('race')); return { x: k.mix(852, 540, a), y: k.mix(k.mix(760, 700, a), 1150, b), z: k.mix(k.mix(2.2, 1.0, a), .9, b) - .03 * c }; },
    draw: (k, t, s, L) => {
      const { cue } = k, w = k.stat('browns_wins'), l = k.stat('browns_losses'), ahead = k.stat('browns_games_ahead'), left = k.stat('browns_games_left'), st = k.stat('shedeur_last2_starts');
      grow([L.patch, L.tint], 540, 360, k.pop(t, cue.browns - .15, .5), () => sew(k, L, 'BROWNS', 540, 430, { size: 200, fit: 820 }));
      grow([L.patch, L.tint], 540, 560, k.pop(t, cue.browns + .3, .45), () => sew(k, L, k.say('{}-{}', w, l), 540, 610, { size: 140 }));
      const row = (n, i) => 540 + (i - (n - 1) / 2) * 104;
      for (let i = 0; i < w.value; i++) patch(L, disc(row(w.value, i), 770, 38), 7, 3.5);
      for (let i = 0; i < l.value; i++) patch(L, disc(row(l.value, i), 880, 38), 7, 0, { chenille: false });
      const his = k.out(t, cue.tiny - .3, .5);
      for (let i = w.value - st.value; i < w.value; i++) { const r = new Path2D(); r.arc(row(w.value, i), 770, 54, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * his); thread(L, r, CREAM, 6); }
      stitch(k, L, k.say('his {}', st), 852, 690, k.ease(t, cue.tiny - .2, cue.tiny + .4), { size: 64, color: CREAM, turn: -6 });
      const Y = 1180, lineQ = k.ease(t, cue.afc - .3, cue.afc + .5);
      if (lineQ > 0) { thread(L, line([[70, Y], [k.mix(70, 1010, lineQ), Y]]), CREAM, 6, [18, 12]); k.text(L.type, 'AFC PLAYOFF LINE', 1000, Y - 18, { font: 'label', size: 28, color: CREAM, align: 'right', track: .14, opacity: lineQ }); }
      grow([L.art, L.type], 250, Y - 112, k.pop(t, cue.afc - .1, .5), () => {
        put(L.art, s.pin96, 250, Y - 112);
        k.text(L.type, 'LAST SPOT', 250, Y - 134, { font: 'label', size: 22, color: INK, align: 'center', track: .08, fit: 130 });
        k.text(L.type, k.rank(7), 250, Y - 68, { font: 'number', size: 62, color: '#c8501a', align: 'center' });
        gloss(k, L.type, 250, Y - 112, 96);
      });
      const gap = ahead.value * 120, pq = k.out(t, cue.game1 - .3, .5);
      if (pq > 0) {
        thread(L, line([[880, Y + 15], [880, Y + 15 + (gap - 10) * pq]]), ORANGE, 6); thread(L, line([[860, Y + 10], [900, Y + 10]]), ORANGE, 6);
        if (pq > .9) thread(L, line([[860, Y + gap], [900, Y + gap]]), ORANGE, 6);
        grow([L.art, L.type], 520, Y + gap, pq, () => { put(L.art, s.strip560, 500, Y + gap, .01); k.text(L.type, k.say('PATRIOTS · {} GAME BACK', ahead), 500, Y + 13 + gap, { font: 'label', size: 34, color: INK, align: 'center', track: .06, fit: 480, turn: .6 }); });
      }
      for (let i = 0; i < left.value; i++) {
        const x = row(left.value, i), p = k.pop(t, cue.left4 - .1 + i * .12, .4), r = 36 + 3 * Math.sin(t * 4 - i) * k.out(t, cue.left4 + .6, .5);
        grow([L.emb], x, Y + 275, p, () => thread(L, disc(x, Y + 275, r), CREAM, 4, [10, 8]));
      }
      grow([L.art, L.type], 540, Y + 385, k.out(t, cue.left4 + .2, .4), () => { put(L.art, s.strip420, 540, Y + 385, -.01); k.text(L.type, k.say('{} GAMES LEFT', left), 540, Y + 398, { font: 'label', size: 34, color: INK, align: 'center', track: .1, fit: 360, turn: -.6 }); });
    },
  },
  /* Back on the chest, close on the button, and out to the whole patch with a second button: the question. */
  ask: {
    cam: (k, t) => { const { cue } = k, a = k.move(t, cue.hot2 - .7, 1.4), q = k.ease(t, k.start('ask'), cue.hot2); const e = k.ease(t, cue.hot2 + .7, k.end('ask')); return { x: k.mix(PIN[0] - 20 - 60 * q, 540, a), y: k.mix(PIN[1] + 40 + 30 * q, 880 + 20 * e, a), z: k.mix(1.7 + .35 * q, .96 - .03 * e, a), r: k.mix(-.04, 0, a) }; },
    draw: (k, t, s, L) => {
      const { cue } = k;
      chest(k, t, s, L, { pin: 1 + .1 * Math.sin(Math.PI * k.ease(t, cue.next - .15, cue.next + .4)) });
      grow([L.art, L.type], 340, 330, k.pop(t, cue.hot2 - .1, .5), () => {
        put(L.art, s.pinOrange124, 340, 330);
        k.text(L.type, 'OR JUST A', 340, 312, { font: 'label', size: 38, color: CREAM, align: 'center', track: .08, fit: 170, turn: -6 });
        k.text(L.type, 'HOT STREAK?', 344, 362, { font: 'number', size: 40, color: '#fff6e4', align: 'center', fit: 196, turn: -6 });
        gloss(k, L.type, 340, 330, 124);
      });
    },
  },
};

export function setup(k) {
  const brownSleeve = [[0, '#a8957a'], [.3, '#e8dcc4'], [.6, '#f6eedc'], [1, '#b8a68a']], brass = [[0, '#fff4cc'], [.3, '#e8b860'], [.8, '#9a6a24'], [1, '#5a3a10']];
  const B = { seed: 3, collar: '#3a2216', stripes: [[44, 70, '#f07020'], [92, 118, '#f07020']], snap: brass, sleeve: brownSleeve, fold: '#7a6548', seam: '#d8c09a', welt: [[0, '#f6eedc'], [1, '#bfae90']], band: [[70, 100, '#f07020'], [124, 154, '#f07020']] };
  const N = { seed: 5, mirror: true, collar: '#182040', stripes: [[44, 70, '#c8202e'], [92, 118, '#c8ccd6']], snap: [[0, '#ffffff'], [.3, '#c8ccd4'], [.8, '#6a6e78'], [1, '#2a2e36']], sleeve: [[0, '#7d828c'], [.3, '#c4c8d0'], [.6, '#e2e5ea'], [1, '#8a8f98']], fold: '#4a4e58', seam: '#f0f2f5', welt: [[0, '#e2e5ea'], [1, '#8a8f98']], band: [[70, 100, '#c8202e'], [124, 154, '#c8ccd6']] };
  const S = { seed: 7, collar: '#621012', stripes: [[44, 70, '#e2a63c'], [92, 118, '#f4ead2']], snap: brass, sleeve: [[0, '#9a7d44'], [.3, '#d8bc80'], [.6, '#ecd6a2'], [1, '#a88a50']], fold: '#6a5028', seam: '#fff0d0', welt: [[0, '#ecd6a2'], [1, '#9a7d44']], band: [[70, 100, '#e2a63c'], [124, 154, '#f4ead2']] };
  const picks = [k.stat('brady_draft_pick'), k.stat('purdy_draft_pick'), k.stat('shedeur_draft_pick')], most = Math.max(...picks.map((p) => p.value)), len = (p) => 820 * p.value / most;
  return {
    brown: jacket(k, B), brownL: jacket(k, { ...B, mirror: true, seed: 4 }), lower: lower(k, B), lowerL: lower(k, { ...B, mirror: true, pocket: false }),
    navy: jacket(k, N), lowerN: lower(k, N), scarlet: jacket(k, S), lowerS: lower(k, S),
    leather: leather(k, 1500, 2500, 330, [[0, '#bfae90'], [.18, '#e8dcc4'], [.5, '#f6eedc'], [1, '#b8a68a']]),
    sleeve: sleeve(k, 860, 2100, [[0, '#8e7a5c'], [.18, '#d6c8aa'], [.45, '#f6eedc'], [.78, '#dccfb4'], [1, '#8a765a']]),
    label: woven(k, 420, 70), cuff: k.canvas(860, 600, (g) => rib(k, g, 0, 0, 860, 600, '#3a2216', [[60, 96, '#f07020'], [120, 156, '#f07020']]), 1),
    strip680: strip(k, 680, 92), strip560: strip(k, 560, 84), strip420: strip(k, 420, 70),
    pin124: button(k, 124, '#c8501a', [[0, '#fff6e4'], [1, '#e0cca8']]), pin150: button(k, 150, '#c8501a', [[0, '#fff6e4'], [1, '#e0cca8']]),
    pin96: button(k, 96, '#c8501a', [[0, '#fff6e4'], [1, '#e0cca8']]), pinOrange: button(k, 96, '#f4e6cc', [[0, '#ff8a3a'], [1, '#c8501a']]), pinOrange124: button(k, 124, '#f4e6cc', [[0, '#ff8a3a'], [1, '#c8501a']]),
    rows: [
      { name: 'Brady', pick: picks[0], len: len(picks[0]), y: 380, thread: SILVER, hue: '#c8202e', late: true, art: ribbon(k, len(picks[0]), 140, '#24305a', '#c8ccd6') },
      { name: 'Purdy', pick: picks[1], len: len(picks[1]), y: 640, thread: GOLD, hue: '#e2a63c', late: true, art: ribbon(k, len(picks[1]), 140, '#8a1a1c', '#f4c662') },
      { name: 'Shedeur', pick: picks[2], len: len(picks[2]), y: 900, thread: ORANGE, hue: null, late: false, art: ribbon(k, len(picks[2]), 140, '#efe2c6', '#c8501a') },
    ],
  };
}

/* The cloth: wool under everything, then what is painted, then the felt patches with their stitched seam, the chenille, and
   the satin, each lit by the lamp. Its p is the screen; q is the jacket, so the weave moves with the camera. */
const CLOTH = `
float A(vec2 q){ return at(badge,q).a; }
float C(vec2 q){ return at(badge,q).r; }
float I(vec2 q){ vec4 b=at(badge,q); return clamp(b.r+b.g,0.,1.); }
float E(vec2 q){ return at(emb,q).a; }
float growE(vec2 p,float r){ float m=0.; for(int i=0;i<12;i++){ float a=float(i)*.5236; m=max(m,E(p+r*vec2(cos(a),sin(a)))); } return m; }
vec4 pixel(vec2 p){
  vec2 d=(p-vec2(540.,960.)-off)/zz; float cr=cos(-rot), sr=sin(-rot);
  vec2 q=vec2(cr*d.x-sr*d.y,sr*d.x+cr*d.y)+vec2(ox,oy);
  float fall=pow(clamp(1.-length(p-vec2(lx,ly))/1900.,0.,1.),1.3);
  float fibre=.86+.16*fb(q*.035)+.10*n(q*.6)+.05*n(q*1.7);
  float fold=.92+.10*smoothstep(-.4,.9,sin(q.x*.007+q.y*.0015+fb(q*.0025)*3.));
  vec3 c=wool*fibre*fold*(.42+.95*fall);
  c=over(c,at(art,p));
  vec4 B=at(badge,p); float cov=clamp(B.a,0.,1.), inn=clamp(B.r+B.g,0.,1.), core=clamp(B.r,0.,1.);
  vec2 so=vec2(12.,18.)*zz; float sh=0.; for(int i=0;i<8;i++){ float a=float(i)*.785; sh+=A(p-so+10.*zz*vec2(cos(a),sin(a))); } sh/=8.;
  c*=1.-.5*sh*(1.-cov);
  float feltn=.9+.1*fb(q*.08)+.06*(h(floor(q))-.5);
  c=mix(c,felt1*feltn*(.75+.4*fall),cov);
  c=mix(c,felt2*feltn*(.8+.4*fall),inn);
  float near=0.; for(int i=0;i<8;i++){ float a=float(i)*.785+.39; near=max(near,I(p+7.*zz*vec2(cos(a),sin(a)))); }
  float seam=smoothstep(.3,.7,near)*(1.-smoothstep(.1,.4,inn))*smoothstep(.6,.95,cov);
  c=mix(c,felt2*1.3,seam*step(.45,fract((q.x+q.y*.6)/11.))*.9);
  vec2 w=q+4.*vec2(n(q*.11),n(q*.11+7.)); vec2 cell=fract(w/3.8)-.5; float loop=smoothstep(.5,.1,length(cell+.25*vec2(h(floor(w/3.8))-.5,h(floor(w/3.8)+3.)-.5)));
  float loops=.70+.22*loop+.22*n(q*.28)+.10*n(q*.9);
  float d9=9.*zz, d14=14.*zz;
  float lit=clamp(.5+(C(p+vec2(-d9,-d9))-C(p+vec2(d9,d9)))*.9,0.,1.);
  float puff=(C(p+vec2(d14,0.))+C(p-vec2(d14,0.))+C(p+vec2(0.,d14))+C(p-vec2(0.,d14)))*.25;
  vec4 T=at(tint,p); vec3 hue=T.a>.05?T.rgb/T.a:chen;
  vec3 ch=hue*loops*(.6+.45*puff)*(.72+.6*lit)*(.7+.5*fall);
  ch+=vec3(1.,.75,.45)*pow(loop,3.)*.12*lit;
  c=mix(c,ch,core);
  vec4 Em=at(emb,p); float e=Em.a, r5=5.*zz;
  float eo=growE(p,r5), es=growE(p-vec2(4.,6.)*zz,r5);
  c*=1.-.4*es*(1.-eo);
  c=mix(c,vec3(.16,.08,.04),eo*(1.-e));
  vec3 th=e>.02?Em.rgb/e:vec3(1.);
  float sat=.78+.22*sin(q.x*.7-q.y*1.2)+.25*smoothstep(.3,1.,sin((q.x+q.y)*.012+t*.6));
  float elit=clamp(.5+(E(p+vec2(-3.,-3.)*zz)-E(p+vec2(3.,3.)*zz))*.8,0.,1.);
  c=mix(c,th*sat*(.75+.5*elit),e);
  float sp=smoothstep(spot.z,spot.z*.4,length((p-spot.xy)*vec2(1.,1.5)));
  c*=mix(1.,.34+.85*sp,spotk); c+=vec3(1.,.8,.55)*sp*spotk*.05;
  return vec4(c,1.); }`;

/* The whip between shots: everything slides, and smears the way it goes. */
const SMEAR = `vec4 pixel(vec2 p){ vec3 c=vec3(0.); for(int i=0;i<9;i++){ vec2 s=p+mv*(float(i)/8.-.5); c+=over(at(view,s).rgb,at(words,s)); } return vec4(c/9.,1.); }`;

function whip(k, t) {
  const now = k.at(t), i = ORDER.indexOf(now.name); let x = 0, y = 0;
  const d = FROM[now.name]; if (d) { const q = (1 - k.out(t, now.start, .45)) * 1150; x += d[0] * q; y += d[1] * q; }
  const next = FROM[ORDER[i + 1]]; if (next) { const q = k.leave(t, now.end - .2, .2) * 1150; x -= next[0] * q; y -= next[1] * q; }
  return [x, y];
}

export function draw(k, t, s) {
  const name = k.at(t).name, shot = SHOTS[name] ?? SHOTS.ask, cam = { r: 0, ...shot.cam(k, t, s) }, off = whip(k, t), was = whip(k, Math.max(0, t - 1 / 30));
  const L = { art: k.layer('art'), patch: k.layer('patch'), tint: k.layer('tint'), emb: k.layer('emb'), type: k.layer('type') };
  for (const g of Object.values(L)) { g.translate(540 + off[0], 960 + off[1]); g.rotate(cam.r); g.scale(cam.z, cam.z); g.translate(-cam.x, -cam.y); }
  const u = { ...BROWN, ...(shot.u ?? {}), spot: [540, 960, 600], spotk: 0, ...(shot.draw(k, t, s, L, cam) ?? {}) };
  const view = k.pass(CLOTH, { art: L.art, badge: L.patch, tint: L.tint, emb: L.emb, wool: u.wool, felt1: u.felt1, felt2: u.felt2, chen: u.chen, ox: cam.x, oy: cam.y, zz: cam.z, rot: cam.r, off, lx: 120 + 50 * Math.sin(t * .4), ly: 160, spot: u.spot, spotk: u.spotk }, { to: 'view' });
  const moved = [k.clamp((off[0] - was[0]) * .9, -140, 140), k.clamp((off[1] - was[1]) * .9, -140, 140)];
  const out = k.pass(SMEAR, { view, words: L.type, mv: moved }, { to: 'smear' });
  k.finish([out], { print: .12, paper: .15, grain: .04, vignette: .35, glow: .12, from: .8 });
}
