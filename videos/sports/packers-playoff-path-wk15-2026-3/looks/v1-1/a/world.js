/* Packing dock. The Packers took their name from a meat-packing company, so the standings are freight: on the loading dock of an
   old brick plant, every win is a wooden crate and every loss an empty pallet. Seattle's stack reaches the painted line of the last
   playoff spot. Green Bay's is a crate short, and the crate that is missing is a gold outline. Low sun from a window on the left.
   Room for the camera: the dock runs on to both sides, and the truck bay is below. */
const FLOOR = 1210, CW = 180, CH = 100, D = 28, DY = 20;          // the dock, and a crate: front, depth and how far the depth rises
const GBX = 236, SEAX = 566, PW = 150, PH = 19;                   // where the stacks stand, and a pallet

const WOOD = '#d8a866', WOOD_DARK = '#8c5f32', INSIDE = '#2c1c10';

/* One crate in a slight view from above: a front of slats between two posts, the top, and the side away from the sun. */
function crate(k, seed, tint) {
  const r = k.rng(seed);
  const c = k.canvas(CW + D + 4, CH + DY + 4, (g) => {
    const board = (x, y, w, h, base, vertical) => {
      g.fillStyle = k.blend(base, r() < .5 ? '#f3d9a8' : '#a5733f', r() * .35); g.fillRect(x, y, w, h);
      g.strokeStyle = k.alpha('#5a3a1c', .35); g.lineWidth = 1;
      for (let i = 0; i < (vertical ? w : h) / 4; i++) {                                   // the grain
        g.beginPath(); const o = 2 + r() * ((vertical ? w : h) - 4);
        if (vertical) { g.moveTo(x + o, y); g.bezierCurveTo(x + o + r() * 4 - 2, y + h * .3, x + o + r() * 4 - 2, y + h * .7, x + o, y + h); }
        else { g.moveTo(x, y + o); g.bezierCurveTo(x + w * .3, y + o + r() * 3 - 1.5, x + w * .7, y + o + r() * 3 - 1.5, x + w, y + o); }
        g.stroke();
      }
      if (r() < .35 && !vertical) { const kx = x + 20 + r() * (w - 40), ky = y + h / 2; g.fillStyle = k.alpha('#5a3a1c', .55); g.beginPath(); g.ellipse(kx, ky, 5, 3, 0, 0, 7); g.fill(); }   // a knot
      g.fillStyle = k.alpha('#fff1d0', .55); vertical ? g.fillRect(x, y, 2, h) : g.fillRect(x, y, w, 2);                   // the sun, from the upper left
      g.fillStyle = k.alpha('#2a170a', .45); vertical ? g.fillRect(x + w - 2, y, 2, h) : g.fillRect(x, y + h - 3, w, 3);
    };
    // the side, in shadow
    g.fillStyle = k.blend(WOOD_DARK, '#2a170a', .35); g.beginPath(); g.moveTo(CW, DY); g.lineTo(CW + D, 0); g.lineTo(CW + D, CH); g.lineTo(CW, CH + DY); g.fill();
    g.strokeStyle = k.alpha('#1a0e06', .5); g.lineWidth = 2; for (let i = 1; i < 3; i++) { const y = DY + i * CH / 3; g.beginPath(); g.moveTo(CW, y); g.lineTo(CW + D, y - DY); g.stroke(); }
    // the top, in the light
    g.fillStyle = k.blend(WOOD, '#fff0cc', .25); g.beginPath(); g.moveTo(0, DY); g.lineTo(D, 0); g.lineTo(CW + D, 0); g.lineTo(CW, DY); g.fill();
    g.strokeStyle = k.alpha('#6b4521', .45); g.lineWidth = 1.5; for (let i = 1; i < 4; i++) { const q = i / 4; g.beginPath(); g.moveTo(D * (1 - q), DY * q); g.lineTo(CW + D * (1 - q), DY * q); g.stroke(); }
    // the front: dark inside, three slats, two posts
    g.fillStyle = INSIDE; g.fillRect(0, DY, CW, CH);
    for (let i = 0; i < 3; i++) board(0, DY + 3 + i * 33, CW, 28, WOOD, false);
    board(0, DY, 17, CH, k.blend(WOOD, '#f0d29e', .2), true); board(CW - 17, DY, 17, CH, k.blend(WOOD, '#a07040', .1), true);
    g.fillStyle = '#2a1a0e'; for (const x of [8, CW - 9]) for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(x, DY + 17 + i * 33, 1.8, 0, 7); g.fill(); }
    // stencilled corner marks in the team's colour, sprayed a little unevenly
    g.fillStyle = k.alpha(tint, .8);
    for (const [x, y, sx, sy] of [[30, DY + 40, 1, 1], [CW - 30, DY + 40, -1, 1], [30, DY + 62, 1, -1], [CW - 30, DY + 62, -1, -1]]) { g.fillRect(x, y, 14 * sx, 3 * sy); g.fillRect(x, y, 3 * sx, 10 * sy); }
    for (let i = 0; i < 40; i++) { g.fillStyle = k.alpha(tint, .3); g.fillRect(30 + r() * (CW - 60), DY + 36 + r() * 30, 1.5, 1.5); }
  }, 2);
  k.stipple(c.getContext('2d'), r, 26000, (x, y) => [.08 + .32 * k.sat((x / CW) * .6 + (y / CH) * .5 - .2), '#2a170a', .3]);
  return c;
}

/* An empty pallet: a deck of boards on three blocks. */
const pallet = (k, seed) => k.canvas(PW + 16, PH + 12, (g) => {
  const r = k.rng(seed);
  g.fillStyle = '#3a2412'; g.beginPath(); g.moveTo(0, 10); g.lineTo(12, 0); g.lineTo(PW + 12, 0); g.lineTo(PW, 10); g.fill();
  for (let i = 0; i < 7; i++) { g.fillStyle = k.blend('#c99a5c', '#f0d6a4', r() * .4); g.beginPath(); const x = i * PW / 7; g.moveTo(x + 1, 10); g.lineTo(x + 12, 0); g.lineTo(x + PW / 7 + 8, 0); g.lineTo(x + PW / 7 - 3, 10); g.fill(); }
  g.fillStyle = k.blend('#b88850', '#f2d8a8', .2); g.fillRect(0, 10, PW, 7);
  g.fillStyle = k.alpha('#fff1d0', .6); g.fillRect(0, 10, PW, 1.5);
  g.fillStyle = '#24160a'; g.fillRect(0, 17, PW, PH - 7);
  for (const x of [0, PW / 2 - 12, PW - 24]) { g.fillStyle = k.blend('#a87a45', '#d9b07a', r() * .4); g.fillRect(x, 17, 24, PH - 7); g.fillStyle = k.alpha('#2a170a', .5); g.fillRect(x + 21, 17, 3, PH - 7); }
  g.fillStyle = k.blend('#5a3a1c', '#2a170a', .3); g.beginPath(); g.moveTo(PW, 10); g.lineTo(PW + 12, 0); g.lineTo(PW + 12, PH); g.lineTo(PW, PH + 10); g.fill();
}, 2);

/* The brick wall of the plant, with a band of old whitewash where a sign once was, and a pipe along the top. */
function wall(k) {
  const r = k.rng(11);
  const c = k.canvas(1240, FLOOR + 40, (g, w, h) => {
    g.fillStyle = '#5c2b1d'; g.fillRect(0, 0, w, h);                                       // the mortar
    const BW = 66, BH = 26;
    for (let row = 0, y = 0; y < h; row++, y += BH) for (let x = row % 2 ? -BW / 2 : 0; x < w; x += BW) {
      const base = ['#9e4a31', '#8f3f2a', '#a85a3a', '#7f3826', '#b0603f'][Math.floor(r() * 5)];
      g.fillStyle = k.blend(base, r() < .5 ? '#3a170e' : '#d48a5e', r() * .25); g.fillRect(x + 2, y + 2, BW - 4, BH - 4);
      g.fillStyle = k.alpha('#f0b48a', .35); g.fillRect(x + 2, y + 2, BW - 4, 2);
      g.fillStyle = k.alpha('#2a0e06', .35); g.fillRect(x + 2, y + BH - 4, BW - 4, 2);
      if (r() < .12) { g.fillStyle = k.alpha('#2a0e06', .3); g.fillRect(x + 8 + r() * 40, y + 6, 6 + r() * 8, 4); }
    }
    // the old whitewash, rubbed off in patches
    g.save(); g.globalCompositeOperation = 'source-atop';
    for (let i = 0; i < 2600; i++) { const x = r() * w, y = 600 + r() * 260, a = .5 * (1 - Math.abs(y - 730) / 130) * (r() < .7 ? 1 : 0); g.fillStyle = k.alpha('#e9dcc0', a * .55); g.fillRect(x, y, 3 + r() * 16, 2 + r() * 6); }
    g.restore();
    // a pipe with brackets
    g.fillStyle = k.ramp(g, 0, 168, 0, 190, [[0, '#6d7479'], [.3, '#c9cfd2'], [1, '#2c3134']]); g.fillRect(0, 168, w, 22);
    for (let x = 60; x < w; x += 260) { g.fillStyle = '#2c3134'; g.fillRect(x, 162, 10, 34); }
    g.fillStyle = k.alpha('#1a0a04', .45); g.fillRect(0, 190, w, 8);
  });
  k.stipple(c.getContext('2d'), r, 160000, (x, y) => [.06 + .4 * k.sat((x - 200) / 1000 + (y - 300) / 1800), '#2a0e06', .35]);
  return c;
}

/* The floor of the dock, its concrete face, and the dark bay below it. */
const dock = (k) => k.canvas(1240, 720, (g, w, h) => {
  const r = k.rng(31);
  g.fillStyle = k.ramp(g, 0, 0, 0, 44, [[0, '#8a8174'], [1, '#b7ad9b']]); g.fillRect(0, 0, w, 44);
  g.fillStyle = '#e8dfcc'; g.fillRect(0, 40, w, 4);                                       // the worn steel edge
  g.fillStyle = k.ramp(g, 0, 44, 0, 196, [[0, '#6f675c'], [1, '#3e3832']]); g.fillRect(0, 44, w, 152);
  for (let i = 0; i < 900; i++) { g.fillStyle = k.alpha(r() < .5 ? '#2a241e' : '#a39886', .3); g.fillRect(r() * w, 44 + r() * 150, 2 + r() * 3, 1 + r() * 2); }
  // the yard below: packed snow in the dock's shadow, with the tracks of the trucks that back up to it
  g.fillStyle = k.ramp(g, 0, 196, 0, h, [[0, '#141920'], [.12, '#2a3442'], [.6, '#4d5d72'], [1, '#6f8097']]); g.fillRect(0, 196, w, h);
  for (const x0 of [180, 420, 760, 1000]) for (const side of [-1, 1]) {
    g.strokeStyle = k.alpha('#1a2029', .55); g.lineWidth = 34; g.beginPath(); g.moveTo(x0 + side * 46, 200); g.bezierCurveTo(x0 + side * 60, 380, x0 + side * 90 - 60, 560, x0 + side * 130 - 140, h); g.stroke();
    g.strokeStyle = k.alpha('#8da0b8', .35); g.lineWidth = 3; for (let i = -12; i <= 12; i += 8) { g.beginPath(); g.moveTo(x0 + side * 46 + i, 200); g.bezierCurveTo(x0 + side * 60 + i, 380, x0 + side * 90 - 60 + i * 1.3, 560, x0 + side * 130 - 140 + i * 1.6, h); g.stroke(); }
  }
  for (let i = 0; i < 2200; i++) { const y = 200 + r() ** .7 * (h - 200); g.fillStyle = k.alpha(r() < .6 ? '#a9bbd0' : '#10151c', .35); g.fillRect(r() * w, y, 1 + y / 400, 1 + y / 500); }
  g.fillStyle = k.ramp(g, 0, 196, 0, 300, [[0, k.alpha('#05070a', .85)], [1, k.alpha('#05070a', 0)]]); g.fillRect(0, 196, w, 104);
  for (const x of [80, 560, 1020]) {                                                       // rubber bumpers
    g.fillStyle = '#17130f'; g.fillRect(x - 32, 62, 64, 120); g.fillStyle = '#2b251f'; g.fillRect(x - 32, 62, 64, 6);
    for (let y = 80; y < 180; y += 24) { g.fillStyle = '#0a0806'; g.fillRect(x - 28, y, 56, 4); }
  }
});

/* A chain from the hoist, near the lens, at the left edge. */
const chain = (k) => k.canvas(120, 1500, (g) => {
  for (let y = -10, i = 0; y < 1500; y += 34, i++) {
    g.strokeStyle = '#0d0a08'; g.lineWidth = 11;
    g.beginPath(); i % 2 ? g.ellipse(60, y, 9, 22, 0, 0, 7) : g.ellipse(60, y, 18, 22, 0, 0, 7); g.stroke();
    g.strokeStyle = k.alpha('#d9a066', .55); g.lineWidth = 3; g.beginPath(); i % 2 ? g.ellipse(57, y, 7, 20, 0, 2.2, 4.2) : g.ellipse(56, y, 16, 20, 0, 2.4, 4.0); g.stroke();
  }
});

export function setup(k) {
  return { wall: wall(k), dock: dock(k), chain: chain(k), gb: Array.from({ length: 13 }, (_, i) => crate(k, 40 + i, '#245a3c')), sea: Array.from({ length: 13 }, (_, i) => crate(k, 80 + i, '#1d3550')), pallet: Array.from({ length: 13 }, (_, i) => pallet(k, 120 + i)) };
}

const SCENE = `
vec4 pixel(vec2 p){
  vec3 c = at(back, p).rgb;
  float d = dot(p, vec2(.62, .78));                                        // the window's light, falling from the upper left
  float shaft = smoothstep(380., 560., d) * smoothstep(1320., 1020., d);
  shaft *= .75 + .25 * n(vec2(d * .01, t * .2));
  float l = dot(c, vec3(.3, .5, .2)); c = mix(vec3(l), c, .72);                        // the brick, a little faded
  c *= mix(.46, 1.08, shaft);
  c = over(c, at(front, p) * vec4(vec3(mix(.86, 1.14, shaft)), 1.));
  vec2 q = p * .5 + vec2(t * 6., -t * 9.);                                 // dust in the light
  float mote = step(.996, h(floor(q / 3.))) * smoothstep(.5, .1, length(fract(q / 3.) - .5));
  c += vec3(1., .85, .6) * mote * shaft * .7;
  return vec4(c, 1.);
}`;

export function draw(k, t, s) {
  const gbW = k.stat('gb_wins'), gbL = k.stat('gb_losses'), seaW = k.stat('sea_wins'), seaL = k.stat('sea_losses');
  const z = 1 + .012 * Math.sin(t * .4), cx = 8 * Math.sin(t * .3);               // a camera that breathes
  const back = k.layer('back'), front = k.layer('front'), near = k.layer('near'), type = k.layer('type');
  const cam = (g) => { g.translate(540, 900); g.scale(z, z); g.translate(-540 - cx, -900); };
  for (const g of [back, front, type]) { g.save(); cam(g); }

  back.drawImage(s.wall, -80, 0, s.wall.w, s.wall.h);
  const line = FLOOR - seaW.value * CH;                                            // the last playoff spot: as high as Seattle's stack
  back.fillStyle = '#f2b631'; back.fillRect(-80, line - 4, 1240, 9);
  back.fillStyle = k.alpha('#f2b631', .5); for (let x = -80; x < 1160; x += 37) back.fillRect(x, line + 5, 3 + (x * 7) % 5, 2 + (x % 3));   // drips
  // the stacks' shadows on the wall, down and to the right
  back.fillStyle = k.alpha('#1a0804', .42); back.filter = k.blur(4);
  for (const [x, n] of [[GBX, gbW.value], [SEAX, seaW.value]]) back.fillRect(x + 40, FLOOR - n * CH - DY + 22, CW + D, n * CH);
  back.fillRect(70 + 30, FLOOR - gbL.value * PH + 16, PW, gbL.value * PH); back.fillRect(796 + 30, FLOOR - seaL.value * PH + 16, PW, seaL.value * PH);
  back.filter = 'none';

  front.drawImage(s.dock, -80, FLOOR - 2, s.dock.w, s.dock.h);
  front.fillStyle = k.alpha('#120a05', .45); front.filter = k.blur(5); front.fillRect(GBX + 30, FLOOR - 6, CW + 40, 14); front.fillRect(SEAX + 30, FLOOR - 6, CW + 40, 14); front.filter = 'none';
  const stack = (x, n, art) => { for (let i = 0; i < n; i++) front.drawImage(art[i], x, FLOOR - (i + 1) * CH - DY, art[i].w, art[i].h); };
  stack(GBX, gbW.value, s.gb); stack(SEAX, seaW.value, s.sea);
  for (let i = 0; i < gbL.value; i++) front.drawImage(s.pallet[i], 70 + (i % 2) * 3, FLOOR - (i + 1) * PH - 10, s.pallet[i].w, s.pallet[i].h);
  for (let i = 0; i < seaL.value; i++) front.drawImage(s.pallet[12 - i], 796 - (i % 2) * 3, FLOOR - (i + 1) * PH - 10, s.pallet[i].w, s.pallet[i].h);

  // the crate Green Bay is missing: a gold outline where it should be
  const top = FLOOR - seaW.value * CH, glow = .8 + .2 * Math.sin(t * 3);
  front.save(); front.fillStyle = k.alpha('#ffc94a', .3 * glow); front.filter = k.blur(14); front.fillRect(GBX - 6, top - DY - 6, CW + D + 12, CH + DY + 12); front.filter = 'none';
  front.strokeStyle = k.alpha('#ffd25a', glow); front.lineWidth = 7; front.lineJoin = 'round'; front.setLineDash([20, 11]); front.lineDashOffset = -t * 20;
  front.beginPath(); front.rect(GBX, top, CW, CH); front.moveTo(GBX, top); front.lineTo(GBX + D, top - DY); front.lineTo(GBX + CW + D, top - DY); front.lineTo(GBX + CW, top); front.moveTo(GBX + CW + D, top - DY); front.lineTo(GBX + CW + D, top + CH - DY); front.lineTo(GBX + CW, top + CH); front.stroke();
  front.fillStyle = k.alpha('#f2b631', .14 * glow); front.fillRect(GBX, top, CW, CH); front.restore();

  // words: on the wall, sprayed through stencils, and on the face of the dock
  k.text(back, 'A CRATE SHORT', 72, 288, { font: 'number', size: k.fill('A CRATE SHORT', 880), color: '#f6ecd6', edge: '#3a170c', edgeWidth: 5 });
  k.text(back, 'A crate for every win, a pallet for every loss', 74, 334, { font: 'label', size: 30, color: '#f6ecd6', fit: 880, edge: '#3a170c', edgeWidth: 4 });
  ['LAST', 'PLAYOFF', 'SPOT'].forEach((w, i) => k.text(back, w, 72, line + 44 + i * 36, { font: 'number', size: 30, color: '#f2b631', fit: 150, edge: '#3a170c', edgeWidth: 4 }));
  k.text(back, '→', 72, line + 158, { font: 'label', size: 44, color: '#f2b631', edge: '#3a170c', edgeWidth: 4 });
  for (const [x, n, team] of [[GBX, gbW.value, 'GB'], [SEAX, seaW.value, 'SEA']]) for (let i = 0; i < n; i++) k.text(front, team, x + CW / 2, FLOOR - (i + 1) * CH + 62, { font: 'number', size: 30, align: 'center', color: team === 'GB' ? '#1e4d34' : '#172c45', opacity: .88 });
  for (const [x, team, w, l, ink] of [[GBX + CW / 2, 'PACKERS', gbW, gbL, '#f2b631'], [SEAX + CW / 2, 'SEAHAWKS', seaW, seaL, '#f6ecd6']]) {
    k.text(type, team, x, FLOOR + 84, { font: 'label', size: 34, align: 'center', color: '#e8dfcc', track: .12 });
    k.text(type, k.say('{}-{}', w, l), x, FLOOR + 162, { font: 'number', size: 84, align: 'center', color: ink, edge: '#17120d', edgeWidth: 4 });
  }
  for (const g of [back, front, type]) g.restore();

  near.filter = k.blur(7); near.drawImage(s.chain, -46 - cx * 1.8, -40, s.chain.w * 1.1, s.chain.h * 1.1); near.filter = 'none';
  const view = k.pass(SCENE, { back, front }, { to: 'scene' });
  k.finish([view, 'near', 'type'], { print: .55, paper: .6, grain: .035, vignette: .3, glow: .12 });
}
