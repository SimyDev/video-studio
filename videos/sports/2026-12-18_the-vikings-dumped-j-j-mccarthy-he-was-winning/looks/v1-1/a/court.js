/* The trail ends at the courthouse, at first light. Every game is a step: the sun has reached the wins at the top, the losses are still in
   the shadow of the street, and on the step of the tie it is half and half. He stands at the top, barefoot. */
import { BONE, GOLD, HAZE, INK, at, ball, foot, lit } from './ink.js';
const TOP = 892, LOW = 1372, MID = 540, SUN = [1010, 690];
export const dark = .18, glow = .34;

/* The man of the story: only a shape, with a ball and bare feet. 300 high, standing on 0, 0. */
const him = (g) => { const p = (d) => g.fill(new Path2D(d)), e = (x, y, w, h, q = 0) => { g.beginPath(); g.ellipse(x, y, w, h, q, 0, 7); g.fill(); };
  e(0, -274, 20, 26); p('M-21 -272C-30 -300 -14 -316 4 -312C22 -314 32 -298 22 -270L16 -288L-14 -290Z'); g.fillRect(-9, -256, 18, 24); p('M-50 -230C-36 -242 -14 -240 -9 -248L9 -248C14 -240 36 -242 50 -230L40 -150L31 -126L-31 -126L-40 -150Z'); p('M-50 -232C-66 -224 -72 -180 -68 -126L-54 -124C-52 -168 -46 -196 -36 -214Z'); p('M50 -232C72 -222 80 -188 70 -158L42 -146L36 -160L54 -178C52 -200 46 -212 36 -216Z'); e(54, -158, 31, 17, -.45);
  p('M-32 -132L-36 -24L-40 -2L-16 -2L-5 -108L5 -108L18 -2L43 -2L37 -24L32 -132Z'); e(-31, -3, 19, 6); e(33, -3, 19, 6); };
/* The detective, as far away as that. */
const tec = (g) => { const p = (d) => g.fill(new Path2D(d)); p('M-19 -252C-22 -286 -6 -282 0 -277C8 -284 24 -284 20 -252Z'); g.beginPath(); g.ellipse(0, -251, 35, 7.5, -.04, 0, 7); g.fill(); g.beginPath(); g.ellipse(0, -240, 14, 16, 0, 0, 7); g.fill(); p('M-22 -232L22 -232L30 -212L-30 -212Z'); p('M-40 -212C-24 -224 24 -224 40 -212L34 -140L52 -58L6 -54L0 -92L-6 -54L-52 -58L-34 -140Z'); for (const m of [-1, 1]) { g.save(); g.scale(m, 1); p('M36 -214C56 -204 64 -168 60 -138C56 -126 46 -122 38 -126L30 -136L46 -150C48 -168 42 -184 34 -196Z'); g.restore(); } p('M-30 -62L-8 -62L-11 -4L-28 -4Z'); p('M30 -62L8 -62L11 -4L28 -4Z'); g.beginPath(); g.ellipse(-20, -3, 17, 6, 0, 0, 7); g.ellipse(20, -3, 17, 6, 0, 0, 7); g.fill(); };
/* Justice, with her scales up. */
const justice = (g) => { const p = (d) => g.fill(new Path2D(d)), l = (w, ...xy) => { g.lineWidth = w; g.beginPath(); for (let i = 0; i < xy.length; i += 2) g[i ? 'lineTo' : 'moveTo'](xy[i], xy[i + 1]); g.stroke(); };
  g.beginPath(); g.ellipse(150, 74, 31, 40, .06, 0, 7); g.fill(); p('M118 66C108 24 190 16 186 64C196 88 190 116 176 124L122 122C108 104 112 84 118 66Z'); g.beginPath(); g.arc(112, 74, 17, 0, 7); g.fill(); p('M134 104L170 104L176 156L124 156Z'); p('M118 34L126 12L136 28L150 6L162 28L174 14L180 38Z');
  p('M112 148C86 158 66 196 76 262C86 330 66 420 46 560C22 760 8 1000 6 1300L340 1300C336 1000 300 760 268 560C246 430 232 330 230 268C238 212 226 164 190 148Z');
  p('M182 152C232 144 272 100 312 44L336 58C304 124 256 186 204 214Z'); p('M200 150C250 190 246 250 232 330L206 220Z'); g.beginPath(); g.arc(327, 44, 15, 0, 7); g.fill();
  p('M86 182C48 236 36 316 58 384L88 374C76 322 86 268 110 230Z'); g.beginPath(); g.arc(70, 386, 17, 0, 7); g.fill(); l(9, 34, 420, 108, 412); l(13, 70, 396, 76, 1000);
  l(6, 327, 30, 327, 92); p('M234 100C270 84 300 92 327 78C354 92 384 84 420 100L420 106C384 94 354 102 327 92C300 102 270 94 234 106Z');
  for (const [x, y] of [[237, 236], [417, 222]]) { l(2.6, x, 102, x - 42, y); l(2.6, x, 102, x + 42, y); l(2.6, x, 102, x, y); g.beginPath(); g.ellipse(x, y, 48, 5, 0, 0, 7); g.fill(); g.beginPath(); g.arc(x, y - 2, 45, .12, Math.PI - .12); g.fill(); } };

export function prepare(k) {
  const s = {}, r = k.rng(51), win = k.stat('nyg_team_wins').value, tie = k.stat('nyg_team_ties').value, loss = k.stat('nyg_team_losses').value, all = win + tie + loss;
  /* from the top down: where every step begins, and how wide it is there */
  const grow = 1.9, small = (LOW - TOP) / all - grow * (all - 1) / 2; s.y = [TOP]; for (let i = 0; i < all; i++) s.y.push(s.y[i] + small + grow * i);
  const wide = (y) => 384 + (y - TOP) * .58; s.win = win; s.tie = tie; s.all = all;

  s.city = k.canvas(1240, 1500, (g) => { for (const [seed, low, high, color, haze] of [[4, 520, 900, '#a8748c', '#f7c080'], [15, 420, 660, '#6a4672', '#d08a6e']]) { const q = k.rng(seed); for (let x = -20; x < 1240;) { const w = 60 + q() * 90, h = low + (high - low) * q(); g.fillStyle = color; g.fillRect(x, 1500 - h, w, h); g.fillRect(x - 4, 1500 - h, w + 8, 10); if (q() < .5) { g.fillRect(x + w * .3, 1500 - h - 40, w * .36, 30); g.beginPath(); g.moveTo(x + w * .26, 1500 - h - 38); g.lineTo(x + w * .48, 1500 - h - 60); g.lineTo(x + w * .7, 1500 - h - 38); g.fill(); } g.fillStyle = 'rgba(255,200,120,.5)'; g.fillRect(x + w - 5, 1500 - h, 5, h); for (let yy = 1500 - h + 26; yy < 1500; yy += 27) for (let xx = x + 10; xx < x + w - 14; xx += 20) { g.fillStyle = q() < .07 ? 'rgba(255,214,130,.9)' : 'rgba(20,10,40,.25)'; g.fillRect(xx, yy, 9, 14); } x += w + 2; } k.mist(g, 640, 1500, haze, .85); } }, 1);

  s.house = k.canvas(1240, 1920, (g) => {
    g.translate(80, 0); const stone = (y0, y1, a = '#fff1cf', b = '#e9b872') => k.ramp(g, 120, 0, 960, 0, [[0, '#8a74ab'], [.35, '#c9a69a'], [.75, b], [1, a]]);
    /* the pediment */
    g.fillStyle = stone(); g.beginPath(); g.moveTo(540, 446); g.lineTo(962, 562); g.lineTo(118, 562); g.fill(); g.fillStyle = '#4a3674'; g.beginPath(); g.moveTo(540, 474); g.lineTo(872, 553); g.lineTo(208, 553); g.fill(); g.fillStyle = 'rgba(255,205,130,.16)'; g.beginPath(); g.moveTo(540, 474); g.lineTo(872, 553); g.lineTo(560, 553); g.fill();
    g.save(); g.fillStyle = '#b99a9c'; g.beginPath(); g.ellipse(540, 528, 30, 24, 0, 0, 7); g.fill(); g.fillStyle = '#efc684'; g.beginPath(); g.ellipse(546, 528, 22, 20, 0, 0, 7); g.fill(); for (const m of [-1, 1]) { g.strokeStyle = m > 0 ? '#e6ba7e' : '#9a82ac'; g.lineWidth = 8; g.lineCap = 'round'; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(540 + m * (40 + i * 26), 546); g.quadraticCurveTo(540 + m * (46 + i * 26), 528 + i * 2.4, 540 + m * (64 + i * 26), 520 + i * 5); g.stroke(); } } g.restore();
    for (let x = 140; x < 944; x += 19) { g.fillStyle = x < 420 ? '#6a5391' : '#a87a68'; g.fillRect(x, 562, 10, 9); }
    /* the beam with the words on it */
    g.fillStyle = stone(); g.fillRect(132, 571, 816, 78); g.fillStyle = 'rgba(70,44,100,.5)'; g.fillRect(132, 571, 816, 5); g.fillRect(132, 641, 816, 8); g.fillStyle = '#fff3d4'; g.fillRect(520, 576, 428, 3); g.fillStyle = 'rgba(64,40,96,.75)'; g.fillRect(150, 649, 780, 10);
    /* behind the columns: the porch, and the door with the first light on it */
    g.fillStyle = k.ramp(g, 150, 0, 930, 0, [[0, '#20153a'], [.6, '#3a2858'], [1, '#6a4560']]); g.fillRect(156, 659, 768, TOP - 655); g.fillStyle = '#16261f'; g.fillRect(478, 702, 124, TOP - 700); g.fillStyle = '#2c6b52'; for (const x of [484, 543]) for (const [y, h] of [[710, 70], [788, 92]]) { g.fillRect(x, y, 53, h); g.fillStyle = 'rgba(8,10,16,.45)'; g.fillRect(x + 7, y + 7, 39, h - 14); g.fillStyle = '#2c6b52'; }
    for (const x of [250, 380, 690, 820]) { g.fillStyle = 'rgba(12,7,24,.75)'; g.beginPath(); g.roundRect(x - 23, 716, 46, 120, [23, 23, 0, 0]); g.fill(); }
    g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { const x = 250 + i * 136; g.fillStyle = 'rgba(255,170,80,.20)'; g.beginPath(); g.moveTo(x, 659); g.lineTo(x + 54, 659); g.lineTo(x - 18, TOP); g.lineTo(x - 72, TOP); g.fill(); } g.restore();
    for (let i = 0; i < 6; i++) { const x = 200 + i * 136, w = 29; g.fillStyle = k.ramp(g, x - w, 0, x + w, 0, [[0, '#4a3674'], [.3, '#7a639c'], [.62, '#e0ac78'], [.88, '#fff0cc'], [1, '#e2b57c']]); g.beginPath(); g.moveTo(x - w + 4, 684); g.lineTo(x + w - 4, 684); g.lineTo(x + w, TOP - 16); g.lineTo(x - w, TOP - 16); g.fill(); for (let j = 1; j < 7; j++) { const xx = x - w + j * w * 2 / 7; g.fillStyle = `rgba(52,30,84,${.42 - j * .035})`; g.fillRect(xx - 1.5, 688, 3, TOP - 706); }
      g.fillStyle = k.ramp(g, x - 40, 0, x + 40, 0, [[0, '#6a5391'], [.6, '#e0b27c'], [1, '#fff3d4']]); g.fillRect(x - 37, 659, 74, 12); g.beginPath(); g.ellipse(x, 678, 33, 9, 0, 0, 7); g.fill(); g.fillRect(x - 37, TOP - 18, 74, 18); g.fillStyle = 'rgba(52,30,84,.5)'; g.fillRect(x - 37, TOP - 8, 74, 2.5); }
    /* the steps */
    for (let i = 0; i < all; i++) {
      const y = s.y[i], z = s.y[i + 1], a = wide(y), b = wide(z), tread = y + (z - y) * .42, half = i >= win && i < win + tie, sun = i < win || half, slab = (x0, x1, c0, c1) => { g.save(); g.beginPath(); g.moveTo(x0(y), y); g.lineTo(x1(y), y); g.lineTo(x1(z), z); g.lineTo(x0(z), z); g.clip(); g.fillStyle = c0; g.fillRect(-100, y, 1300, tread - y); g.fillStyle = c1; g.fillRect(-100, tread, 1300, z - tread); g.restore(); };
      const L = (yy) => MID - wide(yy), R = (yy) => MID + wide(yy), M = (yy) => MID + 6 - (yy - y) * 2.6; const cool = [k.blend('#8069ab', '#5b4688', (i - win) / 6), k.blend('#4a3672', '#2c1d4c', (i - win) / 6)], warm = [k.ramp(g, MID - a, 0, MID + a, 0, [[0, '#f3c684'], [1, '#fff6dc']]), k.ramp(g, MID - a, 0, MID + a, 0, [[0, '#c07a50'], [1, '#efb262']])];
      if (half) { slab(L, M, ...cool); slab(M, R, ...warm); } else slab(L, R, ...(sun ? warm : cool));
      g.fillStyle = sun && !half ? '#fffaf0' : 'rgba(200,180,235,.55)'; g.fillRect(MID - a - 2, tread - 1.5, half ? a + 8 : 2 * a + 4, 2.6); if (half) { g.fillStyle = '#fffaf0'; g.fillRect(MID, tread - 1.5, a, 2.6); }
      g.fillStyle = 'rgba(30,16,56,.5)'; g.fillRect(MID - b, z - 3, 2 * b, 3); for (let x = MID - b + ((i * 137) % 190); x < MID + b; x += 190 + i * 4) { g.fillStyle = 'rgba(40,20,70,.28)'; g.fillRect(x, tread, 2, z - tread); }
    }
    /* his shadow, down the steps that are lit */
    g.save(); g.filter = `blur(${2 * 1.5}px)`; g.fillStyle = 'rgba(74,44,104,.62)'; g.beginPath(); g.moveTo(520, TOP + 4); g.lineTo(552, TOP + 4); g.lineTo(340, s.y[win] - 4); g.lineTo(236, s.y[win] - 4); g.fill(); g.restore();
    /* wet bare feet, one on every step */
    for (let i = all - 1; i >= 1; i--) { const y = s.y[i] + (s.y[i + 1] - s.y[i]) * .24, z = .16 + i * .019, x = MID + 30 + (i % 2 ? 1 : -1) * (9 + i * 1.5) + i * 1.2; g.fillStyle = i < win + tie ? 'rgba(84,40,60,.85)' : 'rgba(16,8,32,.8)'; foot(g, x, y, z, 0, i % 2 === 0, .5); }
    /* the walls beside the steps */
    for (const m of [-1, 1]) { const X = (x) => MID + m * x, light = m > 0; g.fillStyle = light ? k.ramp(g, 0, TOP, 0, LOW, [[0, '#f2c27e'], [.55, '#b57a5e'], [.6, '#4e3a78'], [1, '#2c1d4c']]) : k.ramp(g, 0, TOP, 0, LOW, [[0, '#6a5391'], [1, '#2c1d4c']]); g.beginPath(); g.moveTo(X(wide(TOP)), TOP - 26); g.lineTo(X(700), TOP - 26); g.lineTo(X(900), LOW + 40); g.lineTo(X(wide(LOW)), LOW + 40); g.fill(); g.fillStyle = light ? '#fff0cc' : '#a08cc4'; g.beginPath(); g.moveTo(X(wide(TOP) - 5), TOP - 34); g.lineTo(X(700), TOP - 34); g.lineTo(X(700), TOP - 24); g.lineTo(X(wide(TOP) - 5), TOP - 24); g.fill(); }
    /* the pavement, wet from the night */
    g.fillStyle = k.ramp(g, 0, LOW, 0, 1920, [[0, '#7a5a8c'], [.35, '#4a3468'], [1, '#1c1232']]); g.fillRect(-80, LOW, 1240, 560); g.fillStyle = 'rgba(200,180,235,.4)'; g.fillRect(-80, LOW, 1240, 3); g.strokeStyle = 'rgba(10,5,22,.5)'; g.lineWidth = 3; for (let i = -9; i <= 9; i++) { g.beginPath(); g.moveTo(MID + i * 120, LOW); g.lineTo(MID + i * 330, 1920); g.stroke(); } for (const y of [1412, 1474, 1566, 1700]) { g.beginPath(); g.moveTo(-80, y); g.lineTo(1160, y); g.stroke(); }
    g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 70; i++) { const y = LOW + 16 + r() ** 1.3 * 520, w = 40 + r() * 190; g.fillStyle = `rgba(255,170,96,${(.03 + r() * .1) * (1 - (y - LOW) / 620)})`; g.beginPath(); g.ellipse(560 + (r() - .4) * 760, y, w, 3 + r() * 7, 0, 0, 7); g.fill(); } g.restore();
    for (const i of [0, 1, 2]) { g.fillStyle = 'rgba(10,5,22,.75)'; foot(g, MID + 100 + i * 22 + (i % 2 ? 30 : -30), LOW + 44 + i * 78, .46 + i * .15, -.1, i % 2 === 0, .5); }
    k.stipple(g, r, 260000, (x, y) => [.28, '#2c1d4c', .2]); k.stipple(g, r, 130000, (x, y) => [y < 1130 ? .3 : .05, '#fffaf0', .3]);
  }, 1.5);

  /* the lamps on the walls, gone green */
  s.lamp = k.canvas(160, 360, (g) => { const m = k.ramp(g, 40, 0, 120, 0, [[0, '#12312a'], [.6, '#3f8a6c'], [1, '#d8d8a0']]); g.fillStyle = m; g.fillRect(74, 110, 13, 240); g.beginPath(); g.roundRect(54, 320, 52, 40, 4); g.fill(); g.beginPath(); g.roundRect(62, 190, 36, 14, 5); g.fill(); g.beginPath(); g.roundRect(56, 100, 48, 16, 5); g.fill(); const q = g.createRadialGradient(94, 52, 4, 80, 62, 46); q.addColorStop(0, '#fffbe8'); q.addColorStop(.6, '#ffd88c'); q.addColorStop(1, '#c08a6a'); g.fillStyle = q; g.beginPath(); g.arc(80, 62, 42, 0, 7); g.fill(); }, 1.5);
  s.him = lit(k, 240, 340, (g) => { g.translate(110, 322); him(g); }, { body: '#150c26', edge: '#ffe2a6', dim: '#7a4a4a', to: [6, -2], soft: 2.4, size: 2 });
  s.tec = lit(k, 180, 330, (g) => { g.translate(90, 310); tec(g); }, { body: '#0e0819', edge: '#e0a062', dim: '#3f2b5e', to: [5, -3], soft: 2.4, size: 2 });
  s.justice = lit(k, 480, 1300, justice, { body: '#0d0818', edge: '#ffcf86', dim: '#5a3a5c', to: [7, -2], soft: 4, size: 1.5 });
  s.folds = k.canvas(480, 1300, (g) => { g.strokeStyle = 'rgba(140,112,180,.34)'; g.lineWidth = 5; g.lineCap = 'round'; for (const d of ['M120 170C104 260 130 330 104 460C84 620 70 840 66 1300', 'M160 190C170 280 160 340 160 470C158 660 150 900 148 1300', 'M196 214C204 300 206 360 214 480C232 680 238 900 240 1300', 'M96 300C140 330 190 326 230 300', 'M84 340C130 372 190 366 236 330', 'M118 70C136 80 166 80 184 68', 'M120 80C136 90 166 90 186 78']) g.stroke(new Path2D(d)); g.globalCompositeOperation = 'destination-in'; g.drawImage(s.justice.shape, 0, 0, 480, 1300); }, 1.5);
  return s;
}

/* The end of the night: violet above, gold where the sun comes up, and its rays through the haze. */
const SKY = `vec4 pixel(vec2 p){ float q=clamp(p.y/1000.,0.,1.); vec2 d=p-sun; float far=length(d); vec3 c=mix(vec3(.400,.265,.480),vec3(.900,.520,.450),smoothstep(0.,.42,q)); c=mix(c,vec3(1.,.780,.440),smoothstep(.22,.72,q)*.92);
  float w=fb(vec2(p.x*.0016+t*.008,p.y*.0085)), lit=exp(-far/620.); c=mix(c,mix(vec3(.62,.36,.48),vec3(1.,.86,.60),lit*1.3),smoothstep(.48,.70,w)*.70);
  float a=atan(d.y,d.x), ray=n(vec2(a*13.,t*.10))*.6+n(vec2(a*31.,-t*.07))*.4; c+=vec3(1.,.62,.28)*smoothstep(.45,.95,ray)*exp(-far/760.)*.42; c+=vec3(1.,.70,.36)*exp(-far/210.)*.85; c=mix(c,vec3(1.,.95,.80),smoothstep(64.,58.,far)); return vec4(c,1.); }`;
const HAZE_OVER = `vec4 pixel(vec2 p){ vec2 d=p-sun; float far=length(d), a=atan(d.y,d.x), ray=smoothstep(.42,.9,n(vec2(a*11.,t*.10))*.6+n(vec2(a*27.,-t*.07))*.4); vec3 c=vec3(1.,.64,.30)*(ray*smoothstep(40.,260.,far)*exp(-far/560.)*.34+exp(-far/230.)*.22)+vec3(1.,.86,.58)*(exp(-far/46.)*1.3+exp(-abs(d.y)/5.)*exp(-abs(d.x)/150.)*.5); float low=smoothstep(1180.,1400.,p.y)*smoothstep(1760.,1440.,p.y)*smoothstep(.36,.72,fb(vec2(p.x*.003-t*.03,p.y*.007)))*.30; return vec4(c+vec3(.55,.42,.66)*low,low); }`;

export function draw(k, t, s, t0) {
  const u = t - t0, rise = u * 4, far = k.layer('a3far'), g = k.layer('a3'), near = k.layer('a3near'), type = k.layer('a3type'), sun = [SUN[0] - u * 1.5, SUN[1] + 8 - u * 4];
  far.drawImage(s.city, -90 - rise * .2, -250 + rise * .3, 1240, 1500); g.drawImage(s.house, -80, 0, 1240, 1920);
  for (const [x, y, z] of [[96, TOP - 30, .92], [988, TOP - 30, .92]]) g.drawImage(s.lamp, x - 80 * z, y - 358 * z, 160 * z, 360 * z);
  const z = .56; g.drawImage(s.him, 545 - 110 * z, TOP + 4 - 322 * z, 240 * z, 340 * z);
  const b = .86, floor = s.y[s.all - 1] + 14; g.save(); g.fillStyle = 'rgba(10,5,22,.55)'; g.filter = k.blur(4); g.beginPath(); g.ellipse(426, floor, 66, 8, 0, 0, 7); g.fill(); g.restore(); g.drawImage(s.tec, 462 - 90 * b, floor - 308 * b, 180 * b, 330 * b);
  near.save(); near.translate(-62 - rise * .8, 806 + rise * .3); near.drawImage(s.justice, 0, 0, 480, 1300); near.drawImage(s.folds, 0, 0, 480, 1300); near.restore();

  const write = { font: 'number', align: 'center' }, w = k.stat('nyg_team_wins'), l = k.stat('nyg_team_losses'), d = k.stat('nyg_team_ties');
  type.save(); type.shadowColor = 'rgba(34,12,56,.85)'; type.shadowBlur = 26 * k.scale; k.text(type, 'GIANTS', 510, 224, { ...write, size: 96, color: BONE, track: .06, edge: '#3a1f52', edgeWidth: 6 }); k.text(type, k.say('{}-{}-{}', w, l, d), 510, 420, { ...write, size: 246, color: k.ramp(type, 0, -170, 0, 0, [[0, '#fffbe9'], [1, '#ffd58a']]), edge: '#3a1f52', edgeWidth: 8 }); type.restore();
  k.text(type, 'TOP OF THE NFC EAST', 540, 628, { ...write, size: 56, color: '#2c1545', fit: 700, track: .03 });
  const side = (a, b) => (s.y[a] + s.y[b]) / 2 + 15, tag = { font: 'number', size: 44, align: 'right' };
  k.text(type, k.say('{} WINS', w), 936, side(0, s.win) + 8, { ...tag, color: '#2c1040', size: 64 }); k.text(type, k.say('{} TIE', d), 936, side(s.win, s.win + s.tie) - 1, { ...tag, color: '#2c1040', size: 40 }); k.text(type, k.say('{} LOSSES', l), 936, side(s.win + s.tie, s.all) + 8, { ...tag, color: '#f1e6ff', size: 64 });
  return [k.pass(SKY, { sun }, { to: 'a3sky' }), 'a3far', 'a3', k.pass(HAZE_OVER, { sun }, { to: 'a3haze', size: .5 }), 'a3type', 'a3near'];
}
