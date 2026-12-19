/* The third hour: the stadium that turns out to have a roof, the meeting he was late for, a phone booth, and a bowling alley. */
import { BONE, DUST, FLAKES, GOLD, INK, ball, at, beam, blocks, box, detective, detectiveSeams, foot, glow, him, lamp, limb, line, lit, oval, pendant, person, poly, put, range, shade, sheet, soft, stand, viking } from './brush.js';
const lerp = (a, b, q) => [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q];

/* ============ 9. The stadium: snow on the glass, and dry grass under it ============ */
const ABOVE = `${FLAKES}
vec4 pixel(vec2 p){ float q=clamp(p.y/700.,0.,1.); vec3 c=mix(vec3(.10,.08,.21),vec3(.42,.34,.62),q); float w=fb(p*.004+vec2(t*.03,t*.02)); c=mix(c,vec3(.64,.56,.82),smoothstep(.5,.8,w)*.5); float s=snowing(p*1.1); c=mix(c,vec3(.95,.92,1.),s*.85); return vec4(c,1.); }`;
const WARM = `${DUST}
vec4 pixel(vec2 p){ vec2 d=(p-vec2(540.,980.))/vec2(760.,520.); float l=exp(-dot(d,d)); vec3 c=vec3(1.,.80,.42)*l*(.10+.10*fb(p*.004+vec2(t*.04,0.)))+vec3(1.,.9,.6)*dust(p)*l*.6; return vec4(c,0.); }`;
export const dome = {
  prepare(k) {
    const s = {}, r = k.rng(71), FAR = { l: [330, 716], top: [540, 622], r: [750, 716], base: 858 }, deep = (i, n) => 1 - (1 - i / n) ** 2.6;
    s.roof = sheet(k, (g) => {
      for (const m of [-1, 1]) { const ef = m < 0 ? FAR.l : FAR.r, en = [540 + m * 1240, 190], rf = FAR.top, rn = [540, -1000], P = (d, a) => lerp(lerp(rf, rn, d), lerp(ef, en, d), a), N = 9, M = 6;
        for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const d0 = deep(i, N), d1 = deep(i + 1, N), q = [P(d0, j / M), P(d1, j / M), P(d1, (j + 1) / M), P(d0, (j + 1) / M)].flat(); poly(g, r() < .3 ? `rgba(226,216,246,${.22 + r() * .4})` : `rgba(90,74,140,${.10 + r() * .16})`, ...q); }
        /* snow that lies on the glass, seen from under it */
        for (let i = 0; i < 46; i++) { const [x, y] = P(r() ** .8, r()); soft(g, 4, (g) => oval(g, `rgba(240,234,252,${.16 + r() * .3})`, x, y, 14 + r() * 60, 6 + r() * 20, m * .5)); }
        for (let j = 0; j <= M; j++) { const a = P(0, j / M), b = P(1, j / M); line(g, '#150d22', 4, ...a, ...lerp(a, b, .3)); line(g, '#150d22', 9, ...lerp(a, b, .25), ...b); }
        for (let i = 0; i <= N; i++) { const d = deep(i, N), a = P(d, 0), b = P(d, 1), w = 3 + d * 24; line(g, '#150d22', w, ...a, ...b); line(g, 'rgba(255,208,130,.55)', w * .16, a[0], a[1] + w * .4, b[0], b[1] + w * .4); if (i && i < N) { const e = deep(i + 1, N); for (let j = 0; j < M; j += 2) line(g, 'rgba(21,13,34,.9)', w * .45, ...P(d, j / M), ...P(e, (j + 1) / M), ...P(d, (j + 2) / M)); } } }
      line(g, '#0b0812', 22, 540, 622, 540, -60); k.stipple(g, r, 60000, () => [.25, '#0b0812', .25]);
    });
    s.bowl = sheet(k, (g) => {
      /* the far end */
      poly(g, k.ramp(g, 0, 640, 0, 860, [[0, '#3b2b63'], [1, '#7a4a50']]), ...FAR.l, ...FAR.top, ...FAR.r, 750, 860, 330, 860); for (let x = 350; x < 740; x += 26) box(g, 'rgba(255,208,130,.5)', x, 740, 14, 40);
      /* the stands, with people in them */
      for (const m of [-1, 1]) { const X = (x) => 540 + m * (x - 540), row = (q) => [[X(k.mix(750, 1780, 1)), k.mix(190, 1500, q)], [X(k.mix(750, 690, q)), k.mix(716, 858, q)]];
        poly(g, k.ramp(g, X(700), 0, X(1180), 0, [[0, '#7a4436'], [.4, '#4a2a50'], [1, '#1c1230']]), ...row(0)[0], ...row(0)[1], ...row(1)[1], ...row(1)[0]);
        for (let j = 0; j < 15; j++) { const [a, b] = row(j / 15); line(g, 'rgba(11,8,18,.45)', 2.5, ...a, ...b); } for (const q of [.34, .68]) { const [a, b] = row(q), [c, d] = row(q + .05); poly(g, '#150d22', ...a, ...b, ...d, ...c); line(g, '#ffcf72', 3, a[0], a[1], b[0], b[1]); }
        for (let i = 0; i < 5200; i++) { const q = r(), z = r() ** 2.1, [a, b] = row(q), [x, y] = lerp(b, a, z), w = 1.6 + z * 13; if (Math.abs((q % .34) - .01) < .035) continue; g.fillStyle = ['#ffb938', '#f6ead2', '#7d69a3', '#5a4885', '#c8701f', '#3b2b63'][r() * 6 | 0]; g.globalAlpha = .25 + r() * .55; g.beginPath(); g.arc(x, y, w * .5, 0, 7); g.fill(); } g.globalAlpha = 1;
        /* floodlights under the eaves */
        for (let i = 0; i < 11; i++) { const [x, y] = lerp([X(750), 712], [X(1780), 176], (i / 11) ** 2 + .02), z = .3 + (i / 11) ** 2 * 3; glow(k, g, x, y, 70 * z, '#ffe0a0', .9); box(g, '#fffbe8', x - 9 * z, y - 5 * z, 18 * z, 10 * z, 2); } }
      /* the grass */
      const edge = (y) => 150 + (y - 858) * .98; for (let i = 0, y = 858, h = 9; y < 1990; i++) { const z = y + h, W = edge(y), V = edge(z); poly(g, i % 2 ? '#2b6448' : '#387553', 540 - W, y, 540 + W, y, 540 + V, z, 540 - V, z); line(g, 'rgba(255,250,230,.9)', 1.4 + (y - 858) * .010, 540 - W, y, 540 + W, y); for (const q of [-.28, .28]) for (let j = 1; j < 5; j++) { const yy = y + h * j / 5, w = edge(yy); line(g, 'rgba(255,250,230,.75)', 1 + (yy - 858) * .006, 540 + q * w - w * .025, yy, 540 + q * w + w * .025, yy); } y = z; h *= 1.36; }
      for (const m of [-1, 1]) line(g, 'rgba(255,250,230,.95)', 9, 540 + m * 148, 858, 540 + m * edge(1980), 1980);
      g.save(); g.globalCompositeOperation = 'overlay'; const q = g.createRadialGradient(540, 1130, 20, 540, 1130, 620); q.addColorStop(0, 'rgba(255,222,150,.62)'); q.addColorStop(1, 'rgba(20,10,40,.75)'); g.fillStyle = q; g.fillRect(-100, 858, 1280, 1130); g.restore();
      k.stipple(g, r, 200000, (x, y) => [y > 858 ? .3 : .2, '#0b0812', .25]);
    }, 1.5);
    s.board = k.canvas(640, 200, (g) => { for (const x of [130, 510]) g.fillRect(x, 0, 6, 60); box(g, '#0b0812', 10, 44, 620, 146, 14); box(g, '#241537', 20, 54, 600, 126, 8); g.strokeStyle = '#ffcf72'; g.lineWidth = 3; g.strokeRect(30, 64, 580, 106); }, 2);
    s.him = person(k, him, 1.5, { body: '#150c1e', dim: '#7a4a34', edge: '#ffe6a6', to: [0, -7] });
    s.post = lit(k, 1080, 1920, (g) => { g.fillRect(96, -10, 30, 1370); g.fillRect(954, -10, 30, 1370); g.fillRect(96, 1330, 888, 34); g.fillRect(520, 1350, 42, 600); }, { body: '#c8801f', dim: '#e0a03a', edge: '#fff0b8', to: [-7, -5], soft: 3, size: 1 });
    return s;
  },
  draw(c, s) {
    const { k, t, u, cue } = c, g = c.L('g'), type = c.L('type'), near = c.L('near'); c.cam.z = 1 + .06 * k.ease(u, -.4, 3.8); c.cam.cy = 840;
    c.view(g, .8, (g) => { put(g, s.roof); put(g, s.bowl); }); c.view(g, 1, (g) => { for (const m of [-1, 1]) beam(k, g, 540 + m * 560, 420, 20, 540 + m * 60, 1240, 170, '#ffd9a0', .15, .02, 14); shade(g, 540, 1252, 120, 15, .55, 9); for (const m of [-1, 1]) soft2(k, g, 4, (g) => poly(g, 'rgba(10,30,24,.45)', 520, 1250, 560, 1250, 540 + m * 330, 1318, 540 + m * 250, 1318)); stand(g, s.him, 540, 1250 + Math.sin(t * 2) * 1.5); });
    const a = lamp(t, cue.bank - .12); c.view(g, .9, (g) => { g.save(); if (!a) g.globalAlpha = .85; g.drawImage(s.board, 220, 466, 640, 200); g.restore(); }); c.view(type, .9, (g) => c.sign(g, 'U.S. BANK STADIUM', 540, 604, { size: 56, opacity: a, halo: 16, edgeWidth: 3 }));
    c.sign(type, 'INDOORS', 510, 372, { size: k.fill('INDOORS', 800), opacity: lamp(t, cue.indoor - .05), halo: 40, edgeWidth: 8 });
    c.view(near, 1.7, (g) => { g.filter = k.blur(4); g.drawImage(s.post, 0, 0, 1080, 1920); });
    return { layers: [c.P('above', ABOVE), 'g', c.P('warm', WARM, {}, .5), 'type', 'near'], vignette: .38, glow: .32 };
  },
};
const soft2 = (k, g, px, paint) => { g.save(); g.filter = k.blur(px); paint(g); g.restore(); };

/* ============ 10. The meeting. Everybody is there, and the last chair is empty ============ */
export const meeting = {
  prepare(k) {
    const s = {}, r = k.rng(81);
    s.wall = sheet(k, (g) => {
      g.fillStyle = k.ramp(g, 0, 0, 1080, 1200, [[0, '#3a2a44'], [.5, '#8a6a5a'], [1, '#4a3040']]); g.fillRect(-100, -60, 1280, 1280);
      /* the morning through the blinds, in stripes across the wall */
      soft(g, 2.5, (g) => { for (let i = 0; i < 19; i++) { const y = 40 + i * 62; poly(g, k.ramp(g, -100, 0, 1180, 0, [[0, 'rgba(255,214,140,.15)'], [.45, 'rgba(255,220,150,.85)'], [1, 'rgba(255,200,120,.55)']]), -100, y + 180, 1180, y - 80, 1180, y - 48, -100, y + 212); } });
      g.fillStyle = 'rgba(58,36,60,.55)'; g.fillRect(-100, 1000, 1280, 220); g.fillStyle = '#2a1830'; g.fillRect(-100, 992, 1280, 12); g.fillStyle = '#ffd98a'; g.fillRect(-100, 990, 1280, 2.5);
      /* the door he comes in by */
      box(g, '#1c1024', 742, 606, 256, 620);
      g.fillStyle = k.ramp(g, 0, 1210, 0, 1980, [[0, '#8a5a3a'], [.1, '#4a2a34'], [1, '#150c1c']]); g.fillRect(-100, 1210, 1280, 800); for (let i = -9; i < 10; i++) line(g, 'rgba(14,7,18,.5)', 3, 540 + i * 110, 1210, 540 + i * 270, 1980);
      k.stipple(g, r, 220000, () => [.26, '#1c1024', .3]);
    });
    s.hall = k.canvas(220, 600, (g) => { g.fillStyle = k.ramp(g, 0, 0, 0, 600, [[0, '#ffe6a8'], [.6, '#f2a94a'], [1, '#b5662a']]); g.fillRect(0, 0, 220, 600); g.fillStyle = 'rgba(122,52,24,.3)'; for (let x = 20; x < 220; x += 50) g.fillRect(x, 0, 4, 600); k.stipple(g, r, 20000, () => [.2, '#7a3418', .25]); }, 1.5);
    s.door = k.canvas(220, 600, (g) => { g.fillStyle = k.ramp(g, 0, 0, 220, 0, [[0, '#5a3430'], [1, '#2a1826']]); g.fillRect(0, 0, 220, 600); box(g, '#ffd98a', 34, 40, 152, 200, 3); box(g, 'rgba(90,50,60,.65)', 40, 46, 140, 188); for (const y of [290, 440]) { g.strokeStyle = 'rgba(14,7,18,.7)'; g.lineWidth = 5; g.strokeRect(34, y, 152, 120); } oval(g, '#ffcf72', 196, 330, 9, 9); k.stipple(g, r, 20000, () => [.25, '#1c1024', .3]); }, 1.5);
    s.clock = k.canvas(500, 500, (g) => { g.translate(250, 250); soft(g, 14, (g) => oval(g, 'rgba(14,7,18,.7)', 12, 22, 226, 226)); oval(g, '#150c1c', 0, 0, 226, 226); oval(g, '#b9742a', 0, 0, 218, 218); oval(g, '#2a1420', 0, 0, 200, 200); const q = g.createRadialGradient(-50, -70, 20, 0, 0, 196); q.addColorStop(0, '#fffaec'); q.addColorStop(1, '#dcc49a'); oval(g, q, 0, 0, 194, 194); for (let i = 0; i < 60; i++) { g.save(); g.rotate(i * Math.PI / 30); g.fillStyle = '#2a1836'; g.fillRect(i % 5 ? -2 : -6, -182, i % 5 ? 4 : 12, i % 5 ? 12 : 38); g.restore(); } g.strokeStyle = 'rgba(255,240,200,.8)'; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 209, 3.4, 5.2); g.stroke(); k.stipple(g, r, 40000, () => [.2, '#7a4a3a', .2]); }, 1.5);
    const look = { body: '#150b1a', dim: '#5a3430', edge: '#ffd27a', to: [5, -5], soft: 2.8, size: 1.5 }; s.men = [0, 1].map((arm) => lit(k, 440, 760, (g) => { g.translate(220, 400); g.scale(1.55, 1.55); viking(g, arm); g.fillRect(-84, -70, 168, 22); g.fillRect(-84, -30, 168, 22); limb(g, 12, -80, -84, -88, 220); limb(g, 12, 80, -84, 88, 220); }, look));
    s.chair = lit(k, 440, 760, (g) => { g.translate(220, 400); g.scale(1.55, 1.55); g.lineWidth = 10; for (const y of [-104, -70, -36]) { g.beginPath(); g.roundRect(-76, y, 152, 20, 6); g.fill(); } limb(g, 12, -76, -110, -86, 220); limb(g, 12, 76, -110, 86, 220); g.fillRect(-80, 14, 160, 16); limb(g, 9, -82, 120, 82, 120); }, { ...look, body: '#4a2420', dim: '#a8642e', edge: '#fff0c4' });
    s.him = person(k, him, 1.5, { body: '#1c0f1e', dim: '#8a4a2a', edge: '#fff3d0', to: [-5, -5] });
    return s;
  },
  draw(c, s) {
    const { k, t, u, cue } = c, g = c.L('g'), type = c.L('type'), near = c.L('near'), open = k.out(t, cue.late - .12, .7); c.cam.z = 1 + .04 * k.ease(u, 0, 4); c.cam.cx = 700; c.cam.cy = 880; c.cam.x = 18 - 18 * k.out(u, -.3, 1.4);
    c.view(g, .9, (g) => {
      put(g, s.wall);
      /* the clock runs on while he sleeps in */
      const run = k.move(t, c.start + .1, cue.late - c.start + .2), hand = (a, l, w) => { g.save(); g.translate(306, 452); g.rotate(a); box(g, 'rgba(20,8,20,.25)', -w / 2 + 6, -l + 10, w, l + 26, w / 2); box(g, '#1c1024', -w / 2, -l, w, l + 26, w / 2); g.restore(); };
      g.drawImage(s.clock, 56, 202, 500, 500); const m = (-.5 + run * 2.35) * 2 * Math.PI + (t - c.start) * .04; hand(4.05 + m / 12, 104, 17); hand(m, 158, 11); g.save(); g.translate(306, 452); g.rotate(Math.floor(t * 2) * Math.PI / 30); box(g, '#c22f36', -2, -166, 4, 200); g.restore(); oval(g, '#c22f36', 306, 452, 12, 12);
      /* the door */
      g.drawImage(s.hall, 760, 622, 220, 600); if (open > 0) stand(g, s.him, 868 + 40 * (1 - open), 1214, 1.02); const w = 220 * (1 - .84 * open); g.drawImage(s.door, 760, 622 - 14 * open, w, 600 + 34 * open); if (open > .1) poly(g, '#150c1c', 760 + w, 622 - 14 * open, 760 + w + 9, 622 - 10 * open, 760 + w + 9, 1222 + 16 * open, 760 + w, 1222 + 20 * open);
    });
    if (open > 0) c.view(g, 1, (g) => { soft2(k, g, 12, (g) => { g.globalCompositeOperation = 'lighter'; poly(g, k.ramp(g, 0, 1216, 0, 1800, [[0, `rgba(255,200,100,${.62 * open})`], [1, 'rgba(255,170,80,0)']]), 790, 1216, 980, 1216, 1060, 1800, 420, 1800); }); });
    const R = { align: 'right', edge: '#3a1c38' }; c.ink(type, 'LATE', 956, 410, { ...R, edgeWidth: 9, size: 156, color: '#fff6e0', opacity: lamp(t, cue.late - .05) }); c.ink(type, 'TO A QB MEETING', 956, 486, { ...R, edgeWidth: 7, size: 54, fit: 380, color: '#ffcf5c', opacity: lamp(t, cue.meeting - .1) });
    c.view(near, 1.3, (g) => { [[120, 0], [400, 1], [680, -1], [960, 0]].forEach(([x, kind], i) => { const y = 1440 + 2 * Math.sin(t * 1.3 + i * 2); if (kind < 0) return g.drawImage(s.chair, x - 220, 1040, 440, 760); const look = open * (x < 680 ? .05 : -.04); at(g, x, y, 1, look + .015 * Math.sin(t * .9 + i), (g) => g.drawImage(s.men[kind], -220, -400, 440, 760), i === 3); }); });
    return { layers: ['g', c.P('warm', WARM, {}, .5), 'type', 'near'], vignette: .46, glow: .3 };
  },
};

/* ============ 11. The phone booth. He told them himself ============ */
const phoning = (g) => { const p = (d) => g.fill(new Path2D(d)); g.save(); g.translate(0, -258); g.rotate(.16); p('M0 -42C24 -42 30 -20 26 4C22 24 10 30 0 30C-12 30 -24 22 -26 0C-28 -24 -20 -42 0 -42Z'); g.restore(); g.fillRect(-9, -240, 19, 24); p('M-50 -216C-36 -228 -14 -226 -9 -236L10 -236C14 -226 36 -228 50 -216L42 -136L34 -112L-34 -112L-40 -136Z'); limb(g, 20, -46, -202, -66, -158, -32, -134); limb(g, 20, 46, -200, 74, -196, 40, -250); limb(g, 13, 24, -282, 40, -260, 30, -226); p('M-34 -118L-38 -22L-42 -2L-16 -2L-5 -98L5 -98L18 -2L44 -2L38 -22L34 -118Z'); oval(g, '#ffffff', -32, -3, 19, 6); oval(g, '#ffffff', 33, -3, 19, 6); };
const WET = `
float rain(vec2 p, float size, float fall, float seed){ vec2 q=vec2((p.x+p.y*.13)/size,p.y/(size*9.)-0.); q.y-=t*fall; vec2 g=floor(q); q.y+=h(vec2(g.x,seed))*3.; g=floor(q); vec2 f=fract(q); float on=step(.55,h(g+seed)); return on*smoothstep(.07,.0,abs(f.x-.5))*smoothstep(0.,.6,f.y)*smoothstep(1.,.7,f.y); }
vec4 pixel(vec2 p){ vec3 c=vec3(0.); if(p.y>hy){ float d=p.y-hy, w=(n(vec2(p.x*.03,d*.12-t*1.6))-.5)*(8.+d*.07)+(n(vec2(p.x*.11,d*.4+t*3.))-.5)*5.; vec4 m=at(g,vec2(p.x+w,hy-d*.92-abs(w)*1.2)); float wet=.35+.65*smoothstep(.34,.66,fb(vec2(p.x*.006,d*.016))); c+=m.rgb*wet*exp(-d/420.)*.85; float sp=n(vec2(p.x*.2,d*.6))*step(.985,h(floor(vec2(p.x/9.,d/5.))+floor(t*9.))); c+=vec3(.8,.75,1.)*sp*.5; }
  float r=rain(p,26.,3.2,1.)*.30+rain(p,54.,2.6,4.)*.42+rain(p,120.,2.1,8.)*.30; vec2 d=(p-vec2(728.,980.))/vec2(340.,470.); float l=exp(-dot(d,d)); c+=mix(vec3(.46,.42,.72),vec3(1.,.82,.5),l)*r*(.5+.9*l); c+=vec3(1.,.62,.25)*l*.16; c+=vec3(.30,.25,.46)*smoothstep(.45,.8,fb(vec2(p.x*.003-t*.04,p.y*.006)))*.22; return vec4(c,0.); }`;
export const booth = {
  prepare(k) {
    const s = {}, r = k.rng(91);
    s.street = sheet(k, (g) => {
      g.fillStyle = k.ramp(g, 0, 0, 0, 980, [[0, '#0d0a1a'], [.55, '#2a2050'], [1, '#6a4a78']]); g.fillRect(-100, -60, 1280, 1100); blocks(k, g, r, 60, 440, 985, 60, 210, '#2c2150', { on: .12, wide: [30, 50], tanks: .1 }); k.mist(g, 700, 1010, '#7a5a8a', .55);
      /* both sides of the street run away to the same point */
      const V = [236, 960]; for (const [m, x0, tone] of [[-1, -100, ['#191130', '#241a44', '#120c24']], [1, 1180, ['#1c1436', '#2c2150', '#150e2a']]]) { let z = 1; for (let i = 0; i < 8; i++) { const z1 = z * .70, X = (q) => V[0] + (x0 - V[0]) * q, high = [780, 900, 660, 840, 720, 900, 700, 800][i + (m > 0 ? 0 : 3) & 7], Y = (q, h) => V[1] - h * q * 1.1, B = (q) => V[1] + 400 * q; poly(g, tone[i % 3], X(z), Y(z, high), X(z1), Y(z1, high), X(z1), B(z1), X(z), B(z)); line(g, 'rgba(160,138,200,.35)', 3, X(z), Y(z, high), X(z1), Y(z1, high));
          for (let a = 0; a < 7; a++) for (let b = 1; b < 5; b++) { const q0 = k.mix(z, z1, b / 5 - .045), q1 = k.mix(z, z1, b / 5 + .045), h0 = high - 80 - a * 120; if (h0 < 40) continue; const on = r() < .09; poly(g, on ? k.alpha(GOLD, .65) : 'rgba(8,5,16,.5)', X(q0), Y(q0, h0), X(q1), Y(q1, h0), X(q1), Y(q1, h0 - 62), X(q0), Y(q0, h0 - 62)); } z = z1; } }
      g.fillStyle = k.ramp(g, 0, 960, 0, 1980, [[0, '#4a3866'], [.2, '#241a3e'], [1, '#0b0812']]); g.beginPath(); g.moveTo(V[0], V[1]); g.lineTo(1180, 1330); g.lineTo(1180, 1980); g.lineTo(-100, 1980); g.lineTo(-100, 1130); g.fill(); for (const x of [-60, 250, 700]) line(g, 'rgba(200,186,240,.13)', 5, V[0] + (x - V[0]) * .06, 985, x, 1980);
      for (const [z, m] of [[.08, 1], [.14, -1], [.24, 1], [.42, -1]]) { const x = V[0] + m * 620 * z, y = V[1] + 390 * z, h = 640 * z; line(g, '#0b0812', 14 * z, x, y, x, y - h); line(g, '#0b0812', 10 * z, x, y - h, x - m * 90 * z, y - h - 20 * z); glow(k, g, x - m * 90 * z, y - h, 330 * z, '#ffc860', .85); oval(g, '#fff6d8', x - m * 90 * z, y - h - 4 * z, 26 * z, 12 * z); }
      k.stipple(g, r, 200000, () => [.28, '#0b0812', .32]);
    });
    s.booth = k.canvas(420, 820, (g) => {
      g.translate(30, 30); poly(g, '#150a14', -10, 70, 180, 16, 370, 70, 370, 84, -10, 84); box(g, '#2a0f1a', 0, 78, 360, 712, 4); g.fillStyle = k.ramp(g, 0, 80, 360, 80, [[0, '#8a2430'], [.5, '#5a1426'], [1, '#34101c']]); g.fillRect(6, 84, 348, 700); box(g, '#150a14', 24, 98, 312, 62, 6); box(g, '#ffcf72', 30, 104, 300, 50, 4); for (let i = 0; i < 7; i++) box(g, 'rgba(90,30,20,.65)', 62 + i * 34, 122, 22, 14, 2);
      g.fillStyle = k.ramp(g, 0, 180, 0, 740, [[0, '#fff0bc'], [.35, '#ffc45c'], [1, '#c8701f']]); g.fillRect(30, 180, 300, 560); g.fillStyle = 'rgba(122,52,24,.5)'; box(g, '#6a2c18', 226, 300, 78, 150, 6); box(g, '#2a1016', 238, 316, 54, 40, 4); oval(g, '#e0a24a', 265, 398, 20, 20); oval(g, '#2a1016', 265, 398, 8, 8); box(g, '#8a4a22', 208, 470, 112, 12, 2); }, 2);
    s.bars = k.canvas(420, 820, (g) => { g.translate(30, 30); g.fillStyle = k.ramp(g, 0, 0, 360, 0, [[0, '#a83240'], [1, '#4a1220']]); for (const x of [24, 126, 228, 326]) g.fillRect(x, 170, 10, 580); for (const y of [172, 290, 410, 530, 650, 740]) g.fillRect(24, y, 312, 10); g.fillStyle = 'rgba(255,240,200,.5)'; for (const x of [24, 126, 228, 326]) g.fillRect(x, 170, 2, 580); g.globalCompositeOperation = 'lighter'; poly(g, 'rgba(255,255,255,.10)', 40, 760, 190, 180, 250, 180, 100, 760); g.globalCompositeOperation = 'source-over'; box(g, '#1c0a14', -6, 742, 372, 50, 3); g.fillStyle = 'rgba(255,200,120,.6)'; g.fillRect(-6, 742, 372, 3); }, 2);
    s.him = person(k, phoning, 1.62, { body: '#190c18', dim: '#8a4420', edge: '#fff3cc', to: [0, -6] });
    s.pole = lit(k, 420, 1920, (g) => { g.fillRect(84, 0, 44, 1920); g.fillRect(60, 900, 92, 170); for (const y of [880, 1086]) g.fillRect(76, y, 60, 12); }, { body: '#080510', dim: '#2c2150', edge: '#8a74ad', to: [6, -3], size: 1 });
    return s;
  },
  draw(c, s) {
    const { k, t, u, cue } = c, g = c.L('g'), type = c.L('type'), near = c.L('near'), X = 548, Y = 610; c.cam.z = 1 + .06 * k.ease(u, -.3, 3.2); c.cam.cx = 728; c.cam.cy = 980;
    c.view(g, .85, (g) => put(g, s.street));
    c.view(g, 1, (g) => {
      glow(k, g, 728, 1000, 520, '#ffa63a', .42); poly(g, k.ramp(g, 0, 1380, 0, 1640, [[0, 'rgba(255,190,90,.55)'], [1, 'rgba(255,150,60,0)']]), 560, 1380, 900, 1380, 1010, 1640, 430, 1640);
      for (let i = 0; i < 6; i++) { const q = i / 6, x = 600 - q * 420, y = 1440 + q * 330, z = .42 + q * .4; g.fillStyle = 'rgba(8,4,14,.85)'; foot(g, x + (i % 2) * 34, y, z, 1.0, i % 2 === 0, .5); g.fillStyle = 'rgba(255,206,130,.35)'; foot(g, x + (i % 2) * 34 - 2, y - 2, z * .94, 1.0, i % 2 === 0, .5); }
      const on = .95 + .05 * Math.sin(t * 17) * Math.sin(t * 3.1); g.save(); g.globalAlpha = on; g.drawImage(s.booth, X - 30, Y - 30, 420, 820); g.restore(); stand(g, s.him, X + 152, Y + 742, 1, .012 * Math.sin(t * 2.4)); g.strokeStyle = '#1c0a14'; g.lineWidth = 5; g.beginPath(); g.moveTo(X + 204, Y + 402); g.bezierCurveTo(X + 190, Y + 520, X + 280, Y + 540, X + 262, Y + 428); g.stroke(); g.drawImage(s.bars, X - 30, Y - 30, 420, 820);
    });
    /* the wire that carries it */
    c.view(near, 1.2, (g) => { g.strokeStyle = '#080510'; g.lineWidth = 6; g.beginPath(); g.moveTo(X + 180, Y + 22); g.quadraticCurveTo(360, 640, 20, 176); g.stroke(); const q = (t * 1.1) % 1, talk = k.sat((t - cue.told) * 4); if (talk) { const a = 1 - q, px = a * a * (X + 180) + 2 * a * q * 360 + q * q * 20, py = a * a * (Y + 22) + 2 * a * q * 640 + q * q * 176; glow(k, g, px, py, 46, '#ffc860', .95 * talk); } });
    c.view(near, 1.6, (g) => { g.filter = k.blur(3); g.drawImage(s.pole, -110, 0, 420, 1920); });
    const o = { align: 'left' }; c.ink(type, 'NOT MADE UP', 150, 250, { ...o, size: 62, color: '#cfc2e4', opacity: lamp(t, cue.making - .1) }); c.ink(type, 'HE TOLD', 150, 372, { ...o, size: 112, opacity: lamp(t, cue.told - .22) }); c.ink(type, 'THE ATHLETIC', 150, 478, { ...o, size: 104, opacity: lamp(t, cue.told - .02) }); c.sign(type, 'HIMSELF', 150, 582, { ...o, size: 104, halo: 20, edgeWidth: 5, opacity: lamp(t, cue.told + .2) });
    return { layers: ['g', c.P('wet', WET, { g, hy: 1392 }), 'near', 'type'], vignette: .46, glow: .42 };
  },
};

/* ============ 12. The bowling alley. A pin for every start in Minnesota: the wins are still standing ============ */
const SPOTS = [[0, 0], [-1, 1], [1, 1], [-2, 2], [0, 2], [2, 2], [-3, 3], [-1, 3], [1, 3], [3, 3]], DOWN = [0, 1, 2, 4, 5, 3];
const pin = (g) => g.fill(new Path2D('M-17 0C-24 -20 -30 -44 -27 -70C-24 -96 -10 -108 -10 -128C-10 -140 -17 -146 -17 -160C-17 -178 -8 -186 0 -186C8 -186 17 -178 17 -160C17 -146 10 -140 10 -128C10 -108 24 -96 27 -70C30 -44 24 -20 17 0Z'));
export const lanes = {
  prepare(k) {
    const s = {}, r = k.rng(101), V = [540, 640], L = (x, y) => V[0] + (x - V[0]) * (y - V[1]) / 900;       // x is where it is at y = 1540
    s.hall = sheet(k, (g) => {
      g.fillStyle = k.ramp(g, 0, 0, 0, 1000, [[0, '#120a20'], [.6, '#2c1840'], [1, '#4a2444']]); g.fillRect(-100, -60, 1280, 2040);
      /* the wall over the pins: a setting sun of neon */
      box(g, '#1a0f2c', 60, 150, 960, 560, 26); g.save(); g.beginPath(); g.roundRect(72, 162, 936, 536, 20); g.clip(); g.fillStyle = k.ramp(g, 0, 160, 0, 700, [[0, '#1c1238'], [1, '#5a2a50']]); g.fillRect(72, 162, 936, 536); for (let i = 0; i < 26; i++) { const a = Math.PI * (1 + i / 26), b = a + Math.PI / 52; poly(g, 'rgba(255,170,80,.13)', 540, 700, 540 + Math.cos(a) * 1100, 700 + Math.sin(a) * 1100, 540 + Math.cos(b) * 1100, 700 + Math.sin(b) * 1100); } for (const [R, c] of [[390, '#7d69a3'], [358, '#c8701f'], [326, '#ffb938']]) { soft(g, 9, (g) => { g.strokeStyle = k.alpha(c, .8); g.lineWidth = 14; g.beginPath(); g.arc(540, 700, R, Math.PI, 2 * Math.PI); g.stroke(); }); g.strokeStyle = k.blend(c, '#ffffff', .55); g.lineWidth = 4; g.beginPath(); g.arc(540, 700, R, Math.PI, 2 * Math.PI); g.stroke(); } g.restore();
      g.strokeStyle = '#c98a3c'; g.lineWidth = 4; g.beginPath(); g.roundRect(66, 156, 948, 548, 22); g.stroke();
      for (const m of [-1, 1]) { poly(g, '#150c22', 540 + m * 640, -60, 540 + m * 480, 140, 540 + m * 480, 990, 540 + m * 640, 1300); for (const q of [.2, .5, .8]) line(g, 'rgba(255,185,56,.35)', 5, 540 + m * 640, -60 + q * 1300, 540 + m * 480, 140 + q * 830); }
      /* the dark behind the pins, for every lane */
      for (const x of [-1, 0, 1]) { g.fillStyle = k.ramp(g, 0, 720, 0, 960, [[0, '#07040d'], [1, x ? '#2a1428' : '#4a2420']]); g.fillRect(540 + x * 420 - 196, 722, 392, 240); } g.fillStyle = '#0b0714'; g.fillRect(-100, 700, 1280, 26); g.fillStyle = '#ffcf72'; g.fillRect(-100, 724, 1280, 3);
      /* the lanes */
      const floor = (a, b, y0, y1, c) => poly(g, c, L(a, y0), y0, L(b, y0), y0, L(b, y1), y1, L(a, y1), y1); floor(-900, 1980, 930, 1980, '#150c1c');
      for (const x of [-1060, 0, 1060]) { floor(x + 60, x + 1020, 930, 1980, k.ramp(g, 0, 930, 0, 1980, [[0, x ? '#5a2c24' : '#ffdf9a'], [.1, x ? '#4a241e' : '#f0a94a'], [.4, x ? '#34191a' : '#b5622a'], [1, x ? '#1a0d14' : '#5a2618']])); for (let i = 1; i < 16; i++) floor(x + 60 + i * 60 - 1.5, x + 60 + i * 60 + 1.5, 930, 1980, 'rgba(40,14,14,.35)'); for (const a of [x - 10, x + 1030]) floor(a, a + 52 * (a < x ? 1 : 1), 930, 1980, '#0b0610'); }
      for (let i = -3; i <= 3; i++) { const y = 1200 + Math.abs(i) * 26, x = 540 + i * 120, z = (y - 640) / 900; poly(g, 'rgba(60,16,20,.8)', L(x, y), y - 34 * z * 1.4, L(x + 22, y), y + 26 * z, L(x - 22, y), y + 26 * z); }
      soft(g, 14, (g) => { g.globalCompositeOperation = 'lighter'; poly(g, k.ramp(g, 0, 960, 0, 1560, [[0, 'rgba(255,216,150,.26)'], [1, 'rgba(255,180,90,0)']]), 420, 960, 660, 960, 760, 1560, 320, 1560); });
      line(g, '#1a0a12', 9, L(60, 1640), 1640, L(1020, 1640), 1640); for (let i = 0; i < 4; i++) { g.fillStyle = 'rgba(40,12,18,.6)'; foot(g, 590 + (i % 2) * 90, 1690 + i * 74, .85 + i * .1, .06, i % 2 === 0, .62); }
      k.stipple(g, r, 220000, () => [.24, '#0b0812', .28]);
    });
    const shape = (body, dim, edge) => { const c = lit(k, 90, 220, (g) => { g.translate(45, 206); pin(g); }, { body, dim, edge, to: [0, -5], soft: 2, size: 2 }); return k.canvas(90, 220, (g) => { g.drawImage(c, 0, 0, 90, 220); g.globalCompositeOperation = 'source-atop'; g.fillStyle = k.ramp(g, 18, 0, 72, 0, [[0, 'rgba(40,16,40,.5)'], [.35, 'rgba(255,255,255,.18)'], [1, 'rgba(60,20,30,.5)']]); g.fillRect(0, 0, 90, 220); g.fillStyle = '#a82e3c'; g.fillRect(20, 62, 50, 7); g.fillRect(20, 75, 50, 5); }, 2); };
    s.up = shape('#f2ddb0', '#fff0c8', '#ffffff'); s.down = shape('#5a4070', '#7d69a3', '#a796c6');
    s.ball = k.canvas(240, 240, (g) => { oval(g, k.ball(g, 120, 120, 110, [[0, '#a796c6'], [.2, '#5a3f8a'], [.7, '#241540'], [1, '#0b0612']]), 120, 120, 110, 110); }, 1.5);
    s.rack = lit(k, 620, 560, (g) => { g.beginPath(); g.roundRect(10, 250, 560, 320, 40); g.fill(); for (const [x, y] of [[110, 190], [290, 176], [465, 196]]) { g.beginPath(); g.arc(x, y, 92, 0, 7); g.fill(); } }, { body: '#0f0818', dim: '#4a2444', edge: '#ffb938', to: [5, -6], size: 1.25 });
    return s;
  },
  draw(c, s) {
    const { k, t, u, cue } = c, g = c.L('g'), type = c.L('type'), near = c.L('near'), w = k.stat('min_wins'), l = k.stat('min_losses'), n = Math.min(SPOTS.length, w.value + l.value), hit = cue.six - .06, roll = k.sat((t - cue.look + .2) / (hit - cue.look + .2)); c.cam.z = 1 + .07 * k.move(t, cue.look, hit - cue.look) + .012 * Math.sin((t - hit) * 40) * k.hit(t, hit, 9) + .03 * k.ease(t, hit, c.end); c.cam.cy = 860;
    c.view(g, 1, (g) => {
      put(g, s.hall); if (t < hit) { const q = roll ** .8, y = k.mix(1760, 985, q), z = (y - 640) / 900, R = 128 * z, x = 540 + 60 * Math.sin(q * 2.6) * z; shade(g, x, y + 4, R * 1.2, R * .3, .6, 8); g.save(); g.translate(x, y - R * .8); g.drawImage(s.ball, -R * 1.09, -R * 1.09, R * 2.18, R * 2.18); const a = t * 13; g.beginPath(); g.arc(0, 0, R * .96, 0, 7); g.clip(); for (const [d, e] of [[0, 0], [.34, .22], [-.02, .42]]) { const yy = Math.sin(a + d), zz = Math.cos(a + d); if (zz > 0) oval(g, '#07040d', (e - .15) * R, yy * R * .85, R * .11, R * .11 * (.4 + .6 * zz)); } g.restore(); }
      const fallen = DOWN.slice(0, l.value); range(n).map((i) => [i, ...SPOTS[i]]).sort((a, b) => b[2] - a[2]).forEach(([i, a, b]) => {
        const z = 1.18 - b * .075, x = 540 + a * 52 * (1 - b * .03), y = 1000 - b * 27, j = fallen.indexOf(i);
        if (j < 0) { const q = k.hit(t, hit + .1 + (9 - i) * .03, 5), glowing = t > hit ? 1 : 0; shade(g, x, y, 30 * z, 7, .5, 5); if (glowing) glow(k, g, x, y - 100 * z, 130, '#ffb938', .22 + .5 * q); at(g, x + 5 * Math.sin((t - hit) * 26 + i) * k.hit(t, hit, 4), y, z, .05 * Math.sin((t - hit) * 19 + i) * k.hit(t, hit, 3.4), (g) => g.drawImage(s.up, -45, -206, 90, 220)); return; }
        const q = k.out(t, hit + j * .05, .75), side = i % 2 ? -1 : 1, gone = k.ease(t, hit + .2, hit + .7); at(g, x + side * (60 + j * 34) * q, y - 120 * Math.sin(Math.PI * Math.min(1, q)) * (1 - q) + 14 * q, z, side * 1.5 * q, (g) => { g.globalAlpha = 1 - gone; g.drawImage(s.up, -45, -206, 90, 220); g.globalAlpha = gone; g.drawImage(s.down, -45, -206, 90, 220); });
      });
    });
    c.view(type, 1, (g) => { c.ink(g, 'AS A VIKINGS STARTER', 540, 270, { size: 50, opacity: lamp(t, cue.viking - .1) }); c.sign(g, k.say('{}-{}', w, l), 540, 560, { size: 250, opacity: lamp(t, cue.four - .16), halo: 40, edgeWidth: 8 }); c.ink(g, 'A WINNING RECORD', 540, 648, { size: 58, color: GOLD, opacity: lamp(t, cue.four + .3) }); });
    c.view(near, 1.7, (g) => { g.drawImage(s.rack, -180, 1500, 620, 560); });
    return { layers: ['g', 'type', c.P('air', WARM, {}, .5), 'near'], vignette: .46, glow: .34 };
  },
};
