/* Cheese still life, redone. Cheeseheads, painted like a Dutch old master: two wheels of cheese on a stone ledge, window light
   from the upper left, a glass of beer and grapes in the half dark, a fly on the rind. Each wheel is cut into as many wedges as
   games played. A wedge still there is a win, a wedge cut away is a loss, its place on the board left empty. Seattle's black-waxed
   wheel has a wedge more than Green Bay's cheddar, and that missing wedge is outlined in gold leaf. The numbers are written on a
   cartellino, the paper note old masters pinned to the front of the ledge. Room for the camera: along the ledge, close to the cut
   faces, up into the dark. */
const BACK = 690, EDGE = 1135;
const GB = { x: 390, y: 974, rx: 330, ry: 122, H: 140 }, SEA = { x: 800, y: 838, rx: 228, ry: 84, H: 100 };

/* A wheel of cheese, painted once: the board under it, the empty places of the wedges that are gone, the rind, the cut faces,
   and the wedges that are left, each with a knife's score line, so they can be counted. Light from the upper left. */
function wheel(k, seed, { rx, ry, H, wins, losses, rind, rindDark, paste, pasteDark, board }) {
  const r = k.rng(seed), n = wins + losses, step = Math.PI * 2 / n, W = rx * 2 + 160, HH = ry * 2 + H + 140, cx = W / 2, cy = ry + H + 60;
  const gap0 = Math.PI / 2 - losses * step / 2 + .45, gap1 = gap0 + losses * step;            // the wedges that are gone face us, a little to the right
  const P = (a, rr, h) => [cx + Math.cos(a) * rx * rr, cy + Math.sin(a) * ry * rr - h];
  const c = k.canvas(W, HH, (g) => {
    g.save(); g.filter = k.blur(14); g.fillStyle = k.alpha('#000000', .7); g.beginPath(); g.ellipse(cx + 60, cy + 26, rx * 1.15, ry * 1.1 + 8, 0, 0, 7); g.fill(); g.restore();      // the shadow, falling right
    if (board) {
      g.fillStyle = '#2a170b'; g.beginPath(); g.ellipse(cx, cy + 18, rx * 1.13, ry * 1.13, 0, 0, 7); g.fill();
      g.fillStyle = k.ramp(g, cx - rx, 0, cx + rx, 0, [[0, '#b07a42'], [.5, '#6e4520'], [1, '#341e0e']]); g.beginPath(); g.ellipse(cx, cy + 5, rx * 1.13, ry * 1.13, 0, 0, 7); g.fill();
      g.strokeStyle = k.alpha('#2a170b', .4); g.lineWidth = 1.5; for (let i = 0; i < 16; i++) { g.beginPath(); g.ellipse(cx, cy + 5, rx * (1.11 - i * .065), ry * (1.11 - i * .065), 0, 0, 7); g.stroke(); }
      for (let i = 0; i < 26; i++) { const a = r() * 6.3, d = .2 + r() * .8; g.strokeStyle = k.alpha('#2a170b', .5); g.lineWidth = 1; g.beginPath(); g.moveTo(cx + Math.cos(a) * rx * d, cy + 5 + Math.sin(a) * ry * d); g.lineTo(cx + Math.cos(a) * rx * d + 30 * (r() - .5), cy + 5 + Math.sin(a) * ry * d + 6 * (r() - .5)); g.stroke(); }   // knife marks
    }
    // where the lost wedges stood: their outline scored into the board, and crumbs
    for (let i = 0; i < losses; i++) {
      const a = gap0 + i * step, b = a + step; g.strokeStyle = k.alpha(board ? '#2a170b' : '#000000', .6); g.lineWidth = 2; g.setLineDash([6, 6]);
      g.beginPath(); g.moveTo(...P(a, 0, 0)); g.lineTo(...P(a, 1, 0)); for (let q = 0; q <= 1.001; q += .1) g.lineTo(...P(a + step * q, 1, 0)); g.lineTo(...P(b, 0, 0)); g.stroke(); g.setLineDash([]);
      for (let j = 0; j < 12; j++) { const [x, y] = P(a + r() * step, .3 + r() * .75, 0); g.fillStyle = k.alpha(paste, .85); g.beginPath(); g.ellipse(x, y, 2 + r() * 4, 1.5 + r() * 2.5, r() * 3, 0, 7); g.fill(); g.fillStyle = k.alpha('#000000', .35); g.beginPath(); g.ellipse(x + 2, y + 2, 2 + r() * 3, 1, 0, 0, 7); g.fill(); }
    }
    // the rind's side, where it faces us, each wedge's piece of it lit a little differently
    const band = (a0, a1) => { for (let a = a0; a < a1 - 1e-6; a += .015) { const b = Math.min(a + .017, a1); if (Math.sin(a + .008) <= 0) continue;
      const lit = k.sat(.12 + .88 * (1 - (Math.cos(a) + 1) / 2) ** 1.5), seg = Math.floor((a - gap1 + 20 * Math.PI) / step) % 2; g.fillStyle = k.blend(rindDark, rind, lit * (seg ? .93 : 1));
      g.beginPath(); g.moveTo(...P(a, 1, H)); g.lineTo(...P(b, 1, H)); g.lineTo(...P(b, 1, 0)); g.lineTo(...P(a, 1, 0)); g.fill(); } };
    // the two cut faces: the right one takes the window's light, the left one is in shade. Eyes in the paste
    const face = (a, lit) => { const q = [P(a, 0, H), P(a, 1, H), P(a, 1, 0), P(a, 0, 0)];
      g.fillStyle = k.ramp(g, ...q[0], ...q[2], lit ? [[0, k.blend(paste, '#fff6dc', .4)], [1, paste]] : [[0, pasteDark], [1, k.blend(pasteDark, '#000000', .4)]]);
      g.beginPath(); q.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.fill();
      g.fillStyle = k.alpha(rindDark, .95); g.beginPath(); g.moveTo(...P(a, .94, H)); g.lineTo(...P(a, 1, H)); g.lineTo(...P(a, 1, 0)); g.lineTo(...P(a, .94, 0)); g.fill();
      for (let j = 0; j < 12; j++) { const u = .15 + r() * .72, v = .15 + r() * .7, [x0, y0] = P(a, u, H * (1 - v)), rr = 2 + r() * 5; g.fillStyle = k.alpha(lit ? '#7a4206' : '#1a0c02', .45); g.beginPath(); g.ellipse(x0, y0, rr, rr * .8, 0, 0, 7); g.fill(); g.fillStyle = k.alpha('#fff8e0', lit ? .5 : .15); g.beginPath(); g.ellipse(x0 + rr * .3, y0 + rr * .3, rr * .5, rr * .3, 0, 0, 7); g.fill(); } };
    face(gap1, false); face(gap0, true);
    band(gap1, gap0 + Math.PI * 2); band(gap1 - Math.PI * 2, gap0);
    // the top: what is left of the wheel
    const top = () => { g.beginPath(); g.moveTo(...P(0, 0, H)); for (let a = gap1; a <= gap0 + Math.PI * 2 + 1e-6; a += .015) g.lineTo(...P(a, 1, H)); g.closePath(); };
    g.fillStyle = k.ramp(g, cx - rx, cy - ry - H, cx + rx, cy + ry - H, [[0, k.blend(paste, '#fff6dc', .5)], [.55, paste], [1, pasteDark]]); top(); g.fill();
    g.strokeStyle = rindDark; g.lineWidth = 12; g.beginPath(); for (let a = gap1; a <= gap0 + Math.PI * 2 + 1e-6; a += .015) { const p = P(a, .982, H); a === gap1 ? g.moveTo(...p) : g.lineTo(...p); } g.stroke();
    g.strokeStyle = k.alpha(rind, .9); g.lineWidth = 3.5; g.stroke();
    // the score lines between the wedges that are left: a dark cut, its lit lip, and the notch it leaves in the rind
    for (let i = 1; i < wins; i++) {
      const a = gap1 + i * step; g.lineCap = 'round';
      g.strokeStyle = k.alpha('#2a1002', .8); g.lineWidth = 4; g.beginPath(); g.moveTo(...P(a, .03, H)); g.lineTo(...P(a, .99, H)); g.stroke();
      g.strokeStyle = k.alpha('#fff3d0', .65); g.lineWidth = 1.5; g.beginPath(); g.moveTo(...P(a + .012, .05, H - 2)); g.lineTo(...P(a + .012, .97, H - 2)); g.stroke();
      if (Math.sin(a) > .05) { g.strokeStyle = k.alpha('#1a0a02', .75); g.lineWidth = 2.5; g.beginPath(); g.moveTo(...P(a, 1, H)); g.lineTo(...P(a, 1, H * .82)); g.stroke(); }
    }
    g.fillStyle = k.ball(g, ...P(Math.PI * 1.2, .45, H), rx * .6, [[0, k.alpha('#fffbe8', .38)], [1, k.alpha('#fffbe8', 0)]]); top(); g.fill();      // the sheen where the light falls hardest
  }, 2);
  k.stipple(c.getContext('2d'), r, 110000, (x, y) => [.06 + .35 * k.sat((x - cx) / rx * .5 + .3), '#1a0c02', .3]);
  c.cx = cx; c.cy = cy; c.P = P; c.step = step; c.gap0 = gap0; return c;
}

/* The room: a dark wall lit from the window, a velvet drape, the stone ledge and its front face, a glass of beer, grapes, a knife. */
const room = (k) => k.canvas(1080, 1920, (g) => {
  const r = k.rng(5);
  g.fillStyle = k.ball(g, 120, 200, 1300, [[0, '#5e4e30'], [.25, '#2e2416'], [.6, '#120d08'], [1, '#050403']], 120, 200); g.fillRect(0, 0, 1080, BACK + 20);
  g.filter = 'blur(7px)';
  for (let i = 0; i < 300; i++) { const x = r() * 1080, y = r() * BACK, lit = k.sat(1 - Math.hypot(x - 120, y - 200) / 900); g.fillStyle = k.alpha(r() < .5 ? '#8a7046' : '#050403', .05 + .07 * lit); g.beginPath(); g.ellipse(x, y, 40 + r() * 100, 14 + r() * 34, -.6 + r() * .4, 0, 7); g.fill(); }   // brushwork
  g.filter = 'none';
  // the drape, top right
  const drape = new Path2D(); drape.moveTo(760, -10); drape.bezierCurveTo(745, 180, 800, 380, 950, 560); drape.quadraticCurveTo(1010, 610, 1090, 590); drape.lineTo(1090, -10); drape.closePath();
  g.save(); g.clip(drape); g.fillStyle = '#2a0806'; g.fillRect(740, 0, 360, 640);
  for (let i = 0; i < 9; i++) { const x0 = 748 + i * 38, w = 34 + r() * 14, bend = (y) => x0 + (y / 600) ** 1.6 * (180 - i * 12);
    g.fillStyle = k.ramp(g, x0, 0, x0 + w, 0, [[0, '#1e0504'], [.35, '#6a150e'], [.55, i < 3 ? '#b8361f' : '#82200f'], [.8, '#4a0e08'], [1, '#1e0504']]);
    g.beginPath(); g.moveTo(x0, -10); for (let y = 0; y <= 640; y += 20) g.lineTo(bend(y), y); for (let y = 640; y >= 0; y -= 20) g.lineTo(bend(y) + w, y); g.closePath(); g.fill(); }
  g.fillStyle = k.ramp(g, 760, 0, 1080, 0, [[0, k.alpha('#000000', 0)], [1, k.alpha('#000000', .55)]]); g.fillRect(740, 0, 360, 640); g.restore();
  g.strokeStyle = k.alpha('#e0a050', .5); g.lineWidth = 3; g.beginPath(); g.moveTo(760, -10); g.bezierCurveTo(745, 180, 800, 380, 950, 560); g.stroke();
  // the ledge: grey-brown stone, its top receding, its front edge lit, its front face in shade
  g.fillStyle = k.ramp(g, 0, BACK, 0, EDGE, [[0, '#1e1810'], [.5, '#3a2e20'], [1, '#4a3a28']]); g.fillRect(0, BACK, 1080, EDGE - BACK);
  for (let i = 0; i < 40; i++) { const y = BACK + r() * (EDGE - BACK); g.strokeStyle = k.alpha(r() < .5 ? '#6a5640' : '#120c08', .22); g.lineWidth = 1 + r() * 2; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(300, y + r() * 8 - 4, 700, y + r() * 8 - 4, 1080, y + r() * 6 - 3); g.stroke(); }
  g.fillStyle = k.ball(g, 220, BACK + 200, 560, [[0, k.alpha('#e0b070', .3)], [1, k.alpha('#e0b070', 0)]], 220, BACK + 200); g.fillRect(0, BACK, 1080, EDGE - BACK);
  g.fillStyle = '#b08a5a'; g.fillRect(0, EDGE, 1080, 4); g.fillStyle = k.ramp(g, 0, EDGE + 4, 1080, EDGE + 4, [[0, '#3a2c1e'], [1, '#140e09']]); g.fillRect(0, EDGE + 4, 1080, 1920 - EDGE);
  g.fillStyle = k.ramp(g, 0, EDGE + 4, 0, EDGE + 40, [[0, k.alpha('#000000', 0)], [1, k.alpha('#000000', .3)]]); g.fillRect(0, EDGE + 4, 1080, 40);
  for (let i = 0; i < 1600; i++) { const x = r() * 1080, y = EDGE + 6 + r() * 760; g.fillStyle = k.alpha(r() < .5 ? '#5a4632' : '#0a0705', .25); g.fillRect(x, y, 1 + r() * 3, 1 + r() * 2); }      // pitted stone
  g.fillStyle = k.ramp(g, 0, EDGE + 300, 0, 1920, [[0, k.alpha('#000000', 0)], [1, k.alpha('#000000', .75)]]); g.fillRect(0, EDGE + 300, 1080, 1920 - EDGE - 300);
  // a tall glass of beer at the back left, the window caught in it
  g.save(); g.translate(170, BACK + 50);
  const glass = new Path2D(); glass.moveTo(-58, -260); glass.lineTo(58, -260); glass.bezierCurveTo(60, -120, 44, -40, 40, 0); glass.lineTo(46, 70); glass.lineTo(-46, 70); glass.lineTo(-40, 0); glass.bezierCurveTo(-44, -40, -60, -120, -58, -260); glass.closePath();
  g.fillStyle = k.alpha('#000000', .55); g.beginPath(); g.ellipse(60, 72, 90, 14, 0, 0, 7); g.fill();
  g.save(); g.clip(glass);
  g.fillStyle = k.ramp(g, -60, 0, 60, 0, [[0, '#f8c060'], [.3, '#d08a20'], [.75, '#6a3408'], [1, '#2a1004']]); g.fillRect(-70, -200, 140, 280);
  g.fillStyle = k.ramp(g, 0, -270, 0, -195, [[0, '#fffaf0'], [.6, '#efe0c0'], [1, '#c8a878']]); g.fillRect(-70, -275, 140, 80);         // the head
  for (let i = 0; i < 40; i++) { g.fillStyle = k.alpha('#fff4d0', .4 + r() * .4); g.beginPath(); g.arc(-40 + r() * 80, -190 + r() * 250, .8 + r() * 1.4, 0, 7); g.fill(); }  // bubbles
  g.fillStyle = k.alpha('#ffffff', .65); g.fillRect(-44, -250, 8, 230); g.fillStyle = k.alpha('#ffffff', .3); g.fillRect(-30, -240, 3, 200);
  g.fillStyle = k.alpha('#fff8e8', .55); g.beginPath(); g.ellipse(-36, -150, 9, 30, 0, 0, 7); g.fill(); g.fillStyle = k.alpha('#ffffff', .9); g.beginPath(); g.ellipse(-38, -156, 3.5, 14, 0, 0, 7); g.fill();      // the window, caught in the glass
  g.fillStyle = k.ramp(g, -60, 0, 60, 0, [[0, k.alpha('#000000', 0)], [.6, k.alpha('#000000', 0)], [1, k.alpha('#000000', .55)]]); g.fillRect(-70, -280, 140, 360);
  g.restore(); g.strokeStyle = k.alpha('#fff4e0', .35); g.lineWidth = 2; g.stroke(glass); g.restore();
  // grapes at the right end of the ledge, purple-black with a bloom
  const grapes = [[935, 930], [975, 915], [955, 960], [1000, 950], [915, 965], [985, 990], [945, 1000], [1025, 985], [965, 1030]].map(([x, y]) => [x, y - 25]);
  g.fillStyle = k.alpha('#000000', .5); g.beginPath(); g.ellipse(990, 1025, 110, 22, 0, 0, 7); g.fill();
  for (const [x, y] of grapes) { g.fillStyle = k.ball(g, x, y, 26, [[0, '#6a4a7a'], [.4, '#2e1838'], [1, '#08040a']]); g.beginPath(); g.arc(x, y, 26, 0, 7); g.fill(); g.fillStyle = k.alpha('#fff0e0', .7); g.beginPath(); g.ellipse(x - 9, y - 10, 5, 3, -.6, 0, 7); g.fill(); }
  g.strokeStyle = '#4a3418'; g.lineWidth = 4; g.beginPath(); g.moveTo(965, 875); g.bezierCurveTo(970, 845, 990, 835, 1010, 825); g.stroke();
  // the knife, on the ledge in front, its blade catching the window
  g.save(); g.translate(735, EDGE - 20); g.rotate(-.04);
  g.fillStyle = k.alpha('#000000', .5); g.beginPath(); g.ellipse(170, 18, 200, 9, 0, 0, 7); g.fill();
  g.fillStyle = k.ramp(g, 0, -12, 0, 14, [[0, '#4a2c16'], [.4, '#8a5a30'], [1, '#2a170b']]); g.beginPath(); g.roundRect(0, -12, 120, 24, 11); g.fill();
  g.fillStyle = '#d8c8a0'; for (const x of [30, 80]) { g.beginPath(); g.arc(x, 0, 4, 0, 7); g.fill(); }
  g.fillStyle = k.ramp(g, 0, -10, 0, 12, [[0, '#f4f4ee'], [.4, '#a8acb0'], [1, '#3c4044']]); g.beginPath(); g.moveTo(120, -9); g.lineTo(340, -6); g.quadraticCurveTo(372, -2, 374, 8); g.lineTo(120, 11); g.closePath(); g.fill();
  g.fillStyle = k.alpha('#ffffff', .75); g.fillRect(126, -8, 210, 2); g.restore();
}, 1.5);

/* The cartellino: a slip of paper pinned to the front of the ledge, its corners curling, with the record written on it. */
const note = (k) => k.canvas(860, 212, (g) => {
  const r = k.rng(8), w = 860, h = 212;
  const sheet = new Path2D(); sheet.moveTo(14, 18); sheet.quadraticCurveTo(w / 2, 4, w - 18, 12); sheet.lineTo(w - 8, h - 30); sheet.quadraticCurveTo(w - 30, h - 8, w - 70, h - 14); sheet.quadraticCurveTo(w / 2, h - 2, 10, h - 18); sheet.closePath();
  g.save(); g.filter = k.blur(10); g.fillStyle = k.alpha('#000000', .7); g.translate(16, 16); g.fill(sheet); g.restore();
  g.save(); g.clip(sheet);
  g.fillStyle = k.ramp(g, 0, 0, w, h, [[0, '#efe0bc'], [.5, '#e0cc9e'], [1, '#b89c6c']]); g.fillRect(0, 0, w, h);
  for (let i = 0; i < 1400; i++) { g.fillStyle = k.alpha(r() < .6 ? '#8a6a3a' : '#fff8e0', .12); g.fillRect(r() * w, r() * h, 1 + r() * 2, 1); }
  g.fillStyle = k.ramp(g, w - 120, 0, w, 0, [[0, k.alpha('#5a3a18', 0)], [1, k.alpha('#5a3a18', .35)]]); g.fillRect(0, 0, w, h);
  g.strokeStyle = k.alpha('#6a4a20', .25); g.lineWidth = 1.5; g.beginPath(); g.moveTo(w * .5, 6); g.lineTo(w * .5 + 4, h - 6); g.stroke();      // an old fold
  g.restore();
  // the bottom right corner, curling up, its back lit
  g.fillStyle = k.ramp(g, w - 70, h - 60, w - 10, h - 10, [[0, '#f6ead0'], [1, '#a88a5a']]); g.beginPath(); g.moveTo(w - 8, h - 30); g.quadraticCurveTo(w - 24, h - 54, w - 64, h - 60); g.quadraticCurveTo(w - 50, h - 30, w - 70, h - 14); g.quadraticCurveTo(w - 30, h - 8, w - 8, h - 30); g.fill();
  for (const x of [40, w - 44]) { g.fillStyle = '#2a1e12'; g.beginPath(); g.arc(x, 34, 6, 0, 7); g.fill(); g.fillStyle = k.alpha('#ffffff', .5); g.beginPath(); g.arc(x - 2, 32, 2, 0, 7); g.fill(); }   // pins
}, 1.5);

export function setup(k) {
  const gbW = k.stat('gb_wins').value, gbL = k.stat('gb_losses').value, seaW = k.stat('sea_wins').value, seaL = k.stat('sea_losses').value;
  const rm = room(k); k.stipple(rm.getContext('2d'), k.rng(9), 140000, (x, y) => [.2, '#050302', .35]);
  return {
    room: rm, note: note(k),
    gb: wheel(k, 3, { rx: GB.rx, ry: GB.ry, H: GB.H, wins: gbW, losses: gbL, rind: '#e0a048', rindDark: '#4a2808', paste: '#f4aa36', pasteDark: '#8a4a0c', board: true }),
    sea: wheel(k, 4, { rx: SEA.rx, ry: SEA.ry, H: SEA.H, wins: seaW, losses: seaL, rind: '#4e5c6c', rindDark: '#0a0d12', paste: '#f2e4b8', pasteDark: '#8a7a54', board: true }),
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

export function draw(k, t, s) {
  const gbW = k.stat('gb_wins'), gbL = k.stat('gb_losses'), seaW = k.stat('sea_wins'), seaL = k.stat('sea_losses');
  const z = 1.012 + .01 * Math.sin(t * .3), cx = 5 * Math.sin(t * .2);
  const scene = k.layer('scene'), type = k.layer('type');
  const cam = (g) => { g.translate(540, 1000); g.scale(z, z); g.translate(-540 - cx, -1000); };
  scene.save(); cam(scene); type.save(); cam(type);
  scene.drawImage(s.room, 0, 0, 1080, 1920);
  const put = (w, x, y) => { scene.drawImage(w, x - w.cx, y - w.cy, w.w, w.h); return (a, rr, h) => { const [px, py] = w.P(a, rr, h); return [px - w.cx + x, py - w.cy + y]; }; };
  const sea = put(s.sea, SEA.x, SEA.y);
  const gb = put(s.gb, GB.x, GB.y);

  // a fly, resting on Seattle's rind, its wings catching the light now and then
  const [fx, fy] = sea(-Math.PI * .62, .7, SEA.H), buzz = Math.sin(t * 40) > .7 ? 1 : 0;
  scene.fillStyle = '#0a0806'; scene.beginPath(); scene.ellipse(fx, fy, 7, 4.5, .3, 0, 7); scene.fill(); scene.beginPath(); scene.arc(fx - 7, fy - 2, 3.5, 0, 7); scene.fill();
  scene.fillStyle = k.alpha('#d8e0e8', .45 + .2 * buzz); scene.beginPath(); scene.ellipse(fx + 3, fy - 5, 7, 3, -.5 - buzz * .3, 0, 7); scene.fill(); scene.beginPath(); scene.ellipse(fx + 5, fy - 1, 7, 3, .3, 0, 7); scene.fill();

  // the wedge Green Bay is missing to match Seattle: its place on the board, outlined in gold leaf
  const a = s.gb.gap0, b = a + s.gb.step, H = GB.H, glow = .8 + .2 * Math.sin(t * 2.5), arc = (h) => { const p = []; for (let q = 0; q <= 1.001; q += .1) p.push(gb(a + (b - a) * q, 1, h)); return p; };
  type.save(); type.lineJoin = 'round';
  type.beginPath(); type.moveTo(...gb(a, 0, H)); arc(H).forEach((p) => type.lineTo(...p)); type.closePath(); type.fillStyle = k.alpha('#f0c060', .16 * glow); type.fill();
  type.beginPath(); arc(H).forEach((p, i) => (i ? type.lineTo(...p) : type.moveTo(...p))); arc(0).reverse().forEach((p) => type.lineTo(...p)); type.closePath(); type.fillStyle = k.alpha('#f0c060', .1 * glow); type.fill();
  type.strokeStyle = k.alpha('#f6cc6a', glow); type.lineWidth = 4; type.setLineDash([12, 7]); type.lineDashOffset = -t * 16;
  type.beginPath(); type.moveTo(...gb(a, 0, H)); arc(H).forEach((p) => type.lineTo(...p)); type.lineTo(...gb(b, 0, H));
  type.moveTo(...gb(a, 1, H)); type.lineTo(...gb(a, 1, 0)); arc(0).forEach((p) => type.lineTo(...p)); type.lineTo(...gb(b, 1, H)); type.stroke();
  type.setLineDash([]); const tip = gb(b, 1, H * .4); type.lineWidth = 2; type.strokeStyle = '#f0c060'; type.beginPath(); type.moveTo(tip[0] + 10, tip[1]); type.lineTo(tip[0] + 50, tip[1] + 22); type.lineTo(tip[0] + 74, tip[1] + 22); type.stroke(); type.restore();
  k.text(type, 'a wedge short', tip[0] + 82, tip[1] + 34, { font: 'label', size: 40, color: '#f6cc6a', edge: '#120d08', edgeWidth: 4 });

  // the cartellino, pinned to the front of the ledge, with the record in brown ink
  const nx = 110, ny = EDGE + 12; scene.save(); scene.translate(nx, ny); scene.rotate(-.012); scene.drawImage(s.note, 0, 0, 860, 212); scene.restore();
  type.save(); type.translate(nx, ny); type.rotate(-.012);
  const ink = '#3a2412';
  k.text(type, 'Packers', 70, 70, { font: 'label', size: 42, color: ink });
  k.text(type, k.say('{}-{}', gbW, gbL), 62, 178, { font: 'number', size: 108, color: '#7a4a10' });
  k.text(type, 'Seahawks', 470, 70, { font: 'label', size: 42, color: ink });
  k.text(type, k.say('{}-{}', seaW, seaL), 462, 178, { font: 'number', size: 108, color: '#2e3a48' });
  type.fillStyle = k.alpha(ink, .5); type.fillRect(425, 50, 2, 135);
  type.restore();
  k.text(type, 'A wedge left for every win,', 84, 206, { font: 'label', size: 42, color: '#d8bf90' });
  k.text(type, 'a wedge cut away for every loss', 84, 258, { font: 'label', size: 42, color: '#a89070' });
  scene.restore(); type.restore();

  const view = k.pass(PAINT, { scene }, { to: 'paint' });
  k.finish([view, 'type'], { print: .15, paper: .55, grain: .03, vignette: .42, glow: .12 });
}
