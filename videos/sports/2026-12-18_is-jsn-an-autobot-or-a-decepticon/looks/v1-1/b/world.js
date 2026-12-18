/* Boss level. An arcade cabinet in a dark room, seen straight on. On its curved CRT runs a side-scroller through rainy pixel
   Seattle at night: the level is a football field as long as the record, JSN has run as far into it as his yards, and the boss,
   a robot in Lions blue and silver, waits behind the red line where the record stands. The scores are in the HUD and the map
   along its bottom edge. The title is on the backlit marquee. The robot and the runner are drawn from scratch, pixel by pixel.
   A place for a film: the level scrolls with every number, the camera can push into the screen, or pull back to the room. */
const W = 1080, H = 1920;
const SX = 110, SY = 488, P = 5, GW = 172, GH = 148;          // the screen, and the game's pixels on it
const GROUND = 118, MARQUEE = [78, 118, 924, 334], PANEL = 1262;

const PAL = { k: '#07060e', n: '#174777', N: '#3270b0', g: '#69be28', G: '#3f8a18', s: '#a5acaf', S: '#6f787e', w: '#f4f6f8', m: '#76828b', b: '#9a5424', B: '#5e3014', l: '#f4f6f8' };
const RUNNER = [                                    // JSN, running to the right with the ball
  '........kkkkkk......',
  '.......kNNNNnnk.....',
  '......kNggggnnnk....',
  '......kNNNNnnnnkk...',
  '......kNNNnnnkmmmk..',
  '......knnnnnkmkkmk..',
  '.......knnnnkmmmk...',
  '........kkkkkkkk....',
  '......kkNNnnnk......',
  '.....kgNNNnnnnkk....',
  '....kgNNwwwnnnbbk...',
  '....kNNNwwnnnbBlbk..',
  '...kNNNNNnnnnbBBbk..',
  '...kNNkNNnnnkkbbk...',
  '...kkk.kNnnnnkkk....',
  '.......kggGGGk......',
  '......ksssSSSsk.....',
  '.....kssssk.kSSk....',
  '....ksssk....kSSk...',
  '...ksssk......kSSk..',
  '..knnnk........knnk.',
  '.knnnk.........knnk.',
  'kkkkk.........kkkkkk',
];

/* The level, painted once at the game's own size: sky, a mountain, two rows of city, the turf with its yard lines, the boss. */
function level(k, at, span, left) {
  return k.canvas(GW, GH, (g) => {
    const r = k.rng(7), px = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    const bands = ['#0e0a2c', '#150f3a', '#1d1449', '#281a58', '#352066', '#472672', '#5f2c78', '#7c3478', '#a03f74', '#c4546e'];
    for (let y = 0; y < GROUND; y++) {
      const f = y / GROUND * (bands.length - 1), i = Math.floor(f), q = f - i;
      for (let x = 0; x < GW; x++) px(x, y, 1, 1, bands[Math.min(bands.length - 1, i + ((q > .5 && (x + y) % 2) || (q > .8) ? 1 : 0))]);
    }
    for (let i = 0; i < 40; i++) px(Math.floor(r() * GW), 30 + Math.floor(r() * 30), 1, 1, r() < .5 ? '#8c86c8' : '#d8d4ff');
    for (let i = 0; i < 7; i++) { const cx = r() * GW, cy = 34 + r() * 24, w = 18 + r() * 30; for (let x = -w / 2; x < w / 2; x++) { const h = Math.round(3 * Math.cos(x / w * 3) + r()); px(Math.round(cx + x), Math.round(cy - h), 1, h + 1, '#2a1c48'); } }
    /* a big snow-capped mountain over the water, far off */
    const peak = [58, 44];
    for (let y = 0; y < 62; y++) for (let x = -Math.round(y * 1.35 + (r() < .3 ? 1 : 0)); x <= Math.round(y * 1.15); x++) {
      const snow = y < 11 + Math.round(3 * Math.sin(x * .9) + r() * 2), lit = x < 0;
      px(peak[0] + x, peak[1] + y, 1, 1, snow ? (lit ? '#dfe4fa' : '#9aa1cc') : lit ? ((x + y) % 2 ? '#4a3a76' : '#453670') : '#2f2454');
    }
    /* the city: a far row and a near row, with lit windows */
    const row = (base, low, high, body, lights, seed) => { const q = k.rng(seed); for (let x = -2; x < GW;) { const w = 5 + Math.floor(q() * 10), h = low + Math.floor(q() * (high - low)); px(x, base - h, w, h, body); if (q() < .25) px(x + Math.floor(w / 2), base - h - 4, 1, 4, body); for (let yy = base - h + 2; yy < base - 2; yy += 3) for (let xx = x + 1; xx < x + w - 1; xx += 2) if (q() < .32) px(xx, yy, 1, 1, lights[Math.floor(q() * lights.length)]); x += w + (q() < .3 ? 1 : 0); } };
    row(108, 10, 32, '#1a1236', ['#c79a52', '#8a6a48', '#6f5aa0'], 3);
    row(GROUND, 6, 22, '#110b24', ['#ffd27f', '#ffd27f', '#ffb85a', '#9fe36a'], 8);
    /* the turf, its yard lines every fifty yards, and the brick under it */
    for (let x = 0; x < GW; x++) { px(x, GROUND, 1, 1, '#7fd64a'); px(x, GROUND + 1, 1, 2, (x % 2) ? '#4fae2a' : '#47a026'); px(x, GROUND + 3, 1, 1, '#2f7a1a'); }
    for (let v = Math.ceil(left / 50) * 50; v < left + span; v += 50) { const x = Math.round(at(v)); px(x, GROUND, 1, 3, '#f4f6f8'); }
    for (let y = GROUND + 4; y < GH; y++) for (let x = 0; x < GW; x++) { const mortar = (y - GROUND - 4) % 5 === 4 || (x + (Math.floor((y - GROUND - 4) / 5) % 2) * 4) % 8 === 0; px(x, y, 1, 1, mortar ? '#1e120b' : ((x * 7 + y * 3) % 11 < 2 ? '#4a2e1e' : '#3a2418')); }
    /* the boss, a robot in Lions blue and silver, facing left, just past the record line */
    const bx = Math.round(at(k.stat('record_yards').value)) + 22, B = '#0a6fb0', D = '#064a78', L = '#5fb4f0', SV = '#b0b7bc', SD = '#6c757b';
    const block = (x, y, w, h, base, lit, dark) => { px(bx + x - 1, GROUND + y - 1, w + 2, h + 2, '#07060e'); px(bx + x, GROUND + y, w, h, base); px(bx + x, GROUND + y, 1, h, lit); px(bx + x, GROUND + y, w, 1, lit); px(bx + x + w - 2, GROUND + y + 1, 2, h - 1, dark); };
    block(-16, -4, 13, 4, SD, SV, '#3c4247'); block(3, -4, 13, 4, SD, SV, '#3c4247');
    block(-13, -22, 8, 18, B, L, D); block(5, -22, 8, 18, B, L, D);
    block(-14, -15, 10, 4, SV, '#e3e8ea', SD); block(4, -15, 10, 4, SV, '#e3e8ea', SD);
    block(-14, -28, 28, 6, B, L, D); block(-7, -32, 14, 4, SD, SV, '#3c4247');
    block(-12, -52, 24, 20, B, L, D); block(-5, -48, 10, 7, SV, '#e3e8ea', SD); px(bx - 3, GROUND - 45, 6, 3, '#1a1a24');
    for (let i = 0; i < 3; i++) { px(bx - 10, GROUND - 39 + i * 2, 6, 1, '#05304f'); px(bx + 4, GROUND - 39 + i * 2, 6, 1, '#05304f'); }
    block(-23, -46, 6, 18, SD, SV, '#3c4247'); block(17, -46, 6, 18, SD, SV, '#3c4247');
    block(-25, -29, 10, 9, SV, '#e3e8ea', SD); block(15, -29, 10, 9, SV, '#e3e8ea', SD);
    block(-25, -57, 14, 12, B, L, D); block(11, -57, 14, 12, B, L, D);
    block(-6, -66, 12, 12, SV, '#e3e8ea', SD); px(bx - 7, GROUND - 61, 10, 3, '#1a0606');
    /* the HUD's dark strip and the level map along its bottom: the whole field, the record at its end */
    for (let y = 0; y < 30; y++) for (let x = 0; x < GW; x++) if ((x + y) % 2 || y < 26) px(x, y, 1, 1, '#06050d');
    const m0 = 8, m1 = 164, fill = Math.round(m0 + (m1 - m0) * k.stat('jsn_yards').value / k.stat('record_yards').value);
    px(m0, 26, m1 - m0, 2, '#2a2550'); px(m0, 26, fill - m0, 2, '#69be28'); px(m1 - 1, 24, 3, 6, '#ff3b3b');
    px(fill - 1, 24, 3, 3, '#0d2b4d'); px(fill - 1, 24, 3, 1, '#69be28');
  });
}

/* The cabinet around the screen: the marquee's lightbox, the bezel, the sides with their trim, the control panel and its stick. */
const cabinet = (k) => k.canvas(W, H, (g) => {
  const r = k.rng(5), shape = (pts) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
  /* the sides, seen edge on, with lit trim */
  for (const sd of [-1, 1]) {
    const x0 = sd < 0 ? 0 : W, e = sd < 0 ? 46 : W - 46;
    shape([[x0, 0], [e, 0], [e, PANEL - 2], [sd < 0 ? -40 : W + 40, 1920], [x0, 1920]]); g.fillStyle = k.ramp(g, x0, 0, e, 0, [[0, '#04030a'], [1, '#141226']]); g.fill();
    g.strokeStyle = sd < 0 ? 'rgba(255,80,200,.75)' : 'rgba(80,230,255,.7)'; g.lineWidth = 3; g.beginPath(); g.moveTo(e, 0); g.lineTo(e, PANEL - 2); g.lineTo(sd < 0 ? -40 : W + 40, 1920); g.stroke();
  }
  const [mx, my, mw, mh] = MARQUEE, mc = my + mh / 2, PT = PANEL;
  /* the front: black, with a soft sheen */
  g.fillStyle = k.ramp(g, 0, 0, 0, PT, [[0, '#0b0a14'], [.5, '#100e1c'], [1, '#0b0a14']]); g.fillRect(46, 0, W - 92, PT);
  /* the marquee: a lightbox, lit from inside, with a burst behind the title and a skyline at its foot */
  g.save(); g.beginPath(); g.roundRect(mx, my, mw, mh, 10); g.clip();
  g.fillStyle = k.ball(g, 540, mc, 560, [[0, '#2a5fb0'], [.35, '#1a2b78'], [.7, '#21114c'], [1, '#12072a']], 540, mc); g.fillRect(mx, my, mw, mh);
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2; g.fillStyle = i % 2 ? 'rgba(120,170,255,.08)' : 'rgba(255,255,255,0)'; g.beginPath(); g.moveTo(540, mc); g.lineTo(540 + Math.cos(a) * 900, mc + Math.sin(a) * 900); g.lineTo(540 + Math.cos(a + .11) * 900, mc + Math.sin(a + .11) * 900); g.fill(); }
  for (let y = my + 4; y < my + mh; y += 9) for (let x = mx + 4 + ((y - my) % 18 ? 4 : 0); x < mx + mw; x += 9) { const d = Math.min(1, Math.hypot(x - 540, (y - mc) * 1.6) / 560); g.fillStyle = `rgba(180,210,255,${.1 * (1 - d)})`; g.beginPath(); g.arc(x, y, 1.6 + 1.4 * (1 - d), 0, 7); g.fill(); }
  g.globalCompositeOperation = 'source-over';
  for (let x = mx; x < mx + mw;) { const w = 14 + r() * 30, h = 14 + r() * 36, b = my + mh; g.fillStyle = '#0a0620'; g.fillRect(x, b - h, w, h); for (let yy = b - h + 5; yy < b - 4; yy += 7) for (let xx = x + 3; xx < x + w - 3; xx += 6) if (r() < .4) { g.fillStyle = r() < .8 ? '#ffd27f' : '#69be28'; g.fillRect(xx, yy, 2, 3); } x += w + 2; }
  g.restore();
  g.strokeStyle = '#2a2740'; g.lineWidth = 6; g.beginPath(); g.roundRect(mx, my, mw, mh, 10); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.06)'; g.fillRect(mx + 6, my + 6, mw - 12, 4);
  /* the bezel around the tube */
  g.fillStyle = k.ramp(g, 0, SY - 26, 0, SY + GH * P + 26, [[0, '#15131f'], [.1, '#09080f'], [.9, '#09080f'], [1, '#15131f']]); g.beginPath(); g.roundRect(70, SY - 26, W - 140, GH * P + 52, 22); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.07)'; g.lineWidth = 2; g.beginPath(); g.roundRect(SX - 12, SY - 12, GW * P + 24, GH * P + 24, 38); g.stroke();
  /* the control panel, tilted toward us, with the light of the screen on it */
  const panel = [[56, PT], [W - 56, PT], [W + 60, 1920], [-60, 1920]];
  shape(panel); g.fillStyle = k.ramp(g, 0, PT, 0, 1920, [[0, '#1b1838'], [.3, '#110f24'], [1, '#07060e']]); g.fill();
  g.save(); shape(panel); g.clip();
  for (const [x0, c] of [[300, 'rgba(105,190,40,.55)'], [380, 'rgba(10,116,184,.55)']]) { shape([[x0, PT], [x0 + 46, PT], [x0 - 260, 1920], [x0 - 306, 1920]]); g.fillStyle = c; g.fill(); }
  for (let i = 0; i < 120; i++) { g.fillStyle = `rgba(220,220,255,${.2 + r() * .4})`; g.fillRect(60 + r() * 960, PT + 10 + r() * 680, 2, 2); }
  g.fillStyle = k.ramp(g, 0, PT, 0, PT + 270, [[0, 'rgba(120,150,255,.35)'], [1, 'rgba(120,150,255,0)']]); g.fillRect(0, PT, W, 300);
  g.restore();
  g.fillStyle = '#2b2840'; g.fillRect(56, PT - 8, W - 112, 10); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(56, PT - 8, W - 112, 2);
  /* the stick and three buttons */
  g.fillStyle = 'rgba(0,0,0,.5)'; g.beginPath(); g.ellipse(250, 1700, 110, 40, 0, 0, 7); g.fill();
  g.fillStyle = '#1c1c22'; g.beginPath(); g.ellipse(240, 1688, 86, 30, 0, 0, 7); g.fill();
  g.strokeStyle = '#3a3a44'; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); g.moveTo(240, 1686); g.lineTo(226, 1590); g.stroke();
  g.fillStyle = k.ball(g, 222, 1566, 50, [[0, '#ffb0a0'], [.25, '#f0402a'], [.8, '#8a1408'], [1, '#3a0604']]); g.beginPath(); g.arc(222, 1566, 48, 0, 7); g.fill();
  for (const [x, y, c] of [[610, 1700, '#69be28'], [760, 1676, '#0a74b8'], [910, 1652, '#d8dde2']]) {
    g.fillStyle = 'rgba(0,0,0,.55)'; g.beginPath(); g.ellipse(x + 8, y + 22, 62, 26, 0, 0, 7); g.fill();
    g.fillStyle = k.blend(c, '#000000', .55); g.beginPath(); g.ellipse(x, y + 12, 54, 24, 0, 0, 7); g.fill(); g.fillRect(x - 54, y, 108, 12);
    g.fillStyle = k.ramp(g, x - 54, 0, x + 54, 0, [[0, k.blend(c, '#ffffff', .35)], [.5, c], [1, k.blend(c, '#000000', .3)]]); g.beginPath(); g.ellipse(x, y, 54, 24, 0, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.ellipse(x - 16, y - 8, 18, 6, -.2, 0, 7); g.fill();
  }
  /* the hole the tube shows through */
  g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.roundRect(SX, SY, GW * P, GH * P, 30); g.fill(); g.globalCompositeOperation = 'source-over';
});

export function setup(k) {
  const yards = k.stat('jsn_yards'), record = k.stat('record_yards');
  const span = record.value * .36, left = yards.value - span * .08, at = (v) => (v - left) / span * GW;
  return { yards, record, at, game: level(k, at, span, left), cab: cabinet(k) };
}

const CRT = `
vec3 room(vec2 p){
  vec3 c=vec3(.022,.018,.045);
  c+=vec3(.60,.10,.50)*exp(-length((p-vec2(-120.,900.))*vec2(1.,.45))/380.)*.6;
  c+=vec3(.05,.50,.60)*exp(-length((p-vec2(1200.,1050.))*vec2(1.,.45))/380.)*.55;
  return c; }
vec4 pixel(vec2 p){
  vec3 c=room(p);
  vec2 u=(p-scr.xy)/scr.zw;
  if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){
    vec2 cc=u-.5; float r2=dot(cc,cc); vec2 uv=.5+cc*(1.+.12*r2+.05*r2*r2);
    c=vec3(.004,.004,.01);
    if(uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.){
      vec2 q=scr.xy+uv*scr.zw;
      vec3 s=vec3(at(screen,q+vec2(1.6,0.)).r,at(screen,q).g,at(screen,q-vec2(1.6,0.)).b);
      float row=fract((q.y-scr.y)/5.); s*=.76+.24*smoothstep(0.,.3,row)*smoothstep(1.,.7,row);
      float m=mod(floor(p.x/1.5),3.); s*=vec3(m<.5?1.1:.9,(m>.5&&m<1.5)?1.1:.9,m>1.5?1.1:.9);
      vec2 e=min(uv,1.-uv); s*=smoothstep(0.,.025,e.x)*smoothstep(0.,.025,e.y)*(1.-.55*r2)*1.32;
      s+=vec3(.05,.06,.08)*smoothstep(.1,0.,abs(uv.x*.8+uv.y*.5-.38))+vec3(.035,.04,.05)*smoothstep(.45,0.,length(uv-vec2(.2,.12)));
      s*=1.+.03*sin(t*50.);
      c=s*1.15+vec3(.01,.012,.02);
    }
  }
  c=over(c,at(cab,p));
  float spill=exp(-max(0.,p.y-pt)/260.)*step(pt,p.y)*smoothstep(80.,400.,min(p.x,1080.-p.x));
  c+=vec3(.10,.14,.28)*spill*.5;
  return vec4(c,1.); }`;

export function draw(k, t, s) {
  const { yards, record, at } = s, screen = k.layer('screen'), type = k.layer('type');
  const G = (x, y, w, h, c) => { screen.fillStyle = c; screen.fillRect(SX + x * P, SY + y * P, w * P, h * P); };
  screen.imageSmoothingEnabled = false; screen.drawImage(s.game, SX, SY, GW * P, GH * P);

  /* the record line: a red light from the turf to the sky, and the boss's eyes */
  const xr = Math.round(at(record.value)), flick = .85 + .15 * Math.sin(t * 17) * Math.sin(t * 5.3);
  screen.save(); screen.globalCompositeOperation = 'lighter'; screen.filter = k.blur(16); G(xr - 2, 32, 5, GROUND - 32, `rgba(255,40,40,${.8 * flick})`); screen.restore();
  G(xr, 32, 2, GROUND - 32, '#ff6a58'); G(xr, 32, 1, GROUND - 32, '#ffd6cc'); G(xr - 2, GROUND - 4, 6, 4, '#ff3b3b'); G(xr - 1, GROUND - 4, 4, 1, '#ffd0c0');
  const bx = xr + 22, eye = .75 + .25 * Math.sin(t * 3);
  G(bx - 6, GROUND - 61, 8, 2, `rgba(255,${Math.round(60 + 80 * eye)},60,1)`);
  screen.save(); screen.globalCompositeOperation = 'lighter'; screen.filter = k.blur(8); G(bx - 7, GROUND - 62, 10, 4, `rgba(255,50,30,${.7 * eye})`); screen.restore();

  /* JSN, mid-stride, with a trail behind him */
  const jx = Math.round(at(yards.value)) - 10, bob = Math.floor(t * 8) % 2;
  screen.save(); screen.globalCompositeOperation = 'lighter'; screen.fillStyle = k.ball(screen, SX + (jx + 10) * P, SY + (GROUND - 12) * P, 120, [[0, 'rgba(140,230,90,.42)'], [1, 'rgba(105,190,40,0)']], SX + (jx + 10) * P, SY + (GROUND - 12) * P); screen.fillRect(SX + (jx + 10) * P - 120, SY + (GROUND - 12) * P - 120, 240, 240); screen.restore();
  RUNNER.forEach((row, y) => { for (let x = 0; x < row.length; x++) if (row[x] !== '.') G(jx + x, GROUND - RUNNER.length + y - bob, 1, 1, PAL[row[x]]); });
  for (let i = 0; i < 3; i++) G(jx - 4 - i * 4, GROUND - 14 + i * 3 - bob, 3 - (i > 1 ? 1 : 0), 1, i ? '#3f8a18' : '#69be28');

  /* the rain, in the game's own pixels */
  const rain = k.rng(3);
  for (let i = 0; i < 110; i++) { const x0 = rain() * (GW + 40), y0 = rain() * GROUND, v = 60 + rain() * 30; const y = (y0 + t * v) % (GROUND - 30) + 30, x = Math.floor((x0 - (y - y0) * .35 + 400) % (GW + 40)) - 20; G(x, Math.floor(y), 1, 2, rain() < .5 ? 'rgba(170,190,255,.7)' : 'rgba(220,230,255,.5)'); }

  /* the HUD: JSN on the left, the boss on the right */
  const hy = SY + 56;
  k.text(screen, 'JSN', 150, hy, { font: 'label', size: 30, color: '#8be04e', track: .08 });
  let w = k.text(screen, yards.show(), 150, hy + 62, { font: 'number', size: 54, color: '#ffffff' });
  k.text(screen, 'YDS', 160 + w, hy + 62, { font: 'label', size: 26, color: '#c9c4ee' });
  k.text(screen, 'BOSS: MEGATRON', 930, hy, { font: 'label', size: 30, color: '#6cc0ff', align: 'right', track: .04 });
  w = k.measure('YDS', { font: 'label', size: 26 }).width; k.text(screen, 'YDS', 930, hy + 62, { font: 'label', size: 26, color: '#c9c4ee', align: 'right' });
  k.text(screen, record.show(), 920 - w, hy + 62, { font: 'number', size: 54, color: '#ffffff', align: 'right' });
  k.text(screen, 'RECORD', SX + (xr - 2) * P, SY + 84 * P, { font: 'label', size: 26, color: '#ffc2b8', turn: -90, align: 'center' });

  const view = k.pass(CRT, { screen, cab: s.cab, scr: [SX, SY, GW * P, GH * P], pt: PANEL }, { to: 'view' });

  /* the marquee's title, lit from behind */
  const [, my, , mh] = MARQUEE;
  k.text(type, 'JSN', 540, my + 244, { font: 'number', size: k.fill('JSN', 560), align: 'center', color: k.ramp(type, 0, -196, 0, 0, [[0, '#f4ffd8'], [.42, '#b4ef7a'], [.5, '#5aae24'], [.56, '#2f7a12'], [1, '#9be05e']]), edge: '#07060e', edgeWidth: 9 });
  k.text(type, 'AUTOBOT OR DECEPTICON?', 540, my + mh - 34, { font: 'number', size: 38, align: 'center', color: '#ffffff', edge: '#07060e', edgeWidth: 5, fit: 840 });

  k.finish([view, type], { print: 0, paper: 0, grain: .04, vignette: .42, glow: .5, from: .72 });
}
