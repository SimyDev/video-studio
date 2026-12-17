/* The people and things of the waiting list, ink by ink. Every ink is a layer of black of its own (blue, yel, grn), which world.js
   prints as halftone dots. Everything here is drawn in world units: the still's frame is the world at camera (540, 960), zoom 1. */
export const INK = '#000000', HMAN = 520;

/** Knocks a shape out of an ink, so the paper shows. */
export const out = (g, f) => { g.save(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = INK; g.strokeStyle = INK; f(g); g.restore(); };

/** A fan seen from behind: boots, legs, a puffy parka with its quilting, arms, head, a hat. All one ink, with a paper gap all round.
 *  kind: wide, hat ('hood', 'flaps', 'cowboy' or a bobble hat), raise (-1 left arm up, 1 right arm up, 2 both). */
export function fan(g, x, y, s, kind = {}) {
  const H = HMAN * s, P = new Path2D(), w = (kind.wide ?? 1), up = kind.raise ?? 0;
  const E = (cx, cy, rx, ry) => { P.moveTo(cx + rx, cy); P.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); };
  const step = kind.step ?? 0;                     // a walking stride, -1 to 1
  P.roundRect(x - .1 * H * w, y - .4 * H - Math.max(0, step) * .03 * H, .085 * H, .39 * H, .03 * H); P.roundRect(x + .015 * H * w, y - .4 * H - Math.max(0, -step) * .03 * H, .085 * H, .39 * H, .03 * H);
  E(x - .06 * H * w, y - .015 * H - Math.max(0, step) * .03 * H, .065 * H, .028 * H); E(x + .06 * H * w, y - .015 * H - Math.max(0, -step) * .03 * H, .065 * H, .028 * H);
  P.moveTo(x - .16 * H * w, y - .74 * H); P.quadraticCurveTo(x, y - .82 * H, x + .16 * H * w, y - .74 * H); P.quadraticCurveTo(x + .2 * H * w, y - .55 * H, x + .19 * H * w, y - .34 * H); P.quadraticCurveTo(x, y - .31 * H, x - .19 * H * w, y - .34 * H); P.quadraticCurveTo(x - .2 * H * w, y - .55 * H, x - .16 * H * w, y - .74 * H); P.closePath();
  const left = up === -1 || up === 2, right = up === 1 || up === 2;
  if (!left) P.roundRect(x - .23 * H * w, y - .72 * H, .07 * H, .32 * H, .035 * H);
  if (!right) P.roundRect(x + .16 * H * w, y - .72 * H, .07 * H, .32 * H, .035 * H);
  E(x, y - .86 * H, .07 * H, .078 * H);
  if (kind.hat === 'hood') { E(x, y - .87 * H, .095 * H, .095 * H); }
  else if (kind.hat === 'flaps') { E(x, y - .9 * H, .08 * H, .06 * H); P.roundRect(x - .085 * H, y - .9 * H, .04 * H, .1 * H, .02 * H); P.roundRect(x + .045 * H, y - .9 * H, .04 * H, .1 * H, .02 * H); }
  else if (kind.hat === 'cowboy') { E(x, y - .9 * H, .17 * H, .03 * H); P.roundRect(x - .07 * H, y - 1.0 * H, .14 * H, .11 * H, .04 * H); }
  else { E(x, y - .9 * H, .075 * H, .06 * H); E(x, y - .975 * H, .034 * H, .034 * H); }
  const hands = {};
  for (const d of [-1, 1]) {
    if ((d === -1 && !left) || (d === 1 && !right)) continue;
    P.moveTo(x + d * .1 * H, y - .76 * H); P.lineTo(x + d * .2 * H, y - .74 * H); P.lineTo(x + d * .3 * H, y - 1.0 * H); P.lineTo(x + d * .23 * H, y - 1.03 * H); P.closePath(); E(x + d * .265 * H, y - 1.0 * H, .045 * H, .045 * H);
    hands[d] = [x + d * .265 * H, y - 1.0 * H];
  }
  g.save(); g.globalCompositeOperation = 'destination-out'; g.lineWidth = Math.max(4, 10 * s); g.lineJoin = 'round'; g.stroke(P); g.fill(P); g.restore();
  g.fill(P);
  // the quilting of the parka, knocked out of the ink
  g.save(); g.globalCompositeOperation = 'destination-out'; g.lineWidth = Math.max(1.5, 4 * s); g.lineCap = 'round';
  for (const q of [.66, .55, .45]) { g.beginPath(); g.moveTo(x - .17 * H * w, y - q * H); g.quadraticCurveTo(x, y - (q - .025) * H, x + .17 * H * w, y - q * H); g.stroke(); }
  g.beginPath(); g.moveTo(x, y - .78 * H); g.lineTo(x, y - .34 * H); g.stroke(); g.restore();
  return { top: y - 1.01 * H, H, P, hands, x, y };
}

/** The shadow a figure casts toward us, away from the glow of the bowl. */
export function shadow(g, x, y, s, a = .32) { g.fillStyle = `rgba(0,0,0,${a})`; g.beginPath(); g.ellipse(x + 50 * s, y + 26 * s, 120 * s, 26 * s, .12, 0, 7); g.fill(); }

/** The green and gold of Green Bay's fan: a gold scarf and bobble hat over a green parka. */
export function goldTrim(L, x, y, s) {
  const H = HMAN * s, gold = (g) => { g.fillRect(x - .2 * H, y - .815 * H, .4 * H, .05 * H); g.beginPath(); g.ellipse(x, y - .9 * H, .077 * H, .062 * H, 0, 0, 7); g.fill(); g.beginPath(); g.arc(x, y - .975 * H, .036 * H, 0, 7); g.fill(); g.save(); g.translate(x - .06 * H, y - .79 * H); g.rotate(.18); g.fillRect(-.03 * H, 0, .06 * H, .17 * H); g.restore(); };
  out(L.grn, gold); L.yel.fillStyle = INK; gold(L.yel);
  L.grn.fillStyle = INK; L.grn.fillRect(x - .077 * H, y - .895 * H, .154 * H, .024 * H);
}

/** Clears every ink but one under a shape, so that one prints clean. */
export function clear(L, keep, f) { for (const name of ['blue', 'yel', 'grn']) if (name !== keep) out(L[name], f); }

/** A picket sign on a stick from the hand: a yellow board with dark letters. Returns where its middle is. */
export function sign(k, L, put, { x, y, w = 300, h = 210, turn = 0, hand = null, ink = 'grn', top = '', big = '', q = 1, tint = .42, body = null }) {
  if (q <= 0) return;
  const g = L[ink];
  if (hand) { g.save(); g.lineWidth = 14; g.strokeStyle = INK; g.lineCap = 'round'; g.beginPath(); g.moveTo(hand[0], hand[1]); g.lineTo(k.mix(hand[0], x, q), k.mix(hand[1], y + h / 2 - 6, q)); g.stroke(); g.restore(); }
  const box = (o) => { o.translate(x, y); o.rotate(turn); o.scale(q, q); };
  for (const one of [L.blue, L.grn]) out(one, (o) => { box(o); o.fillRect(-w / 2 - 9, -h / 2 - 9, w + 18, h + 18); });
  L.yel.save(); box(L.yel); L.yel.fillStyle = `rgba(0,0,0,${tint})`; L.yel.fillRect(-w / 2, -h / 2, w, h); L.yel.restore();
  L.blue.save(); box(L.blue); L.blue.fillStyle = 'rgba(0,0,0,.1)'; L.blue.fillRect(-w / 2, -h / 2, w, h); L.blue.restore();
  g.save(); box(g); g.fillStyle = INK;
  if (body) body(g, w, h);
  else {
    if (top) put(g, top, 0, -h / 2 + h * .26, { font: 'label', size: h * .2, align: 'center', color: INK, track: .08, fit: w - 40 });
    if (big) put(g, big, 0, h / 2 - h * .11, { font: 'number', size: h * .54, align: 'center', color: INK, fit: w - 50 });
  }
  g.restore();
}

/** Tally marks, in fives: a count you can see. */
export function tally(g, n, x, y, h, gap, q = 1) {
  g.save(); g.lineWidth = h * .12; g.lineCap = 'round'; g.strokeStyle = INK; let cx = x;
  const shown = Math.floor(n * q + 1e-6);
  for (let i = 0; i < shown; i++) {
    const five = i % 5;
    if (five === 4) { g.beginPath(); g.moveTo(cx - gap * 4.4, y + h * .15); g.lineTo(cx - gap * .2, y - h * 1.0); g.stroke(); cx += gap * 1.2; continue; }
    g.beginPath(); g.moveTo(cx, y); g.lineTo(cx + h * .05, y - h); g.stroke(); cx += gap;
  }
  g.restore();
  return cx;
}

/** A snowball: paper with a blue rim. */
export function snowball(L, x, y, r) {
  clear(L, 'blue', (g) => { g.beginPath(); g.arc(x, y, r + 5, 0, 7); g.fill(); });
  L.blue.save(); L.blue.lineWidth = Math.max(3, r * .18); L.blue.strokeStyle = INK; L.blue.beginPath(); L.blue.arc(x, y, r, 0, 7); L.blue.stroke();
  L.blue.fillStyle = 'rgba(0,0,0,.25)'; L.blue.beginPath(); L.blue.arc(x + r * .25, y + r * .25, r * .65, 0, 7); L.blue.fill(); L.blue.restore();
}

/** A burst where a snowball lands: yellow rays and flakes. */
export function burst(L, x, y, r, q) {
  if (q <= 0 || q >= 1) return;
  const g = L.yel, a = 1 - q;
  g.save(); g.fillStyle = `rgba(0,0,0,${a})`; g.beginPath();
  for (let i = 0; i < 24; i++) { const ang = i * Math.PI / 12, rr = (i % 2 ? .45 : 1) * r * (.5 + q); g.lineTo(x + Math.cos(ang) * rr, y + Math.sin(ang) * rr); }
  g.closePath(); g.fill(); g.restore();
  out(L.blue, (o) => { for (let i = 0; i < 10; i++) { const ang = i * .63, d = r * (.4 + q * 1.3); o.beginPath(); o.arc(x + Math.cos(ang) * d, y + Math.sin(ang) * d, r * .09 * a + 2, 0, 7); o.fill(); } });
}

/** A Christmas tree: three tiers of green, a gold star and lights that blink. */
export function tree(L, x, y, h, lit, t) {
  const g = L.grn, P = new Path2D();
  for (let i = 0; i < 3; i++) { const top = y - h * (1 - i * .27), base = y - h * (.5 - i * .25), half = h * (.22 + i * .09); P.moveTo(x, top); P.lineTo(x + half, base); P.lineTo(x - half, base); P.closePath(); }
  P.rect(x - h * .04, y - h * .02 - h * .06, h * .08, h * .08);
  clear(L, 'grn', (o) => { o.lineWidth = 12; o.lineJoin = 'round'; o.stroke(P); o.fill(P); });
  g.fillStyle = INK; g.fill(P);
  const star = (o) => { o.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = (i % 2 ? .035 : .085) * h; o.lineTo(x + Math.cos(a) * r, y - h - h * .02 + Math.sin(a) * r); } o.closePath(); o.fill(); };
  clear(L, 'yel', star); L.yel.fillStyle = INK; star(L.yel);
  // the lights: strings of dots across the tiers, knocked out of the green and printed in yellow
  for (let i = 0; i < 26; i++) {
    const row = i % 4, u = (i * .618) % 1, ty = y - h * (.78 - row * .19), half = h * (.12 + row * .08), lx = x + (u - .5) * 2 * half, on = lit * (.55 + .45 * Math.sin(t * 7 + i * 2.1));
    out(g, (o) => { o.beginPath(); o.arc(lx, ty, h * .022, 0, 7); o.fill(); });
    L.yel.fillStyle = `rgba(0,0,0,${.35 + .65 * k01(on)})`; L.yel.beginPath(); L.yel.arc(lx, ty, h * .022, 0, 7); L.yel.fill();
  }
}
const k01 = (v) => Math.min(1, Math.max(0, v));

/** A beach umbrella stuck in the snow, for Miami: stripes of yellow and blue. */
export function umbrella(L, x, y, h) {
  const top = y - h, r = h * .5;
  L.blue.save(); L.blue.lineWidth = h * .035; L.blue.strokeStyle = INK; L.blue.beginPath(); L.blue.moveTo(x, y); L.blue.lineTo(x + h * .08, top); L.blue.stroke(); L.blue.restore();
  const cx = x + h * .08, cy = top + h * .08;
  for (let i = 0; i < 6; i++) {
    const a0 = Math.PI + i * Math.PI / 6, a1 = a0 + Math.PI / 6, seg = (o) => { o.beginPath(); o.moveTo(cx, cy); o.ellipse(cx, cy, r, r * .55, -.1, a0, a1); o.closePath(); o.fill(); };
    if (i % 2) { L.blue.fillStyle = INK; seg(L.blue); out(L.yel, seg); } else { out(L.blue, seg); L.yel.fillStyle = INK; seg(L.yel); }
  }
}

/** A little old car with snow on its roof, for Detroit. */
export function car(L, x, y, w) {
  const h = w * .42, P = new Path2D();
  P.roundRect(x - w / 2, y - h * .62, w, h * .42, h * .14);
  P.moveTo(x - w * .3, y - h * .6); P.quadraticCurveTo(x - w * .22, y - h * 1.02, x, y - h * 1.02); P.quadraticCurveTo(x + w * .22, y - h * 1.02, x + w * .3, y - h * .6); P.closePath();
  clear(L, 'blue', (o) => { o.lineWidth = 10; o.stroke(P); o.fill(P); });
  L.blue.fillStyle = INK; L.blue.fill(P);
  out(L.blue, (o) => { o.fillRect(x - w * .22, y - h * .9, w * .19, h * .26); o.fillRect(x + w * .03, y - h * .9, w * .19, h * .26); o.beginPath(); o.ellipse(x, y - h * 1.0, w * .25, h * .07, 0, 0, 7); o.fill(); });
  for (const d of [-1, 1]) { L.blue.beginPath(); L.blue.arc(x + d * w * .3, y - h * .2, h * .2, 0, 7); L.blue.fill(); out(L.blue, (o) => { o.beginPath(); o.arc(x + d * w * .3, y - h * .2, h * .08, 0, 7); o.fill(); }); }
  L.yel.fillStyle = INK; L.yel.beginPath(); L.yel.arc(x + w * .47, y - h * .45, h * .07, 0, 7); L.yel.fill();
}

/** A pine tree in the snow, in one ink, with snow on its boughs. */
export function pine(g, x, y, h) {
  g.fillStyle = INK; g.beginPath();
  for (let i = 0; i < 4; i++) { const top = y - h * (1 - i * .2), base = y - h * (.62 - i * .2), half = h * (.14 + i * .07); g.moveTo(x, top); g.lineTo(x + half, base); g.lineTo(x - half, base); g.closePath(); }
  g.rect(x - h * .03, y - h * .06, h * .06, h * .06); g.fill();
  out(g, (o) => { for (let i = 0; i < 4; i++) { const base = y - h * (.62 - i * .2), half = h * (.14 + i * .07); o.beginPath(); o.moveTo(x - half, base); o.quadraticCurveTo(x, base - h * .07, x + half, base); o.quadraticCurveTo(x, base - h * .03, x - half, base); o.fill(); } });
}
