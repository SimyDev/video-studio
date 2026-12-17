/* Counting rams. A green foothill meadow under the snowy San Gabriels on a bright December day, the sun low in the left. A white
   rail fence runs from our feet into the distance. On its near side a hundred rams crowd and graze; only as many as the playoff
   odds, in golden fleece, have jumped it to the playoff side, and a few are still in the air. A hand-painted sign says what for.
   Everything stands on one ground in perspective, so the camera can walk the fence, follow a jumper, or rise over the flock. */
const W = 1080, H = 1920, HY = 700, K = 800, ALL = 100;
const SX = (X, Z) => 540 + X * K / Z, SY = (Z, up = 0) => HY + (K - up * K) / Z;       // ground (X, Z) and a height above it, to the screen
const FX = (Z) => -.12 + .16 * (Z - 1);                                                   // the fence runs here
const SIGN = { Z: 2.6, X: .8 };

/* A ram, facing right, painted once at twice the detail: wool lit from the upper left, a dark face, a curled horn. */
function ram(k, gold, leap, seed) {
  return k.canvas(300, 240, (g) => {
    const r = k.rng(seed), L = gold ? '#fff0b0' : '#fffef8', M = gold ? '#f7b628' : '#ebe3d2', D = gold ? '#b06c08' : '#9c9382';
    g.save(); if (leap) { g.translate(150, 125); g.rotate(-.24); g.translate(-150, -125); }
    const leg = (x, y, a, c) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c; g.beginPath(); g.roundRect(-6.5, 0, 13, 66, 6); g.fill(); g.fillStyle = '#0e0b0a'; g.fillRect(-7, 56, 14, 11); g.restore(); };
    const legs = leap ? [[96, 140, 1.05], [186, 140, -1.15]] : [[94, 145, .04], [184, 145, -.06]];
    for (const [x, y, a] of legs) leg(x + 14, y - 6, a + (leap ? .25 : .1), '#1a1412');               // the far legs
    // the fleece: puffs round an ellipse, one light over all of them
    const fill = k.ball(g, 140, 108, 120, [[0, L], [.45, M], [1, D]], 92, 64);
    g.fillStyle = fill; g.beginPath(); g.ellipse(140, 108, 92, 54, 0, 0, 7); g.fill();
    for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2, x = 140 + Math.cos(a) * 88, y = 108 + Math.sin(a) * 50, rr = 20 + r() * 9; g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill(); }
    for (let i = 0; i < 70; i++) { const a = r() * 7, d = Math.sqrt(r()), x = 140 + Math.cos(a) * 90 * d, y = 108 + Math.sin(a) * 52 * d, rr = 5 + r() * 6;
      g.strokeStyle = k.alpha(D, .22 + .25 * (y - 60) / 100); g.lineWidth = 2.2; g.beginPath(); g.arc(x, y, rr, a, a + 3.6); g.stroke();
      g.strokeStyle = k.alpha(L, .5 * (1 - (y - 50) / 120)); g.lineWidth = 1.6; g.beginPath(); g.arc(x - 1, y - 1.5, rr * .7, a + 3, a + 5.2); g.stroke(); }
    for (const [x, y, a] of legs) leg(x, y, a, '#2b211e');                                              // the near legs
    // the head, low and forward, with a tuft of wool on top
    g.save(); g.translate(236, 92); g.rotate(leap ? .1 : .55);
    g.fillStyle = k.ball(g, 0, 10, 42, [[0, '#5a4a44'], [.5, '#2e2421'], [1, '#140f0d']], -10, -8); g.beginPath(); g.ellipse(4, 12, 24, 38, -.15, 0, 7); g.fill();
    g.fillStyle = '#e9b3a3'; g.beginPath(); g.ellipse(10, 46, 9, 5, -.2, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.ellipse(16, 0, 6.5, 7, 0, 0, 7); g.fill(); g.fillStyle = '#0c0808'; g.beginPath(); g.arc(18, 1, 3.6, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(19.2, -.6, 1.2, 0, 7); g.fill();
    g.restore();
    g.fillStyle = fill; for (const [x, y, rr] of [[222, 58, 16], [238, 52, 14], [250, 60, 11]]) { g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill(); }
    // the horn: a thick spiral that thins toward its tip, with ridges
    const cx = 222, cy = 86; for (let i = 0; i <= 90; i++) { const u = i / 90, a = -1.2 + u * 8.2, rr = 5 + u * 24, w = 13 - u * 8;
      const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr * .92; g.fillStyle = k.blend('#f1e2bd', '#9c8458', .35 + .35 * Math.sin(a + 1.2)); g.beginPath(); g.arc(x, y, w / 2 + 2, 0, 7); g.fill(); }
    for (let i = 4; i <= 88; i += 6) { const u = i / 90, a = -1.2 + u * 8.2, rr = 5 + u * 24, w = 13 - u * 8, x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr * .92; g.strokeStyle = 'rgba(90,70,40,.5)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x - Math.cos(a) * w / 2, y - Math.sin(a) * w / 2); g.lineTo(x + Math.cos(a) * w / 2, y + Math.sin(a) * w / 2); g.stroke(); }
    g.restore();
  }, 2);
}

/* Where everyone stands: the flock on the near side, the gold ones beyond the fence, three of those in the air. */
function flock(k, odds) {
  const r = k.rng(31), free = Math.round(odds.value * ALL / 100), placed = [], box = (X, Z, up = 0) => { const s = 190 / Z; return [SX(X, Z) - s * .5, SY(Z, up) - s * .85, SX(X, Z) + s * .55, SY(Z, up)]; };
  const sign = [SX(SIGN.X, SIGN.Z) - 160, SY(SIGN.Z) - 400, SX(SIGN.X, SIGN.Z) + 160, SY(SIGN.Z) + 10];
  const hit = (b, o, k2) => Math.min(b[2], o[2]) - Math.max(b[0], o[0]) > (b[2] - b[0]) * k2 && Math.min(b[3], o[3]) - Math.max(b[1], o[1]) > (b[3] - b[1]) * k2;
  const leaps = [1.3, 2.15, 3.6].slice(0, Math.min(3, free));
  for (const Z of leaps) placed.push({ X: FX(Z) - .02 * Z, Z, up: .3, gold: true, leap: true });
  for (let n = 0, tries = 0; n < free - leaps.length; tries++) {                              // beyond the fence, near enough to count. Every one is drawn, crowded if it has to be
    const Z = 1.1 + Math.pow(r(), 1.2) * 4.2, X = FX(Z) + .2 + r() * ((1050 - 540) * Z / K - FX(Z) - .3), b = box(X, Z);
    if (tries < 40000 && (b[2] > 1075 || hit(b, sign, .02) || placed.some((o) => hit(b, box(o.X, o.Z, o.up), tries > 20000 ? .45 : .2)))) continue; placed.push({ X, Z, up: 0, gold: true }); n++;
  }
  for (let n = 0, tries = 0; n < ALL - free; tries++) {                                       // the near side: a crowd, pressing toward the fence
    const Z = .95 + Math.pow(r(), 1.15) * 11, L0 = (30 - 540) * Z / K, X = L0 + Math.pow(r(), .7) * (FX(Z) - .1 - L0), b = box(X, Z);
    if (tries < 40000 && (b[0] < 10 || placed.some((o) => hit(b, box(o.X, o.Z, o.up), tries > 20000 ? .62 : .45)))) continue; placed.push({ X, Z, up: 0, gold: false, flip: r() < .22, seed: r() }); n++;
  }
  if (placed.filter((o) => o.gold).length !== free || placed.length !== ALL) throw new Error('the flock does not add up');
  return placed.sort((a, b) => b.Z - a.Z);
}

/* The white rail fence, its shadow on the grass, and the far hills. */
function fence(k) {
  return k.canvas(W, H, (g) => {
    const posts = []; for (let Z = .8; Z < 18; Z *= 1.14) posts.push(Z);
    const rails = [.075, .15, .225], top = .27, P = (Z, up = 0, dx = 0) => [SX(FX(Z) + dx, Z), SY(Z, up)];
    g.fillStyle = 'rgba(20,55,20,.3)';                                                                                  // the shadows, to the right
    for (const Z of posts) { g.beginPath(); g.moveTo(...P(Z, 0, -.02)); g.lineTo(...P(Z, 0, top * .9)); g.lineTo(...P(Z, 0, top * .9 + .04)); g.lineTo(...P(Z, 0, .02)); g.fill(); }
    for (let i = posts.length - 1; i >= 0; i--) {
      const Z = posts[i], s = K / Z, w = Math.max(1.2, .014 * s), [x, y] = P(Z), yt = SY(Z, top);
      if (i < posts.length - 1) { const Z2 = posts[i + 1], [x2] = P(Z2);
        for (const hgt of rails) { const y1 = SY(Z, hgt), y2 = SY(Z2, hgt), t1 = Math.max(1, .02 * s), t2 = Math.max(.8, .02 * K / Z2);
          g.fillStyle = 'rgba(20,55,20,.22)'; g.beginPath(); g.moveTo(x, y1 + t1); g.lineTo(x2, y2 + t2); g.lineTo(x2, y2 + t2 * 2.2); g.lineTo(x, y1 + t1 * 2.2); g.fill();     // the rail's shade on what is behind it
          g.fillStyle = '#aab3c0'; g.beginPath(); g.moveTo(x, y1 - t1); g.lineTo(x2, y2 - t2); g.lineTo(x2, y2 + t2); g.lineTo(x, y1 + t1); g.fill();
          g.fillStyle = '#fbfbf6'; g.beginPath(); g.moveTo(x, y1 - t1); g.lineTo(x2, y2 - t2); g.lineTo(x2, y2 + t2 * .15); g.lineTo(x, y1 + t1 * .15); g.fill(); } }
      g.fillStyle = k.ramp(g, x - w, 0, x + w, 0, [[0, '#ffffff'], [.45, '#f4f3ee'], [.55, '#c2c8d2'], [1, '#9aa3b2']]); g.fillRect(x - w, yt, w * 2, y - yt);
      g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(x - w, yt); g.lineTo(x, yt - w * .9); g.lineTo(x + w, yt); g.fill();
      g.fillStyle = 'rgba(40,70,30,.35)'; g.fillRect(x - w, y - w * .6, w * 2, w * .6);
    }
  }, 2);
}
function hills(k) {
  return k.canvas(W, H, (g) => {
    const r = k.rng(5);
    const ridge = (x) => 585 + k.hill(x, 2, 55) + 18 * Math.sin(x * .031) * Math.sin(x * .007) - Math.max(0, 90 - Math.abs(x - 300) * .4) - Math.max(0, 60 - Math.abs(x - 860) * .3);
    k.land(g, ridge, 0, W, HY + 4, '#8d9bcb', 2);                                                                                       // the San Gabriels
    g.save(); g.globalCompositeOperation = 'source-atop';
    for (let x = 0; x < W; x += 1) { const y = ridge(x), fall = ridge(x + 6) - ridge(x - 6), snow = 556 + 10 * Math.sin(x * .045) + 6 * Math.sin(x * .13);       // snow above a line, shade where the slope turns from the sun
      if (y < snow) { g.fillStyle = fall > 0 ? '#c9d3ee' : '#f7f9ff'; g.fillRect(x, y - 2, 1, snow - y + 2); }
      if (fall > 0) { g.fillStyle = `rgba(60,70,130,${Math.min(.35, fall * .05)})`; g.fillRect(x, y, 1, 150); } }
    g.restore();
    k.mist(g, 520, HY, '#cfe0f4', .7);
    k.land(g, (x) => 650 + k.hill(x, 6, 20), 0, W, HY + 4, '#6f9c5a');                                                                  // the foothills, with oaks
    for (let i = 0; i < 70; i++) { const x = r() * W, y = 650 + k.hill(x, 6, 20) + 4 + r() * 40, s = 7 + r() * 9; g.fillStyle = '#3e6a38'; g.beginPath(); g.ellipse(x, y, s * 1.4, s, 0, 0, 7); g.fill(); g.fillStyle = '#5a8a48'; g.beginPath(); g.ellipse(x - s * .4, y - s * .35, s * .8, s * .5, 0, 0, 7); g.fill(); }
    k.mist(g, 620, HY + 4, '#d8e8f0', .45);
  }, 1);
}
/* Tall grass at our feet, dark and out of focus, at the bottom corners. */
function blades(k) {
  return k.canvas(W, H, (g) => {
    const r = k.rng(14); g.filter = k.blur(1.2);
    for (let i = 0; i < 340; i++) { const side = r() < .5, d = Math.pow(r(), 1.5), x = side ? d * 340 : W - d * 340, h = (90 + r() * 240) * (1 - d * .7), lean = (r() - .5) * 70 + (side ? -25 : 25), w = 3 + r() * 5;
      g.fillStyle = k.ramp(g, 0, H, 0, H - h, [[0, '#0c2a0c'], [.7, k.blend('#1f5a18', '#4f9a2c', r())], [1, '#8cc860']]);
      g.beginPath(); g.moveTo(x - w, H + 10); g.quadraticCurveTo(x + lean * .3, H - h * .6, x + lean, H - h); g.quadraticCurveTo(x + lean * .3 + w * .5, H - h * .6, x + w, H + 10); g.fill(); }
  }, 1);
}

const SKY = `
vec4 pixel(vec2 p){
  vec3 c;
  if(p.y<hy+2.){
    float q=p.y/hy; c=mix(vec3(.22,.48,.86),vec3(.70,.84,.96),pow(q,1.6));
    vec2 m=vec2(p.x*.0024+t*.01,p.y*.006); float cl=fb(m)*.75+fb(m*2.3)*.25, body=smoothstep(.5,.66,cl)*smoothstep(.1,.45,q)*smoothstep(1.,.7,q);
    float lit=smoothstep(.0,.25,fb(m+vec2(-.06,-.05))-cl+.12);                                   /* the sun is up to the left */
    c=mix(c,mix(vec3(.72,.78,.90),vec3(1.,.99,.96),lit),body);
  } else {
    float z=K/(p.y-hy), g=n(vec2(p.x*.02*z/6.,z*3.))*.6+n(vec2(p.x*.3,p.y*.25))*.4;
    c=mix(vec3(.55,.70,.34),vec3(.24,.52,.16),smoothstep(hy,hy+700.,p.y))*(.82+.3*g);
    c=mix(c,vec3(.70,.80,.62),exp(-(p.y-hy)/40.)*.6);                                            /* haze far away */
    float sh=smoothstep(.55,.68,fb(vec2((p.x-540.)*.0016*z/3.+t*.03,z*.18)));                    /* cloud shadows, drifting */
    c*=1.-.28*sh;
  }
  c=over(c,at(land,p)); return vec4(c,1.); }`;

export function setup(k) {
  const odds = k.stat('rams_playoff_odds');
  return { odds, place: flock(k, odds), white: [ram(k, false, false, 3), ram(k, false, false, 8)], gold: ram(k, true, false, 5), jump: ram(k, true, true, 6), fence: fence(k), hills: hills(k), blades: blades(k) };
}

export function draw(k, t, s) {
  const { odds } = s, land = k.layer('land'), flockL = k.layer('flock'), type = k.layer('type');
  land.drawImage(s.hills, 0, 0, W, H); flockL.drawImage(s.fence, 0, 0, W, H);
  let signDone = false;
  const signAt = () => {                                                                       // the sign, on two posts, painted board
    const x = SX(SIGN.X, SIGN.Z), y = SY(SIGN.Z), g = flockL;
    g.fillStyle = 'rgba(20,50,20,.3)'; g.beginPath(); g.ellipse(x + 40, y + 6, 150, 14, 0, 0, 7); g.fill();
    for (const dx of [-110, 110]) { g.fillStyle = k.ramp(g, x + dx - 9, 0, x + dx + 9, 0, [[0, '#b07a44'], [1, '#5a3618']]); g.fillRect(x + dx - 9, y - 300, 18, 304); }
    g.save(); g.translate(x, y - 196); g.rotate(-.03);
    g.fillStyle = 'rgba(30,20,10,.35)'; g.fillRect(-150, -96, 310, 210);
    g.fillStyle = k.ramp(g, 0, -100, 0, 110, [[0, '#0d3a9e'], [1, '#082a72']]); g.fillRect(-158, -104, 310, 206);
    for (let i = 0; i < 5; i++) { g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(-158, -104 + i * 41.2, 310, 2); }
    g.strokeStyle = '#ffd36a'; g.lineWidth = 5; g.strokeRect(-146, -92, 286, 182);
    g.restore();
    g.save(); g.translate(x + 30, y - 360); g.rotate(-.06);                                   // the arrow plank on top
    g.fillStyle = k.ramp(g, 0, -30, 0, 30, [[0, '#f2e2c0'], [1, '#c9b38a']]); g.beginPath(); g.moveTo(-150, -30); g.lineTo(120, -30); g.lineTo(160, 0); g.lineTo(120, 30); g.lineTo(-150, 30); g.fill();
    g.restore();
  };
  for (const o of s.place) {
    if (!signDone && o.Z < SIGN.Z) { signAt(); signDone = true; }
    const sc = .64 / o.Z, x = SX(o.X, o.Z), y = SY(o.Z, o.up), bob = o.leap ? 0 : Math.sin(t * 2.2 + o.Z * 7) * 1.2 * sc;
    const art = o.leap ? s.jump : o.gold ? s.gold : s.white[o.seed < .5 ? 0 : 1];
    flockL.fillStyle = 'rgba(25,55,20,.32)'; flockL.beginPath(); flockL.ellipse(x + 62 * sc, SY(o.Z) + 3 * sc, 135 * sc, 15 * sc, 0, 0, 7); flockL.fill();
    flockL.save(); flockL.translate(x, y + bob); if (o.flip) flockL.scale(-1, 1); flockL.drawImage(art, -150 * sc, -222 * sc, 300 * sc, 240 * sc); flockL.restore();
  }
  if (!signDone) signAt();
  flockL.drawImage(s.blades, Math.sin(t * .8) * 4, 0, W, H);

  const x = SX(SIGN.X, SIGN.Z), y = SY(SIGN.Z);
  k.text(type, 'PLAYOFFS', x + 10, y - 349, { font: 'label', size: 34, align: 'center', color: '#0b2d7a', turn: -3.4, track: .08 });
  k.text(type, k.say('{}%', odds), x - 6, y - 196, { font: 'number', size: 118, align: 'center', color: '#ffc21e', turn: -1.7, fit: 250 });
  k.text(type, 'CHANCE TO MAKE', x - 6, y - 148, { font: 'label', size: 26, align: 'center', color: '#ffffff', turn: -1.7, track: .06, fit: 250 });
  k.text(type, 'THE PLAYOFFS', x - 6, y - 116, { font: 'label', size: 26, align: 'center', color: '#ffffff', turn: -1.7, track: .06, fit: 250 });

  k.text(type, 'RAMS', 520, 380, { font: 'number', size: 300, align: 'center', color: '#0a3aa8', edge: '#ffffff', edgeWidth: 9, fit: 860 });
  k.text(type, 'Still a playoff shot?', 520, 476, { font: 'label', size: 56, align: 'center', color: '#0a2a7a', fit: 800 });

  const view = k.pass(SKY, { land, hy: HY, K }, { to: 'scene' });
  k.finish([view, flockL, type], { print: .25, paper: .35, grain: .025, vignette: .18, glow: .08, from: .9 });
}
