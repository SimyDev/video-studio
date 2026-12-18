/* Night, snow, and the only light in the street: a diner. Vikings sit at the counter, one stool for every round, and the stool of the
   round he went for is empty, with a BLT on the counter. Bare footprints lead out of the door, and the detective has just found them. */
import { AMBER, BONE, DEEP, FLAKES, GOLD, HAZE, INK, VIOLET, at, blt, detective, detectiveSeams, foot, lit, viking } from './ink.js';
const PAD = 40, FULL = 1160, TOP = 640, SILL = 1068, STREET = 1150, SEAT = 946, BAR = 876, LEFT = 96, GAP = 143;

export function prepare(k) {
  const s = {}, round = k.stat('trade_pick_round'), r = k.rng(11);
  const seats = Array.from({ length: round.value }, (_, i) => LEFT + i * GAP), last = seats.at(-1);
  const full = (paint, size = 1.25) => k.canvas(FULL, 1920, (g) => { g.translate(PAD, 0); paint(g); }, size);

  /* the city behind it, in two sheets of haze */
  s.city = [[5, 620, 1060, '#33265c', '#8a74ad', 70], [21, 420, 940, '#191130', '#4b3a73', 130]].map(([seed, low, high, color, haze, chance]) => k.canvas(1400, 1160, (g) => {
    const q = k.rng(seed); for (let x = -40; x < 1400;) {
      const w = 90 + q() * 130, h = low + (high - low) * q(), y = 1160 - h; g.fillStyle = color; g.fillRect(x, y, w, h); g.fillRect(x - 5, y, w + 10, 12); if (q() < .5) g.fillRect(x + w * .2, y - 34, w * .35, 36); if (q() < .45) { g.fillRect(x + w * .72, y - 70, 4, 72); g.fillRect(x + w * .64, y - 48, 20, 3); }
      g.fillStyle = 'rgba(160,138,200,.20)'; g.fillRect(x, y, 4, h);
      for (let yy = y + 34; yy < 1160; yy += 34) for (let xx = x + 14; xx < x + w - 16; xx += 25) { const on = q() * 1000 < chance; g.fillStyle = on ? k.alpha(GOLD, .55 + q() * .4) : 'rgba(8,5,16,.42)'; g.fillRect(xx, yy, 12, 18); if (on) { g.fillStyle = 'rgba(60,24,10,.5)'; g.fillRect(xx, yy + 18 - q() * 12, 12, 3); } }
      x += w + (q() < .35 ? 26 : 3);
    }
    k.mist(g, 260, 1100, haze, .9); k.stipple(g, q, 90000, (x, y) => [.35, '#0b0812', .25]);
  }, 1));

  /* the room behind the glass */
  s.room = full((g) => {
    const w = k.ramp(g, 0, TOP, 0, SILL, [[0, '#6a3218'], [.16, '#c97c2a'], [.45, '#efb252'], [.6, '#cf8230'], [1, '#5a2616']]); g.fillStyle = w; g.fillRect(-40, TOP, 1000, SILL - TOP);
    g.strokeStyle = 'rgba(122,52,24,.22)'; g.lineWidth = 2; for (let y = 700; y < 870; y += 17) { g.beginPath(); g.moveTo(-40, y); g.lineTo(960, y); g.stroke(); for (let x = -40 + (y % 2) * 17; x < 960; x += 34) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 17); g.stroke(); } }
    /* menu boards, the hatch, shelves with everything a diner has */
    for (const [x, ww] of [[-20, 168], [168, 168], [520, 150]]) { g.fillStyle = '#4a1f16'; g.fillRect(x, 676, ww, 62); g.fillStyle = '#23101a'; g.fillRect(x + 5, 681, ww - 10, 52); for (let i = 0; i < 4; i++) { g.fillStyle = 'rgba(246,234,210,.62)'; g.fillRect(x + 14, 689 + i * 11, 40 + r() * 50, 3.5); g.fillRect(x + ww - 34, 689 + i * 11, 18, 3.5); } }
    g.fillStyle = '#7a3a18'; g.fillRect(352, 694, 152, 122); g.fillStyle = k.ramp(g, 0, 700, 0, 810, [[0, '#ffe7ae'], [1, '#e08a34']]); g.fillRect(360, 702, 136, 106);
    g.fillStyle = '#8f4a20'; at(g, 432, 816, .86, 0, (q) => q.fill(new Path2D('M-64 0C-66 -40 -50 -56 -22 -60L-18 -70C-32 -84 -30 -112 0 -114C30 -112 32 -84 18 -70L22 -60C50 -56 66 -40 64 0ZM-30 -104C-46 -128 -28 -146 -8 -138C4 -150 34 -146 32 -126C42 -118 34 -104 28 -102Z')));
    g.fillStyle = '#5a2716'; g.fillRect(-40, 806, 1000, 9); g.fillRect(-40, 760, 360, 7);
    for (let x = -30; x < 330; x += 19 + r() * 9) { const h = 18 + r() * 24, c = ['#6b2c16', '#a6541f', '#fff0c8', '#4a1f16', '#2c5a44'][r() * 5 | 0]; g.fillStyle = c; g.beginPath(); g.roundRect(x, 760 - h, 12, h, 3); g.fill(); g.fillRect(x + 4, 760 - h - 7, 4, 8); g.fillStyle = 'rgba(255,240,200,.6)'; g.fillRect(x + 2, 762 - h, 2, h - 6); }
    for (let x = 512; x < 900; x += 30 + r() * 12) { g.fillStyle = r() < .5 ? '#fff0c8' : '#b5622a'; g.beginPath(); g.roundRect(x, 788, 20, 18, [0, 0, 8, 8]); g.fill(); }
    for (const x of [238, 284]) { g.fillStyle = k.ramp(g, x - 20, 0, x + 20, 0, [[0, '#6a3018'], [.3, '#fff3d0'], [.55, '#c07a3a'], [1, '#4a1f16']]); g.beginPath(); g.roundRect(x - 20, 812, 40, 66, [16, 16, 2, 2]); g.fill(); g.fillStyle = '#2a1018'; g.fillRect(x - 5, 850, 10, 12); }
    /* lamps: one over every stool, and the brightest over the empty one */
    for (const x of seats) { const hot = x === last, y = hot ? 712 : 704; g.save(); g.globalCompositeOperation = 'lighter'; const c = k.ramp(g, 0, y, 0, BAR + 40, [[0, k.alpha('#ffe2a0', hot ? .62 : .42)], [1, k.alpha('#ffb340', hot ? .10 : 0)]]); g.fillStyle = c; g.beginPath(); g.moveTo(x - 20, y); g.lineTo(x + 20, y); g.lineTo(x + (hot ? 92 : 78), BAR + 10); g.lineTo(x - (hot ? 92 : 78), BAR + 10); g.fill(); g.restore();
      g.fillStyle = '#1c1020'; g.fillRect(x - 1.5, TOP, 3, y - TOP - 18); g.beginPath(); g.moveTo(x - 9, y - 24); g.lineTo(x + 9, y - 24); g.lineTo(x + 32, y + 2); g.lineTo(x - 32, y + 2); g.fill(); g.fillStyle = '#fff6d8'; g.beginPath(); g.ellipse(x, y + 2, 25, 6, 0, 0, 7); g.fill(); }
    /* the counter */
    g.fillStyle = k.ramp(g, 0, BAR, 0, BAR + 22, [[0, '#fff3cf'], [.35, '#e7a64c'], [1, '#6e3018']]); g.fillRect(-40, BAR, 1000, 22); g.fillStyle = k.ramp(g, 0, BAR + 22, 0, SILL, [[0, '#5a2317'], [1, '#1d0d18']]); g.fillRect(-40, BAR + 22, 1000, SILL - BAR); for (let x = -40; x < 960; x += 24) { g.fillStyle = 'rgba(255,170,80,.13)'; g.fillRect(x, BAR + 26, 3, 170); g.fillStyle = 'rgba(10,5,14,.4)'; g.fillRect(x + 13, BAR + 26, 5, 170); }
    g.fillStyle = 'rgba(255,196,96,.75)'; g.fillRect(-40, BAR + 30, 1000, 3);
    for (const x of seats.slice(0, -1)) { g.fillStyle = '#fff3d6'; g.beginPath(); g.roundRect(x + 56, BAR - 22, 20, 22, [0, 0, 6, 6]); g.fill(); g.strokeStyle = '#fff3d6'; g.lineWidth = 4; g.beginPath(); g.arc(x + 79, BAR - 12, 7, -1.4, 1.5); g.stroke(); }
    g.save(); g.filter = `blur(${18 * 2}px)`; g.fillStyle = 'rgba(58,18,14,.78)'; g.beginPath(); g.ellipse(last + 4, BAR - 46, 74, 52, 0, 0, 7); g.fill(); g.restore();      /* something dark behind the sandwich, so it stands out */
    g.fillStyle = '#fff6e0'; g.beginPath(); g.ellipse(last + 3, BAR - 1, 72, 8, 0, 0, 7); g.fill(); g.fillStyle = '#c9772c'; g.beginPath(); g.ellipse(last + 3, BAR + 2, 62, 5, 0, 0, 7); g.fill(); at(g, last + 3, BAR - 5, .66, 0, (q) => blt(q, k.rng(4)));
  }, 2);

  /* the stools, and a Viking on every one but the last */
  const man = [0, 1].map((arm) => lit(k, 260, 420, (g) => { g.translate(130, 270); g.lineWidth = 9; g.fillRect(-5, 0, 10, 120); g.beginPath(); g.ellipse(0, 4, 46, 10, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(0, 78, 34, 8, 0, 0, 7); g.lineWidth = 6; g.stroke(); viking(g, arm); }, { body: '#1a0c1c', dim: '#5a2417', edge: '#ffc767', to: [0, -4], soft: 2.4, size: 2 }));
  const stool = lit(k, 260, 420, (g) => { g.translate(130, 270); g.fillRect(-5, 0, 10, 120); g.beginPath(); g.roundRect(-48, -8, 96, 18, 9); g.fill(); g.beginPath(); g.ellipse(0, 78, 34, 8, 0, 0, 7); g.lineWidth = 6; g.stroke(); }, { body: '#2a1018', dim: '#8a3a1c', edge: '#ffe2a0', to: [0, -5], soft: 2, size: 2 });
  s.guests = full((g) => { g.beginPath(); g.rect(-40, TOP, 1000, SILL - TOP); g.clip(); seats.forEach((x, i) => { if (x === last) return g.drawImage(stool, x - 130, SEAT - 270, 260, 420); const lean = [.02, -.06, .05, -.02][i % 4]; at(g, x, SEAT, [1, .94, 1.04, .97][i % 4], lean, (q) => q.drawImage(man[i % 2], -130, -270, 260, 420), i > 1); }); }, 2);

  /* the front: roof, letters' scaffold, fascia, window frames, door and tiles */
  s.front = full((g) => {
    g.fillStyle = k.ramp(g, 930, 0, 1030, 0, [[0, '#2b1f4a'], [1, '#120c22']]); g.beginPath(); g.moveTo(928, 478); g.lineTo(1024, 560); g.lineTo(1024, 1104); g.lineTo(928, STREET); g.fill();
    for (let y = 560; y < 1120; y += 26) { g.strokeStyle = 'rgba(11,8,18,.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(928, y - (y < 800 ? 14 : -8)); g.lineTo(1024, y + (y < 800 ? 20 : -14)); g.stroke(); }
    g.strokeStyle = '#0d0917'; g.lineWidth = 7; for (let x = 70; x <= 930; x += 86) { g.beginPath(); g.moveTo(x, 280); g.lineTo(x, 476); g.stroke(); g.lineWidth = 3.5; g.beginPath(); g.moveTo(x, 470); g.lineTo(x + 86, 300); g.moveTo(x + 86, 470); g.lineTo(x, 300); g.stroke(); g.lineWidth = 7; } for (const y of [300, 440]) { g.beginPath(); g.moveTo(50, y); g.lineTo(950, y); g.stroke(); }
    /* the fascia: enamel, with trims that catch the light */
    g.fillStyle = k.ramp(g, 0, 476, 0, TOP + 8, [[0, '#4a3778'], [.2, '#2c1f50'], [.8, '#1a1232'], [1, '#100a1e']]); g.beginPath(); g.roundRect(-60, 476, 1000, TOP - 468, [0, 26, 8, 0]); g.fill();
    for (const [y, h, c] of [[488, 4, 'rgba(185,165,220,.55)'], [632, 9, '#8a4a22'], [632, 3, '#ffd38a']]) { g.fillStyle = c; g.fillRect(-60, y, 992, h); }
    /* window frames */
    g.fillStyle = '#130c1e'; g.fillRect(-60, TOP, 1000, 12); g.fillRect(-60, SILL - 6, 830, 16); for (const x of [24, 310, 584]) { g.fillRect(x - 6, TOP, 12, SILL - TOP); g.fillStyle = 'rgba(255,206,120,.8)'; g.fillRect(x + 6, TOP + 12, 2, SILL - TOP - 18); g.fillStyle = '#130c1e'; } g.fillRect(752, TOP, 34, STREET - TOP); g.fillRect(904, TOP, 28, STREET - TOP);
    g.fillStyle = k.ramp(g, 0, SILL + 6, 0, STREET, [[0, '#22382f'], [1, '#0e1716']]); g.fillRect(-60, SILL + 10, 812, STREET - SILL - 10); for (let x = -60; x < 752; x += 27) { g.fillStyle = 'rgba(120,180,150,.22)'; g.fillRect(x, SILL + 12, 3, 80); g.fillStyle = 'rgba(6,4,12,.55)'; g.fillRect(x + 22, SILL + 12, 5, 80); } g.fillStyle = 'rgba(255,200,110,.8)'; g.fillRect(-60, SILL + 8, 812, 3);
    /* the door, a little open */
    g.fillStyle = k.ramp(g, 0, TOP, 0, STREET, [[0, '#b5662a'], [.3, '#ffcf72'], [.75, '#f2a23c'], [1, '#8a4420']]); g.fillRect(786, TOP + 12, 118, STREET - TOP - 12); g.fillStyle = '#5a2716'; g.fillRect(786, 930, 118, 10);
    g.fillStyle = '#150d22'; g.beginPath(); g.moveTo(800, TOP + 18); g.lineTo(884, TOP + 34); g.lineTo(884, STREET + 16); g.lineTo(800, STREET - 2); g.fill(); g.fillStyle = k.ramp(g, 800, 0, 884, 0, [[0, '#ffd98a'], [1, '#e8983a']]); g.beginPath(); g.moveTo(812, TOP + 38); g.lineTo(872, TOP + 50); g.lineTo(872, 1010); g.lineTo(812, 1000); g.fill(); g.fillStyle = 'rgba(90,39,22,.8)'; for (let y = TOP + 66; y < 1000; y += 17) { g.beginPath(); g.moveTo(812, y - 6); g.lineTo(872, y + 4); g.lineTo(872, y + 9); g.lineTo(812, y - 1); g.fill(); } g.fillStyle = '#ffd98a'; g.fillRect(866, 1030, 8, 40);
    /* reflections on the glass */
    g.save(); g.beginPath(); g.rect(-40, TOP + 12, 792, SILL - TOP - 18); g.clip(); g.globalCompositeOperation = 'lighter'; for (const [x, w] of [[60, 46], [130, 14], [420, 70], [512, 18]]) { g.fillStyle = 'rgba(190,170,255,.07)'; g.beginPath(); g.moveTo(x + 170, TOP); g.lineTo(x + 170 + w, TOP); g.lineTo(x + w - 60, SILL); g.lineTo(x - 60, SILL); g.fill(); } g.restore();
    /* snow on everything that is flat */
    const heap = (x0, x1, y, high, seed) => { g.beginPath(); g.moveTo(x0, y + 5); for (let x = x0; x <= x1; x += 8) g.lineTo(x, y - high * (.55 + .3 * Math.sin(x * .021 + seed) + .15 * Math.sin(x * .07 + seed * 2)) * Math.min(1, (x - x0) / 26, (x1 - x) / 26)); g.lineTo(x1, y + 5); g.closePath(); g.fillStyle = k.ramp(g, 0, y - high, 0, y + 5, [[0, '#d9cdea'], [1, '#6f5c96']]); g.fill(); };
    heap(-60, 944, 478, 24, 1); heap(-60, 750, SILL + 2, 9, 4);
    for (let x = -30; x < 930; x += 9 + r() * 30) { const h = 8 + r() * r() * 46; g.fillStyle = k.ramp(g, 0, 640, 0, 640 + h, [[0, 'rgba(230,215,245,.85)'], [1, 'rgba(255,214,140,.35)']]); g.beginPath(); g.moveTo(x - 3.4, 641); g.lineTo(x + 3.4, 641); g.lineTo(x, 641 + h); g.fill(); }
  }, 1.5);

  /* the street: snow, with the light of every window on it, and the footprints */
  s.street = full((g) => {
    g.fillStyle = k.ramp(g, 0, STREET - 6, 0, 1920, [[0, '#8f76b4'], [.10, '#6a558f'], [.4, '#3a2a5e'], [1, '#140d24']]); g.beginPath(); g.moveTo(-60, 1920); g.lineTo(-60, STREET - 4); for (let x = -60; x <= 1140; x += 10) g.lineTo(x, STREET - 4 + Math.sin(x * .03) * 3 + (x > 1000 ? (1000 - x) * .25 : 0)); g.lineTo(1140, 1920); g.fill();
    for (let i = 0; i < 46; i++) { const y = STREET + 30 + r() ** 1.4 * 740, f = (y - STREET) / 770, x = r() * 1160 - 40, w = 60 + f * 360; g.fillStyle = r() < .5 ? `rgba(200,180,235,${.05 + r() * .09})` : `rgba(14,8,28,${.08 + r() * .12})`; g.beginPath(); g.moveTo(x - w, y); g.bezierCurveTo(x - w * .4, y - 10 - 26 * f, x + w * .3, y - 8 - 20 * f, x + w, y + 8); g.bezierCurveTo(x + w * .3, y + 10 + 8 * f, x - w * .4, y + 12 + 8 * f, x - w, y); g.fill(); }
    const spill = k.canvas(FULL, 1920, (c) => { c.translate(PAD, 0); const eye = 520, far = 1640, wide = 2.15, ray = (x0, x1, a) => { c.fillStyle = k.ramp(c, 0, STREET, 0, far, [[0, k.alpha('#ffd07a', a)], [.35, k.alpha('#f5a23a', a * .52)], [1, k.alpha('#c8701f', 0)]]); c.beginPath(); c.moveTo(x0, STREET - 4); c.lineTo(x1, STREET - 4); c.lineTo(eye + (x1 - eye) * wide, far); c.lineTo(eye + (x0 - eye) * wide, far); c.fill(); };
      ray(-40, 18, .62); ray(32, 303, .74); ray(318, 588, .78); ray(604, 750, .9); ray(790, 902, 1);
      /* their shadows, horns and all, long over the snow */
      c.globalCompositeOperation = 'destination-out'; c.globalAlpha = .9; seats.slice(0, -1).forEach((x, i) => { c.save(); c.translate(x + (x - eye) * .1, STREET - 4); c.transform(i > 1 ? -.86 : .86, 0, -(x - eye) * .0040, -1.5, 0, 0); c.drawImage(man[0].shape, 0, 0, 520, 540, -130, -270, 260, 270); c.restore(); }); });
    g.save(); g.filter = `blur(${3 * 1.25}px)`; g.drawImage(spill, -PAD, 0, FULL, 1920); g.globalCompositeOperation = 'overlay'; g.globalAlpha = .45; g.drawImage(spill, -PAD, 0, FULL, 1920); g.restore();
    /* from the door to us, and every step is larger */
    const route = (q) => { const f = q ** 1.55; return [846 - 700 * Math.sin(Math.min(1, q * 1.02) * 1.45) * (.35 + .65 * q) , STREET + 34 + 690 * f, .20 + 1.02 * f]; };
    for (let i = 0; i < 13; i++) { const q = i / 12.4, [x, y, z] = route(q), [x1, y1] = route(q + .02), turn = Math.atan2((y1 - y) * 1.9, x1 - x) + Math.PI / 2, side = i % 2 ? 1 : -1, X = x + side * 30 * z, flat = .46 + .12 * q;
      g.fillStyle = 'rgba(255,226,170,.85)'; foot(g, X + 1.5 * z, y + 7 * z, 1.02 * z, turn, side < 0, flat); g.fillStyle = '#140b24'; foot(g, X, y, z, turn, side < 0, flat); g.fillStyle = 'rgba(86,62,130,.75)'; foot(g, X - 1 * z, y + 4.5 * z, .82 * z, turn, side < 0, flat); }
    k.stipple(g, r, 150000, (x, y) => (y < 1560 ? [.30, '#fff0cf', .22] : [.4, '#0b0812', .35])); k.stipple(g, r, 120000, (x, y) => [.12 + (y - STREET) / 1600, '#1a1030', .4]);
  }, 1.25);

  s.tec = lit(k, 820, 1120, (g) => { g.translate(410, 160); detective(g); }, { body: '#0a0711', edge: '#ffc45c', dim: '#5a3320', to: [-6, -5], soft: 3.2, size: 1.5 });
  s.seams = k.canvas(820, 1120, (g) => { g.translate(410, 160); detectiveSeams(g); g.globalCompositeOperation = 'destination-in'; g.drawImage(s.tec.shape, -410, -160, 820, 1120); }, 1.5);
  s.post = lit(k, 260, 1960, (g) => { g.fillRect(96, 0, 46, 1960); for (const [y, w, h] of [[300, 74, 26], [330, 60, 14], [1240, 78, 30], [1290, 92, 700]]) { g.beginPath(); g.roundRect(119 - w / 2, y, w, h, 6); g.fill(); } g.beginPath(); g.moveTo(119, 250); g.quadraticCurveTo(250, 220, 250, 330); g.lineWidth = 16; g.stroke(); }, { body: '#0a0711', edge: '#c98a3c', dim: '#3a2440', to: [6, 0], soft: 3, size: 1 });
  return s;
}

/* The night above it, and the snow in front of it. */
const SKY = `vec4 pixel(vec2 p){ float q=clamp(p.y/1150.,0.,1.); vec3 c=mix(vec3(.160,.110,.275),vec3(.400,.285,.560),smoothstep(0.,.5,q)); c=mix(c,vec3(.66,.44,.50),smoothstep(.35,1.,q)*.8);
  float w=fb(vec2(p.x*.0024+t*.012,p.y*.0062)); c=mix(c,c*.52,smoothstep(.44,.66,w)*.75); c+=vec3(.16,.10,.16)*smoothstep(.62,.40,w)*(1.-q*.6); return vec4(c,1.); }`;
const AIR = `${FLAKES}
vec4 pixel(vec2 p){ vec2 d=(p-vec2(430.,880.))/vec2(760.,430.); float near=exp(-dot(d,d)); vec3 glow=vec3(1.,.62,.24)*near*.20*(.75+.5*fb(p*.006+vec2(t*.05,0.)));
  float s=snowing(p); vec3 tint=mix(vec3(.62,.54,.80),vec3(1.,.86,.60),clamp(near*1.6,0.,1.)); float a=s*(.40+.55*near); return vec4(glow+tint*a,a*.9); }`;

export function draw(k, t, s, t0) {
  const u = t - t0, drift = u * 5, g = k.layer('a1'), near = k.layer('a1near'), type = k.layer('a1type');
  const put = (c, par, g0 = g, x = -PAD, y = 0) => g0.drawImage(c, x - drift * par + 10 * par, y, c.w, c.h);
  put(s.city[0], .3, g, -120, 0); put(s.city[1], .6, g, -190, 60);
  { const x = 1052 - drift * .7, q = g.createRadialGradient(x, 822, 2, x, 822, 150); q.addColorStop(0, 'rgba(255,226,160,.95)'); q.addColorStop(.1, 'rgba(255,190,90,.6)'); q.addColorStop(1, 'rgba(255,150,60,0)'); g.fillStyle = '#0d0917'; g.fillRect(x - 3, 830, 6, 330); g.fillStyle = q; g.fillRect(x - 150, 670, 300, 300); }      /* a lamp down the alley */
  put(s.street, 1); put(s.room, .9); put(s.guests, .96); put(s.front, 1);
  /* the sign on the roof */
  type.save(); type.shadowColor = 'rgba(255,150,40,.85)'; type.shadowBlur = 34 * k.scale; const on = .93 + .07 * Math.sin(t * 9) * Math.sin(t * 2.3);
  k.text(type, 'VIKINGS', 506, 440, { font: 'number', size: k.fill('VIKINGS', 862), align: 'center', color: k.ramp(type, 0, -170, 0, 10, [[0, '#fff6da'], [.5, '#ffd27a'], [1, '#f39a2c']]), opacity: on, edge: '#1b0d16', edgeWidth: 7 }); type.restore();
  k.text(type, 'GAVE UP ON J.J. McCARTHY', 506, 556, { font: 'number', size: k.fill('GAVE UP ON J.J. McCARTHY', 846), align: 'center', color: BONE });
  k.text(type, k.say('FOR A {}TH-ROUND PICK', k.stat('trade_pick_round')), 506, 616, { font: 'number', size: 49, align: 'center', color: GOLD, track: .02 });
  /* the man who found the prints, and the post he stands behind */
  near.save(); near.translate(936 - drift * 1.7, 1262 + 3 * Math.sin(t * 1.1)); near.drawImage(s.tec, -410 * .98, -160 * .98, 820 * .98, 1120 * .98); near.drawImage(s.seams, -410 * .98, -160 * .98, 820 * .98, 1120 * .98); near.restore();
  near.save(); near.filter = k.blur(5); near.drawImage(s.post, -122 - drift * 2.4, -10, 260, 1960); near.restore();
  return [k.pass(SKY, {}, { to: 'a1sky', size: .5 }), 'a1', 'a1type', 'a1near', k.pass(AIR, {}, { to: 'a1air' })];
}
