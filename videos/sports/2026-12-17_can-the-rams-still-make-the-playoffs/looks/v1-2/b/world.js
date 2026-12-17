/* The contact sheet. An editing room in Hollywood, seen from straight above: a lightbox glowing on a navy desk, and on it ten
   strips of negatives, a hundred takes of how the season could go. The director has circled the ones that end in the playoffs
   in gold grease pencil: as many as the odds. A loupe lies on one of them, and the reel is labelled on royal-blue gaffer tape.
   Room for the camera: down into the loupe, along a strip frame by frame, or up from the desk to the whole room. */
const W = 1080, H = 1920, BOX = [56, 96, 1024, 1780], ROWS = 10, COLS = 10, TOP = 452, PITCH = 70, X0 = 108, FW = 86;
const LOUPE = { row: 6, col: 7, r: 118, zoom: 1.9 };

/* Which takes are circled: the odds' worth, spread over the sheet the way a director would find them. */
function circled(k, n) { const r = k.rng(23), all = [...Array(ROWS * COLS).keys()]; for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; } const keep = all.slice(0, n); if (!keep.includes(LOUPE.row * COLS + LOUPE.col)) keep[0] = LOUPE.row * COLS + LOUPE.col; return new Set(keep); }
const frameAt = (row, col) => { const tilt = Math.sin(row * 2.3) * .004, dx = Math.sin(row * 1.7) * 10; return [X0 + dx + col * FW + FW / 2, TOP + row * PITCH + PITCH / 2 + (col * FW - 430) * tilt]; };

/* One take, as a negative: the night game reversed, so the floodlit field is dark and the night sky pale. */
function take(g, k, x, y, w, h, r) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  g.fillStyle = k.ramp(g, 0, y, 0, y + h, [[0, '#d6dce8'], [1, '#b8c0d0']]); g.fillRect(x, y, w, h);
  const hz = y + h * (.36 + r() * .14), cx = x + w * (.3 + r() * .4);
  g.fillStyle = '#6a7290'; g.beginPath(); g.ellipse(cx, hz + h * .5, w * .9, h * .62, 0, Math.PI, 0); g.fill();                 // the stands, a bowl
  for (let i = 1; i < 4; i++) { g.strokeStyle = k.alpha('#9aa2bc', .7); g.lineWidth = .7; g.beginPath(); g.ellipse(cx, hz + h * .5, w * .9 - i * 7, h * .62 - i * 4, 0, Math.PI, 0); g.stroke(); }
  g.fillStyle = '#262c42'; g.beginPath(); g.moveTo(x - 4, y + h); g.lineTo(cx - w * .5, hz + h * .32); g.lineTo(cx + w * .5, hz + h * .32); g.lineTo(x + w + 4, y + h); g.fill();   // the bright field, dark on the negative
  g.strokeStyle = k.alpha('#c8d0e0', .55); g.lineWidth = .7; for (let i = 1; i < 5; i++) { const f = i / 5; g.beginPath(); g.moveTo(x - 4 + (w + 8) * f, y + h); g.lineTo(cx - w * .5 + w * f, hz + h * .32); g.stroke(); }
  for (const lx of [x + 6, x + w - 8]) { g.fillStyle = '#1a1e2e'; g.fillRect(lx, y + 2, 1.4, hz - y + 4); g.fillRect(lx - 3, y + 2, 8, 3); }   // the light towers
  const bx = x + w * (.2 + r() * .6), by = y + h * (.15 + r() * .35); g.strokeStyle = k.alpha('#2a3046', .6); g.lineWidth = 1; g.setLineDash([2, 2]); g.beginPath(); g.moveTo(x + w * .1, hz + h * .3); g.quadraticCurveTo(bx - w * .1, by - h * .3, bx, by); g.stroke(); g.setLineDash([]);
  g.fillStyle = '#1a1e2e'; g.beginPath(); g.ellipse(bx, by, 3.4, 2.2, -.5, 0, 7); g.fill();          // the ball, in flight
  g.restore();
}
function sheet(k) {
  return k.canvas(W, H, (g) => {
    const r = k.rng(7);
    // the desk: a navy cutting mat with its grid, and the lightbox's metal rim
    g.fillStyle = '#0c1a44'; g.fillRect(0, 0, W, H); g.strokeStyle = k.alpha('#3a5ab0', .35); g.lineWidth = 1; for (let x = 8; x < W; x += 40) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (let y = 8; y < H; y += 40) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    const [x0, y0, x1, y1] = BOX;
    g.save(); g.filter = 'blur(24px)'; g.fillStyle = 'rgba(0,4,20,.7)'; g.fillRect(x0 + 10, y0 + 30, x1 - x0 + 20, y1 - y0 + 10); g.restore();   // the box stands on the desk
    g.fillStyle = '#c8ccd6'; g.beginPath(); g.roundRect(x0 - 16, y0 - 16, x1 - x0 + 32, y1 - y0 + 32, 26); g.fill();
    g.fillStyle = k.ramp(g, x0 - 16, 0, x1 + 16, 0, [[0, '#f4f6fa'], [.5, '#b8bcc8'], [1, '#8a90a0']]); g.fillRect(x0 - 16, y0 - 2, 6, y1 - y0);
    g.fillStyle = k.ball(g, 540, 900, 1200, [[0, '#ffffff'], [.6, '#eef3ff'], [1, '#d8e2f6']], 400, 700); g.beginPath(); g.roundRect(x0, y0, x1 - x0, y1 - y0, 12); g.fill();
    // the strips, laid by hand, each a little off true
    for (let row = 0; row < ROWS; row++) {
      const y = TOP + row * PITCH, tilt = Math.sin(row * 2.3) * .004, dx = Math.sin(row * 1.7) * 10;
      g.save(); g.translate(540 + dx, y + PITCH / 2); g.rotate(tilt); g.translate(-540, -(y + PITCH / 2));
      g.save(); g.filter = 'blur(5px)'; g.fillStyle = 'rgba(10,30,80,.25)'; g.fillRect(X0 - 10 + 4, y + 2 + 5, COLS * FW + 20, PITCH - 6); g.restore();
      g.fillStyle = '#262b38'; g.fillRect(X0 - 10, y + 2, COLS * FW + 20, PITCH - 6);
      for (let x = X0 - 4; x < X0 + COLS * FW + 6; x += 14.3) for (const yy of [y + 6, y + PITCH - 14]) { g.fillStyle = '#f6f9ff'; g.beginPath(); g.roundRect(x, yy, 8, 6, 1.5); g.fill(); }   // light through the sprocket holes
      for (let col = 0; col < COLS; col++) take(g, k, X0 + col * FW + 4, y + 15, FW - 8, PITCH - 32, r);
      g.fillStyle = k.alpha('#ffb24a', .55); for (let col = 0; col < COLS; col += 2) { g.beginPath(); g.moveTo(X0 + col * FW + 30, y + PITCH - 6); g.lineTo(X0 + col * FW + 36, y + PITCH - 11); g.lineTo(X0 + col * FW + 42, y + PITCH - 6); g.fill(); }   // edge marks
      g.restore();
    }
    // the blue gaffer tape across the top, torn at both ends, with its sheen
    g.save(); g.translate(540, 250); g.rotate(-.035);
    g.save(); g.filter = 'blur(6px)'; g.fillStyle = 'rgba(0,10,40,.35)'; g.fillRect(-430 + 6, -100 + 8, 860, 200); g.restore();
    const tape = new Path2D(); tape.moveTo(-430, -100); for (let y = -100; y <= 100; y += 8) tape.lineTo(-430 + (r() - .5) * 10, y); for (let y = 100; y >= -100; y -= 8) tape.lineTo(430 + (r() - .5) * 10, y); tape.closePath();
    g.fillStyle = k.ramp(g, -430, -100, 430, 100, [[0, '#1a4bb8'], [.5, '#003594'], [1, '#002a78']]); g.fill(tape);
    g.strokeStyle = k.alpha('#ffffff', .07); g.lineWidth = 1; for (let x = -420; x < 420; x += 5) { g.beginPath(); g.moveTo(x, -100); g.lineTo(x + 2, 100); g.stroke(); }   // the cloth weave
    g.restore();
    k.stipple(g, k.rng(9), 50000, () => [.4, '#0a1a4a', .08]);
  }, 1);
}

/* On the box: a film can, half out of the frame, and the gold grease pencil the circles were made with. */
function props(k) {
  return k.canvas(W, H, (g) => {
    const [cx, cy, R] = [70, 1730, 250];
    g.save(); g.filter = 'blur(18px)'; g.fillStyle = 'rgba(0,10,40,.5)'; g.beginPath(); g.arc(cx + 22, cy + 30, R, 0, 7); g.fill(); g.restore();
    g.fillStyle = k.ball(g, cx, cy, R, [[0, '#f2f4f8'], [.55, '#b8bec8'], [.9, '#8a92a0'], [1, '#5a6270']], cx - 120, cy - 140); g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill();
    for (const [rr, a] of [[R - 14, .5], [R - 22, .3], [R * .62, .35], [R * .6, .2], [R * .2, .4]]) { g.strokeStyle = k.alpha('#4a5260', a); g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, rr, 0, 7); g.stroke(); g.strokeStyle = k.alpha('#ffffff', a); g.beginPath(); g.arc(cx, cy, rr - 2, Math.PI * 1.05, Math.PI * 1.6); g.stroke(); }
    g.save(); g.beginPath(); g.arc(cx, cy, R - 4, 0, 7); g.clip(); g.translate(cx, cy); g.rotate(-.5); g.fillStyle = '#003594'; g.fillRect(-R, -34, R * 2, 68); g.fillStyle = k.alpha('#ffffff', .08); for (let x = -R; x < R; x += 5) g.fillRect(x, -34, 1, 68); g.restore();
    // the china marker: paper wound round a gold wax core, the tip peeled back
    g.save(); g.translate(640, 1650); g.rotate(-.28);
    g.save(); g.filter = 'blur(8px)'; g.fillStyle = 'rgba(0,10,40,.45)'; g.beginPath(); g.roundRect(10, 12, 380, 34, 17); g.fill(); g.restore();
    g.fillStyle = k.ramp(g, 0, 0, 0, 34, [[0, '#ffe08a'], [.35, '#ffa300'], [1, '#a86400']]); g.beginPath(); g.roundRect(60, 0, 320, 34, 6); g.fill();
    g.strokeStyle = k.alpha('#7a4a00', .55); g.lineWidth = 1.5; for (let x = 70; x < 380; x += 22) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 14, 34); g.stroke(); }
    g.fillStyle = '#ffffff'; g.fillRect(150, 15, 120, 3);                                    // the pull string
    g.fillStyle = k.ramp(g, 0, 0, 0, 34, [[0, '#ffd070'], [1, '#c87800']]); g.beginPath(); g.moveTo(60, 3); g.lineTo(18, 12); g.quadraticCurveTo(4, 17, 18, 22); g.lineTo(60, 31); g.fill();
    g.restore();
  }, 1);
}

export function setup(k) { return { props: props(k), odds: k.stat('rams_playoff_odds'), sheet: sheet(k) }; }

const LIGHT = `
vec3 scene(vec2 q){ vec3 c=at(desk,q).rgb; c=over(c,at(marks,q)); return over(c,at(type,q)); }
vec4 pixel(vec2 p){
  vec3 c=scene(p);
  vec2 d=max(box.xy-p,p-box.zw); float off=length(max(d,0.)); c+=vec3(.55,.7,1.)*exp(-off/70.)*.28*step(0.,max(d.x,d.y));   /* the box's light on the desk */
  float l=length(p-lp);
  if(l<lr){ vec2 q=lp+(p-lp)/zoom*(1.+.18*pow(l/lr,2.)); c=scene(q)*1.04; c+=vec3(1.)*.10*smoothstep(lr*.2,lr,l)*smoothstep(0.,1.,dot(normalize(p-lp+.001),vec2(-.7,-.7))); }
  c=over(c,at(rim,p)); return vec4(c,1.); }`;

export function draw(k, t, s) {
  const { odds } = s, desk = k.layer('desk'), marks = k.layer('marks'), type = k.layer('type'), rim = k.layer('rim');
  desk.drawImage(s.sheet, 0, 0, W, H);
  // gold grease pencil: a loop that does not quite close, twice over, waxy
  const picked = circled(k, odds.value);
  marks.lineCap = 'round'; marks.lineJoin = 'round';
  for (const i of picked) {
    const row = Math.floor(i / COLS), col = i % COLS, [x, y] = frameAt(row, col), r = k.rng(100 + i), a0 = r() * 6.28, q = k.out(t, .3 + (i % 7) * .08, .7);
    for (let pass = 0; pass < 2; pass++) {
      marks.strokeStyle = pass ? k.alpha('#ffc94a', .85) : '#ff9a00'; marks.lineWidth = pass ? 2.4 : 5.5; marks.beginPath();
      for (let u = 0; u <= q * 1.12; u += .02) { const a = a0 + u * 6.28, w = 50 + r() * 1.5 + pass * 2, h = 30 + pass * 2 + u * 3; const px = x + Math.cos(a) * w + pass * 1.5, py = y + Math.sin(a) * h; u ? marks.lineTo(px, py) : marks.moveTo(px, py); }
      marks.stroke();
    }
  }
  // the loupe: its shadow on the box, and its chrome rim (the lens itself is in the pass)
  rim.drawImage(s.props, 0, 0, W, H);
  const [lx, ly] = frameAt(LOUPE.row, LOUPE.col), R = LOUPE.r, bob = Math.sin(t * .9) * 2;
  rim.save(); rim.filter = k.blur(16); rim.strokeStyle = 'rgba(10,20,60,.35)'; rim.lineWidth = 26; rim.beginPath(); rim.arc(lx + 22, ly + 30 + bob, R, 0, 7); rim.stroke(); rim.restore();
  rim.lineWidth = 16; rim.strokeStyle = k.ramp(rim, lx - R, ly - R, lx + R, ly + R, [[0, '#ffffff'], [.3, '#9aa4b8'], [.55, '#e8ecf4'], [1, '#4a5268']]); rim.beginPath(); rim.arc(lx, ly + bob, R + 6, 0, 7); rim.stroke();
  rim.lineWidth = 3; rim.strokeStyle = '#2a3046'; rim.beginPath(); rim.arc(lx, ly + bob, R - 1, 0, 7); rim.stroke();

  k.text(type, 'RAMS', 540, 318, { font: 'number', size: 220, align: 'center', color: '#ffffff', turn: -2 });
  k.text(type, 'STILL A PLAYOFF SHOT?', 540, 404, { font: 'label', size: 40, align: 'center', color: '#0a1a4a', fit: 760 });
  k.text(type, k.say('{}%', odds), 280, 1330, { font: 'number', size: 230, align: 'center', color: '#003594', turn: -4 });
  k.text(type, 'chance to make', 720, 1250, { font: 'number', size: 70, align: 'center', color: '#003594', turn: -3 });
  k.text(type, 'the playoffs', 720, 1320, { font: 'number', size: 70, align: 'center', color: '#003594', turn: -3 });
  marks.strokeStyle = '#003594'; marks.lineWidth = 4; marks.beginPath(); marks.moveTo(470, 1230); marks.quadraticCurveTo(520, 1190, 545, 1150); marks.moveTo(530, 1166); marks.lineTo(546, 1148); marks.lineTo(560, 1170); marks.stroke();
  const view = k.pass(LIGHT, { desk, marks, type, rim, box: BOX, lp: [lx, ly + bob], lr: R, zoom: LOUPE.zoom }, { to: 'scene' });
  k.finish([view], { print: .25, paper: .25, grain: .025, vignette: .3, glow: .18, from: .9 });
}
