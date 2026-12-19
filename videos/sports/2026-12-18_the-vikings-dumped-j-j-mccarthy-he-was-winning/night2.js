/* The second hour: a police line-up, the presses that print what they said about him, an x-ray, and the driveway where he did it. */
import { BONE, DUST, FLAKES, GOLD, INK, at, beam, blocks, box, cold, detective, detectiveSeams, foot, gear, glow, him, io, lamp, limb, line, lit, oval, pendant, person, pine, poly, put, range, seat, shade, sheet, soft, stand, suit } from './brush.js';

/* ============ 5. The line-up: three quarterbacks under three lamps, and he is the third ============ */
export const lineup = {
  prepare(k) {
    const s = {};
    s.wall = sheet(k, (g) => {
      const r = k.rng(31); g.fillStyle = k.ramp(g, 0, 0, 0, 1180, [[0, '#8f7a7c'], [.35, '#d9c6a6'], [.7, '#f3e6c8'], [1, '#c9b08e']]); g.fillRect(-100, -60, 1280, 1260);
      for (let i = 0, y = 402; y < 1170; y += 64, i++) { g.fillStyle = i % 2 ? 'rgba(70,44,90,.32)' : 'rgba(52,30,78,.75)'; g.fillRect(-100, y, 1280, i % 2 ? 4 : 9); }
      for (const x of [-60, 372, 660, 1110]) { g.fillStyle = 'rgba(52,30,78,.14)'; g.fillRect(x, 340, 6, 860); } for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(90,60,70,${r() * .07})`; oval(g, g.fillStyle, r() * 1200 - 60, r() * 1200, 20 + r() * 120, 6 + r() * 40); }
      g.fillStyle = k.ramp(g, 0, 1186, 0, 1420, [[0, '#fff0cc'], [.03, '#8a6a6a'], [.1, '#4a3550'], [1, '#1c1230']]); g.fillRect(-100, 1186, 1280, 900); g.fillStyle = 'rgba(20,10,30,.5)'; g.fillRect(-100, 1260, 1280, 8);
      k.stipple(g, r, 240000, (x, y) => [.22, '#5a4062', .25]);
    });
    const look = { body: '#150c22', dim: '#6a4a56', edge: '#fff6dc', to: [0, -5] }; s.man = person(k, suit, 1.96, look); s.him = person(k, him, 1.78, look);
    s.plate = k.canvas(250, 92, (g) => { box(g, '#0b0812', 0, 0, 250, 92, 6); box(g, '#241537', 5, 5, 240, 82, 4); g.strokeStyle = 'rgba(246,234,210,.7)'; g.lineWidth = 2.5; g.strokeRect(11, 11, 228, 70); }, 2);
    s.room = sheet(k, (g) => { g.fillStyle = '#07040d'; g.fillRect(-100, 1330, 1280, 700); g.fillRect(-100, -60, 1280, 130); g.fillRect(-100, -60, 140, 2040); g.fillRect(1040, -60, 140, 2040); g.fillStyle = '#c98a3c'; g.fillRect(40, 1326, 1000, 4); g.fillStyle = 'rgba(246,234,210,.5)'; g.fillRect(40, 70, 1000, 2); });
    s.tec = lit(k, 820, 1120, (g) => { g.translate(410, 160); detective(g); }, { body: '#07040d', edge: '#f3e0b8', dim: '#3a2744', to: [5, -6], soft: 3, size: 1.5 });
    s.seams = k.canvas(820, 1120, (g) => { g.translate(410, 160); detectiveSeams(g); g.globalCompositeOperation = 'destination-in'; g.drawImage(s.tec.shape, -410, -160, 820, 1120); }, 1.5);
    return s;
  },
  draw(c, s) {
    const { k, t, u, cue } = c, g = c.L('g'), type = c.L('type'), near = c.L('near'), alone = lamp(t, cue.third - .04); c.cam.z = 1 + .05 * k.ease(u, 0, 3.4); c.cam.cx = 700; c.cam.cy = 900;
    const men = [[196, s.man, 'MURRAY'], [510, s.man, 'WENTZ'], [824, s.him, 'McCARTHY']], HAND = [900, 900, 926];
    c.view(g, .85, (g) => { put(g, s.wall); for (const [x] of men) { poly(g, '#150c22', x - 46, 330, x + 46, 330, x + 60, 352, x - 60, 352); glow(k, g, x, 356, 250, '#fff0c0', .55 * (x > 700 ? 1 : 1 - .8 * alone)); } });
    men.forEach(([x], i) => c.view(type, .85, (g) => c.text(g, k.rank(i + 1), x, 530, { size: 170, color: i === 2 ? k.blend('#8d1f2b', '#c22f36', alone) : '#4a3360', opacity: i === 2 ? 1 : .85 - .5 * alone })));
    const front = c.L('front'); c.view(front, 1, (g) => men.forEach(([x, art], i) => { shade(g, x, 1196, 110, 14, .6, 9); g.save(); g.globalAlpha = .32; g.filter = k.blur(6); stand(g, art, x + 34, 1192, 1); g.restore(); stand(g, art, x, 1196, 1 + .004 * Math.sin(t * 2 + i * 2)); const y = HAND[i]; for (const m of [-1, 1]) oval(g, '#150c22', x + m * 118, y + 20, 15, 19); g.drawImage(s.plate, x - 125, y - 40, 250, 92); }));
    const names = c.L('names'); c.view(names, 1, (g) => men.forEach(([x, , name], i) => c.text(g, name, x, HAND[i] + 20, { size: 43, fit: 206, color: BONE, track: .02 })));
    /* on the word, the other two lose their light */
    if (alone > 0) { const d = c.L('dark'); c.view(d, 1, (g) => { g.fillStyle = k.ramp(g, 560, 0, 720, 0, [[0, `rgba(16,8,28,${.72 * alone})`], [1, 'rgba(16,8,28,0)']]); g.fillRect(-100, 60, 1280, 1290); beam(k, g, 824, 340, 50, 824, 1200, 190, '#fff0c0', .34 * alone, .12 * alone, 10); }); }
    const head = c.L('head'); c.ink(head, k.say('{}RD STRING', k.stat('min_depth_2026')), 510, 272, { size: 132, color: BONE, opacity: alone });
    c.view(near, 1.15, (g) => put(g, s.room)); c.view(near, 1.5, (g) => { for (const [x, y, z] of [[214, 1330, .62], [660, 1430, .54]]) { const dy = 3 * Math.sin(t * 1.2 + x); g.drawImage(s.tec, x - 410 * z, y - 160 * z + dy, 820 * z, 1120 * z); g.drawImage(s.seams, x - 410 * z, y - 160 * z + dy, 820 * z, 1120 * z); } });
    return { layers: ['g', 'type', 'front', 'names', ...(alone > 0 ? ['dark'] : []), 'near', 'head'], vignette: .4, glow: .26 };
  },
};

/* ============ 6. The presses. The paper runs between two cylinders, and stops on the page about him ============ */
const PAGE = 1060, RUN = 2500, TOP = 330;
const HEAT = `${DUST}
vec4 pixel(vec2 p){ float w=fb(vec2(p.x*.004,p.y*.003+t*.22)); float low=smoothstep(700.,1800.,p.y); vec3 c=vec3(1.,.56,.24)*(.05+.20*smoothstep(.45,.75,w)*low)+vec3(1.,.8,.5)*dust(p)*.35; return vec4(c,.10*low); }`;
export const presses = {
  prepare(k) {
    const s = {}, r = k.rng(41);
    s.back = sheet(k, (g) => {
      g.fillStyle = k.ramp(g, 0, 0, 0, 1900, [[0, '#1a0e1e'], [.45, '#5a2a1e'], [.8, '#8a4420'], [1, '#2a1218']]); g.fillRect(-100, -60, 1280, 2040);
      for (const [x, w] of [[-60, 150], [250, 90], [760, 90], [980, 170]]) { poly(g, 'rgba(255,196,110,.16)', x, -60, x + w, -60, x + w - 90, 900, x - 190, 900); }
      for (const y of [120, 520, 980]) { g.fillStyle = '#1c0d16'; g.fillRect(-100, y, 1280, 26); g.fillStyle = 'rgba(255,180,90,.4)'; g.fillRect(-100, y, 1280, 3); for (let x = -90; x < 1180; x += 46) line(g, '#1c0d16', 4, x, y, x, y - 54); line(g, '#1c0d16', 5, -100, y - 54, 1180, y - 54); }
      for (const [x, y, z] of [[60, 120, .30], [1000, 520, .34], [86, 980, .40]]) { g.save(); g.translate(x, y); g.scale(z, z); g.fillStyle = '#12070f'; g.strokeStyle = '#12070f'; suit(g); g.restore(); }
      for (const x of [-30, 1060]) { g.fillStyle = k.ramp(g, x - 40, 0, x + 40, 0, [[0, '#2a1218'], [.4, '#a85a2a'], [1, '#1c0d16']]); g.fillRect(x - 34, -60, 68, 2040); } k.stipple(g, r, 160000, () => [.3, '#12070f', .35]);
    }, 1);
    s.page = k.canvas(700, PAGE, (g) => {
      g.fillStyle = '#decba2'; g.fillRect(0, 0, 700, PAGE); g.fillStyle = '#2a1836'; g.fillRect(36, 54, 628, 46); g.fillRect(36, 116, 628, 4); g.fillRect(36, 126, 628, 2); for (let y = 150; y < 320; y += 44) g.fillRect(60 + r() * 40, y, 500 + r() * 80, 30); const c = [36, 198, 360, 522]; for (const x of c) for (let y = 350; y < 1010; y += 13) { if (x > 150 && x < 500 && y > 420 && y < 720) continue; g.fillStyle = 'rgba(42,24,54,.5)'; g.fillRect(x, y, y % 91 < 13 ? 70 : 142, 5); } g.fillStyle = '#8a7390'; g.fillRect(198, 420, 304, 300); k.stipple(g, r, 50000, () => [.3, '#b98f4e', .2]); }, 1);
    s.front = k.canvas(700, PAGE, (g) => {
      g.fillStyle = k.ramp(g, 0, 0, 700, 0, [[0, '#e9d9b6'], [1, '#cfb98e']]); g.fillRect(0, 0, 700, PAGE); g.fillStyle = '#2a1836'; g.fillRect(36, 40, 628, 6); g.fillRect(36, 52, 628, 2); for (const x of [36, 526]) { g.fillRect(x, 64, 138, 4); g.fillRect(x, 74, 90, 4); } g.fillRect(36, 92, 628, 2);
      g.save(); g.beginPath(); g.rect(36, 560, 412, 296); g.clip(); g.fillStyle = k.ramp(g, 0, 560, 0, 856, [[0, '#a68da4'], [.7, '#dcc49e'], [1, '#8a7390']]); g.fillRect(36, 560, 412, 296); for (let y = 566; y < 856; y += 7) for (let x = 36; x < 450; x += 7) { const d = Math.hypot(x - 240, y - 700) / 260; oval(g, 'rgba(60,34,80,.55)', x + (y % 14 ? 3.5 : 0), y, Math.min(3.2, .6 + d * 2.1), Math.min(3.2, .6 + d * 2.1)); } g.translate(242, 1066); g.scale(1.52, 1.52); g.fillStyle = g.strokeStyle = '#2a1836'; him(g); g.restore();
      for (const x of [472, 572]) for (let y = 562; y < 852; y += 13) { g.fillStyle = 'rgba(42,24,54,.5)'; g.fillRect(x, y, y % 78 < 13 ? 50 : 88, 5); } k.stipple(g, r, 70000, () => [.3, '#b98f4e', .2]); }, 1.6);
    s.cylinder = k.canvas(960, 210, (g) => { g.fillStyle = k.ramp(g, 0, 0, 0, 210, [[0, '#12070f'], [.14, '#6a3420'], [.32, '#ffe0a4'], [.42, '#d08a44'], [.75, '#4a2018'], [1, '#12070f']]); g.beginPath(); g.roundRect(40, 5, 880, 200, 20); g.fill(); for (const x of [0, 900]) { g.fillStyle = k.ramp(g, 0, 40, 0, 170, [[0, '#1c0d16'], [.4, '#b9742a'], [1, '#1c0d16']]); g.fillRect(x, 60, 60, 90); } k.stipple(g, r, 40000, () => [.25, '#12070f', .3]); }, 1.25);
    const iron = { body: '#1a0c16', dim: '#7a3a1e', edge: '#ffc767', to: [-5, -5], soft: 3, size: 1.25 }; s.gears = [[190, 22, 6], [128, 16, 5], [92, 12, 4]].map(([a, n, m]) => { const c = lit(k, a * 2 + 20, a * 2 + 20, (g) => { g.translate(a + 10, a + 10); gear(g, a, n, m); }, iron); c.r = a; return c; });
    s.sides = sheet(k, (g) => { for (const m of [0, 1]) { g.save(); if (m) { g.translate(1080, 0); g.scale(-1, 1); } g.fillStyle = k.ramp(g, -100, 0, 150, 0, [[0, '#0b0610'], [.8, '#2a1218'], [.97, '#4a2018'], [1, '#e0a24a']]); g.beginPath(); g.moveTo(-100, 150); g.lineTo(84, 150); g.lineTo(150, 230); g.lineTo(150, 1500); g.lineTo(-100, 1500); g.fill(); for (let y = 260; y < 1480; y += 74) { oval(g, '#0b0610', 126, y + 2, 9, 9); oval(g, '#d08a44', 125, y, 7, 7); } g.restore(); } g.fillStyle = k.ramp(g, 0, 1480, 0, 1900, [[0, '#4a2018'], [.1, '#1a0c16'], [1, '#0b0610']]); g.fillRect(-100, 1480, 1280, 560); k.stipple(g, r, 90000, () => [.3, '#0b0610', .35]); }, 1.25);
    s.tec = lit(k, 820, 1120, (g) => { g.translate(410, 160); detective(g); }, { body: '#0a0611', edge: '#ffc45c', dim: '#5a2a20', to: [6, -5], soft: 3.2, size: 1.25 });
    return s;
  },
  draw(c, s) {
    const { k, t, u, cue } = c, g = c.L('g'), type = c.L('type'), near = c.L('near'), stop = cue.how, D = .8, x = Math.min(1, Math.max(0, (t - stop) / D)), R = RUN * D / 4 * (1 - x) ** 4 + (t < stop ? RUN * (stop - t) : 0), v = t < stop ? 1 : (1 - x) ** 3; c.cam.z = k.mix(1, 1.07, k.ease(t, stop, c.end)); c.cam.cy = 800;
    const spin = -R / 190;
    c.view(g, .4, (g) => put(g, s.back));
    /* thinner webs that run further back */
    c.view(g, .7, (g) => { for (const [x0, x1, w] of [[-40, 250, 80], [1120, 830, 80]]) { poly(g, k.ramp(g, x0, 0, x1, 0, [[0, '#8a5a3a'], [1, '#e9d3a8']]), x0, -60, x0 + w, -60, x1 + w, 1500, x1, 1500); for (let i = 0; i < 34; i++) { const q = ((i / 34 + t * .9 * v + spin * .01) % 1 + 1) % 1, X = k.mix(x0, x1, q), Y = -60 + 1560 * q; g.fillStyle = 'rgba(50,24,40,.4)'; g.fillRect(X + 10, Y, w - 22, 9); } } });
    /* the paper */
    c.view(g, 1, (g) => {
      g.save(); g.beginPath(); g.rect(190, 250, 700, 1150); g.clip(); if (v > .12) g.filter = k.blur(5 * v); const base = TOP - R; for (let n = Math.floor((250 - base) / PAGE) - 0; n * PAGE + base < 1420; n++) { const y = base + n * PAGE; if (y + PAGE > 240) g.drawImage(n === 0 ? s.front : s.page, 190, y, 700, PAGE); } g.restore();
      g.fillStyle = k.ramp(g, 0, 250, 0, 1400, [[0, 'rgba(40,14,20,.75)'], [.14, 'rgba(40,14,20,0)'], [.82, 'rgba(40,14,20,0)'], [1, 'rgba(40,14,20,.8)']]); g.fillRect(190, 250, 700, 1150);
      for (const y of [196, 1290]) { shade(g, 540, y + 190, 400, 16, .6, 14); g.drawImage(s.cylinder, 60, y, 960, 210); for (let i = 0; i < 7; i++) { const a = (spin * 1 + i / 7 * 2 * Math.PI) % (2 * Math.PI), z = Math.cos(a); if (z > 0) line(g, `rgba(40,14,20,${.5 * z})`, 3, 110, y + 105 + Math.sin(a) * 96, 970, y + 105 + Math.sin(a) * 96); } }
      put(g, s.sides);
      for (const [i, X, Y, d, m] of [[0, 22, 560, 0, 1], [1, 40, 864, .2, -190 / 128], [2, 92, 1070, 0, 190 / 92], [0, 1062, 1000, .1, -1], [1, 1052, 694, 0, 190 / 128], [2, 1000, 470, 0, -190 / 92]]) { const q = s.gears[i]; g.save(); g.translate(X, Y); g.rotate((spin * .35 + t * .06) * m + d); g.drawImage(q, -q.w / 2, -q.h / 2, q.w, q.h); g.restore(); }
    });
    if (x >= 1 || t > stop + .55) c.view(type, 1, (g) => {
      const y = TOP - R, ink = { color: '#2a1836' }, a = lamp(t, stop + .56); c.text(g, 'THE VIKINGS WERE', 540, y + 186, { ...ink, size: 52, opacity: a, track: .04 }); c.text(g, 'SURPRISED', 540, y + 330, { ...ink, size: k.fill('SURPRISED', 628), opacity: a });
      const b = k.sat((t - cue.immature) / .5); if (b > 0) { g.fillStyle = 'rgba(255,185,56,.85)'; g.fillRect(226, y + 462, 628 * k.out(t, cue.immature, .5), 66); } c.text(g, 'BY HOW', 540, y + 420, { ...ink, size: 72, opacity: lamp(t, cue.immature - .46) }); c.text(g, 'IMMATURE HE WAS', 540, y + 520, { ...ink, size: k.fill('IMMATURE HE WAS', 610), opacity: lamp(t, cue.immature - .1) });
      c.text(g, 'MULTIPLE SOURCES, VIA ESPN', 540, y + 908, { ...ink, size: 44, opacity: a, track: .02 });
    });
    c.view(near, 1.6, (g) => { const z = .52; g.drawImage(s.tec, 120 - 410 * z, 1430 - 160 * z + 3 * Math.sin(t * 1.1), 820 * z, 1120 * z); });
    return { layers: ['g', 'type', c.P('heat', HEAT, {}, .5), 'near'], vignette: .46, glow: .14 };
  },
};

/* ============ 7. The x-ray room: his knee on the light box, and snow outside ============ */
const BOX = [92, 372, 560, 800];
const COLD = `${FLAKES}
${DUST}
vec4 pixel(vec2 p){ vec2 d=(p-vec2(372.,772.))/vec2(620.,700.); float l=exp(-dot(d,d))*on; vec3 c=vec3(.62,.58,.95)*l*.20+vec3(.8,.78,1.)*dust(p)*l*.4; return vec4(c,0.); }`;
const OUT = `${FLAKES}
vec4 pixel(vec2 p){ float q=clamp((p.y-380.)/480.,0.,1.); vec3 c=mix(vec3(.14,.11,.27),vec3(.46,.36,.62),q); c=mix(c,vec3(.80,.74,.92),smoothstep(.80,.86,q+.03*sin(p.x*.02))); float s=snowing(p*1.25); c=mix(c,vec3(.95,.90,1.),s*.8); return vec4(c,1.); }`;
export const xray = {
  prepare(k) {
    const s = {}, r = k.rng(51), [X, Y, W, H] = BOX, hole = [716, 396, 230, 440];
    s.wall = sheet(k, (g) => {
      g.fillStyle = k.ramp(g, 0, 0, 0, 1300, [[0, '#120c22'], [.6, '#2a2048'], [1, '#1c1434']]); g.fillRect(-100, -60, 1280, 1420); for (let y = 900; y < 1300; y += 58) for (let x = -100; x < 1180; x += 58) { g.fillStyle = k.blend('#4a3f74', '#35295a', r()); g.fillRect(x + 1.5, y + 1.5, 55, 55); } g.fillStyle = '#a796c6'; g.fillRect(-100, 892, 1280, 8);
      g.fillStyle = k.ramp(g, 0, 1300, 0, 1980, [[0, '#4a3a6c'], [.06, '#241a40'], [1, '#0b0812']]); g.fillRect(-100, 1300, 1280, 700); for (let i = -8; i < 9; i++) line(g, 'rgba(11,8,18,.5)', 3, 540 + i * 150, 1300, 540 + i * 360, 1980);
      for (let i = 0; i < 4; i++) { g.fillStyle = 'rgba(200,186,240,.35)'; foot(g, 800 - i * 62, 1352 + i * 92 + (i % 2) * 26, .62 + i * .14, .5, i % 2 === 0, .5); }
      /* the opening, with its frame and the frost on the glass */
      const [x, y, w, h] = hole; box(g, '#d9cdea', x - 26, y - 26, w + 52, h + 52, 4); box(g, '#5a4885', x - 22, y - 22, w + 44, h + 46, 3); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; g.fillRect(x, y, w, h); g.globalCompositeOperation = 'source-over'; g.fillStyle = '#5a4885'; g.fillRect(x + w / 2 - 6, y, 12, h); g.fillRect(x, y + h * .42, w, 12); box(g, '#f0e8fa', x - 40, y + h + 22, w + 80, 22, 4); for (let i = 0; i < 240; i++) { const a = r() * 4 | 0, q = r() ** 2 * 70, e = r(); const px = a < 2 ? x + e * w : a === 2 ? x + q : x + w - q, py = a === 0 ? y + q : a === 1 ? y + h - q : y + e * h; line(g, `rgba(236,230,252,${.15 + r() * .4})`, 1.6, px, py, px + (r() - .5) * 34, py + (r() - .5) * 34); }
      k.stipple(g, r, 170000, () => [.26, '#0b0812', .35]);
    });
    s.lamp = k.canvas(W + 60, H + 60, (g) => { g.translate(30, 30); box(g, '#0b0812', -22, -22, W + 44, H + 44, 10); g.fillStyle = k.ramp(g, 0, 0, W, 0, [[0, '#9a8ab8'], [1, '#5a4885']]); g.fillRect(-16, -16, W + 32, H + 32); g.fillStyle = '#2a2048'; g.fillRect(0, 0, W, H); }, 1.5);
    /* the film itself: thigh bone, kneecap, shin, and the tear */
    s.film = k.canvas(W, H, (g) => {
      const q = g.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, 520); q.addColorStop(0, '#e9e4ff'); q.addColorStop(.7, '#b9aee6'); q.addColorStop(1, '#8674ba'); g.fillStyle = q; g.fillRect(0, 0, W, H); box(g, '#1a1534', 34, 30, W - 68, H - 130, 8);
      const bone = (d, a = 1) => { soft(g, 10, (g) => { g.fillStyle = `rgba(150,140,220,${.5 * a})`; g.fill(new Path2D(d)); }); soft(g, 2.2, (g) => { g.fillStyle = k.ramp(g, 120, 0, 440, 0, [[0, '#e6e0ff'], [.3, '#9d92d6'], [.6, '#b9b0ea'], [1, '#f4f0ff']]); g.globalAlpha = a; g.fill(new Path2D(d)); }); };
      soft(g, 22, (g) => { g.fillStyle = 'rgba(96,86,160,.75)'; g.fill(new Path2D('M130 30C120 200 110 300 96 372C92 440 130 560 150 670L430 670C440 560 470 440 462 372C450 300 432 200 426 30Z')); });
      bone('M226 30C228 150 226 220 190 292C168 330 170 366 206 374C240 380 262 360 280 356C298 360 322 380 356 374C392 366 394 330 372 292C338 220 336 150 338 30Z'); bone('M196 404C240 396 322 396 366 404C384 420 362 452 344 480C330 540 328 600 326 670L238 670C238 600 234 540 220 480C198 452 178 420 196 404Z'); bone('M394 440C410 436 418 452 412 474C404 540 402 600 400 670L374 670C374 600 376 520 382 474C380 456 384 444 394 440Z', .8); bone('M280 236C318 236 330 268 322 298C312 326 248 326 238 298C230 268 242 236 280 236Z', .7);
      for (const m of [-1, 1]) { g.fillStyle = 'rgba(240,236,255,.8)'; g.beginPath(); g.ellipse(280 + m * 52, 388, 44, 7, m * .06, 0, 7); g.fill(); } g.fillStyle = 'rgba(26,21,52,.9)'; for (const x of [70, W - 130]) g.fillRect(x, H - 76, 60, 8);
      g.strokeStyle = 'rgba(11,8,18,.12)'; g.lineWidth = 1; for (let y = 0; y < H; y += 4) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); } k.stipple(g, r, 90000, () => [.25, '#0b0812', .22]); }, 2);
    s.crutch = lit(k, 420, 1000, (g) => { for (const [a, b] of [[0, 0], [86, -30]]) { limb(g, 15, 160 + a, 40 + b * -.4, 120 + a + b, 560, 110 + a + b, 960); limb(g, 15, 250 + a * .9, 44, 150 + a + b, 560, 110 + a + b, 960); limb(g, 26, 152 + a, 40, 262 + a * .9, 46); limb(g, 17, 142 + a + b * .6, 330, 200 + a + b * .6, 334); } }, { body: '#120b20', dim: '#4a3f74', edge: '#d9d2ff', to: [-6, -2], size: 1.25 });
    s.tec = lit(k, 820, 1120, (g) => { g.translate(410, 160); detective(g); }, { body: '#0a0715', edge: '#cfc4ff', dim: '#4a3a7c', to: [-6, -5], soft: 3.4, size: 1.25 }); s.seams = k.canvas(820, 1120, (g) => { g.translate(410, 160); detectiveSeams(g); g.globalCompositeOperation = 'destination-in'; g.drawImage(s.tec.shape, -410, -160, 820, 1120); }, 1.25);
    return s;
  },
  draw(c, s) {
    const { k, t, u, cue } = c, g = c.L('g'), type = c.L('type'), near = c.L('near'), [X, Y, W, H] = BOX, on = lamp(t, cue.back), hum = on * (.96 + .04 * Math.sin(t * 23)); c.cam.z = 1 + .05 * k.ease(u, 0, 5); c.cam.cx = 420; c.cam.cy = 780;
    c.view(g, .9, (g) => { put(g, s.wall); if (on) glow(k, g, 372, 772, 720, '#8f80e0', .5 * hum); g.drawImage(s.lamp, X - 30, Y - 30, W + 60, H + 60); if (on) { g.globalAlpha = hum; g.drawImage(s.film, X, Y, W, H); g.globalAlpha = 1; } });
    const ring = k.out(t, cue.torn, .5); if (ring > 0) c.view(g, .9, (g) => { g.save(); g.shadowColor = 'rgba(255,150,40,.9)'; g.shadowBlur = 24 * k.scale; g.strokeStyle = GOLD; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.ellipse(X + 330, Y + 388, 92, 46, -.08, -1.2, -1.2 + ring * 6.5); g.stroke(); g.restore(); line(g, '#e2502e', 5, X + 306, Y + 380, X + 322, Y + 394, X + 336, Y + 382, X + 352, Y + 396); });
    const gone = k.ease(t, cue.back - .15, cue.back + .15); c.sign(type, 'FROSTBITE', 510, 246, { size: k.fill('FROSTBITE', 720), opacity: lamp(t, cue.frost - .1), color: k.ramp(type, 0, -150, 0, 10, [[0, '#ffffff'], [.6, '#d9d2ff'], [1, '#a594e6']]), edge: '#150d2a', tint: '#8f80e0' });
    c.ink(type, k.say('ROOKIE YEAR, {}', k.stat('draft_year')), 510, 318, { size: 56, color: GOLD, opacity: lamp(t, cue.rookie - .05) });
    c.view(type, .9, (g) => c.text(g, 'TORN MENISCUS', X + W / 2, Y + H - 34, { size: 58, color: '#241a40', opacity: ring > 0 ? 1 : 0, track: .02 }));
    c.view(near, 1.3, (g) => { g.drawImage(s.crutch, 700, 760, 420, 1000); }); c.view(near, 1.6, (g) => { const z = .60; g.drawImage(s.tec, 250 - 410 * z, 1430 - 160 * z + 3 * Math.sin(t * 1.1), 820 * z, 1120 * z); g.drawImage(s.seams, 250 - 410 * z, 1430 - 160 * z + 3 * Math.sin(t * 1.1), 820 * z, 1120 * z); });
    return { layers: [c.P('out', OUT), 'g', c.P('cold', COLD, { on }, .5), 'type', 'near'], vignette: .5, glow: .3 };
  },
};

/* ============ 8. The driveway. He walks out of the light of the porch, and every step stays in the snow ============ */
const WINTER = `vec4 pixel(vec2 p){ float q=clamp(p.y/900.,0.,1.); vec3 c=mix(vec3(.070,.055,.150),vec3(.30,.24,.50),q); vec2 m=p-moon; float d=length(m); c+=vec3(.62,.56,.86)*exp(-max(d-74.,0.)/90.)*.30; c=mix(c,vec3(.93,.90,1.)*(.86+.2*fb(p*.02)),smoothstep(75.,72.,d)); vec2 g=floor(p/6.); c+=step(.9975,h(g))*(1.-q)*.7*(.5+.5*sin(t*2.+h(g+3.)*40.)); float w=fb(vec2(p.x*.002+t*.02,p.y*.006)); c=mix(c,vec3(.20,.15,.36),smoothstep(.5,.75,w)*.6); return vec4(c,1.); }`;
const BLIZZARD = `${FLAKES}
vec4 pixel(vec2 p){ vec2 q=p; q.x+=p.y*wind*.5+t*wind*420.; float s=snowing(q)+wind*snowing(q*.7+vec2(90.,40.))*.9; vec2 d=(p-vec2(770.,770.))/vec2(330.,330.); float near=exp(-dot(d,d)); float a=min(1.,s*(.6+.4*near)); vec3 tint=mix(vec3(.80,.76,.96),vec3(1.,.86,.60),near); float fog=wind*.20*smoothstep(.3,.7,fb(vec2(p.x*.003+t*.8,p.y*.008))); return vec4(tint*a*.85+vec3(.6,.55,.8)*fog+vec3(1.,.6,.25)*near*.16,a*.8+fog); }`;
export const driveway = {
  prepare(k) {
    const s = {}, r = k.rng(61);
    s.far = sheet(k, (g) => { for (let x = -90; x < 1180; x += 40 + r() * 40) pine(g, r, x, 860 + r() * 20, 190 + r() * 190, k.blend('#2c2250', '#3f3470', r())); k.mist(g, 500, 980, '#7d69a3', .7); }, 1);
    s.house = sheet(k, (g) => {
      /* the house, and its one lamp */
      g.fillStyle = '#1c1434'; g.fillRect(590, 640, 420, 250); g.fillStyle = k.ramp(g, 600, 0, 1000, 0, [[0, '#2a2048'], [.45, '#8a5a4a'], [.6, '#8a5a4a'], [1, '#2a2048']]); g.fillRect(600, 650, 400, 240); for (let y = 660; y < 890; y += 15) { g.fillStyle = 'rgba(11,8,18,.28)'; g.fillRect(600, y, 400, 3); }
      poly(g, '#150e28', 560, 656, 690, 470, 930, 470, 1050, 656); poly(g, k.ramp(g, 0, 440, 0, 650, [[0, '#f3edff'], [1, '#9d8ec4']]), 552, 640, 686, 446, 936, 446, 1058, 640, 1040, 632, 1010, 644, 960, 626, 900, 642, 820, 628, 740, 644, 660, 628, 600, 644); g.fillStyle = '#2a1a30'; g.fillRect(900, 380, 54, 100); box(g, '#efe8fa', 892, 366, 70, 22, 8);
      poly(g, '#1c1030', 690, 690, 770, 618, 850, 690); poly(g, '#e9e0f6', 680, 694, 770, 606, 860, 694, 846, 692, 770, 626, 694, 692); g.fillStyle = k.ramp(g, 0, 694, 0, 890, [[0, '#ffe2a0'], [1, '#e08a34']]); g.fillRect(728, 700, 84, 190); g.fillStyle = '#7a3418'; g.fillRect(736, 708, 68, 182); g.fillStyle = '#ffd27a'; g.fillRect(748, 722, 44, 60); oval(g, '#ffe2a0', 794, 804, 4, 4); for (const x of [704, 824]) { g.fillStyle = '#d9cdea'; g.fillRect(x, 694, 12, 198); }
      for (const x of [622, 886]) { box(g, '#150e28', x, 716, 86, 96); box(g, x > 800 ? '#3b2b63' : '#ffcf72', x + 7, 723, 72, 82); g.fillStyle = '#150e28'; g.fillRect(x + 40, 723, 6, 82); g.fillRect(x + 7, 760, 72, 6); box(g, '#efe8fa', x - 6, 808, 98, 12, 5); }
      k.stipple(g, r, 50000, () => [.3, '#0b0812', .3]);
    }, 1.5);
    s.snow = sheet(k, (g) => {
      k.land(g, (x) => 872 + k.hill(x, 1, 10), -100, 1180, 1980, k.ramp(g, 0, 860, 0, 1980, [[0, '#a394c8'], [.12, '#7a68a8'], [.5, '#4a3a78'], [1, '#1c1434']]));
      for (let i = 0; i < 50; i++) { const y = 900 + r() ** 1.3 * 980, f = (y - 880) / 1000, x = r() * 1300 - 110, w = 70 + f * 330; g.fillStyle = r() < .55 ? `rgba(214,200,245,${.06 + r() * .12})` : `rgba(16,10,34,${.08 + r() * .12})`; g.beginPath(); g.moveTo(x - w, y); g.bezierCurveTo(x - w * .4, y - 12 - 30 * f, x + w * .3, y - 10 - 22 * f, x + w, y + 8); g.bezierCurveTo(x + w * .3, y + 12, x - w * .4, y + 14, x - w, y); g.fill(); }
      /* the driveway: cleared once, and snowed on again */
      g.fillStyle = k.ramp(g, 0, 888, 0, 1980, [[0, '#e8a25a'], [.12, '#9a6a78'], [.35, '#5f4c8a'], [1, '#2a1f4c']]); g.beginPath(); g.moveTo(726, 888); g.bezierCurveTo(690, 1010, 470, 1150, 60, 1990); g.lineTo(1010, 1990); g.bezierCurveTo(900, 1360, 850, 1080, 818, 888); g.fill();
      for (const d of ['M720 888C684 1010 460 1150 46 1990', 'M824 888C858 1080 910 1360 1024 1990']) { g.strokeStyle = 'rgba(240,232,255,.75)'; g.lineWidth = 10; g.stroke(new Path2D(d)); g.strokeStyle = 'rgba(16,10,34,.35)'; g.lineWidth = 22; g.save(); g.translate(d[1] === '7' ? 14 : -14, 6); g.stroke(new Path2D(d)); g.restore(); }
      soft(g, 16, (g) => { g.globalCompositeOperation = 'overlay'; const q = g.createRadialGradient(770, 900, 10, 770, 960, 430); q.addColorStop(0, 'rgba(255,200,110,1)'); q.addColorStop(1, 'rgba(255,150,60,0)'); g.fillStyle = q; g.fillRect(200, 868, 980, 620); });
      k.stipple(g, r, 200000, (x, y) => [.26, '#f0e8ff', .25]); k.stipple(g, r, 130000, (x, y) => [.1 + (y - 900) / 1700, '#150e28', .4]);
    });
    const look = { body: '#150c26', dim: '#6a4034', edge: '#ffd68c', to: [3, -6] }; s.walk = [-1, 1].map((m) => person(k, cold(m), 1.35, look));
    s.near = lit(k, 700, 1100, (g) => { g.translate(120, 1080); pine(g, r, 40, 40, 1080, '#ffffff'); }, { body: '#0a0715', dim: '#2a1f4c', edge: '#a796c6', to: [5, -5], size: 1 });
    s.mail = lit(k, 260, 620, (g) => { g.fillRect(118, 190, 24, 430); g.beginPath(); g.moveTo(30, 200); g.lineTo(30, 110); g.bezierCurveTo(30, 40, 130, 40, 130, 110); g.lineTo(230, 110); g.lineTo(230, 200); g.fill(); g.fillRect(30, 60, 200, 60); g.fillRect(196, 8, 10, 70); g.fillRect(170, 8, 36, 26); }, { body: '#0f0a1c', dim: '#3b2b63', edge: '#ffc767', to: [5, -4], size: 1.25 });
    return s;
  },
  draw(c, s) {
    const { k, t, u, cue } = c, g = c.L('g'), type = c.L('type'), near = c.L('near'), far = c.L('far'), from = cue.walked - .25, step = .36, wind = k.ease(t, cue.climate - .9, cue.climate + .2) * .55; c.cam.z = 1.05 - .05 * k.ease(u, 0, 5); c.cam.cx = 770; c.cam.cy = 760;
    c.view(far, .3, (g) => put(g, s.far)); c.view(g, .8, (g) => put(g, s.house));
    c.view(g, 1, (g) => {
      put(g, s.snow); glow(k, g, 770, 650, 260, '#ffb84a', .55 + .05 * Math.sin(t * 8)); oval(g, '#fff3cc', 770, 664, 13, 16);
      /* every step he has taken, the last one under his foot */
      const way = (n) => { const f = Math.min(1, n / 11), y = 905 + 345 * f ** 1.5, z = .36 + .74 * f ** 1.3; return [770 - 250 * f ** 1.15, y, z]; }, many = Math.min(11, Math.max(0, (t - from) / step)), n = Math.floor(many), f = many - n;
      for (let i = 0; i <= n + 0; i++) { const [x, y, z] = way(i), m = i % 2 ? 1 : -1, X = x + m * 17 * z * 1.35; g.fillStyle = 'rgba(255,226,170,.85)'; foot(g, X + 1.5 * z, y + 4 * z, .36 * z, Math.PI + .25, m > 0, .5); g.fillStyle = '#1a1030'; foot(g, X, y, .35 * z, Math.PI + .25, m > 0, .5); }
      const [x, y, z] = way(n + k.ease(f, .1, .9)), moving = many < 11 && many > 0, shiver = moving ? 0 : 2.2 * Math.sin(t * 34), bob = moving ? -9 * z * Math.sin(Math.PI * f) : 0; soft2(k, g, 5, (g) => { g.fillStyle = 'rgba(20,10,40,.62)'; g.beginPath(); g.moveTo(x - 24 * z, y); g.lineTo(x + 24 * z, y); g.lineTo(x - 60 * z, y + 190 * z); g.lineTo(x - 170 * z, y + 190 * z); g.fill(); });
      stand(g, s.walk[moving ? (n % 2 ? 0 : 1) : 1], x + shiver, y + bob + 4, z * (moving ? 1 : 1), moving ? Math.sin(many * Math.PI) * .03 : 0);
      for (let i = 0; i < 3; i++) { const q = ((t * .62 + i / 3) % 1), a = .34 * Math.sin(Math.PI * q) * k.sat(many); soft2(k, g, 5, (g) => oval(g, `rgba(236,230,252,${a})`, x - 34 * z - q * 60 * z, y - (352 + q * 50) * z, (10 + 26 * q) * z, (8 + 18 * q) * z)); }
    });
    c.ink(type, 'BAREFOOT', 510, 320, { size: k.fill('BAREFOOT', 800), opacity: lamp(t, cue.barefoot - .05), color: BONE }); c.ink(type, 'IN THE SNOW', 112, 408, { align: 'left', size: 80, color: '#cfc2e4', opacity: lamp(t, cue.barefoot + .42) });
    c.sign(type, 'TO “TOUGHEN UP”', 112, 490, { align: 'left', size: 62, opacity: lamp(t, cue.tough - .05), halo: 18, edgeWidth: 5 });
    c.view(near, 1.5, (g) => { g.drawImage(s.mail, 770, 1060, 260, 620); }); c.view(near, 2, (g) => { g.filter = k.blur(5); g.drawImage(s.near, -260 + 4 * Math.sin(t * 1.1), 560, 700 * 1.1, 1100 * 1.1); });
    return { layers: [c.P('sky', WINTER, { moon: [190, 640] }), 'far', 'g', 'near', c.P('snow', BLIZZARD, { wind }), 'type'], vignette: .46, glow: .4 };
  },
};
const soft2 = (k, g, px, paint) => { g.save(); g.filter = k.blur(px); paint(g); g.restore(); };
