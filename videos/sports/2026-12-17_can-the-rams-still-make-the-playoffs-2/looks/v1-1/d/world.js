/* Spin for it. A sixties board game about LA, laid out on a cream Formica kitchen table in the afternoon sun, seen from above.
   The board is a map of a sunny LA with a winding track to the PLAYOFFS star; the pawns of Seattle, the Rams and Green Bay
   are near the end of it. On top lie the box lid, with the name, and the spinner card. The spinner's gold PLAYOFFS wedge is as
   big as the playoff odds, out of the whole dial, and its arrow is spinning. A cup of coffee and sunglasses lie by.
   A place for a film: the camera can slide over the board from square to square, close in on the pawns, or on the spinner. */
const W = 1080, H = 1920;
const BOARD = { x: 560, y: 880, a: -.08, s: 920 };
const CARD = { x: 646, y: 560, a: .07, w: 560, h: 700 };
const LID = { x: 372, y: 1132, a: -.1, w: 640, h: 400 };
const DIAL = -92, DR = 224;                         // the dial's centre on the card, below the card's centre, and its radius
const at = (o, g, f) => { g.save(); g.translate(o.x, o.y); g.rotate(o.a); f(g); g.restore(); };
const shadow = (k, g, o, w, h, r = 18) => at({ ...o, x: o.x + 16, y: o.y + 24 }, g, (g) => { g.filter = k.blur(14); g.fillStyle = 'rgba(70,40,10,.42)'; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, r); g.fill(); g.filter = 'none'; });

/* The kitchen table: cream Formica with boomerangs and flecks, warm in the sun from the upper left. */
const table = (k) => k.canvas(W, H, (g) => {
  const r = k.rng(2);
  g.fillStyle = '#efe4cb'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 110; i++) {                   // boomerangs: two thin arms that meet at a rounded elbow, in four inks
    const x = r() * W, y = r() * H, a = r() * Math.PI * 2, s = 24 + r() * 20, c = ['rgba(206,100,78,.42)', 'rgba(58,146,146,.42)', 'rgba(46,46,58,.3)', 'rgba(220,160,40,.42)'][i % 4];
    g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c; g.beginPath(); g.moveTo(-s, s * .25); g.quadraticCurveTo(-s * .5, -s * .1, 0, -s * .42); g.quadraticCurveTo(s * .5, -s * .1, s, s * .25); g.quadraticCurveTo(s * .45, 0, 0, -s * .22); g.quadraticCurveTo(-s * .45, 0, -s, s * .25); g.fill(); g.restore();
  }
  for (let i = 0; i < 40; i++) { const x = r() * W, y = r() * H, s = 6 + r() * 6; g.strokeStyle = 'rgba(46,46,58,.3)'; g.lineWidth = 1.5; g.beginPath(); for (let j = 0; j < 8; j++) { const a = j * Math.PI / 4; g.moveTo(x, y); g.lineTo(x + Math.cos(a) * s, y + Math.sin(a) * s); } g.stroke(); }   // little starbursts
  for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(${r() < .5 ? '90,70,50' : '255,255,255'},${.15 + r() * .25})`; g.fillRect(r() * W, r() * H, 1.6, 1.6); }
  g.fillStyle = k.ramp(g, 0, 0, W * .6, H, [[0, 'rgba(255,238,200,.4)'], [.5, 'rgba(255,238,200,0)'], [1, 'rgba(70,36,10,.3)']]); g.fillRect(0, 0, W, H);
});

/* A palm, as the game's printer drew it: a curved trunk and five fronds, in one ink. */
function icon(g, x, y, s, c) {
  g.strokeStyle = c; g.fillStyle = c; g.lineCap = 'round'; g.lineWidth = s * .09; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + s * .12, y - s * .5, x + s * .05, y - s); g.stroke();
  for (const a of [-2.7, -2.1, -1.5, -.9, -.35]) { g.beginPath(); g.moveTo(x + s * .05, y - s); g.quadraticCurveTo(x + s * .05 + Math.cos(a) * s * .4, y - s + Math.sin(a) * s * .45 - s * .08, x + s * .05 + Math.cos(a) * s * .62, y - s + Math.sin(a) * s * .35 + s * .14); g.lineWidth = s * .07; g.stroke(); }
}
/* The track's squares along a winding path, from START at the lower left to the PLAYOFFS star at the lower right. */
const PATH = [[-400, 430], [-410, 200], [-300, 20], [-400, -170], [-300, -380], [-60, -400], [120, -250], [10, -60], [200, 80], [400, -40], [400, 230], [300, 400]];
function track() {
  const out = [], cr = (a, b, c, d, u) => .5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u); let last = null;
  for (let i = 0; i < PATH.length - 1; i++) for (let u = 0; u < 1; u += .01) {
    const p = [0, 1].map((j) => cr(PATH[Math.max(0, i - 1)][j], PATH[i][j], PATH[i + 1][j], PATH[Math.min(PATH.length - 1, i + 2)][j], u));
    if (!last || Math.hypot(p[0] - last[0], p[1] - last[1]) >= 66) { out.push(p); last = p; }
  }
  return out;
}
function boardArt(k, squares) {
  const S = BOARD.s;
  return k.canvas(S, S, (g) => {
    const r = k.rng(7);
    g.translate(S / 2, S / 2);
    g.fillStyle = '#f3e7c6'; g.fillRect(-S / 2, -S / 2, S, S);
    // the Pacific down the left side, with printed waves, and the beach
    g.fillStyle = '#4a86d0'; g.beginPath(); g.moveTo(-S / 2, -S / 2); g.lineTo(-330, -S / 2); for (let y = -S / 2; y <= S / 2; y += 20) g.lineTo(-330 + 30 * Math.sin(y * .012), y); g.lineTo(-S / 2, S / 2); g.fill();
    g.strokeStyle = '#f3e7c6'; g.lineWidth = 4; for (let y = -470; y < S / 2; y += 46) for (let x = -480; x < -360; x += 52) { g.beginPath(); g.arc(x, y, 12, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
    g.fillStyle = '#f0cf7a'; g.beginPath(); for (let y = -S / 2; y <= S / 2; y += 20) g.lineTo(-330 + 30 * Math.sin(y * .012), y); for (let y = S / 2; y >= -S / 2; y -= 20) g.lineTo(-300 + 30 * Math.sin(y * .012), y); g.fill();
    // the hills, a boulevard with its dashes, the sun, and the palms
    g.fillStyle = '#ead09a'; g.beginPath(); g.moveTo(-300, -S / 2); for (let x = -300; x <= S / 2; x += 20) g.lineTo(x, -300 + 40 * Math.sin(x * .01) + 20 * Math.sin(x * .031)); g.lineTo(S / 2, -S / 2); g.fill();
    g.fillStyle = '#e2c27e'; g.beginPath(); g.moveTo(-300, -S / 2); for (let x = -300; x <= S / 2; x += 20) g.lineTo(x, -390 + 30 * Math.sin(x * .013 + 2)); g.lineTo(S / 2, -S / 2); g.fill();
    g.strokeStyle = '#b8b0a0'; g.lineWidth = 46; g.beginPath(); g.moveTo(-290, 260); g.bezierCurveTo(-60, 200, 120, 380, S / 2, 300); g.stroke();
    g.strokeStyle = '#f8f0dc'; g.lineWidth = 4; g.setLineDash([18, 14]); g.stroke(); g.setLineDash([]);
    g.fillStyle = '#ffb81c'; g.beginPath(); g.arc(330, -360, 70, 0, 7); g.fill(); g.strokeStyle = '#ffb81c'; g.lineWidth = 8; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.beginPath(); g.moveTo(330 + Math.cos(a) * 86, -360 + Math.sin(a) * 86); g.lineTo(330 + Math.cos(a) * 116, -360 + Math.sin(a) * 116); g.stroke(); }
    for (const [x, y, s] of [[-250, 120, 110], [-210, 360, 130], [-190, -110, 100], [-240, -280, 90], [300, 150, 110], [210, -150, 90], [-90, 470, 90], [470, 460, 100], [70, 330, 100], [420, -230, 80]]) icon(g, x, y, s, '#1f5a3a');
    // the track
    squares.forEach(([x, y], i) => {
      const c = ['#1d48b4', '#ffb81c', '#f8f0dc', '#e0684a'][i % 4];
      g.fillStyle = 'rgba(40,24,8,.3)'; g.beginPath(); g.roundRect(x - 28, y - 25, 60, 60, 8); g.fill();
      g.fillStyle = c; g.beginPath(); g.roundRect(x - 30, y - 30, 60, 60, 8); g.fill(); g.strokeStyle = '#14205a'; g.lineWidth = 3; g.stroke();
      if (i % 4 === 2) { g.fillStyle = '#1d48b4'; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); }
    });
    // the PLAYOFFS star at the end of the track
    const [fx, fy] = [300, 400]; g.fillStyle = '#ffb81c'; g.strokeStyle = '#14205a'; g.lineWidth = 5; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 40 : 92; g.lineTo(fx + Math.cos(a) * rr, fy + Math.sin(a) * rr); } g.closePath(); g.fill(); g.stroke();
    // the border, and printing
    g.strokeStyle = '#1d48b4'; g.lineWidth = 40; g.strokeRect(-S / 2 + 20, -S / 2 + 20, S - 40, S - 40); g.strokeStyle = '#ffb81c'; g.lineWidth = 5; g.strokeRect(-S / 2 + 48, -S / 2 + 48, S - 96, S - 96);
    g.fillStyle = 'rgba(80,50,20,.18)'; g.fillRect(-2, -S / 2, 4, S);                          // the fold
    g.resetTransform(); k.stipple(g, r, 160000, () => [.55, '#5a3a1a', .18]);
  });
}

/* The spinner card: a frame, a dial whose gold wedge is the odds, ticks and a brass rivet. The arrow is added every frame. */
function cardArt(k, odds) {
  const { w, h } = CARD;
  return k.canvas(w, h, (g) => {
    g.translate(w / 2, h / 2);
    g.fillStyle = '#f8f0dc'; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 22); g.fill();
    g.strokeStyle = '#1d48b4'; g.lineWidth = 16; g.beginPath(); g.roundRect(-w / 2 + 22, -h / 2 + 22, w - 44, h - 44, 12); g.stroke();
    g.strokeStyle = '#ffb81c'; g.lineWidth = 3; g.beginPath(); g.roundRect(-w / 2 + 38, -h / 2 + 38, w - 76, h - 76, 8); g.stroke();
    const f = odds.value / 100, a0 = -Math.PI / 2, a1 = a0 + f * Math.PI * 2;
    g.fillStyle = '#14205a'; g.beginPath(); g.arc(0, DIAL, DR + 14, 0, 7); g.fill();
    g.fillStyle = '#1d48b4'; g.beginPath(); g.moveTo(0, DIAL); g.arc(0, DIAL, DR, a1, a0 + Math.PI * 2); g.fill();
    for (let rr = 30; rr < DR; rr += 16) { g.strokeStyle = 'rgba(255,255,255,.07)'; g.lineWidth = 6; g.beginPath(); g.arc(0, DIAL, rr, a1, a0 + Math.PI * 2); g.stroke(); }
    g.fillStyle = k.ramp(g, 0, DIAL - DR, 0, DIAL, [[0, '#ffd45a'], [1, '#ffaa10']]); g.beginPath(); g.moveTo(0, DIAL); g.arc(0, DIAL, DR, a0, a1); g.fill();
    g.strokeStyle = '#f8f0dc'; g.lineWidth = 6; for (const a of [a0, a1]) { g.beginPath(); g.moveTo(0, DIAL); g.lineTo(Math.cos(a) * DR, DIAL + Math.sin(a) * DR); g.stroke(); }
    for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; g.fillStyle = '#f8f0dc'; g.beginPath(); g.arc(Math.cos(a) * (DR + 7), DIAL + Math.sin(a) * (DR + 7), 2.6, 0, 7); g.fill(); }
    g.fillStyle = '#14205a'; g.fillRect(-150, DIAL + DR + 30, 300, 3);
    k.stipple(g, k.rng(5), 70000, () => [.5, '#4a3010', .14]);
  }, 2);
}

/* The box lid: deep sides, Rams blue, a gold sunburst from below, two palms and a cream frame. Its words are written each frame. */
const lidArt = (k) => k.canvas(LID.w, LID.h, (g) => {
  const { w, h } = LID; g.translate(w / 2, h / 2);
  g.fillStyle = '#0e2a7a'; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 10); g.fill();
  g.save(); g.beginPath(); g.rect(-w / 2 + 14, -h / 2 + 14, w - 28, h - 28); g.clip();
  g.fillStyle = '#1d48b4'; g.fillRect(-w / 2, -h / 2, w, h);
  for (let i = 0; i < 24; i++) { const a = Math.PI + i / 24 * Math.PI; if (i % 2) continue; g.fillStyle = '#2a5ad0'; g.beginPath(); g.moveTo(0, h / 2 + 40); g.arc(0, h / 2 + 40, 700, a, a + Math.PI / 24); g.fill(); }
  g.fillStyle = '#ffb81c'; g.beginPath(); g.arc(0, h / 2 + 40, 150, Math.PI, 0); g.fill();
  icon(g, -w / 2 + 70, h / 2, 190, '#0a1a4a'); icon(g, w / 2 - 60, h / 2 + 10, 230, '#0a1a4a');
  g.restore();
  g.strokeStyle = '#f8f0dc'; g.lineWidth = 8; g.strokeRect(-w / 2 + 24, -h / 2 + 24, w - 48, h - 48);
  g.fillStyle = 'rgba(0,0,20,.25)'; g.fillRect(-w / 2, h / 2 - 10, w, 10); g.fillRect(w / 2 - 10, -h / 2, 10, h);
  g.resetTransform(); k.stipple(g, k.rng(9), 60000, () => [.5, '#000820', .2]);
});

/* A pawn from above: a base, a collar and a round head, lit from the upper left. */
function pawn(k, g, x, y, body, band) {
  g.fillStyle = 'rgba(70,40,10,.4)'; g.filter = k.blur(5); g.beginPath(); g.arc(x + 12, y + 16, 30, 0, 7); g.fill(); g.filter = 'none';
  g.fillStyle = k.ball(g, x, y, 30, [[0, k.blend(body, '#ffffff', .35)], [.7, body], [1, k.blend(body, '#000000', .5)]]); g.beginPath(); g.arc(x, y, 30, 0, 7); g.fill();
  g.fillStyle = band; g.beginPath(); g.arc(x - 2, y - 3, 20, 0, 7); g.fill();
  g.fillStyle = k.ball(g, x - 3, y - 5, 14, [[0, '#ffffff'], [.3, k.blend(body, '#ffffff', .4)], [1, body]]); g.beginPath(); g.arc(x - 3, y - 5, 14, 0, 7); g.fill();
}

/* Aviator sunglasses, folded, and a glass of orange juice with ice. */
function things(k) {
  return k.canvas(W, H, (g) => {
    // a cup of coffee in a Rams-blue diner mug, with its handle, top left
    const [gx, gy] = [168, 300];
    g.filter = k.blur(10); g.fillStyle = 'rgba(80,40,10,.38)'; g.beginPath(); g.arc(gx + 22, gy + 30, 84, 0, 7); g.fill(); g.beginPath(); g.ellipse(gx + 110, gy + 52, 34, 22, .3, 0, 7); g.fill(); g.filter = 'none';
    g.strokeStyle = '#1d48b4'; g.lineWidth = 22; g.lineCap = 'round'; g.beginPath(); g.ellipse(gx + 84, gy + 24, 30, 20, .3, -1.6, 1.9); g.stroke();
    g.fillStyle = k.ball(g, gx, gy, 82, [[0, '#4a7ae8'], [.7, '#1d48b4'], [1, '#0e2a7a']], gx - 30, gy - 30); g.beginPath(); g.arc(gx, gy, 80, 0, 7); g.fill();
    g.fillStyle = '#f8f0dc'; g.beginPath(); g.arc(gx, gy, 66, 0, 7); g.fill();
    g.fillStyle = k.ball(g, gx, gy, 60, [[0, '#6a3a1a'], [.8, '#3a1e0c'], [1, '#2a1408']], gx + 10, gy + 10); g.beginPath(); g.arc(gx, gy, 58, 0, 7); g.fill();
    g.fillStyle = 'rgba(210,160,110,.35)'; g.beginPath(); g.arc(gx - 6, gy + 4, 40, 0, 7); g.fill();
    g.strokeStyle = 'rgba(255,240,220,.75)'; g.lineWidth = 4; g.beginPath(); g.arc(gx, gy, 52, Math.PI * 1.1, Math.PI * 1.5); g.stroke();
    // the sunglasses, folded, low on the right below the board
    g.save(); g.translate(870, 1640); g.rotate(-.3);
    g.filter = k.blur(6); g.fillStyle = 'rgba(60,30,10,.35)'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 70 + 14, 20, 62, 52, s * .2, 0, 7); g.fill(); } g.filter = 'none';
    for (const s of [-1, 1]) {
      g.fillStyle = k.ramp(g, 0, -50, 0, 50, [[0, '#3a4a40'], [.5, '#1a2420'], [1, '#2a1a10']]); g.beginPath(); g.moveTo(s * 10, -34); g.bezierCurveTo(s * 70, -50, s * 130, -40, s * 128, -4); g.bezierCurveTo(s * 126, 40, s * 70, 56, s * 34, 36); g.bezierCurveTo(s * 10, 22, s * 4, -10, s * 10, -34); g.fill();
      g.strokeStyle = '#d8a440'; g.lineWidth = 4; g.stroke();
      g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 6; g.beginPath(); g.moveTo(s * 40, -30); g.quadraticCurveTo(s * 80, -40, s * 110, -24); g.stroke();
    }
    g.strokeStyle = '#d8a440'; g.lineWidth = 4; g.beginPath(); g.moveTo(-12, -30); g.quadraticCurveTo(0, -38, 12, -30); g.moveTo(-14, -40); g.lineTo(14, -40); g.stroke();
    g.lineWidth = 3.5; g.beginPath(); g.moveTo(-126, -10); g.lineTo(60, 6); g.moveTo(126, -10); g.lineTo(-60, 6); g.stroke();
    g.restore();
  });
}

export function setup(k) {
  const odds = k.stat('rams_playoff_odds'), squares = track();
  return { odds, squares, table: table(k), board: boardArt(k, squares), card: cardArt(k, odds), lid: lidArt(k), things: things(k) };
}

export function draw(k, t, s) {
  const { odds, squares } = s, base = k.layer('base'), top = k.layer('top'), type = k.layer('type');
  base.drawImage(s.table, 0, 0, W, H);
  shadow(k, base, BOARD, BOARD.s, BOARD.s, 6);
  at(BOARD, base, (g) => g.drawImage(s.board, -BOARD.s / 2, -BOARD.s / 2, BOARD.s, BOARD.s));
  /* the pawns near the end of the track: Seattle ahead, the Rams a square behind, Green Bay right on their heels */
  at(BOARD, base, (g) => { const n = squares.length; for (const [i, body, band] of [[n - 4, '#0b2a4a', '#69be28'], [n - 5, '#ffb81c', '#1d48b4'], [n - 6, '#1f4d2b', '#ffb81c']]) pawn(k, g, squares[i][0], squares[i][1], body, band); });
  base.drawImage(s.things, 0, 0, W, H);

  /* the lid, and the card on top of it all */
  shadow(k, top, LID, LID.w, LID.h, 10); at(LID, top, (g) => g.drawImage(s.lid, -LID.w / 2, -LID.h / 2, LID.w, LID.h));
  shadow(k, top, CARD, CARD.w, CARD.h, 22); at(CARD, top, (g) => g.drawImage(s.card, -CARD.w / 2, -CARD.h / 2, CARD.w, CARD.h));

  /* the arrow, spinning: a blur of where it has just been, then the arrow itself, with its shadow on the dial */
  const spin = 2.2 + t * 9;
  at(CARD, top, (g) => {
    g.translate(0, DIAL);
    const arrow = (a, fill, dx = 0, dy = 0) => { g.save(); g.translate(dx, dy); g.rotate(a); g.fillStyle = fill; g.beginPath(); g.moveTo(DR - 26, 0); g.lineTo(DR - 70, -20); g.lineTo(DR - 70, -8); g.lineTo(-58, -8); g.lineTo(-74, -18); g.lineTo(-74, 18); g.lineTo(-58, 8); g.lineTo(DR - 70, 8); g.lineTo(DR - 70, 20); g.closePath(); g.fill(); g.restore(); };
    g.fillStyle = k.ramp(g, Math.cos(spin - 1.1) * DR, Math.sin(spin - 1.1) * DR, Math.cos(spin) * DR, Math.sin(spin) * DR, [[0, 'rgba(255,255,255,0)'], [1, 'rgba(255,255,255,.34)']]);
    g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, DR - 24, spin - 1.1, spin); g.closePath(); g.fill();                         // the smear of a fast spin
    for (let i = 10; i > 0; i--) arrow(spin - i * .1, `rgba(14,16,30,${.03 + (10 - i) * .014})`);
    g.filter = k.blur(4); arrow(spin, 'rgba(40,20,0,.4)', 8, 12); g.filter = 'none';
    arrow(spin, '#101424');
    g.fillStyle = k.ball(g, 0, 0, 22, [[0, '#fff2c0'], [.4, '#d8a440'], [1, '#6a4a10']], -6, -8); g.beginPath(); g.arc(0, 0, 22, 0, 7); g.fill();
  });

  /* the words: the name and the question on the lid, the wedge's and the card's small print */
  at(LID, type, (g) => {
    k.text(g, 'RAMS', 0, 62, { font: 'number', size: 230, align: 'center', color: '#fff2d0', edge: '#0a1a4a', edgeWidth: 7, track: .03 });
    g.fillStyle = '#e0684a'; g.beginPath(); g.moveTo(-230, 92); g.lineTo(230, 92); g.lineTo(212, 116); g.lineTo(230, 140); g.lineTo(-230, 140); g.lineTo(-212, 116); g.closePath(); g.fill();
    k.text(g, 'Spin for the playoffs?', 0, 128, { font: 'label', size: 32, align: 'center', color: '#fff6e4', fit: 420 });
  });
  at(CARD, type, (g) => {
    const f = odds.value / 100, mid = -Math.PI / 2 + f * Math.PI, far = mid + Math.PI;
    k.text(g, 'PLAYOFFS', Math.cos(mid) * 132, DIAL + Math.sin(mid) * 132 + 10, { font: 'label', size: 28, align: 'center', color: '#14205a', turn: mid * 180 / Math.PI });
    k.text(g, 'SEASON OVER', Math.cos(far) * 140, DIAL + Math.sin(far) * 140 - 10, { font: 'label', size: 28, align: 'center', color: '#f8f0dc', turn: far * 180 / Math.PI - 180 });
    k.text(g, k.say('{}%', odds), 0, DIAL + DR + 132, { font: 'number', size: 118, align: 'center', color: '#1d48b4' });
    k.text(g, 'CHANCE TO MAKE THE PLAYOFFS', 0, DIAL + DR + 172, { font: 'label', size: 24, align: 'center', color: '#14205a', fit: 420 });
  });

  k.finish([base, top, type], { print: .25, paper: .3, grain: .03, vignette: .3, glow: 0 });
}
