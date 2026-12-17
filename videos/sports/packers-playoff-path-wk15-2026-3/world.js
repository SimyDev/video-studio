/* Packing dock. The Packers took their name from a meat-packing company, so the standings are freight: on the loading dock of an
   old brick plant, every win is a wooden crate and every loss an empty pallet. The painted gold line is the last playoff spot, as
   high as Seattle's stack. Green Bay's stack is a crate short, and the crate that is missing is a gold outline.
   One long dock, and a camera that walks along it: Green Bay, Seattle and the Rams at the west end, the dock's chalk tally board,
   a pillar, and then four roll-up bays where the rest of the schedule comes in. Low sun from high windows on the left. */
const FLOOR = 1210, CW = 180, CH = 100, D = 28, DY = 20, PW = 150, PH = 19;    // the dock, a crate (front, depth, rise of the depth), a pallet
const WX = -800, WY = -800, WW = 5200;                                          // the wall, in the world's units
const BOARD = { x: 1700, y: 470, w: 340, h: 420 }, PILLAR = 2140, HOIST = 1098;
const WOOD = '#d8a866', WOOD_DARK = '#8c5f32', INSIDE = '#2c1c10', GOLD = '#f2b631', CREAM = '#f6ecd6', BRICK_EDGE = '#3a170c', CHALK = '#efece2';

/* Every team on the dock: where its stack stands, where its pallets go, the colour of its stencils. */
const TEAMS = {
  gb: { x: 236, px: 70, tint: '#245a3c', ink: '#1e4d34', tag: 'GB', name: 'PACKERS' },
  sea: { x: 566, px: 796, tint: '#1d3550', ink: '#172c45', tag: 'SEA', name: 'SEAHAWKS' },
  lar: { x: 1250, px: 1480, tint: '#33306a', ink: '#2a2858', tag: 'LAR', name: 'RAMS' },
  mia: { x: 2300, px: 2515, tint: '#1f6466', ink: '#174c4e', tag: 'MIA', name: 'DOLPHINS', home: true },
  chi: { x: 2680, px: 2895, tint: '#1c2a44', ink: '#162238', tag: 'CHI', name: 'BEARS', home: false },
  hou: { x: 3060, px: 3275, tint: '#5a1e24', ink: '#4a1a1f', tag: 'HOU', name: 'TEXANS', home: true },
  det: { x: 3440, px: 3655, tint: '#2a5f86', ink: '#22506f', tag: 'DET', name: 'LIONS', home: true },
};
const PATH = ['mia', 'chi', 'hou', 'det'];

/* One crate in a slight view from above: a front of slats between two posts, the top, and the side away from the sun. */
function crate(k, seed, tint) {
  const r = k.rng(seed);
  const c = k.canvas(CW + D + 4, CH + DY + 4, (g) => {
    const board = (x, y, w, h, base, vertical) => {
      g.fillStyle = k.blend(base, r() < .5 ? '#f3d9a8' : '#a5733f', r() * .35); g.fillRect(x, y, w, h);
      g.strokeStyle = k.alpha('#5a3a1c', .35); g.lineWidth = 1;
      for (let i = 0; i < (vertical ? w : h) / 4; i++) {
        g.beginPath(); const o = 2 + r() * ((vertical ? w : h) - 4);
        if (vertical) { g.moveTo(x + o, y); g.bezierCurveTo(x + o + r() * 4 - 2, y + h * .3, x + o + r() * 4 - 2, y + h * .7, x + o, y + h); }
        else { g.moveTo(x, y + o); g.bezierCurveTo(x + w * .3, y + o + r() * 3 - 1.5, x + w * .7, y + o + r() * 3 - 1.5, x + w, y + o); }
        g.stroke();
      }
      if (r() < .35 && !vertical) { const kx = x + 20 + r() * (w - 40), ky = y + h / 2; g.fillStyle = k.alpha('#5a3a1c', .55); g.beginPath(); g.ellipse(kx, ky, 5, 3, 0, 0, 7); g.fill(); }
      g.fillStyle = k.alpha('#fff1d0', .55); vertical ? g.fillRect(x, y, 2, h) : g.fillRect(x, y, w, 2);
      g.fillStyle = k.alpha('#2a170a', .45); vertical ? g.fillRect(x + w - 2, y, 2, h) : g.fillRect(x, y + h - 3, w, 3);
    };
    g.fillStyle = k.blend(WOOD_DARK, '#2a170a', .35); g.beginPath(); g.moveTo(CW, DY); g.lineTo(CW + D, 0); g.lineTo(CW + D, CH); g.lineTo(CW, CH + DY); g.fill();
    g.strokeStyle = k.alpha('#1a0e06', .5); g.lineWidth = 2; for (let i = 1; i < 3; i++) { const y = DY + i * CH / 3; g.beginPath(); g.moveTo(CW, y); g.lineTo(CW + D, y - DY); g.stroke(); }
    g.fillStyle = k.blend(WOOD, '#fff0cc', .25); g.beginPath(); g.moveTo(0, DY); g.lineTo(D, 0); g.lineTo(CW + D, 0); g.lineTo(CW, DY); g.fill();
    g.strokeStyle = k.alpha('#6b4521', .45); g.lineWidth = 1.5; for (let i = 1; i < 4; i++) { const q = i / 4; g.beginPath(); g.moveTo(D * (1 - q), DY * q); g.lineTo(CW + D * (1 - q), DY * q); g.stroke(); }
    g.fillStyle = INSIDE; g.fillRect(0, DY, CW, CH);
    for (let i = 0; i < 3; i++) board(0, DY + 3 + i * 33, CW, 28, WOOD, false);
    board(0, DY, 17, CH, k.blend(WOOD, '#f0d29e', .2), true); board(CW - 17, DY, 17, CH, k.blend(WOOD, '#a07040', .1), true);
    g.fillStyle = '#2a1a0e'; for (const x of [8, CW - 9]) for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(x, DY + 17 + i * 33, 1.8, 0, 7); g.fill(); }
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

/* The brick wall of the plant along the whole dock: high windows, a pipe, a band of old whitewash, the chalk tally board,
   a concrete pillar, and the four roll-up doors of the inbound bays. Painted in the world's units. */
function wall(k) {
  const r = k.rng(11), H = FLOOR + 40 - WY;
  const c = k.canvas(WW, H, (g, w, h) => {
    g.translate(-WX, -WY);
    g.fillStyle = '#5c2b1d'; g.fillRect(WX, WY, w, h);
    const BW = 66, BH = 26;
    for (let row = 0, y = WY; y < FLOOR + 40; row++, y += BH) for (let x = WX + (row % 2 ? -BW / 2 : 0); x < WX + w; x += BW) {
      const base = ['#9e4a31', '#8f3f2a', '#a85a3a', '#7f3826', '#b0603f'][Math.floor(r() * 5)];
      g.fillStyle = k.blend(base, r() < .5 ? '#3a170e' : '#d48a5e', r() * .25); g.fillRect(x + 2, y + 2, BW - 4, BH - 4);
      g.fillStyle = k.alpha('#f0b48a', .35); g.fillRect(x + 2, y + 2, BW - 4, 2);
      g.fillStyle = k.alpha('#2a0e06', .35); g.fillRect(x + 2, y + BH - 4, BW - 4, 2);
      if (r() < .12) { g.fillStyle = k.alpha('#2a0e06', .3); g.fillRect(x + 8 + r() * 40, y + 6, 6 + r() * 8, 4); }
    }
    // the old whitewash, rubbed off in patches, where a painted sign once was
    for (let i = 0; i < 9000; i++) { const x = WX + r() * (PILLAR - WX), y = 600 + r() * 260, a = .5 * (1 - Math.abs(y - 730) / 130) * (r() < .7 ? 1 : 0); g.fillStyle = k.alpha('#e9dcc0', a * .55); g.fillRect(x, y, 3 + r() * 16, 2 + r() * 6); }
    // high steel windows, where the light comes from
    for (const x0 of [-560, 1000, 2600, 3900]) {
      g.fillStyle = '#1d1a17'; g.fillRect(x0 - 14, -640, 448, 404);
      for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) {
        const x = x0 + i * 105, y = -626 + j * 128, broken = r() < .12;
        g.fillStyle = broken ? '#120d0a' : k.ramp(g, x, y, x + 60, y + 120, [[0, '#f7e7bf'], [1, k.blend('#d9b98a', '#8a6a4a', r() * .5)]]); g.fillRect(x, y, 95, 118);
        if (!broken) { g.fillStyle = k.alpha('#ffffff', .25); g.fillRect(x + 8, y + 6, 6, 100); }
      }
      g.fillStyle = '#8a8174'; g.fillRect(x0 - 24, -236, 468, 14);
    }
    // a pipe with brackets
    g.fillStyle = k.ramp(g, 0, 168, 0, 190, [[0, '#6d7479'], [.3, '#c9cfd2'], [1, '#2c3134']]); g.fillRect(WX, 168, w, 22);
    for (let x = WX + 60; x < WX + w; x += 260) { g.fillStyle = '#2c3134'; g.fillRect(x, 162, 10, 34); }
    g.fillStyle = k.alpha('#1a0a04', .45); g.fillRect(WX, 190, w, 8);
    // the dock's chalk tally board
    const b = BOARD; g.fillStyle = k.alpha('#1a0804', .45); g.fillRect(b.x + 14, b.y + 18, b.w, b.h);
    g.fillStyle = '#6b4521'; g.fillRect(b.x - 16, b.y - 16, b.w + 32, b.h + 32); g.fillStyle = k.alpha('#f0c890', .4); g.fillRect(b.x - 16, b.y - 16, b.w + 32, 3);
    g.fillStyle = '#1f2a25'; g.fillRect(b.x, b.y, b.w, b.h);
    for (let i = 0; i < 70; i++) { g.strokeStyle = k.alpha('#cfd6cf', .03 + r() * .05); g.lineWidth = 8 + r() * 26; g.beginPath(); const x = b.x + 20 + r() * (b.w - 40), y = b.y + 20 + r() * (b.h - 40); g.moveTo(x, y); g.quadraticCurveTo(x + 40 - r() * 80, y + 20 - r() * 40, x + 60 - r() * 120, y + 10 - r() * 20); g.stroke(); }
    g.fillStyle = '#4a3018'; g.fillRect(b.x - 10, b.y + b.h + 16, b.w + 20, 12);
    // the pillar between the home end and the inbound bays, with hazard stripes at its foot
    g.fillStyle = k.ramp(g, PILLAR, 0, PILLAR + 120, 0, [[0, '#cfc6b4'], [.2, '#a59c8a'], [1, '#5b554b']]); g.fillRect(PILLAR, WY, 120, FLOOR - WY);
    g.save(); g.beginPath(); g.rect(PILLAR, FLOOR - 190, 120, 190); g.clip();
    for (let y = FLOOR - 260; y < FLOOR + 60; y += 44) { g.fillStyle = GOLD; g.beginPath(); g.moveTo(PILLAR, y); g.lineTo(PILLAR + 120, y - 60); g.lineTo(PILLAR + 120, y - 38); g.lineTo(PILLAR, y + 22); g.fill(); }
    g.restore();
    // the roll-up doors of the inbound bays
    for (const id of PATH) {
      const x0 = TEAMS[id].x - 20, x1 = TEAMS[id].x + 390;
      g.fillStyle = '#1b1a18'; g.fillRect(x0 - 22, 118, x1 - x0 + 44, FLOOR - 118);
      for (let y = 140; y < FLOOR; y += 18) { g.fillStyle = k.ramp(g, 0, y, 0, y + 18, [[0, '#76807a'], [.4, '#5a645e'], [1, '#2f3632']]); g.fillRect(x0, y, x1 - x0, 17); }
      g.fillStyle = '#2a2622'; g.fillRect(x0 - 30, 110, x1 - x0 + 60, 22);
      for (let i = 0; i < 160; i++) { g.fillStyle = k.alpha(r() < .5 ? '#8a4a22' : '#2a1a10', .25); g.fillRect(x0 + r() * (x1 - x0), 140 + r() ** .5 * (FLOOR - 140), 2 + r() * 10, 2 + r() * 5); }
    }
  });
  k.stipple(c.getContext('2d'), r, 160000 * WW / 1240, (x, y) => [.06 + .4 * k.sat(((x + WX) % 1700 - 200) / 1000 + (y + WY - 300) / 1800), '#2a0e06', .35]);
  return c;
}

/* The floor of the dock, its concrete face, and the snowy yard below with the tracks of the trucks. */
const dock = (k) => k.canvas(WW, 1300, (g, w, h) => {
  const r = k.rng(31);
  g.fillStyle = k.ramp(g, 0, 0, 0, 44, [[0, '#8a8174'], [1, '#b7ad9b']]); g.fillRect(0, 0, w, 44);
  g.fillStyle = '#e8dfcc'; g.fillRect(0, 40, w, 4);
  g.fillStyle = k.ramp(g, 0, 44, 0, 196, [[0, '#6f675c'], [1, '#3e3832']]); g.fillRect(0, 44, w, 152);
  for (let i = 0; i < 3800; i++) { g.fillStyle = k.alpha(r() < .5 ? '#2a241e' : '#a39886', .3); g.fillRect(r() * w, 44 + r() * 150, 2 + r() * 3, 1 + r() * 2); }
  g.fillStyle = k.ramp(g, 0, 196, 0, h, [[0, '#141920'], [.07, '#2a3442'], [.35, '#4d5d72'], [1, '#6f8097']]); g.fillRect(0, 196, w, h);
  for (let x0 = 180 - WX % 240; x0 < w; x0 += 240 + r() * 60) for (const side of [-1, 1]) {
    g.strokeStyle = k.alpha('#1a2029', .55); g.lineWidth = 34; g.beginPath(); g.moveTo(x0 + side * 46, 200); g.bezierCurveTo(x0 + side * 60, 380, x0 + side * 90 - 60, 560, x0 + side * 130 - 140, h); g.stroke();
    g.strokeStyle = k.alpha('#8da0b8', .35); g.lineWidth = 3; for (let i = -12; i <= 12; i += 8) { g.beginPath(); g.moveTo(x0 + side * 46 + i, 200); g.bezierCurveTo(x0 + side * 60 + i, 380, x0 + side * 90 - 60 + i * 1.3, 560, x0 + side * 130 - 140 + i * 1.6, h); g.stroke(); }
  }
  for (let i = 0; i < 9000; i++) { const y = 200 + r() ** .7 * (h - 200); g.fillStyle = k.alpha(r() < .6 ? '#a9bbd0' : '#10151c', .35); g.fillRect(r() * w, y, 1 + y / 400, 1 + y / 500); }
  g.fillStyle = k.ramp(g, 0, 196, 0, 300, [[0, k.alpha('#05070a', .85)], [1, k.alpha('#05070a', 0)]]); g.fillRect(0, 196, w, 104);
  for (let x = -WX % 480; x < w; x += 480) {
    g.fillStyle = '#17130f'; g.fillRect(x - 32, 62, 64, 120); g.fillStyle = '#2b251f'; g.fillRect(x - 32, 62, 64, 6);
    for (let y = 80; y < 180; y += 24) { g.fillStyle = '#0a0806'; g.fillRect(x - 28, y, 56, 4); }
  }
});

/* A chain from a hoist, near the lens, at the left edge. */
const chain = (k) => k.canvas(120, 1500, (g) => {
  for (let y = -10, i = 0; y < 1500; y += 34, i++) {
    g.strokeStyle = '#0d0a08'; g.lineWidth = 11;
    g.beginPath(); i % 2 ? g.ellipse(60, y, 9, 22, 0, 0, 7) : g.ellipse(60, y, 18, 22, 0, 0, 7); g.stroke();
    g.strokeStyle = k.alpha('#d9a066', .55); g.lineWidth = 3; g.beginPath(); i % 2 ? g.ellipse(57, y, 7, 20, 0, 2.2, 4.2) : g.ellipse(56, y, 16, 20, 0, 2.4, 4.0); g.stroke();
  }
});

export function setup(k) {
  const n = (id) => Math.max(1, k.stat(`${id}_wins`).value) + (id === 'gb' ? k.stat('gb_games_left').value : 0);
  const art = {}; let seed = 40;
  for (const id of Object.keys(TEAMS)) art[id] = Array.from({ length: n(id) }, () => crate(k, seed++, TEAMS[id].tint));
  const most = Math.max(...Object.keys(TEAMS).map((id) => k.stat(`${id}_losses`).value)) + 2;
  return { wall: wall(k), dock: dock(k), chain: chain(k), art, hang: [crate(k, 300, '#6b4a12'), crate(k, 301, '#6b4a12')], pallet: Array.from({ length: most }, (_, i) => pallet(k, 120 + i)) };
}

/* The light of the high windows falls in shafts along the dock, in the world, so it stays put while the camera moves. */
const SCENE = `
vec4 pixel(vec2 p){
  vec2 w = (p - vec2(540., 900.)) / z + cam;
  vec3 c = at(back, p).rgb;
  float d = dot(w, vec2(.62, .78)), m = mod(d - 380., 1700.);
  float shaft = smoothstep(0., 180., m) * smoothstep(940., 640., m);
  shaft *= .75 + .25 * n(vec2(d * .01, t * .2));
  float l = dot(c, vec3(.3, .5, .2)); c = mix(vec3(l), c, .72);
  c *= mix(.46, 1.08, shaft);
  c = over(c, at(ink, p) * vec4(vec3(mix(.8, 1.06, shaft)), 1.));
  c = over(c, at(glow, p));
  c = over(c, at(front, p) * vec4(vec3(mix(.86, 1.14, shaft)), 1.));
  c = over(c, at(lamp, p));
  vec2 q = w * .5 + vec2(t * 6., -t * 9.);
  float mote = step(.996, h(floor(q / 3.))) * smoothstep(.5, .1, length(fract(q / 3.) - .5));
  c += vec3(1., .85, .6) * mote * shaft * .7;
  return vec4(c, 1.);
}`;

/* Where the camera looks (x, y in the world) and how close (z). One key per stop, each reached with a move. */
function camera(k, t) {
  const { cue } = k, S = (n) => k.start(n);
  const keys = [
    [S('record') - .15, 1.1, K.record], [S('spot') - .1, 1.2, K.spot], [S('rams') - .15, 1.2, K.rams], [cue.november - .2, 1.0, K.board],
    [S('tie') - .15, 1.0, K.tie], [S('step1') - .1, 1.1, K.step1], [S('mia') - .05, 1.1, K.mia], [S('chi') - .1, .9, K.chi], [S('hou') - .1, .8, K.hou],
    [S('det') - .1, .8, K.det], [S('home') - .1, 1.0, K.home], [S('step2') - .15, 1.1, K.step2], [cue.twist - .1, 1.0, K.twist], [S('lose') - .1, .9, K.lose],
    [S('table') - .1, 1.0, K.table], [S('help') - .1, 1.0, K.help], [S('close') - .1, 1.1, K.close], [cue.can - .1, 1.4, K.can],
  ];
  let c = { ...K.hook, z: k.mix(K.hook.z, K.hook.z * 1.025, k.ease(t, 0, S('record'))) };
  for (const [a, d, key] of keys) { const q = k.move(t, a, d); if (q > 0) c = { x: k.mix(c.x, key.x, q), y: k.mix(c.y, key.y, q), z: k.mix(c.z, key.z, q) }; }
  return { x: c.x + 8 * Math.sin(t * .3), y: c.y, z: c.z * (1 + .012 * Math.sin(t * .4)) };
}
const K = {
  hook: { x: 226, y: 593, z: 1.4 }, record: { x: 250, y: 900, z: 1 }, spot: { x: 540, y: 900, z: 1 }, rams: { x: 1645, y: 940, z: 1 }, board: { x: 1700, y: 960, z: 1.06 },
  tie: { x: 880, y: 860, z: .64 }, step1: { x: 120, y: 700, z: .92 }, mia: { x: 2560, y: 860, z: .78 }, chi: { x: 2860, y: 840, z: .78 }, hou: { x: 3240, y: 860, z: .78 },
  det: { x: 3560, y: 860, z: .78 }, home: { x: 3050, y: 760, z: .6 }, step2: { x: 1100, y: 820, z: .78 }, twist: { x: 1100, y: 800, z: .9 }, lose: { x: 1500, y: 820, z: .78 },
  table: { x: 200, y: 640, z: .85 }, help: { x: 860, y: 860, z: .62 }, close: { x: 120, y: 700, z: .92 }, can: { x: 200, y: 620, z: .8 },
};
/* A spot on the wall given as a place in the frame of one camera stop: [x, y, size factor]. */
const spot = (key, sx, sy) => [key.x + (sx - 540) / key.z, key.y + (sy - 900) / key.z, 1 / key.z];

export function draw(k, t, s) {
  const { cue } = k, S = (n) => k.start(n), E = (n) => k.end(n);
  const st = (id) => k.stat(id), gl = st('gb_games_left');
  const c = camera(k, t), X = (wx) => 540 + (wx - c.x) * c.z, Y = (wy) => 900 + (wy - c.y) * c.z;
  const back = k.layer('back'), ink = k.layer('ink'), glow = k.layer('glow'), front = k.layer('front'), lamp = k.layer('lamp'), near = k.layer('near'), type = k.layer('type');
  for (const g of [back, ink, glow, front, lamp, type]) { g.save(); g.translate(540, 900); g.scale(c.z, c.z); g.translate(-c.x, -c.y); }
  /* between two moments, faded in and out */
  const span = (a, b, fi = .4, fo = .35) => k.out(t, a, fi) * (1 - k.sat((t - (b - fo)) / fo));

  /* Writes on the world, and fades what the frame cuts off, so nothing stands half outside the safe area. */
  const say = (g, words, wx, wy, o = {}) => {
    const size = o.size ?? 40, font = o.font ?? 'label', raw = k.measure(String(words), { font, size, track: o.track ?? 0 }).width, q = o.fit && raw > o.fit ? o.fit / raw : 1, w = raw * q, h = size * q;
    const x0 = o.align === 'center' ? wx - w / 2 : o.align === 'right' ? wx - w : wx;
    const m = Math.min(X(x0) - 64, 956 - X(x0 + w), Y(wy - h * .8) - 154, 1384 - Y(wy + h * .12));
    const a = (o.opacity ?? 1) * k.sat(1 + m / 22); if (a > .01) k.text(g, words, wx, wy, { ...o, opacity: a });
  };
  /* left-aligned words keep clear of the edge while the camera breathes */
  const wallSay = (words, key, sx, sy, size, o = {}) => { const [x, y, f] = spot(key, o.align ? sx : sx + 24, sy); say(o.layer ?? ink, words, x, y, { font: 'number', color: CREAM, edge: BRICK_EDGE, edgeWidth: 5 * f, ...o, size: size * f, fit: o.fit ? o.fit * f : 0 }); };
  const count = (at) => k.out(t, at - .25, .6);
  const rec = (id, q = 1) => k.say('{}-{}', st(`${id}_wins`).show(q), st(`${id}_losses`).show(q));

  /* ---------- what stands on the dock at t ---------- */
  const fall = (at, high = 520) => { if (t < at - .34) return null; const u = k.sat((t - at + .34) / .34); return { dy: -(1 - u * u) * high, a: k.sat(u * 3) }; };
  const crates = [], pallets = [];
  const stack = (id, from, gap, n = st(`${id}_wins`).value, flash = null) => { for (let i = 0; i < n; i++) { const f = fall(from + i * gap); if (f) crates.push({ id, i, x: TEAMS[id].x, y: FLOOR - (i + 1) * CH - DY + f.dy, a: f.a, flash: flash === null ? 0 : k.hit(t, flash + i * .07, 4) }); } };
  const pile = (id, from, gap, n = st(`${id}_losses`).value, flash = null, side = 1) => { for (let i = 0; i < n; i++) { const f = fall(from + i * gap, 300); if (f) pallets.push({ x: TEAMS[id].px + side * (i % 2) * 3, y: FLOOR - (i + 1) * PH - 10 + f.dy, a: f.a, i: i + id.length * 3, flash: flash === null ? 0 : k.hit(t, flash + i * .07, 4), gold: false }); } };
  const always = -99;
  stack('gb', always, 0, undefined, cue.gbrec - .5); pile('gb', always, 0, undefined, cue.gbrec - .1, 1);
  stack('sea', cue.seattle, .1); pile('sea', cue.sea85, .08, undefined, null, -1);
  stack('lar', cue.rams, .1); pile('lar', cue.ramrec, .08);
  stack('mia', cue.miami, .1); pile('mia', cue.mia, .05);
  stack('chi', cue.chicago, .06); pile('chi', cue.chi, .08);
  stack('hou', cue.houston, .1); pile('hou', cue.hou, .06);
  stack('det', cue.detroit, .07); pile('det', cue.det, .08);
  // every Seattle loss and Rams loss: a pallet more on their pile, in gold
  for (const [id, at, side] of [['sea', cue.sealoss + .25, -1], ['lar', cue.ramloss + .25, 1]]) { const n = st(`${id}_losses`).value, f = fall(at, 300); if (f) pallets.push({ x: TEAMS[id].px + side * (n % 2) * 3, y: FLOOR - (n + 1) * PH - 10 + f.dy, a: f.a * (1 - k.out(t, S('close'), .4)), i: n + 1, flash: k.hit(t, at, 3), gold: true }); }

  /* ---------- the wall, its line, and the shadows on it ---------- */
  back.drawImage(s.wall, WX, WY, s.wall.w, s.wall.h);
  const line = FLOOR - st('sea_wins').value * CH, lit = 1 + .6 * k.hit(t, cue.last, 2) + .4 * k.hit(t, cue.sealoss, 2);
  back.fillStyle = GOLD; back.fillRect(WX, line - 4, PILLAR - WX, 9);
  back.fillStyle = k.alpha(GOLD, .5); for (let x = WX; x < PILLAR - 20; x += 37) back.fillRect(x, line + 5, 3 + (Math.abs(x) * 7) % 5, 2 + (Math.abs(x) % 3));
  if (lit > 1.01) { back.save(); back.globalCompositeOperation = 'lighter'; back.fillStyle = k.alpha('#ffd25a', (lit - 1) * .6); back.filter = k.blur(10); back.fillRect(WX, line - 10, PILLAR - WX, 20); back.restore(); }
  // the inbound bays: warm light on the doors of the three home games
  const home = k.out(t, cue.three - .1, .6) * (1 - k.out(t, S('step2'), .5));
  if (home > 0) for (const id of PATH) if (TEAMS[id].home) { back.save(); back.globalCompositeOperation = 'lighter'; back.fillStyle = k.ramp(back, 0, 140, 0, FLOOR, [[0, k.alpha('#ffc04a', .05 * home)], [1, k.alpha('#ffc04a', .32 * home)]]); back.fillRect(TEAMS[id].x - 20, 140, 410, FLOOR - 140); back.restore(); }
  back.fillStyle = k.alpha('#1a0804', .42); back.filter = k.blur(4);
  for (const b of crates) back.fillRect(b.x + 40, b.y + 22, CW + D, CH);
  for (const p of pallets) back.fillRect(p.x + 30, p.y + 26, PW, PH);
  back.filter = 'none';

  /* ---------- the dock and what stands on it ---------- */
  front.drawImage(s.dock, WX, FLOOR - 2, s.dock.w, s.dock.h);
  front.fillStyle = k.alpha('#120a05', .45); front.filter = k.blur(5);
  for (const id of Object.keys(TEAMS)) if (crates.some((b) => b.id === id)) front.fillRect(TEAMS[id].x + 30, FLOOR - 6, CW + 40, 14);
  front.filter = 'none';
  for (const p of pallets) {
    const art = s.pallet[p.i % s.pallet.length]; front.globalAlpha = p.a; front.drawImage(art, p.x, p.y, art.w, art.h); front.globalAlpha = 1;
    if (p.gold) { front.strokeStyle = k.alpha('#ffd25a', .9); front.lineWidth = 4; front.strokeRect(p.x - 2, p.y + 8, PW + 4, PH + 2); }
    if (p.flash > .01) { front.save(); front.globalCompositeOperation = 'lighter'; front.fillStyle = k.alpha('#ffd890', .45 * p.flash); front.fillRect(p.x, p.y, PW + 12, PH + 10); front.restore(); }
  }
  // the top of Los Angeles' stack catches the light when the tie goes its way
  const tieGlow = span(cue.la, E('tie') + .5, .5, .5);
  for (const b of crates) {
    const art = s.art[b.id][b.i]; front.globalAlpha = b.a; front.drawImage(art, b.x, b.y, art.w, art.h); front.globalAlpha = 1;
    const glow = b.flash + (b.id === 'lar' ? tieGlow * .5 : 0);
    if (glow > .01) { front.save(); front.globalCompositeOperation = 'lighter'; front.fillStyle = k.alpha('#ffd890', .38 * glow); front.fillRect(b.x, b.y, CW + D, CH + DY); front.restore(); }
  }
  for (const b of crates) say(front, TEAMS[b.id].tag, b.x + CW / 2, b.y + DY + 62, { font: 'number', size: 30, align: 'center', color: TEAMS[b.id].ink, opacity: .88 * b.a });

  /* ---------- Green Bay's path: the crate it is short, then the four it can still win ---------- */
  const gbW = st('gb_wins').value, more = gl.value;
  for (let i = 0; i < more; i++) {
    const top = FLOOR - (gbW + i + 1) * CH, x = TEAMS.gb.x;
    const shown = i === 0 ? 1 : k.pop(t, cue.four + (i - 1) * .14, .45) * (1 - k.out(t, S('mia') + .6, .4)) + k.out(t, S('table') - .4, .4) * (t > S('mia') + 1 ? 1 : 0);
    // filled: when they run the table, one win of four when someone else loses, and none again for the last word
    const filled = t < S('help') - .2 ? k.out(t, cue.runs + i * .3, .35) : t < S('close') - .2 ? (i === 0 ? Math.max(1 - k.out(t, S('help') - .2, .4), k.out(t, cue.gbwin, .35)) : 1 - k.out(t, S('help') - .2, .4)) : (i === 0 ? 1 - k.out(t, S('close') - .2, .4) : 0);
    const a = Math.min(1, shown);
    if (filled > .01) { const art = s.art.gb[gbW + i], dy = -(1 - filled) * 60; front.globalAlpha = filled * a; front.drawImage(art, x, top - DY + dy, art.w, art.h); front.globalAlpha = 1; front.save(); front.globalCompositeOperation = 'lighter'; front.fillStyle = k.alpha('#ffc94a', .22 * filled * a); front.fillRect(x, top - DY + dy, CW + D, CH + DY); front.restore(); }
    if (a > .01 && filled < .99) {
      const glow = (.8 + .2 * Math.sin(t * 3 + i)) * a * (1 - filled) * (1 + .6 * k.hit(t, cue.ahead, 2) + .5 * k.hit(t, cue.zero, 2));
      const sx = shown > 1 ? shown : 1, cx = x + (CW + D) / 2, cy = top + CH / 2;
      front.save(); front.translate(cx, cy); front.scale(sx, sx); front.translate(-cx, -cy);
      front.fillStyle = k.alpha('#ffc94a', .3 * glow); front.filter = k.blur(14); front.fillRect(x - 6, top - DY - 6, CW + D + 12, CH + DY + 12); front.filter = 'none';
      front.strokeStyle = k.alpha('#ffd25a', glow); front.lineWidth = 7; front.lineJoin = 'round'; front.setLineDash([20, 11]); front.lineDashOffset = -t * 20;
      front.beginPath(); front.rect(x, top, CW, CH); front.moveTo(x, top); front.lineTo(x + D, top - DY); front.lineTo(x + CW + D, top - DY); front.lineTo(x + CW, top); front.moveTo(x + CW + D, top - DY); front.lineTo(x + CW + D, top + CH - DY); front.lineTo(x + CW, top + CH); front.stroke();
      front.fillStyle = k.alpha(GOLD, .14 * glow); front.fillRect(x, top, CW, CH); front.restore();
    }
    // which game each one is, once the path is laid out
    const named = k.out(t, cue.four + .3 + i * .14, .4) * (1 - k.out(t, S('mia') + .6, .4)) + k.out(t, S('table') - .2, .4) * (t > S('mia') + 1 ? 1 : 0);
    if (named > .01 && a > .01) say(front, TEAMS[PATH[i]].tag, x + CW / 2, top + 62, { font: 'number', size: 30, align: 'center', color: filled > .5 ? TEAMS.gb.ink : '#ffd25a', opacity: Math.min(1, named) });
  }

  /* ---------- Christmas: bulbs over the Bears' bay, and later over Green Bay's crate for Chicago ---------- */
  const bulbs = (lamp, x0, x1, y, sag, a) => {
    if (a <= .01) return; const n = 12, P = (u) => [k.mix(x0, x1, u), y + sag * 4 * u * (1 - u)];
    lamp.strokeStyle = k.alpha('#14100c', a); lamp.lineWidth = 3; lamp.beginPath(); for (let i = 0; i <= 30; i++) { const [x, yy] = P(i / 30); i ? lamp.lineTo(x, yy) : lamp.moveTo(x, yy); } lamp.stroke();
    for (let i = 0; i < n; i++) {
      const [x, yy] = P((i + .5) / n), col = ['#ff5a4a', '#58d68d', '#ffd25a', '#6fb7ff'][i % 4], on = a * (.65 + .35 * Math.sin(t * 3.1 + i * 1.7));
      lamp.fillStyle = k.ball(lamp, x, yy + 12, 34, [[0, k.alpha(col, .45 * on)], [1, k.alpha(col, 0)]]); lamp.fillRect(x - 40, yy - 28, 80, 80);
      lamp.fillStyle = k.alpha('#1a1410', a); lamp.fillRect(x - 4, yy - 2, 8, 7); lamp.fillStyle = k.alpha(k.blend(col, '#ffffff', .35 * on), a); lamp.beginPath(); lamp.ellipse(x, yy + 13, 7, 10, 0, 0, 7); lamp.fill();
    }
  };
  const chiX = TEAMS.chi.x; bulbs(glow, chiX - 30, chiX + 400, 128, 46, k.out(t, cue.christmas - .1, .5) * (1 - k.out(t, S('step2') + .3, .4)));
  { const top = FLOOR - (gbW + 2) * CH; bulbs(lamp, TEAMS.gb.x - 30, TEAMS.gb.x + CW + D + 30, top - DY - 10, 40, span(cue.xmas - .1, 99, .5)); }

  /* ---------- the hoist: two crates for the two games Seattle and Los Angeles play each other ---------- */
  if (t > cue.twice - 1 && t < S('help') + .5) {
    const raise = k.leave(t, S('table') - .2, .8), swing = .06 * Math.sin((t - cue.somebody) * 3.4) * k.sat((t - cue.somebody) * 2) + .012 * Math.sin(t * 1.3);
    for (let j = 0; j < 2; j++) {
      const down = k.out(t, cue.twice + j * .35, .7), top = 400 + j * 125 - (1 - down) * 900 - raise * 1500, art = s.hang[j];
      front.save(); front.translate(HOIST, WY); front.rotate(swing);
      if (j === 0) { front.strokeStyle = '#120d09'; front.lineWidth = 6; for (let y = 0; y < top - WY; y += 22) { front.beginPath(); front.ellipse(0, y, 6, 12, 0, 0, 7); front.stroke(); } }
      else { front.strokeStyle = '#120d09'; front.lineWidth = 4; front.beginPath(); front.moveTo(-60, top - WY - 5); front.lineTo(-60, top - WY - 10 - 125 + DY + CH); front.moveTo(60, top - WY - 5); front.lineTo(60, top - WY - 10 - 125 + DY + CH); front.stroke(); }
      front.drawImage(art, -(CW + D) / 2, top - WY, art.w, art.h);
      if (down > .3) k.text(front, 'SEA v LAR', -(CW + D) / 2 + CW / 2, top - WY + DY + 62, { font: 'number', size: 28, align: 'center', color: '#3a2a08', opacity: .9 });
      front.restore();
    }
  }

  /* ---------- the chalk tally board ---------- */
  { const back = ink;      // paint and chalk on the wall: a sheet of its own that the light shades more gently, so the words stay readable
  const B = BOARD, bx = B.x + B.w / 2, chalk = { font: 'number', color: CHALK, opacity: .9 };
  { const a = span(cue.november - .1, S('tie') + .5, .5, .4);
    if (a > .01) {
      say(back, 'NOVEMBER', bx, B.y + 76, { ...chalk, size: 46, align: 'center', fit: 300, opacity: .9 * a });
      const q = count(cue.score);
      say(back, 'LAR', B.x + 26, B.y + 220, { ...chalk, size: 64, opacity: .9 * a * k.out(t, cue.beat - .2, .4) });
      say(back, 'GB', B.x + 26, B.y + 340, { ...chalk, size: 64, opacity: .9 * a * k.out(t, cue.beat - .2, .4) });
      if (t > cue.score - .3) { say(back, st('lar_score_vs_gb').show(q), B.x + B.w - 26, B.y + 220, { ...chalk, size: 96, align: 'right', opacity: .95 * a }); say(back, st('gb_score_vs_lar').show(q), B.x + B.w - 26, B.y + 340, { ...chalk, size: 96, align: 'right', opacity: .9 * a }); }
      back.strokeStyle = k.alpha(CHALK, .7 * a); back.lineWidth = 4; back.beginPath(); back.moveTo(B.x + 30, B.y + 104); back.lineTo(B.x + 30 + (B.w - 60) * k.out(t, cue.november, .5), B.y + 100); back.stroke();
      const ring = k.out(t, cue.score + .2, .5) * a; if (ring > .01) { back.strokeStyle = k.alpha(GOLD, .85 * ring); back.lineWidth = 5; back.beginPath(); back.ellipse(B.x + 70, B.y + 198, 66, 44, -.08, -.6, -.6 + 6.6 * ring); back.stroke(); }
    }
    const b = span(cue.somebody - .2, E('lose') + .4, .4, .4);
    if (b > .01) {
      say(back, 'NEXT UP', bx, B.y + 76, { ...chalk, size: 46, align: 'center', fit: 300, opacity: .9 * b });
      for (const [j, w] of [[0, 'SEA'], [1, 'LAR']]) { say(back, w, B.x + 26, B.y + 220 + j * 120, { ...chalk, size: 64, opacity: .9 * b }); say(back, '?', B.x + B.w - 30, B.y + 222 + j * 120, { ...chalk, size: 96, align: 'right', opacity: .9 * b * k.out(t, cue.lose - .1 + j * .2, .3) }); }
      back.strokeStyle = k.alpha(CHALK, .7 * b); back.lineWidth = 4; back.beginPath(); back.moveTo(B.x + 30, B.y + 104); back.lineTo(B.x + B.w - 30, B.y + 100); back.stroke();
    }
  }

  /* ---------- the hanging tags: Seattle the champs, Los Angeles the tiebreaker ---------- */
  const tag = (x, y, w, h, a, swing, lines) => {
    if (a <= .01) return; const cx = x + w / 2;
    front.save(); front.globalAlpha = Math.min(1, a); front.translate(cx, 190); front.rotate(swing); front.translate(-cx, -190);
    front.strokeStyle = '#2a1a0e'; front.lineWidth = 3; front.beginPath(); front.moveTo(cx, 190); front.lineTo(cx, y + 20); front.stroke();
    front.fillStyle = k.alpha('#1a0804', .35); front.fillRect(x + 8, y + 10, w, h);
    front.fillStyle = '#e2c48e'; front.beginPath(); front.moveTo(x + 22, y); front.lineTo(x + w - 22, y); front.lineTo(x + w, y + 22); front.lineTo(x + w, y + h); front.lineTo(x, y + h); front.lineTo(x, y + 22); front.closePath(); front.fill();
    front.fillStyle = k.alpha('#fff4da', .5); front.fillRect(x, y + 22, w, 3); front.fillStyle = '#2a1a0e'; front.beginPath(); front.arc(cx, y + 20, 7, 0, 7); front.fill();
    for (const [words, dy, size, color] of lines) k.text(front, words, cx, y + dy, { font: 'number', size, align: 'center', color, fit: w - 30 });
    front.restore();
  };
  tag(598, 222, 196, 118, k.pop(t, cue.champs - .1, .5) * (1 - k.out(t, cue.ahead - .45, .3)), .04 * Math.sin(t * 2.1), [['DEFENDING', 68, 28, '#172c45'], ['CHAMPS', 108, 38, '#172c45']]);
  tag(1210, 236, 310, 220, k.pop(t, cue.la - .1, .5) * (1 - k.out(t, E('tie') + .5, .3)), .03 * Math.sin(t * 1.8), [['TIEBREAKER', 70, 40, '#2a2858'], ['LA', 150, 90, '#2a2858'], [k.say('{} WIN v GB', st('lar_gb_h2h_wins')), 200, 34, '#5a1e10']]);

  /* ---------- words on the wall, shot by shot ---------- */
  // the question: where they stand
  { const a = span(-1, S('spot') + .5, .4, .4), rank = st('gb_nfc_rank');
    wallSay(k.say('{}TH IN THE NFC', rank), K.hook, 70, 360, k.fill(k.say('{}TH IN THE NFC', rank), 800), { opacity: a, color: k.blend(CREAM, GOLD, k.hit(t, cue.ninth, 2.5)) });
    wallSay('NOT DEAD YET', K.hook, 70, 515, k.fill('NOT DEAD YET', 800), { opacity: a * k.out(t, cue.dead - .1, .3), color: GOLD }); }
  // the last playoff spot, as in the still
  { const a = span(-1, S('step2'), .4, .4);
    ['LAST', 'PLAYOFF', 'SPOT'].forEach((w, i) => say(back, w, 72, line + 44 + i * 36, { font: 'number', size: 30, color: GOLD, fit: 150, edge: BRICK_EDGE, edgeWidth: 4, opacity: a }));
    say(back, '→', 72, line + 158, { size: 44, color: GOLD, edge: BRICK_EDGE, edgeWidth: 4, opacity: a }); }
  { const a = k.out(t, cue.ahead - .15, .3) * (1 - k.out(t, S('rams') + .6, .4)), wipe = k.out(t, cue.ahead - .2, .6);
    if (a > .01) { back.save(); back.beginPath(); back.rect(40, 150, 40 + 920 * wipe, 220); back.clip();
      say(back, 'A CRATE SHORT', 72, 288, { font: 'number', size: k.fill('A CRATE SHORT', 880), color: CREAM, edge: BRICK_EDGE, edgeWidth: 5, opacity: a });
      say(back, 'A crate for every win, a pallet for every loss', 74, 334, { size: 30, color: CREAM, fit: 880, edge: BRICK_EDGE, edgeWidth: 4, opacity: a }); back.restore(); } }
  // the tie
  { const a = span(cue.twoway - .15, E('tie') + .3, .35, .4); wallSay('TWO-WAY TIE', K.tie, 540, 330, k.fill('TWO-WAY TIE', 800), { align: 'center', opacity: a }); }
  // step 1
  { const a = span(cue.path - .15, E('step1') + .2, .4, .4);
    wallSay('THE PATH', K.step1, 70, 250, 54, { font: 'label', color: '#e8dfcc', opacity: a });
    wallSay(k.say('STEP {}', k.rank(1)), K.step1, 70, 340, 84, { opacity: a * k.out(t, cue.step1 - .1, .3) });
    wallSay('WIN OUT', K.step1, 70, 480, k.fill('WIN OUT', 500), { color: GOLD, opacity: a * k.out(t, cue.winout - .1, .3) });
    wallSay(k.say('{} GAMES', gl), K.step1, 70, 570, 64, { opacity: a * k.out(t, cue.four - .1, .3) }); }
  // the schedule: a bay per game, the away one at Christmas
  PATH.forEach((id, i) => {
    const T = TEAMS[id], at = [cue.miami, cue.bears, cue.houston, cue.detroit][i], a = span(at - .3, S('step2') + .2, .4, .4), cx = T.x + 180;
    const gold = T.home ? k.out(t, cue.three - .1, .5) : 0;
    say(back, T.home ? 'HOME' : (t > cue.road - .1 ? 'ON THE ROAD' : 'AWAY'), cx, -45, { font: 'number', size: 34, align: 'center', color: k.blend('#e8dfcc', GOLD, gold), edge: BRICK_EDGE, edgeWidth: 4, opacity: a });
    const tall = st(`${id}_wins`).value * CH > FLOOR - 380, crates = [cue.miami, cue.chicago, cue.houston, cue.detroit][i];       // a tall stack covers the door's name: it goes as the crates come
    say(back, ['MIAMI', 'CHICAGO', 'HOUSTON', 'DETROIT'][i], cx, 300, { font: 'number', size: 84, fit: 360, align: 'center', color: k.blend('#d9d4c4', T.tint, .25), edge: '#1d2420', edgeWidth: 4, opacity: .85 * a * (tall ? 1 - k.out(t, crates, .3) : 1) });
    say(back, k.say('GAME {}', k.rank(i + 1)), cx, 30, { font: 'number', size: 60, align: 'center', color: CREAM, edge: BRICK_EDGE, edgeWidth: 5, opacity: a });
  });
  { const a = span(cue.good - .1, E('home'), .4, .3);
    wallSay(k.say('{} OF {}', st('gb_home_games_left'), gl), K.home, 540, 320, 170, { align: 'center', color: GOLD, fit: 860, opacity: a * k.out(t, cue.three - .1, .3) });
    wallSay('GOOD NEWS', K.home, 540, 400, 64, { align: 'center', font: 'label', opacity: a * (1 - k.out(t, cue.lambeau - .3, .3)) });
    wallSay('AT LAMBEAU', K.home, 540, 400, 64, { align: 'center', opacity: a * k.out(t, cue.lambeau - .1, .3) }); }
  // step 2
  { const a = span(cue.gethelp - .1, cue.twist + .1, .4, .4);
    wallSay(k.say('STEP {}', k.rank(2)), K.step2, 540, 300, 84, { align: 'center', opacity: a * k.out(t, cue.step2 - .1, .3) });
    wallSay('GET HELP', K.step2, 540, 450, k.fill('GET HELP', 760), { align: 'center', color: k.blend(GOLD, '#ffe7a0', k.hit(t, cue.needhelp, 3)), opacity: a }); }
  { const a = span(cue.twist - .1, E('step2') + .3, .4, .4);
    wallSay('THE TWIST', K.twist, 540, 280, 60, { align: 'center', font: 'label', color: '#e8dfcc', opacity: a * (1 - k.out(t, cue.seahawks - .2, .3)) });
    wallSay('SEA v LAR', K.twist, 540, 280, k.fill('SEA v LAR', 700), { align: 'center', opacity: a * k.out(t, cue.seahawks - .1, .3) });
    wallSay(k.say('{} GAMES LEFT', st('sea_lar_games_left')), K.twist, 540, 400, 78, { align: 'center', color: GOLD, opacity: a * k.out(t, cue.twice - .1, .3) }); }
  // run the table
  { const a = span(cue.runs - .15, E('table'), .4, .3);
    wallSay('RUN THE TABLE', K.table, 70, 330, 64, { fit: 470, opacity: a });
    wallSay(k.say('{}-{}', st('gb_max_wins').show(count(cue.max)), st('gb_max_losses').show(count(cue.max))), K.table, 70, 500, 150, { fit: 470, color: GOLD, opacity: a * k.out(t, cue.max - .3, .3) }); }
  // their losses are wins
  { const a = span(S('help'), E('help') + .3, .4, .4);
    wallSay('SEATTLE LOSS', K.help, 600, 250, 80, { align: 'center', fit: 640, opacity: a * k.out(t, cue.sealoss - .1, .3) });
    wallSay('RAMS LOSS', K.help, 600, 345, 80, { align: 'center', fit: 640, opacity: a * k.out(t, cue.ramloss - .1, .3) });
    wallSay('= PACKERS WIN', K.help, 600, 455, 86, { align: 'center', fit: 640, color: GOLD, opacity: a * k.out(t, cue.gbwin - .2, .3) }); }
  // the end
  { const a = span(S('close') - .1, cue.can + .1, .4, .4);
    wallSay(k.say('{} GAMES', gl), K.close, 70, 330, 120, { fit: 500, opacity: a });
    wallSay('NO ROOM FOR ERROR', K.close, 70, 410, 46, { fit: 500, color: GOLD, opacity: a * k.out(t, cue.zero - .1, .3) });
    wallSay('CHRISTMAS IN CHICAGO', K.close, 70, 560, 40, { fit: 500, font: 'label', color: '#e8dfcc', opacity: a * k.out(t, cue.xmas - .1, .3) }); }
  { const a = span(cue.can - .15, 99, .4);
    wallSay('CAN THEY', K.can, 540, 310, k.fill('CAN THEY', 790), { align: 'center', opacity: a });
    wallSay('DO IT?', K.can, 540, 450, k.fill('DO IT?', 560), { align: 'center', color: GOLD, opacity: a * k.out(t, cue.can + .25, .3) });
    wallSay('DROP YOUR PREDICTION', K.can, 70, 560, 44, { fit: 430, font: 'label', color: '#e8dfcc', opacity: k.out(t, cue.drop - .1, .3) }); }

  }
  /* ---------- names and records on the face of the dock ---------- */
  const s1 = k.clamp(.95 / c.z, 1, 1.45), face = (id, a, q, ink) => {
    if (a <= .01) return; const x = TEAMS[id].x + CW / 2, y = FLOOR + 44 + 40 * s1;
    say(type, TEAMS[id].name, x, y, { size: 34 * s1, align: 'center', color: '#e8dfcc', track: .12, fit: (CW + 70), opacity: a });
    if (q > 0) say(type, rec(id, q), x, y + 80 * s1, { font: 'number', size: 84 * s1, align: 'center', color: ink, edge: '#17120d', edgeWidth: 4, fit: CW + 80, opacity: a });
  };
  const view2 = span(S('help') - .1, E('help') + .3, .5, .4);
  face('gb', Math.max(span(S('record') - .2, E('tie') + .3, .5, .4), view2), count(cue.gbrec), GOLD);
  face('sea', Math.max(span(cue.seattle, E('tie') + .3, .5, .4), view2), count(cue.sea85), CREAM);
  face('lar', Math.max(span(cue.rams, E('tie') + .3, .5, .4), view2), count(cue.ramrec), CREAM);
  for (const id of PATH) { const at = { mia: cue.miami, chi: cue.chicago, hou: cue.houston, det: cue.detroit }[id]; face(id, span(at, E('det'), .4, .3), count(cue[id]), CREAM); }

  for (const g of [back, ink, glow, front, lamp, type]) g.restore();
  near.filter = k.blur(7); near.drawImage(s.chain, -46 - 8 * Math.sin(t * .3) * 1.8, -40, s.chain.w * 1.1, s.chain.h * 1.1); near.filter = 'none';
  const view = k.pass(SCENE, { back, ink, glow, front, lamp, cam: [c.x, c.y], z: c.z }, { to: 'scene' });
  k.finish([view, 'near', 'type'], { print: .55, paper: .6, grain: .035, vignette: .3, glow: .12 });
}
