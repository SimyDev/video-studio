/* Owner's certificate. The Packers are the team the fans own, and owners keep an engraved share certificate in a drawer. Here
   it lies on a desk under a lamp: green intaglio ink, guilloché borders, an engraved view of a frozen field, and along the bottom
   one coupon per game played. A coupon with a gold seal pressed into it is a win, a coupon cancelled with a red LOSS stamp is a
   loss. Seattle's row has one seal more. Room for the camera: across the desk, down onto the seals, along the coupons. */
const PW = 920, PH = 1170, INK = '#1f4a34', INK2 = '#2f6a4a';
const ROWS = { sea: 790, gb: 965 }, CH = 122, CX0 = 104;

/* A guilloché band: many thin sine curves laid over each other, the way a banknote's border is cut. */
function guilloche(g, x0, y0, x1, y1, amp, waves, lines, color, width = .7) {
  g.strokeStyle = color; g.lineWidth = width;
  const horiz = x1 - x0 > y1 - y0, len = horiz ? x1 - x0 : y1 - y0, mid = horiz ? (y0 + y1) / 2 : (x0 + x1) / 2;
  for (let j = 0; j < lines; j++) {
    const ph = j / lines * Math.PI * 2; g.beginPath();
    for (let s = 0; s <= len; s += 2) { const u = s / len * Math.PI * 2 * waves, o = amp * Math.sin(u + ph) * Math.cos(u * .5 - ph * .5); horiz ? g.lineTo(x0 + s, mid + o) : g.lineTo(mid + o, y0 + s); }
    g.stroke();
  }
}
/* A rosette for the corners: a spirograph. */
function rosette(g, x, y, R, color) {
  g.strokeStyle = color; g.lineWidth = .7;
  for (let j = 0; j < 24; j++) { g.beginPath(); for (let a = 0; a <= Math.PI * 2 + .01; a += .03) { const rr = R * (.55 + .45 * Math.cos(a * 7 + j * .26)); g.lineTo(x + Math.cos(a + j * .13) * rr, y + Math.sin(a + j * .13) * rr); } g.stroke(); }
}
/* A gold seal pressed into the paper: scalloped rim, radial ridges, a star, light from the upper left. */
function seal(k, g, x, y, R) {
  g.save(); g.fillStyle = k.alpha('#3a2a10', .35); g.beginPath(); for (let a = 0; a < 6.29; a += .05) { const rr = R * (1 + .07 * Math.cos(a * 18)); g.lineTo(x + 3 + Math.cos(a) * rr, y + 4 + Math.sin(a) * rr); } g.fill();
  g.fillStyle = k.ball(g, x, y, R * 1.05, [[0, '#fff2b8'], [.35, '#e8be58'], [.75, '#a87420'], [1, '#6a4410']]); g.beginPath(); for (let a = 0; a < 6.29; a += .05) { const rr = R * (1 + .07 * Math.cos(a * 18)); g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.fill();
  for (let a = 0; a < 6.28; a += Math.PI / 24) { const lit = Math.cos(a + 2.3) * .5 + .5; g.strokeStyle = k.alpha(lit > .5 ? '#fff6d0' : '#5a3a0c', .45); g.lineWidth = 1; g.beginPath(); g.moveTo(x + Math.cos(a) * R * .55, y + Math.sin(a) * R * .55); g.lineTo(x + Math.cos(a) * R * .9, y + Math.sin(a) * R * .9); g.stroke(); }
  g.strokeStyle = k.alpha('#5a3a0c', .6); g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, R * .52, 0, 7); g.stroke();
  g.fillStyle = k.ball(g, x, y, R * .5, [[0, '#ffeaa0'], [1, '#b88428']]); g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? R * .2 : R * .44; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.fill();
  g.strokeStyle = k.alpha('#fffbe0', .8); g.lineWidth = 1.2; g.beginPath(); g.arc(x, y, R * .98, Math.PI * 1.05, Math.PI * 1.55); g.stroke(); g.restore();
}
/* The red rubber stamp: a box with LOSS in it, uneven ink. Painted as a shape, not as text, so it stays part of the paper. */
function stamp(k, g, x, y, w, h, r) {
  const c = k.canvas(w + 20, h + 20, (s) => { s.translate((w + 20) / 2, (h + 20) / 2); ink(k, s, w, h, r); }, 2);
  g.save(); g.translate(x, y); g.rotate(-Math.PI / 2 + (r() - .5) * .16); g.drawImage(c, -c.w / 2, -c.h / 2, c.w, c.h); g.restore();
}
function ink(k, g, w, h, r) {
  g.save(); g.globalAlpha = .85;
  g.strokeStyle = '#b2342a'; g.lineWidth = 3.5; g.strokeRect(-w / 2, -h / 2, w, h); g.lineWidth = 1.5; g.strokeRect(-w / 2 + 5, -h / 2 + 5, w - 10, h - 10);
  // L O S S drawn as strokes
  g.lineWidth = Math.max(2, h * .075); g.lineCap = 'square'; const s = h * .26, gap = w * .2, x0 = -w / 2 + w * .14;
  const L = (o) => { g.beginPath(); g.moveTo(o, -s); g.lineTo(o, s); g.lineTo(o + s * .8, s); g.stroke(); };
  const O = (o) => { g.beginPath(); g.ellipse(o + s * .45, 0, s * .45, s, 0, 0, 7); g.stroke(); };
  const S = (o) => { g.beginPath(); g.moveTo(o + s * .85, -s * .75); g.bezierCurveTo(o + s * .6, -s * 1.1, o - s * .1, -s * 1.0, o + s * .05, -s * .3); g.bezierCurveTo(o + s * .2, s * .1, o + s * 1.0, -s * .05, o + s * .85, s * .55); g.bezierCurveTo(o + s * .7, s * 1.1, o, s * 1.0, o, s * .7); g.stroke(); };
  L(x0); O(x0 + gap); S(x0 + gap * 2.05); S(x0 + gap * 3);
  g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 70; i++) { g.fillStyle = k.alpha('#000000', .5 + r() * .5); g.beginPath(); g.arc((r() - .5) * w, (r() - .5) * h, .8 + r() * 2.2, 0, 7); g.fill(); }
  g.restore();
}

/* The certificate itself, painted once: paper, borders, the engraved view, the coupons with their seals and stamps. */
function certificate(k, gb, sea) {
  return k.canvas(PW, PH, (g) => {
    const r = k.rng(21);
    g.fillStyle = k.ramp(g, 0, 0, PW, PH, [[0, '#f8f0da'], [.6, '#efe3c4'], [1, '#e2d2ac']]); g.fillRect(0, 0, PW, PH);
    for (let i = 0; i < 2600; i++) { const x = r() * PW, y = r() * PH, a = r() * 3; g.strokeStyle = k.alpha(r() < .5 ? '#c8b48a' : '#ffffff', .25); g.lineWidth = .6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * (4 + r() * 8), y + Math.sin(a) * (4 + r() * 8)); g.stroke(); }
    // the outer border: a guilloché frame, then fine rules
    g.fillStyle = k.alpha('#d9e4d4', .55); g.fillRect(22, 22, PW - 44, PH - 44); g.fillStyle = '#f6eed6'; g.fillRect(70, 70, PW - 140, PH - 140);
    for (const [x0, y0, x1, y1] of [[22, 22, PW - 22, 70], [22, PH - 70, PW - 22, PH - 22], [22, 22, 70, PH - 22], [PW - 70, 22, PW - 22, PH - 22]]) guilloche(g, x0, y0, x1, y1, 16, Math.round(Math.max(x1 - x0, y1 - y0) / 48), 9, k.alpha(INK, .75));
    g.strokeStyle = INK; g.lineWidth = 2; g.strokeRect(20, 20, PW - 40, PH - 40); g.lineWidth = 1; g.strokeRect(72, 72, PW - 144, PH - 144); g.strokeRect(78, 78, PW - 156, PH - 156);
    for (const [x, y] of [[46, 46], [PW - 46, 46], [46, PH - 46], [PW - 46, PH - 46]]) { g.fillStyle = '#f6eed6'; g.beginPath(); g.arc(x, y, 40, 0, 7); g.fill(); rosette(g, x, y, 38, INK); }
    // a faint guilloché field behind the middle, like security printing
    g.save(); g.beginPath(); g.rect(80, 80, PW - 160, 690); g.clip(); for (let j = 0; j < 46; j++) { g.strokeStyle = k.alpha(INK2, .07); g.lineWidth = .8; g.beginPath(); for (let x = 80; x <= PW - 80; x += 3) g.lineTo(x, 100 + j * 15 + Math.sin(x * .02 + j * .4) * 10 + Math.sin(x * .007) * 14); g.stroke(); } g.restore();
    // the engraved view at the top: a stadium bowl on a winter evening, the goalposts on the snow, done in lines only
    const vx = 190, vy = 110, vw = PW - 380, vh = 210, cx = PW / 2, cy = vy + vh / 2; g.save(); g.beginPath(); g.ellipse(cx, cy, vw / 2, vh / 2, 0, 0, 7); g.clip();
    g.fillStyle = '#f6eed6'; g.fillRect(vx, vy, vw, vh);
    const rim = (x) => vy + vh * .50 - Math.pow(Math.abs(x - cx) / (vw / 2), 1.6) * vh * .26, field = (x) => vy + vh * .64 - Math.pow(Math.abs(x - cx) / (vw / 2), 2) * vh * .05;
    for (let y = vy; y < vy + vh * .6; y += 3.6) { const d = 1 - (y - vy) / (vh * .6); g.strokeStyle = INK; g.lineWidth = .25 + d * 1.5; g.beginPath(); g.moveTo(vx, y); g.lineTo(vx + vw, y); g.stroke(); }      // the evening sky, darker up high
    g.fillStyle = '#f6eed6'; g.beginPath(); g.moveTo(vx, field(vx)); for (let x = vx; x <= vx + vw; x += 4) g.lineTo(x, rim(x)); g.lineTo(vx + vw, field(vx + vw)); g.closePath(); g.fill();
    for (let x = vx; x <= vx + vw; x += 3) { const top = rim(x), bot = field(x), lit = x < cx ? .5 : 1; g.strokeStyle = INK; g.lineWidth = .9 * lit + .3; g.beginPath(); g.moveTo(x, top); g.lineTo(x, bot); g.stroke(); }                   // the stands, rising at both ends
    for (let j = 1; j < 6; j++) { g.strokeStyle = '#f6eed6'; g.lineWidth = 1.2; g.beginPath(); for (let x = vx; x <= vx + vw; x += 4) { const y = rim(x) + (field(x) - rim(x)) * j / 6; x === vx ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); }        // the tiers
    g.strokeStyle = INK; g.lineWidth = 2.2; g.beginPath(); for (let x = vx; x <= vx + vw; x += 4) g.lineTo(x, rim(x)); g.stroke();
    for (const lx of [vx + 70, vx + vw - 70]) { const top = rim(lx) - 70; g.fillStyle = INK; g.fillRect(lx - 1.5, top, 3, rim(lx) - top); g.fillRect(lx - 16, top - 12, 32, 12); for (let i = 0; i < 4; i++) { g.fillStyle = '#f6eed6'; g.fillRect(lx - 14 + i * 8, top - 10, 5, 8); }
      for (let a = 0; a < 14; a++) { g.strokeStyle = k.alpha(INK, .45); g.lineWidth = .5; g.beginPath(); g.moveTo(lx, top - 6); g.lineTo(lx + Math.cos(a * .45) * 50, top - 6 + Math.sin(a * .45) * 50); g.stroke(); } }                                             // light towers, shining
    for (let y = vy + vh * .6; y < vy + vh; y += 3) { const d = (y - vy - vh * .6) / (vh * .4); g.strokeStyle = INK; g.lineWidth = .15 + d * .7; g.beginPath(); for (let x = vx; x <= vx + vw; x += 6) g.lineTo(x, Math.max(y, field(x)) + Math.sin(x * .05 + y) * .6); g.stroke(); }     // the snow on the field
    const px = cx + 10, py = vy + vh * .9;
    g.strokeStyle = k.alpha(INK, .55); g.lineWidth = 2; g.beginPath(); g.moveTo(px, py); g.lineTo(px + 70, py + 6); g.moveTo(px + 70 - 50, py + 6); g.lineTo(px + 70 + 50, py + 6); g.stroke();                                        // its shadow on the snow
    g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(px, py); g.lineTo(px, py - 40); g.lineTo(px - 10, py - 50); g.moveTo(px - 60, py - 50); g.lineTo(px + 60, py - 50); g.moveTo(px - 60, py - 50); g.lineTo(px - 60, py - 150); g.moveTo(px + 60, py - 50); g.lineTo(px + 60, py - 150); g.stroke();
    g.strokeStyle = '#f6eed6'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(px - 61.5, py - 52); g.lineTo(px - 61.5, py - 148); g.moveTo(px - 1.5, py - 2); g.lineTo(px - 1.5, py - 40); g.stroke();
    for (let i = 0; i < 70; i++) { const x = vx + r() * vw, y = vy + r() * vh; g.fillStyle = '#f6eed6'; g.beginPath(); g.arc(x, y, .8 + r() * 1.4, 0, 7); g.fill(); }                                                               // falling snow
    g.restore(); g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.ellipse(cx, cy, vw / 2, vh / 2, 0, 0, 7); g.stroke(); g.lineWidth = .8; g.beginPath(); g.ellipse(cx, cy, vw / 2 + 8, vh / 2 + 8, 0, 0, 7); g.stroke();
    for (const sx of [-1, 1]) { g.strokeStyle = INK; g.lineWidth = 1; for (let j = 0; j < 5; j++) { g.beginPath(); for (let u = 0; u <= 1; u += .02) g.lineTo(cx + sx * (vw / 2 + 14 + u * 70), cy + Math.sin(u * Math.PI * 2 + j * .6) * (12 + j * 3) * (1 - u)); g.stroke(); } }   // flourishes
    // the coupons: one per game, perforated, numbered by row
    for (const [tm, y] of [[sea, ROWS.sea], [gb, ROWS.gb]]) {
      const w = (PW - CX0 * 2) / tm.games;
      g.fillStyle = k.alpha('#dfe8d8', .6); g.fillRect(CX0, y, PW - CX0 * 2, CH);
      g.strokeStyle = INK; g.lineWidth = 1.5; g.strokeRect(CX0, y, PW - CX0 * 2, CH);
      for (let i = 0; i < tm.games; i++) {
        const x = CX0 + i * w;
        if (i) { g.fillStyle = INK; for (let yy = y + 4; yy < y + CH - 2; yy += 7) { g.beginPath(); g.arc(x, yy, 1.4, 0, 7); g.fill(); } }
        g.strokeStyle = k.alpha(INK, .6); g.lineWidth = .7; g.strokeRect(x + 5, y + 6, w - 10, CH - 12);
        for (let j = 0; j < 7; j++) { g.strokeStyle = k.alpha(INK2, .22); g.beginPath(); for (let yy = y + 8; yy < y + CH - 8; yy += 3) g.lineTo(x + w / 2 + Math.sin(yy * .12 + j) * (w * .3), yy); g.stroke(); }
        if (i < tm.wins) seal(k, g, x + w / 2, y + CH / 2, w * .4);
        else stamp(k, g, x + w / 2, y + CH / 2, CH * .8, w * .66, r);
      }
    }
  }, 1.6);
}

export function setup(k) {
  const team = (id) => { const w = k.stat(`${id}_wins`).value, l = k.stat(`${id}_losses`).value; return { wins: w, games: w + l }; };
  const gb = team('gb'), sea = team('sea');
  // the desk: pale oak with long grain, the lamp's pool of light on it
  const desk = k.canvas(1080, 1920, (g) => {
    const r = k.rng(4); g.fillStyle = k.ramp(g, 0, 0, 1080, 1920, [[0, '#d9b888'], [.5, '#b88e5c'], [1, '#7a5430']]); g.fillRect(0, 0, 1080, 1920);
    for (let i = 0; i < 260; i++) { const y = r() * 1920; g.strokeStyle = k.alpha(r() < .5 ? '#f0d4a8' : '#6a4424', .14 + r() * .18); g.lineWidth = .8 + r() * 2.5; g.beginPath(); g.moveTo(-10, y); g.bezierCurveTo(300, y + r() * 40 - 20, 700, y + r() * 40 - 20, 1100, y + r() * 30 - 15); g.stroke(); }
    g.fillStyle = k.ball(g, 120, 80, 1300, [[0, k.alpha('#ffcf8a', .35)], [.5, k.alpha('#ffcf8a', .08)], [1, k.alpha('#000000', .3)]], 120, 80); g.fillRect(0, 0, 1080, 1920);
    // a fountain pen lying at the bottom right, and the brass edge of a letter opener at the top
    g.save(); g.translate(560, 1720); g.rotate(-.42);
    g.fillStyle = k.alpha('#000000', .5); g.beginPath(); g.roundRect(10, 12, 560, 34, 17); g.fill();
    g.fillStyle = k.ramp(g, 0, 0, 0, 34, [[0, '#4a6a58'], [.3, '#1c3428'], [1, '#08140e']]); g.beginPath(); g.roundRect(0, 0, 420, 34, 17); g.fill();
    g.fillStyle = k.ramp(g, 0, 0, 0, 34, [[0, '#fff0c0'], [.4, '#c9962c'], [1, '#5a3a0c']]); g.fillRect(300, 0, 14, 34); g.fillRect(150, -4, 160, 6);
    g.fillStyle = k.ramp(g, 0, 4, 0, 30, [[0, '#f0e0b0'], [1, '#8a6a20']]); g.beginPath(); g.moveTo(420, 4); g.lineTo(520, 15); g.lineTo(520, 19); g.lineTo(420, 30); g.fill();
    g.fillStyle = k.alpha('#ffffff', .5); g.fillRect(20, 6, 380, 3); g.restore();
  });
  k.stipple(desk.getContext('2d'), k.rng(7), 60000, (x, y) => [.18, '#4a2c14', .3]);
  return { gb, sea, desk, paper: certificate(k, gb, sea) };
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
  float lamp = exp(-length((p - vec2(80., 60.))*vec2(1., .9))/1500.);
  pc *= mix(.70, 1.12, lamp);
  float gold = smoothstep(.15,.5, pc.r - pc.b) * smoothstep(.45,.75, pc.r);
  float band = exp(-pow((p.x + p.y*.55 - mod(t*360., 2400.) + 400.)/60., 2.));
  pc += gold * band * vec3(1.,.85,.5) * .55;
  c = mix(c, pc, q.a);
  return vec4(c,1.);
}`;

export function draw(k, t, s) {
  const shade = k.layer('shade'), paper = k.layer('paper'), type = k.layer('type');
  const turn = -.018 + .004 * Math.sin(t * .3), x0 = 80 + 3 * Math.sin(t * .2), y0 = 148;
  const place = (g) => { g.translate(x0 + PW / 2, y0 + PH / 2); g.rotate(turn); g.translate(-PW / 2, -PH / 2); };
  const desk = k.layer('desk'); desk.drawImage(s.desk, 0, 0, 1080, 1920);
  shade.save(); place(shade); shade.filter = k.blur(22); shade.fillStyle = '#000'; shade.fillRect(22, 30, PW, PH); shade.restore();
  paper.save(); place(paper); paper.drawImage(s.paper, 0, 0, PW, PH); paper.restore();

  type.save(); place(type);
  const gbS = k.say('{}-{}', k.stat('gb_wins'), k.stat('gb_losses')), seaS = k.say('{}-{}', k.stat('sea_wins'), k.stat('sea_losses'));
  k.text(type, 'THIS CERTIFIES THAT THE', PW / 2, 396, { font: 'label', size: 27, track: .2, align: 'center', color: INK });
  k.text(type, 'PACKERS', PW / 2, 470, { font: 'number', size: 74, track: .12, align: 'center', color: INK });
  k.text(type, 'have a record of', PW / 2, 520, { font: 'small', size: 34, align: 'center', color: '#3a4a38' });
  k.text(type, gbS, PW / 2, 676, { font: 'number', size: 165, align: 'center', color: INK, edge: '#f6eed6', edgeWidth: 3 });
  k.text(type, 'a gold seal for each win, a red stamp for each loss', PW / 2, 728, { font: 'small', size: 27, align: 'center', color: '#3a4a38' });
  k.text(type, 'SEAHAWKS', CX0 + 2, ROWS.sea - 14, { font: 'number', size: 32, track: .1, color: INK });
  k.text(type, seaS, PW - CX0 - 2, ROWS.sea - 12, { font: 'number', size: 50, align: 'right', color: INK });
  k.text(type, 'PACKERS', CX0 + 2, ROWS.gb - 14, { font: 'number', size: 32, track: .1, color: INK });
  // the coupon where Seattle has a seal and Green Bay a stamp: ringed in red pencil
  const w = (PW - CX0 * 2) / s.gb.games, cx = CX0 + s.gb.wins * w + w / 2, cy = ROWS.gb + CH / 2, q = .85 + .15 * Math.sin(t * 3);
  type.strokeStyle = k.alpha('#b2342a', .85 * q); type.lineWidth = 3.5; type.beginPath(); for (let a = -.3; a < 6.1; a += .08) type.lineTo(cx + Math.cos(a) * w * .78 * (1 + a * .012), cy + Math.sin(a) * CH * .62 * (1 + a * .012)); type.stroke();
  k.text(type, 'a seal short', PW - CX0 - 2, ROWS.gb - 14, { font: 'small', size: 34, align: 'right', color: '#b2342a' });
  type.restore();

  const view = k.pass(LIGHT, { desk: s.desk ? desk : desk, shade, paper }, { to: 'lit' });
  k.finish([view, 'type'], { print: .3, paper: .35, grain: .025, vignette: .26, glow: .12 });
}
