/* Chalk talk. Lombardi's chalkboard in the film room, under one lamp from the upper left. The NFC is drawn as a play: a column of
   chalk marks, one per place, as many as Green Bay's place. The teams that are in are O's, the two right above Green Bay are the
   X's in its way, and Green Bay is the gold O at the bottom, with the Packers sweep curling around the outside and up over the
   playoff line. The record is chalked on the left, with a tally of the wins and the losses. Old plays show through where they were
   erased. Room for the camera: the board runs on to both sides, and every step of the path can be chalked further along it. */
const TRAY = 1330, MX = 742, NX = 800, LAMP = [190, 250];
const Y = (i) => 250 + (i - 1) * 108;                       // the height of the i-th place on the board

/* A chalk line: a few passes of a soft round stick, each a little off the last, so the edge breaks up. */
function chalk(k, g, pts, { w = 7, color = '#f4f4ec', a = .92, seed = 1, wob = 2.2, upto = 1 } = {}) {
  const r = k.rng(seed), n = Math.max(2, Math.ceil(pts.length * upto)); g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = color;
  for (const [alpha, width] of [[1, 1], [.45, .55], [.3, 1.6]]) {
    g.globalAlpha = a * alpha; g.lineWidth = w * width; g.beginPath();
    for (let i = 0; i < n; i++) { const [x, y] = pts[i], X = x + (r() - .5) * wob, Y2 = y + (r() - .5) * wob; i ? g.lineTo(X, Y2) : g.moveTo(X, Y2); }
    g.stroke();
  }
  g.restore();
}
const bez = (a, b, c, d, n = 40) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n, v = 1 - u; return [0, 1].map((j) => v * v * v * a[j] + 3 * v * v * u * b[j] + 3 * v * u * u * c[j] + u * u * u * d[j]); });
const ring = (x, y, r, seed, turn = 1.12) => Array.from({ length: 49 }, (_, i) => { const a = -1.9 + i / 48 * Math.PI * 2 * turn; return [x + Math.cos(a) * r * (1 + .05 * Math.sin(3 * a + seed)), y + Math.sin(a) * r * (1 + .05 * Math.cos(2 * a + seed))]; });

/* What was erased: broad swipes of the felt, and the ghosts of old plays. */
const ghost = (k) => k.canvas(1080, 1920, (g) => {
  const r = k.rng(31);
  g.filter = 'blur(26px)';
  for (let i = 0; i < 22; i++) { const x = r() * 1200 - 60, y = 140 + r() * 1150, w = 260 + r() * 420; g.fillStyle = k.alpha('#ffffff', .03 + r() * .05); g.beginPath(); g.ellipse(x, y, w, 40 + r() * 70, (r() - .5) * .5, 0, 7); g.fill(); }
  g.filter = 'blur(2.5px)';
  for (let i = 0; i < 46; i++) {
    const x = 60 + r() * 960, y = 180 + r() * 1100, s = 22 + r() * 18; g.strokeStyle = k.alpha('#ffffff', .05 + r() * .06); g.lineWidth = 5; g.beginPath();
    if (r() < .5) { g.moveTo(x - s, y - s); g.lineTo(x + s, y + s); g.moveTo(x + s, y - s); g.lineTo(x - s, y + s); } else g.arc(x, y, s, 0, 7);
    if (r() < .3) { g.moveTo(x, y + s); g.bezierCurveTo(x + 40, y + 120, x + 140, y + 60, x + 120 + r() * 120, y - 60 - r() * 120); }
    g.stroke();
  }
  g.filter = 'none';
  for (let i = 0; i < 9000; i++) { g.fillStyle = k.alpha('#ffffff', .05 + r() * .08); g.fillRect(r() * 1080, 150 + r() * 1180, 1 + r() * 2, 1); }     // dust in the slate
});

/* The chalk tray, the wood frame under it and the dark wall, with chalk sticks and the felt eraser on the tray. */
const tray = (k) => k.canvas(1080, 1920 - TRAY + 40, (g, w, h) => {
  const r = k.rng(12), o = 40;
  g.fillStyle = k.ramp(g, 0, o + 60, 0, h, [[0, '#1c130c'], [.3, '#100c08'], [1, '#050404']]); g.fillRect(0, o + 60, w, h);
  for (let x = 0; x < w; x += 180) { g.fillStyle = k.alpha('#000000', .5); g.fillRect(x, o + 140, 5, h); g.fillStyle = k.alpha('#c89060', .1); g.fillRect(x + 5, o + 140, 2, h); }        // the panelling under the board
  g.fillStyle = k.ball(g, 200, o + 140, 700, [[0, k.alpha('#ffc890', .12)], [1, k.alpha('#ffc890', 0)]], 200, o + 140); g.fillRect(0, o + 140, w, h);
  g.fillStyle = k.ramp(g, 0, o, 0, o + 24, [[0, '#d3a26a'], [1, '#8a5c32']]); g.fillRect(0, o, w, 24);                          // the tray's top, in the lamp
  g.fillStyle = k.ramp(g, 0, o + 24, 0, o + 62, [[0, '#6a4424'], [1, '#2e1c0e']]); g.fillRect(0, o + 24, w, 38);                 // its front, in shade
  g.fillStyle = k.ramp(g, 0, 0, w, 0, [[0, k.alpha('#ffd9a0', .28)], [.5, k.alpha('#ffd9a0', .05)], [1, k.alpha('#000000', .35)]]); g.fillRect(0, o, w, 62);
  for (let i = 0; i < 30; i++) { const y = o + 26 + r() * 34; g.strokeStyle = k.alpha(r() < .5 ? '#1c1008' : '#8a5a30', .35); g.lineWidth = 1 + r(); g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(300, y + r() * 6 - 3, 700, y + r() * 6 - 3, w, y + r() * 4 - 2); g.stroke(); }
  g.fillStyle = k.alpha('#000000', .6); g.fillRect(0, o + 62, w, 10);
  g.fillStyle = k.ramp(g, 0, o + 72, 0, o + 140, [[0, '#2a1a0e'], [1, '#140c06']]); g.fillRect(0, o + 72, w, 68);                 // the frame
  g.fillStyle = k.alpha('#c89060', .25); g.fillRect(0, o + 72, w, 2);
  for (let i = 0; i < 900; i++) { g.fillStyle = k.alpha('#f4f4ec', .2 + r() * .5); g.fillRect(r() * w, o + 2 + r() * 20, 1 + r() * 2, 1); }           // dust on the tray
  // chalk sticks, lying on the tray
  const stick = (x, len, c0, c1) => { g.fillStyle = k.alpha('#000000', .45); g.beginPath(); g.ellipse(x + len / 2 + 8, o + 14, len / 2, 6, 0, 0, 7); g.fill(); g.fillStyle = k.ramp(g, 0, o - 6, 0, o + 12, [[0, c0], [1, c1]]); g.beginPath(); g.roundRect(x, o - 6, len, 18, 8); g.fill(); g.fillStyle = k.alpha('#ffffff', .5); g.fillRect(x + 6, o - 3, len - 14, 3); };
  stick(120, 96, '#ffffff', '#b8bcb4'); stick(250, 58, '#ffe08a', '#c8952a'); stick(330, 132, '#fbfbf6', '#a8aca4');
  // the eraser: a wooden back and grey felt, chalked
  const ex = 520; g.fillStyle = k.alpha('#000000', .55); g.beginPath(); g.ellipse(ex + 120, o + 14, 130, 10, 0, 0, 7); g.fill();
  g.fillStyle = k.ramp(g, ex, 0, ex + 220, 0, [[0, '#a8743e'], [1, '#4a2e16']]); g.beginPath(); g.roundRect(ex, o - 46, 220, 30, 6); g.fill();
  g.fillStyle = k.ramp(g, 0, o - 18, 0, o + 12, [[0, '#b8bab4'], [1, '#6e706a']]); g.fillRect(ex + 4, o - 18, 212, 30);
  for (let i = 0; i < 400; i++) { g.fillStyle = k.alpha('#ffffff', .25); g.fillRect(ex + 4 + r() * 212, o - 18 + r() * 30, 2, 1); }
}, 1.5);

/* A leather football resting on the tray in the right corner, close to the lens: pebbled leather, the lamp on its upper left,
   white laces, and the stripes at its ends. */
const football = (k) => {
  const c = k.canvas(520, 340, (g) => {
    const L = 190, B = 106, body = new Path2D(); g.translate(260, 175); g.rotate(-.28);
    body.moveTo(-L, 0); body.bezierCurveTo(-L * .55, -B * 1.32, L * .55, -B * 1.32, L, 0); body.bezierCurveTo(L * .55, B * 1.32, -L * .55, B * 1.32, -L, 0);
    g.save(); g.filter = k.blur(16); g.fillStyle = k.alpha('#000000', .75); g.translate(40, 70); g.scale(1, .5); g.fill(body); g.restore();
    g.fillStyle = k.ball(g, -40, -40, 300, [[0, '#b06a38'], [.3, '#743816'], [.7, '#38180a'], [1, '#140804']], -110, -70); g.fill(body);
    g.save(); g.clip(body);
    for (const sx of [-1, 1]) { g.strokeStyle = k.alpha('#f4ead8', .85); g.lineWidth = 16; g.beginPath(); g.ellipse(sx * L * .68, 0, 18, B * .9, 0, 0, 7); g.stroke(); }
    g.strokeStyle = k.alpha('#1a0a04', .55); g.lineWidth = 3; g.beginPath(); g.moveTo(-L, 0); g.bezierCurveTo(-L * .5, -B * .5, L * .5, -B * .5, L, 0); g.stroke();
    g.fillStyle = k.ramp(g, 0, -B, 0, B, [[0, k.alpha('#000000', 0)], [.55, k.alpha('#000000', 0)], [1, k.alpha('#000000', .55)]]); g.fillRect(-L, -B * 1.4, L * 2, B * 2.8);
    g.restore();
    // the laces, along the seam on top
    g.fillStyle = '#e8e2d4'; g.beginPath(); g.roundRect(-L * .34, -B * .52, L * .68, 9, 4); g.fill();
    for (let i = 0; i < 8; i++) { const x = -L * .3 + i * L * .6 / 7; g.fillStyle = k.ramp(g, x, -B * .62, x, -B * .38, [[0, '#ffffff'], [1, '#b8b0a0']]); g.beginPath(); g.roundRect(x - 5, -B * .62, 10, 30, 4); g.fill(); g.fillStyle = k.alpha('#000000', .35); g.fillRect(x - 5, -B * .38, 10, 4); }
    g.fillStyle = k.alpha('#fff0d8', .35); g.beginPath(); g.ellipse(-80, -62, 70, 16, -.2, 0, 7); g.fill();          // the lamp on the leather
  }, 1.5);
  k.stipple(c.getContext('2d'), k.rng(19), 50000, () => [.35, '#140804', .25]);
  return c;
};

export function setup(k) {
  return { ghost: ghost(k), tray: tray(k), ball: football(k) };
}

const SLATE = `
vec4 pixel(vec2 p){
  float y=p.y/1920.;
  vec3 c=mix(top,low,smoothstep(.05,.75,y));
  c*=.84+.32*fb(p*.006+vec2(cam*.004,0.));
  c+=vec3(.018,.024,.02)*(n(p*vec2(.0025,.06))-.5)*2.;
  vec4 g=at(ghost,p); c=mix(c,vec3(.80,.84,.80),g.a);
  float L=exp(-length((p-lamp)*vec2(1.,.75))/640.);
  c*=.30+1.25*L; c+=vec3(.12,.08,.02)*L*L;
  vec4 ch=at(chalk,p);
  float gr=smoothstep(.16,.64,n(p*.45)*.5+h(floor(p))*.5);
  float a=clamp(ch.a*mix(.38,1.08,gr),0.,1.);
  vec3 col=ch.rgb/max(ch.a,.001);
  c=mix(c,col*(.72+.42*L),a);
  vec2 q=p+vec2(t*6.,-t*14.); vec2 cell=floor(q/34.); vec2 f=fract(q/34.)-.5-(vec2(h(cell),h(cell+3.1))-.5)*.7;
  c+=vec3(1.,.92,.78)*step(.972,h(cell+9.7))*smoothstep(.07,.0,length(f))*L*.9;
  return vec4(c,1.);
}`;

export function draw(k, t, s) {
  const rank = k.stat('gb_nfc_rank'), wins = k.stat('gb_wins'), losses = k.stat('gb_losses');
  const n = rank.value, cut = n - 2;                         // Seattle (NFC No. 7) and the Rams (No. 8) are the two places right above Green Bay
  const board = k.layer('chalk'), front = k.layer('front');
  const W = '#f4f4ec', GOLD = '#f2c14e', drift = 6 * Math.sin(t * .35);
  board.save(); board.translate(drift, 0);

  // the column: one mark per place, down to Green Bay's
  for (let i = 1; i <= n; i++) {
    const y = Y(i), on = k.out(t, .05 * i, .5), dim = i < cut ? .62 : 1;
    if (i === n) {
      chalk(k, board, ring(MX, y, 38, 2), { w: 8, color: GOLD, seed: 40, upto: on });
      chalk(k, board, ring(MX + 2, y + 1, 50, 5, 1.05), { w: 5, color: GOLD, a: .7, seed: 41, upto: k.out(t, .7, .6) });
    } else if (i >= cut) {
      const d = 26; chalk(k, board, [[MX - d, y - d], [MX + d, y + d]], { w: 8, seed: 50 + i }); chalk(k, board, [[MX + d, y - d], [MX - d, y + d]], { w: 8, seed: 60 + i });
    } else chalk(k, board, ring(MX, y, 28, i), { w: 6, a: .9 * dim * on, seed: 70 + i, upto: on });
  }
  k.text(board, 'SEA', NX, Y(cut) + 16, { font: 'label', size: 46, color: W, opacity: .85 });
  k.text(board, 'LAR', NX, Y(cut + 1) + 16, { font: 'label', size: 46, color: W, opacity: .85 });
  k.text(board, 'GB', MX, Y(n) + 112, { font: 'label', size: 54, color: GOLD, align: 'center' });

  // the playoff line, under the last place that is in
  const ly = (Y(cut) + Y(cut + 1)) / 2, dash = [];
  for (let x = 380; x < 1010; x += 46) dash.push([[x, ly + Math.sin(x * .02) * 2], [x + 28, ly + Math.sin(x * .02 + .5) * 2]]);
  dash.forEach((d, i) => chalk(k, board, d, { w: 6, a: .85, seed: 90 + i, wob: 1.2 }));
  k.text(board, 'playoff line', 384, ly - 18, { font: 'label', size: 40, color: W, opacity: .8 });

  // the sweep: out to the right, around the two X's, and up over the line
  const sweep = [...bez([MX + 48, Y(n) + 8], [MX + 150, Y(n) + 40], [MX + 205, Y(n) - 10], [MX + 196, Y(cut + 1) - 20], 40), ...bez([MX + 196, Y(cut + 1) - 20], [MX + 190, ly - 40], [MX + 170, Y(cut) - 30], [MX + 110, Y(cut) - 64], 30).slice(1)];
  const run = k.out(t, .5, 1.1); chalk(k, board, sweep, { w: 10, color: GOLD, seed: 7, wob: 1.6, upto: run });
  if (run > .97) { const [x, y] = sweep.at(-1); chalk(k, board, [[x + 34, y - 10], [x, y], [x + 22, y + 30]], { w: 10, color: GOLD, seed: 8, wob: 1 }); }

  // the place, big, with a double line under it
  const hero = k.out(t, .1, .6);
  k.text(board, k.say('{}th', rank), 86, 720, { font: 'number', size: 330, color: GOLD, opacity: hero });
  chalk(k, board, bez([96, 760], [220, 748], [360, 756], [500, 742], 20), { w: 9, color: GOLD, seed: 3, a: .9 * hero });
  chalk(k, board, bez([120, 786], [240, 778], [340, 784], [470, 772], 20), { w: 6, color: GOLD, seed: 4, a: .6 * hero });
  k.text(board, 'in the NFC', 92, 868, { font: 'label', size: 84, color: W });
  k.text(board, 'not dead yet', 96, 330, { font: 'label', size: 66, color: W, opacity: .7, turn: -4 });

  // the record, and a tally of it
  k.text(board, 'Packers', 92, 1078, { font: 'label', size: 60, color: W, opacity: .85 });
  k.text(board, k.say('{}-{}', wins, losses), 88, 1240, { font: 'number', size: 170, color: W });
  const tally = (count, x0, y0, seed) => { for (let i = 0; i < count; i++) { const g = Math.floor(i / 5), j = i % 5, x = x0 + g * 128 + j * 22; if (j === 4) chalk(k, board, [[x - 92, y0 + 44], [x + 6, y0 - 4]], { w: 6, seed: seed + i }); else chalk(k, board, [[x, y0 - 6], [x + 2, y0 + 50]], { w: 6, seed: seed + i }); } };
  k.text(board, 'won', 412, 1150, { font: 'label', size: 46, color: W, opacity: .75, align: 'right' }); tally(wins.value, 440, 1108, 200);
  k.text(board, 'lost', 412, 1238, { font: 'label', size: 46, color: W, opacity: .75, align: 'right' }); tally(losses.value, 440, 1196, 300);
  board.restore();

  front.drawImage(s.tray, 0, TRAY - 40, 1080, s.tray.h);
  front.drawImage(s.ball, 770, TRAY - 262, s.ball.w, s.ball.h);
  const view = k.pass(SLATE, { chalk: board, ghost: s.ghost, lamp: LAMP, top: '#24342c', low: '#16201b', cam: drift }, { to: 'slate' });
  k.finish([view, 'front'], { print: .12, paper: .35, grain: .035, vignette: .45, glow: .22 });
}
