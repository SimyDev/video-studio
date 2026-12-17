/* Cheese still life. Cheeseheads, painted like a Dutch old master: two wheels of cheese on a dark table, window light from the upper
   left, a velvet drape, cracked varnish. Each wheel is cut into as many wedges as games played. A wedge still there is a win, a wedge
   cut away is a loss, its place on the board left empty. Seattle's black-waxed wheel has a wedge more than Green Bay's cheddar, and
   that missing wedge is marked in gold leaf. Room for the camera: along the table, close to the cut faces, up to the drape. */
const TABLE = 790, EDGE = 1296;

/* A wheel of cheese, painted once: the board under it, the empty places of the wedges that are gone, the rind, the cut faces, the
   top with a score line between wedges. Light from the upper left. */
function wheel(k, seed, { rx, ry, H, wins, losses, rind, rindDark, paste, pasteDark, board }) {
  const r = k.rng(seed), n = wins + losses, step = Math.PI * 2 / n, W = rx * 2 + 140, HH = ry * 2 + H + 120, cx = W / 2, cy = ry + H + 50;
  const gap0 = Math.PI / 2 - losses * step / 2 + .35, gap1 = gap0 + losses * step;            // the wedges that are gone face us, a little to the right
  const P = (a, rr, h) => [cx + Math.cos(a) * rx * rr, cy + Math.sin(a) * ry * rr - h];
  const c = k.canvas(W, HH, (g) => {
    // the board, and the cheese's shadow on it, falling to the right
    g.fillStyle = k.alpha('#000000', .55); g.beginPath(); g.ellipse(cx + 40, cy + 22, rx * 1.12, ry * 1.12 + 6, 0, 0, 7); g.fill();
    if (board) {
      g.fillStyle = '#2a170b'; g.beginPath(); g.ellipse(cx, cy + 16, rx * 1.12, ry * 1.12, 0, 0, 7); g.fill();
      g.fillStyle = k.ramp(g, cx - rx, 0, cx + rx, 0, [[0, '#a8743e'], [.5, '#6e4520'], [1, '#3a2210']]); g.beginPath(); g.ellipse(cx, cy + 4, rx * 1.12, ry * 1.12, 0, 0, 7); g.fill();
      g.strokeStyle = k.alpha('#2a170b', .4); g.lineWidth = 1.5; for (let i = 0; i < 14; i++) { g.beginPath(); g.ellipse(cx, cy + 4, rx * (1.1 - i * .07), ry * (1.1 - i * .07), 0, 0, 7); g.stroke(); }
    }
    // where the lost wedges stood: crumbs and the ghost of the rind
    for (let i = 0; i < losses; i++) {
      const a = gap0 + i * step, b = a + step; g.strokeStyle = k.alpha(board ? '#2a170b' : '#000000', .55); g.lineWidth = 2; g.setLineDash([5, 6]);
      g.beginPath(); g.moveTo(...P(a, 0, 0)); g.lineTo(...P(a, 1, 0)); for (let q = 0; q <= 1; q += .1) g.lineTo(...P(a + step * q, 1, 0)); g.lineTo(...P(b, 0, 0)); g.stroke(); g.setLineDash([]);
      for (let j = 0; j < 10; j++) { const [x, y] = P(a + r() * step, .3 + r() * .7, 0); g.fillStyle = k.alpha(paste, .8); g.beginPath(); g.ellipse(x, y, 2 + r() * 4, 1.5 + r() * 2, r() * 3, 0, 7); g.fill(); }
    }
    // the rind's side, where it faces us
    const band = (a0, a1) => { for (let a = a0; a < a1 - 1e-6; a += .02) { const b = Math.min(a + .022, a1); if (Math.sin(a + .01) <= 0) continue;
      const lit = k.sat(.15 + .85 * (1 - (Math.cos(a) + 1) / 2) ** 1.4); g.fillStyle = k.blend(rindDark, rind, lit);
      g.beginPath(); g.moveTo(...P(a, 1, H)); g.lineTo(...P(b, 1, H)); g.lineTo(...P(b, 1, 0)); g.lineTo(...P(a, 1, 0)); g.fill(); } };
    // the two cut faces: the one on the right takes the light, the one on the left is in shade
    const face = (a, lit) => { const q = [P(a, 0, H), P(a, 1, H), P(a, 1, 0), P(a, 0, 0)]; g.fillStyle = k.ramp(g, ...q[0], ...q[2], lit ? [[0, k.blend(paste, '#fff6dc', .35)], [1, paste]] : [[0, pasteDark], [1, k.blend(pasteDark, '#000000', .35)]]);
      g.beginPath(); q.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.fill();
      g.fillStyle = k.alpha(rindDark, .9); g.beginPath(); g.moveTo(...P(a, .93, H)); g.lineTo(...P(a, 1, H)); g.lineTo(...P(a, 1, 0)); g.lineTo(...P(a, .93, 0)); g.fill();
      for (let j = 0; j < 9; j++) { const u = .15 + r() * .7, v = .15 + r() * .7, [x0, y0] = P(a, u, H * (1 - v)); g.fillStyle = k.alpha(lit ? '#8a4a08' : '#2a1404', .35); g.beginPath(); g.ellipse(x0, y0, 2 + r() * 4, 2 + r() * 3, 0, 0, 7); g.fill(); } };
    face(gap1, false); face(gap0, true);
    band(gap1, gap0 + Math.PI * 2); band(gap1 - Math.PI * 2, gap0);
    // the top: the wedges that are left, with a knife's score line between each
    g.fillStyle = k.ramp(g, cx - rx, cy - ry - H, cx + rx, cy + ry - H, [[0, k.blend(paste, '#fff6dc', .45)], [.55, paste], [1, pasteDark]]);
    g.beginPath(); g.moveTo(...P(0, 0, H)); for (let a = gap1; a <= gap0 + Math.PI * 2 + 1e-6; a += .02) g.lineTo(...P(a, 1, H)); g.lineTo(...P(gap0, 1, H)); g.closePath(); g.fill();
    g.strokeStyle = rindDark; g.lineWidth = 10; g.beginPath(); for (let a = gap1; a <= gap0 + Math.PI * 2 + 1e-6; a += .02) { const p = P(a, .985, H); a === gap1 ? g.moveTo(...p) : g.lineTo(...p); } g.stroke();
    g.strokeStyle = k.alpha(rind, .9); g.lineWidth = 3; g.stroke();
    for (let i = 1; i < wins; i++) { const a = gap1 + i * step; g.strokeStyle = k.alpha('#3a1c04', .55); g.lineWidth = 2.5; g.beginPath(); g.moveTo(...P(a, .04, H)); g.lineTo(...P(a, .97, H)); g.stroke(); g.strokeStyle = k.alpha('#fff3d0', .5); g.lineWidth = 1; g.beginPath(); g.moveTo(...P(a, .04, H - 2)); g.lineTo(...P(a, .97, H - 2)); g.stroke(); }
    // where the light falls hardest, a soft sheen
    g.fillStyle = k.ball(g, ...P(Math.PI * 1.2, .45, H), rx * .6, [[0, k.alpha('#fffbe8', .35)], [1, k.alpha('#fffbe8', 0)]]); g.beginPath(); g.moveTo(...P(0, 0, H)); for (let a = gap1; a <= gap0 + Math.PI * 2; a += .02) g.lineTo(...P(a, 1, H)); g.closePath(); g.fill();
  }, 2);
  k.stipple(c.getContext('2d'), r, 90000, (x, y) => [.08 + .35 * k.sat((x - cx) / rx * .5 + .3), '#1a0c02', .3]);
  c.cx = cx; c.cy = cy; c.P = P; c.step = step; c.gap0 = gap0; return c;
}

/* The room: a dark wall lit from the window, a velvet drape, the table top and its front edge, and a knife. */
const room = (k) => k.canvas(1080, 1920, (g) => {
  const r = k.rng(5);
  g.fillStyle = k.ball(g, 160, 260, 1250, [[0, '#6a5838'], [.3, '#33281a'], [.7, '#140f0a'], [1, '#080604']], 160, 260); g.fillRect(0, 0, 1080, TABLE);
  g.filter = 'blur(6px)';
  for (let i = 0; i < 260; i++) { const x = r() * 1080, y = r() * TABLE, lit = k.sat(1 - Math.hypot(x - 160, y - 260) / 900); g.fillStyle = k.alpha(r() < .5 ? '#8a7046' : '#050403', .05 + .06 * lit); g.beginPath(); g.ellipse(x, y, 40 + r() * 90, 14 + r() * 30, -.6 + r() * .4, 0, 7); g.fill(); }   // brushwork
  g.filter = 'none';
  // the drape, top right: velvet gathered to the right, its folds lit from the left
  const drape = new Path2D(); drape.moveTo(700, -10); drape.bezierCurveTo(690, 200, 760, 420, 930, 610); drape.quadraticCurveTo(990, 660, 1090, 640); drape.lineTo(1090, -10); drape.closePath();
  g.save(); g.clip(drape);
  g.fillStyle = '#2a0806'; g.fillRect(680, 0, 420, 700);
  for (let i = 0; i < 11; i++) {
    const x0 = 690 + i * 38, w = 34 + r() * 14, bend = (y) => x0 + (y / 640) ** 1.6 * (210 - i * 12);
    g.fillStyle = k.ramp(g, x0, 0, x0 + w, 0, [[0, '#1e0504'], [.35, '#6a150e'], [.55, i < 4 ? '#c23a24' : '#8e2416'], [.8, '#4a0e08'], [1, '#1e0504']]);
    g.beginPath(); g.moveTo(x0, -10); for (let y = 0; y <= 700; y += 20) g.lineTo(bend(y), y); for (let y = 700; y >= 0; y -= 20) g.lineTo(bend(y) + w, y); g.closePath(); g.fill();
  }
  g.fillStyle = k.ramp(g, 700, 0, 1080, 0, [[0, k.alpha('#000000', 0)], [1, k.alpha('#000000', .5)]]); g.fillRect(680, 0, 420, 700);
  g.restore();
  g.strokeStyle = k.alpha('#e0a050', .5); g.lineWidth = 3; g.beginPath(); g.moveTo(700, -10); g.bezierCurveTo(690, 200, 760, 420, 930, 610); g.stroke();
  // the table top, polished walnut, and its edge
  g.fillStyle = k.ramp(g, 0, TABLE, 0, EDGE, [[0, '#1c120a'], [.4, '#3a2412'], [1, '#2a180b']]); g.fillRect(0, TABLE, 1080, EDGE - TABLE);
  for (let i = 0; i < 70; i++) { const y = TABLE + r() * (EDGE - TABLE); g.strokeStyle = k.alpha(r() < .5 ? '#5a381c' : '#100a05', .3); g.lineWidth = 1 + r() * 2; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(300, y + r() * 10 - 5, 700, y + r() * 10 - 5, 1080, y + r() * 8 - 4); g.stroke(); }
  g.fillStyle = k.ball(g, 260, TABLE + 140, 520, [[0, k.alpha('#d8a860', .28)], [1, k.alpha('#d8a860', 0)]], 260, TABLE + 140); g.fillRect(0, TABLE, 1080, EDGE - TABLE);   // the window, reflected
  g.fillStyle = '#c8955a'; g.fillRect(0, EDGE, 1080, 3); g.fillStyle = k.ramp(g, 0, EDGE + 3, 0, EDGE + 60, [[0, '#2c1a0c'], [1, '#0e0905']]); g.fillRect(0, EDGE + 3, 1080, 57);
  g.fillStyle = '#080504'; g.fillRect(0, EDGE + 60, 1080, 1920 - EDGE - 60);
  // the knife, on the table at the front
  g.save(); g.translate(640, 1300); g.rotate(-.1);
  g.fillStyle = k.alpha('#000000', .5); g.beginPath(); g.ellipse(170, 20, 190, 10, 0, 0, 7); g.fill();
  g.fillStyle = k.ramp(g, 0, -12, 0, 14, [[0, '#4a2c16'], [.4, '#8a5a30'], [1, '#2a170b']]); g.beginPath(); g.roundRect(0, -12, 120, 26, 12); g.fill();
  g.fillStyle = '#d8c8a0'; for (const x of [30, 80]) { g.beginPath(); g.arc(x, 1, 4, 0, 7); g.fill(); }
  g.fillStyle = k.ramp(g, 0, -10, 0, 12, [[0, '#f4f4ee'], [.4, '#a8acb0'], [1, '#3c4044']]); g.beginPath(); g.moveTo(120, -9); g.lineTo(330, -6); g.quadraticCurveTo(360, -2, 362, 8); g.lineTo(120, 12); g.closePath(); g.fill();
  g.fillStyle = k.alpha('#ffffff', .7); g.fillRect(126, -8, 200, 2); g.restore();
  // a linen cloth, over the front edge of the table at the left, in folds that catch the window's light
  const cloth = new Path2D(); cloth.moveTo(-20, EDGE - 16); cloth.bezierCurveTo(160, EDGE - 26, 330, EDGE - 8, 470, EDGE - 2);
  cloth.bezierCurveTo(500, EDGE + 120, 470, EDGE + 260, 540, EDGE + 430); cloth.bezierCurveTo(430, EDGE + 470, 330, EDGE + 410, 220, EDGE + 470); cloth.bezierCurveTo(130, EDGE + 520, 40, EDGE + 450, -20, EDGE + 500); cloth.closePath();
  g.save(); g.filter = 'blur(10px)'; g.fillStyle = k.alpha('#000000', .6); g.translate(30, 24); g.fill(cloth); g.restore();
  g.save(); g.clip(cloth);
  g.fillStyle = k.ramp(g, 0, EDGE - 30, 540, EDGE + 500, [[0, '#f2e6cc'], [.45, '#b9a986'], [1, '#3e3424']]); g.fillRect(-20, EDGE - 40, 600, 600);
  g.filter = 'blur(7px)';
  for (const [x, w, d] of [[40, 70, .5], [128, 46, .35], [210, 90, .55], [330, 60, .4], [420, 80, .5]]) {
    g.fillStyle = k.alpha('#2a2216', d); g.beginPath(); g.moveTo(x, EDGE + 10); g.bezierCurveTo(x + 10, EDGE + 160, x - 20, EDGE + 300, x + 10, EDGE + 520); g.lineTo(x + w * .5, EDGE + 520); g.bezierCurveTo(x + w * .3, EDGE + 300, x + w * .5, EDGE + 160, x + w * .35, EDGE + 10); g.fill();
    g.fillStyle = k.alpha('#fffaf0', .45); g.beginPath(); g.moveTo(x - 24, EDGE + 10); g.bezierCurveTo(x - 14, EDGE + 160, x - 44, EDGE + 300, x - 16, EDGE + 520); g.lineTo(x - 4, EDGE + 520); g.bezierCurveTo(x - 28, EDGE + 300, x - 2, EDGE + 160, x - 10, EDGE + 10); g.fill();
  }
  g.filter = 'none';
  g.fillStyle = k.alpha('#fffaf0', .5); g.fillRect(-20, EDGE - 30, 520, 26);                                          // the top of the cloth, on the table, in the light
  g.fillStyle = k.alpha('#000000', .2); g.fillRect(-20, EDGE - 4, 520, 6);
  g.restore();
}, 1.5);

export function setup(k) {
  const gbW = k.stat('gb_wins').value, gbL = k.stat('gb_losses').value, seaW = k.stat('sea_wins').value, seaL = k.stat('sea_losses').value;
  const rm = room(k); k.stipple(rm.getContext('2d'), k.rng(9), 120000, (x, y) => [.2, '#050302', .35]);
  return {
    room: rm,
    gb: wheel(k, 3, { rx: 300, ry: 118, H: 128, wins: gbW, losses: gbL, rind: '#d89a44', rindDark: '#4a2808', paste: '#f2a634', pasteDark: '#8a4a0c', board: true }),
    sea: wheel(k, 4, { rx: 216, ry: 84, H: 96, wins: seaW, losses: seaL, rind: '#4a5868', rindDark: '#0a0d12', paste: '#f0e2b4', pasteDark: '#8a7a54', board: false }),
  };
}

/* Varnish and craquelure: the whole picture as an old painting. */
const PAINT = `
vec4 pixel(vec2 p){
  vec3 c = at(scene, p).rgb;
  vec2 q = p * .018; vec2 w = vec2(fb(q), fb(q + 7.3)) * 2.;
  float cr = abs(n(q * 2.2 + w) - .5); float crack = smoothstep(.022, .0, cr) * (.4 + .6 * n(p * .01));
  c *= 1. - crack * .28; c += crack * .02;
  c = mix(c, c * vec3(1.06, .98, .82), .5);                                        // old varnish
  float l = dot(c, vec3(.3, .5, .2)); c = mix(vec3(l), c, 1.08);
  return vec4(c, 1.);
}`;

export function draw(k, t, s) {
  const gbW = k.stat('gb_wins'), gbL = k.stat('gb_losses'), seaW = k.stat('sea_wins'), seaL = k.stat('sea_losses');
  const z = 1.01 + .01 * Math.sin(t * .3), cx = 5 * Math.sin(t * .2);
  const scene = k.layer('scene'), type = k.layer('type');
  const cam = (g) => { g.translate(540, 1000); g.scale(z, z); g.translate(-540 - cx, -1000); };
  scene.save(); cam(scene); type.save(); cam(type);
  scene.drawImage(s.room, 0, 0, 1080, 1920);
  const put = (w, x, y) => { scene.drawImage(w, x - w.cx, y - w.cy, w.w, w.h); return (a, rr, h) => { const [px, py] = w.P(a, rr, h); return [px - w.cx + x, py - w.cy + y]; }; };
  put(s.sea, 742, 956);
  const gb = put(s.gb, 400, 1148);

  // the wedge Green Bay is missing to match Seattle: its place on the board, outlined in gold leaf
  const a = s.gb.gap0, b = a + s.gb.step, H = 128, glow = .8 + .2 * Math.sin(t * 2.5), arc = (h, q0 = 0, q1 = 1) => { const p = []; for (let q = q0; q <= q1 + 1e-6; q += .1) p.push(gb(a + (b - a) * q, 1, h)); return p; };
  type.save(); type.lineJoin = 'round';
  type.fillStyle = k.alpha('#f0c060', .16 * glow); type.beginPath(); type.moveTo(...gb(a, 0, H)); arc(H).forEach((p) => type.lineTo(...p)); type.closePath(); type.fill();
  type.beginPath(); arc(H).forEach((p, i) => (i ? type.lineTo(...p) : type.moveTo(...p))); arc(0).reverse().forEach((p) => type.lineTo(...p)); type.closePath(); type.fillStyle = k.alpha('#f0c060', .1 * glow); type.fill();
  type.strokeStyle = k.alpha('#f6cc6a', glow); type.lineWidth = 4; type.setLineDash([12, 7]); type.lineDashOffset = -t * 16;
  type.beginPath(); type.moveTo(...gb(a, 0, H)); arc(H).forEach((p) => type.lineTo(...p)); type.lineTo(...gb(b, 0, H));
  type.moveTo(...gb(a, 1, H)); type.lineTo(...gb(a, 1, 0)); arc(0).forEach((p) => type.lineTo(...p)); type.lineTo(...gb(b, 1, H)); type.stroke();
  type.setLineDash([]); const tip = gb(b, 1, H * .5); type.lineWidth = 2; type.strokeStyle = '#f0c060'; type.beginPath(); type.moveTo(tip[0] + 8, tip[1]); type.lineTo(tip[0] + 70, tip[1] - 30); type.lineTo(tip[0] + 96, tip[1] - 30); type.stroke(); type.restore();
  k.text(type, 'Last playoff spot', tip[0] + 104, tip[1] - 20, { font: 'label', size: 38, color: '#f6cc6a', fit: 960 - tip[0] - 104, edge: '#120d08', edgeWidth: 4 });

  // the titles, like the lettering on an old print
  k.text(type, 'Packers', 74, 252, { font: 'label', size: 56, color: '#e9d3a6' });
  k.text(type, k.say('{}-{}', gbW, gbL), 66, 486, { font: 'number', size: 250, color: '#e8b04a', edge: '#1a0f06', edgeWidth: 4 });
  k.wrap(type, 'A wedge left for each win, a wedge cut away for each loss.', 76, 552, { font: 'label', size: 32, width: 520, lines: 2, color: '#cdb48a' });
  k.text(type, 'Seahawks', 700, 252, { font: 'label', size: 46, color: '#c9d6e2', align: 'left' });
  k.text(type, k.say('{}-{}', seaW, seaL), 694, 420, { font: 'number', size: 150, color: '#b9cadb', edge: '#0a0806', edgeWidth: 4 });
  scene.restore(); type.restore();

  const view = k.pass(PAINT, { scene }, { to: 'paint' });
  k.finish([view, 'type'], { print: .15, paper: .55, grain: .03, vignette: .42, glow: .1 });
}
