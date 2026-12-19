/* 17. The cliffhanger, from the frame that was picked. The team bus hangs half over the end of a broken bridge, at sunrise in the snow. Every
   game is a pane of glass: the wins are lit, the losses are smashed. The piers that still stand in the gap are the games that are left. */
import { fill, glow, grad, inside, line, oval, poly, put, sprite } from './oil.js';
import { puller } from './hero.js';
const EDGE = 470, ROAD = 884;

/** A mountain: a lit side to the right, a blue side to the left, and snow that runs down its ribs. */
export function peak(g, r, x, y, w, h, [lit, warm, shade, deep]) {
  const L = [[x, y]], R = [[x, y]]; for (let i = 1; i <= 9; i++) { const q = i / 9; L.push([x - w * q * (.9 + r() * .2), y + h * q ** .86 + (r() - .5) * 26]); R.push([x + w * q * (.9 + r() * .2), y + h * q ** .86 + (r() - .5) * 26]); }
  const mid = [[x, y]]; for (let i = 1; i <= 9; i++) mid.push([x + (r() - .62) * w * .22 * (1 + i * .12), y + h * i / 9]);
  fill(g, poly(...L.flat(), ...[...mid].reverse().flat()), grad(g, x - w, y, x, y + h, shade, deep)); fill(g, poly(...mid.flat(), ...[...R].reverse().flat()), grad(g, x, y, x + w, y + h, lit, [.4, warm], shade));
  for (let i = 0; i < 26; i++) { const q = .06 + r() * .8, sgn = r() < .5 ? -1 : 1, x0 = x + sgn * w * q * r() * .9, y0 = y + h * q, l = h * (.06 + r() * .12); line(g, `M${x0} ${y0}l${sgn * l * .5} ${l}l${-sgn * l * .16} ${l * .7}`, 4 + r() * 7, sgn > 0 ? (r() < .6 ? '#fff0d4' : warm) : (r() < .5 ? '#a9c4e8' : deep)); }
}
/** Rock with snow on every ledge. */
function rock(g, r, d, x0, x1, y0, y1, n = 64) { const w = x1 - x0; fill(g, d, grad(g, x0, 0, x1, 0, '#141c40', [.5, '#222c5c'], [.8, '#4a4878'], [1, '#c47a6c']));
  inside(g, d, () => { for (let i = 0; i < n; i++) { const q = r() ** .8, x = x0 + q * w, y = y0 - 40 + r() * (y1 - y0), a = 26 + r() * 60, b = 150 + r() * 260; fill(g, poly(x, y, x + a, y + 30 + r() * 40, x + a * .8, y + b, x - a * .2, y + b * .8), q > .80 ? (r() < .6 ? '#d08672' : '#7a6490') : q > .56 ? (r() < .4 ? '#7a6490' : '#4a4c84') : q > .30 ? '#36427a' : '#26305f'); fill(g, poly(x, y, x - a * .5, y + 40, x - a * .6, y + b * .9, x - a * .2, y + b * .8), '#10173a'); }
    for (let i = 0; i < n * .5; i++) { const x = x0 + r() * w, y = y0 + 60 + r() * (y1 - y0), a = 14 + r() * 34; line(g, `M${x} ${y}q${a * .5} ${-5 + r() * 4} ${a} ${2 + r() * 5}`, 5 + r() * 5, '#8fa6d8'); } }); line(g, d, 7, '#ffbe86'); }

/** The bus from the side, nose to the right. 0, 0 is on the road under the middle of it. */
function coach(g, wins, losses, r) {
  const L = 396, total = wins + losses, pane = 690 / total;
  fill(g, `M${-L} -60C${-L - 4} -180 ${-L + 8} -216 ${-L + 60} -222L300 -222C352 -220 384 -190 392 -132L${L} -44C${L} -36 388 -30 380 -30L${-L + 12} -30C${-L + 4} -30 ${-L} -40 ${-L} -60Z`, grad(g, 0, -222, 0, -30, '#ffe9c2', [.30, '#f6d8a4'], [.50, '#f07a28'], [.60, '#e2601c'], [.63, '#6a3218'], [.9, '#42200f'], [1, '#2a1410']));
  line(g, `M${-L + 4} -103L388 -103`, 5, '#ffe9c2'); line(g, `M${-L + 4} -84L390 -84`, 3, '#f07a28');
  for (let i = 0; i < total; i++) { const x = -372 + i * pane, w = pane - 11, win = i < wins, p = new Path2D(); p.roundRect(x, -198, w, 70, 8); fill(g, p, win ? grad(g, 0, -198, 0, -128, '#fffbe0', '#ffd35c', '#ff9f2e') : grad(g, 0, -198, 0, -128, '#0d1430', '#1c2a58'));
    if (win) { fill(g, oval(x + w * .5, -142, 10, 13), '#8a3a14'); fill(g, `M${x + w * .5 - 17} -128C${x + w * .5 - 14} -138 ${x + w * .5 + 14} -138 ${x + w * .5 + 17} -128Z`, '#8a3a14'); } else inside(g, p, () => { const cx = x + w * (.35 + r() * .3), cy = -166 + r() * 12; for (let j = 0; j < 7; j++) { const a = j * .9 + r() * .4; line(g, `M${cx} ${cy}L${cx + Math.cos(a) * 60} ${cy + Math.sin(a) * 60}`, 3.4, '#cfe2ff'); } fill(g, poly(x, -198, x + w * .5, -198, x + w * .2, -176, x, -160), '#8fb0e0'); fill(g, poly(x + w, -128, x + w * .5, -128, x + w * .8, -146, x + w, -164), '#8fb0e0'); }); line(g, p, 5, win ? '#b5501c' : '#4a2212'); }
  fill(g, 'M330 -196C362 -190 378 -164 382 -132L330 -132Z', grad(g, 330, -196, 380, -132, '#9cc0f0', '#2a4480')); line(g, 'M330 -196C362 -190 378 -164 382 -132L330 -132Z', 5, '#b5501c');
  for (const x of [-268, -186, 246]) { fill(g, oval(x, -30, 48, 48), '#1c0e12'); fill(g, oval(x, -26, 39, 39), '#15121e'); fill(g, oval(x, -26, 22, 22), grad(g, x - 20, -46, x + 20, -6, '#f2d8a8', '#7a4a2c')); fill(g, oval(x, -26, 8, 8), '#42200f'); }
  fill(g, oval(384, -66, 12, 15), '#fffbe0'); fill(g, poly(-L - 8, -44, -L + 30, -44, -L + 30, -28, -L - 8, -28), '#cdb08a'); fill(g, poly(360, -44, 402, -44, 402, -26, 360, -26), '#cdb08a');
  let d = `M${-L + 22} -212`; for (let i = 0; i <= 22; i++) d += `Q${-L + 22 + (i + .5) * 31} ${-242 - r() * 20} ${-L + 22 + (i + 1) * 31} ${-226 - r() * 8}`; fill(g, `${d}L318 -214Z`, grad(g, 0, -260, 0, -212, '#ffffff', '#dfe9f8', '#9db4dc'));
  for (let i = 0; i < 30; i++) { const x = -L + 14 + r() * 760, l = 12 + r() * 34; fill(g, poly(x - 5, -31, x + 5, -31, x, -31 + l), i % 3 ? '#cfe0f8' : '#fff0d8'); }
}

/** A snowy fir, its top at x, y. */
export function fir(g, r, k, x, y, h, dark, lit = '#e6ecf8', blue = '#5c78b8') { line(g, `M${x} ${y}L${x} ${y + h}`, h * .03, '#0a1030'); for (let j = 0; j < 9; j++) { const q = (j + .7) / 9, w = h * .30 * q * (.85 + r() * .3), a = y + h * q * .95, d = h * .10; for (const m of [-1, 1]) { fill(g, `M${x} ${a - d * 1.3}C${x + m * w * .5} ${a - d * .7} ${x + m * w * .9} ${a + d * .1} ${x + m * w} ${a + d * .7}C${x + m * w * .6} ${a + d * .5} ${x + m * w * .3} ${a + d * .7} ${x} ${a + d * .5}Z`, m < 0 ? dark : k.blend(dark, '#3c5a9c', .28)); fill(g, `M${x} ${a - d * 1.3}C${x + m * w * .5} ${a - d * .9} ${x + m * w * .9} ${a - d * .1} ${x + m * w} ${a + d * .7}C${x + m * w * .6} ${a + d * .1} ${x + m * w * .4} ${a - d * .2} ${x} ${a - d * .5}Z`, m < 0 ? blue : lit); } } }

const pier = (s, i) => { const n = s.left.value, q = i / (n - 1), z = 1 - .56 * q ** .8; return [560 + 416 * q ** .84, 1062 - 150 * q ** .8, 112 * z, z]; };
export function prepare(k) {
  const s = { wins: k.stat('browns_wins'), losses: k.stat('browns_losses'), left: k.stat('browns_games_left'), ahead: k.stat('browns_games_ahead') }, r = k.rng(85);
  s.hills = k.canvas(1240, 1920, (g) => { g.translate(80, 0); for (const [x, y, w, h] of [[-20, 560, 330, 620], [330, 640, 300, 560], [700, 590, 360, 620], [1080, 520, 340, 700]]) peak(g, r, x, y, w, h, ['#ffd9b0', '#f3a68c', '#7d8fc4', '#5c74b4']); });
  s.range = k.canvas(1240, 1920, (g) => { g.translate(80, 0); for (const [x, y, w, h] of [[520, 800, 330, 620], [930, 745, 330, 700], [1150, 850, 260, 560], [200, 850, 300, 600]]) peak(g, r, x, y, w, h, ['#ffe0b4', '#ee8f70', '#4d63a6', '#31478a']); });
  /* what is left of the bridge: one pier for every game to go, and the far side */
  s.piers = k.canvas(1240, 1920, (g) => { g.translate(80, 0); fill(g, 'M1026 884L1170 850L1170 1920L1060 1920C1046 1500 1020 1200 1034 1040Z', grad(g, 1020, 0, 1170, 0, '#4a4878', '#8a6a8c')); fill(g, 'M1014 890C1060 862 1120 856 1170 846L1170 892C1120 896 1070 904 1020 912Z', '#fff4e0');
    for (let i = s.left.value - 1; i >= 0; i--) { const [x, y, w, z] = pier(s, i); fill(g, poly(x - w * .5, y, x + w * .5, y, x + w * .62, 1800, x - w * .62, 1800), grad(g, x - w * .6, 0, x + w * .6, 0, '#141c44', [.52, '#2c3468'], [.60, '#d97c5c'], [.82, '#ffb478'], [1, '#ffe0a6'])); for (let j = 0; j < 14; j++) line(g, `M${x - w * .52} ${y + 46 * z + j * 44 * z}L${x + w * .52} ${y + 46 * z + j * 44 * z}`, 5 * z, 'rgba(24,20,60,.7)'); fill(g, poly(x - w * .74, y - 20 * z, x + w * .74, y - 20 * z, x + w * .6, y + 20 * z, x - w * .6, y + 20 * z), grad(g, x - w * .7, 0, x + w * .7, 0, '#1c2450', [.5, '#4a4474'], [.6, '#ffbc80'], [1, '#ffe2ac'])); fill(g, `M${x - w * .8} ${y - 14 * z}C${x - w * .6} ${y - 56 * z} ${x + w * .6} ${y - 58 * z} ${x + w * .8} ${y - 14 * z}Z`, grad(g, x - w * .7, 0, x + w * .7, 0, '#9db8ec', [.5, '#e6eefc'], [1, '#fffaf0'])); } });
  /* the cliff that he stands on */
  s.cliff = k.canvas(1240, 1920, (g) => { g.translate(80, 0); rock(g, r, `M-80 ${ROAD}L${EDGE - 14} ${ROAD}L${EDGE + 22} ${ROAD + 46}L${EDGE - 20} ${ROAD + 110}L${EDGE + 6} ${ROAD + 220}L${EDGE - 70} ${ROAD + 360}L${EDGE - 40} ${ROAD + 520}L${EDGE - 130} ${ROAD + 760}L${EDGE - 90} 1920L-80 1920Z`, -80, EDGE + 20, ROAD, 1900);
    for (let j = 0; j < 3; j++) for (let i = 0; i < 5 - j; i++) { const x = EDGE - 150 + i * 46 + j * 10, y = ROAD + 22 + j * 34; fill(g, poly(x, y, x + 42, y, x + 42, y + 30, x, y + 30), grad(g, x, y, x + 42, y + 30, '#6a6a98', '#b98a86')); }
    let d = `M-80 ${ROAD - 8}`; for (let x = -80; x < EDGE; x += 38) d += `Q${x + 19} ${ROAD - 24 - r() * 10} ${x + 38} ${ROAD - 8}`; d += `L${EDGE + 10} ${ROAD + 14}`; for (let x = EDGE; x > -80; x -= 40) d += `Q${x - 20} ${ROAD + 40 + r() * 34} ${x - 40} ${ROAD + 22}`; fill(g, `${d}Z`, grad(g, 0, ROAD - 26, 0, ROAD + 60, '#ffffff', '#dbe7fa', '#8fa8da')); for (let i = 0; i < 26; i++) { const x = -60 + r() * (EDGE + 50), l = 30 + r() * 80; fill(g, poly(x - 9, ROAD + 26, x + 9, ROAD + 26, x, ROAD + 26 + l), i % 3 ? '#bcd2f4' : '#fff0da'); } });
  s.near = k.canvas(1240, 1920, (g) => { g.translate(80, 0); /* the tops of the firs that grow far down in the gap */
    for (const [x, y, h, c] of [[250, 1690, 520, '#16224e'], [560, 1740, 480, '#16224e'], [820, 1680, 540, '#16224e'], [90, 1600, 640, '#0e173c'], [410, 1760, 560, '#0c1434'], [700, 1780, 520, '#0c1434'], [980, 1570, 680, '#0c1434'], [1120, 1650, 640, '#0a102c'], [-50, 1500, 760, '#0a102c']]) fir(g, r, k, x, y, h, c);
    /* and one branch over our heads */
    line(g, 'M1190 -40C1130 60 1060 110 960 140', 20, '#0a1030'); for (let i = 0; i < 60; i++) { const q = i / 60, x = 1180 - 220 * q, y = -30 + 170 * q ** .75, a = 1.2 + r() * 1.3, l = (110 - 60 * q) * (.7 + r() * .6); line(g, `M${x} ${y}l${Math.cos(a) * l} ${Math.sin(a) * l}`, 9, ['#0c1434', '#14214e', '#22386e'][i % 3]); } fill(g, 'M1190 -70C1120 20 1050 80 950 128C960 150 1000 150 1030 132C1090 108 1150 60 1200 -10Z', grad(g, 1000, 60, 1060, 130, '#fffaf0', '#a9c0ee')); });
  s.bus = sprite(k, 900, 360, (g) => coach(g, s.wins.value, s.losses.value, k.rng(13)), { size: 2, ox: 450, oy: 300, rims: [[0, -5, '#ffffff', .5, 2], [8, 0, '#ffd08a', .8, 2]] });
  s.him = sprite(k, 260, 280, puller, { size: 2.4, ox: 120, oy: 262, rims: [[7, -3, '#ffe0a0', 1, 1.6], [-6, 4, '#5a78c8', .5, 3]] });
  return s;
}

const DAWN = `vec4 pixel(vec2 p){ float y=p.y/1000.; vec3 c=mix(vec3(.13,.27,.58),vec3(.40,.60,.86),smoothstep(0.,.55,y)); c=mix(c,vec3(1.,.76,.54),smoothstep(.38,.86,y)); vec2 s=vec2(960.,800.); float d=length((p-s)*vec2(.8,1.)); c=mix(c,vec3(1.,.93,.70),exp(-d/230.)); c=mix(c,vec3(1.,.62,.38),exp(-d/520.)*.45);
  float f=fb(vec2(p.x*.0022+t*.012,p.y*.0085)+2.), g=fb(vec2(p.x*.006-t*.01,p.y*.020)); float m=smoothstep(.48,.74,f*.72+g*.34); c=mix(c,mix(vec3(.62,.70,.92),vec3(1.,.80,.62),smoothstep(.15,.8,y+(p.x-540.)*.0004)),m*.78); c+=vec3(1.,.80,.55)*smoothstep(.62,.80,f*.72+g*.34)*.16; return vec4(c,1.); }`;
/* The gap: fog that gets deeper, lit from the right. */
const GAP = `vec4 pixel(vec2 p){ float y=(p.y-top_)/(1920.-top_); if(y<0.) return vec4(0.); float f=fb(vec2(p.x*.0030+t*.03,p.y*.0075)), a=smoothstep(0.,deep,y+(f-.5)*.35)*much; vec3 c=mix(vec3(1.,.82,.66),vec3(.56,.66,.92),smoothstep(0.,.35,y)); c=mix(c,vec3(.16,.24,.54),smoothstep(.22,.85,y)); c*=.86+.30*f; return vec4(c*a,a); }`;

export function draw(c, s) {
  const { k, t, u, cue, cam } = c, far = c.L('far'), range = c.L('range'), piers = c.L('piers'), act = c.L('act'), near = c.L('near'), fine = c.L('fine');
  cam.cy = 820; cam.z = 1 + .010 * u + .02 * k.ease(t, cue.left - .2, cue.left + .7); cam.x = -6 + 3.4 * u + 14 * k.ease(t, cue.left - .2, cue.left + .7);
  c.view(far, .2, (g) => g.drawImage(s.hills, -80, 0, 1240, 1920)); c.view(range, .4, (g) => g.drawImage(s.range, -80, 0, 1240, 1920));
  c.view(piers, .8, (g) => { g.drawImage(s.piers, -80, 0, 1240, 1920); for (let i = 0; i < s.left.value; i++) { const [x, y, w] = pier(s, i), q = k.hit(t, cue.left + i * .1, 3.2); if (q > .03) glow(g, x, y - 30, w * 2.2, '255,226,150', q); } });
  /* it tips a little further on every beat of the line */
  const lurch = (at) => .022 * k.hit(t, at, 2.6) * Math.sin(Math.max(0, t - at) * 9), tip = .165 + Math.sin(u * 1.3) * .012 + lurch(cue.rec) + lurch(cue.by1), x = EDGE - 32, y = ROAD + 12, at = (a, b) => [x + Math.cos(tip) * a - Math.sin(tip) * b, y + Math.sin(tip) * a + Math.cos(tip) * b];
  c.view(act, 1, (g) => { g.drawImage(s.cliff, -80, 0, 1240, 1920);
    /* the headlamp looks down into the gap */
    const [lx, ly] = at(388, -66); g.save(); g.globalCompositeOperation = 'lighter'; g.translate(lx, ly); g.rotate(tip + .16); fill(g, poly(0, -8, 460, -96, 460, 110, 0, 10), grad(g, 0, 0, 460, 0, 'rgba(255,240,190,.75)', 'rgba(255,236,190,0)')); g.restore(); put(g, s.bus, x, y, 1, false, tip);
    const [hx, hy] = at(-268, -232), [rx, ry] = at(318, -226); line(g, `M${hx + 96} ${hy - 152}Q${(hx + rx) / 2} ${(hy + ry) / 2 - 62} ${rx} ${ry}`, 6, '#5a2c14'); line(g, `M${hx + 96} ${hy - 154}Q${(hx + rx) / 2} ${(hy + ry) / 2 - 64} ${rx} ${ry - 2}`, 2.4, '#ffd79a'); put(g, s.him, hx, hy + 6, 1.16, false, tip * .4);
    const q = k.rng(3); for (let i = 0; i < 30; i++) { const a = (q() + u * .35) % 1, X = EDGE - 6 + q() * 120 + a * 40, Y = ROAD + 30 + a * a * 640; fill(g, poly(X, Y, X + 8 + q() * 18, Y - 6, X + 10 + q() * 14, Y + 12, X - 4, Y + 10 + q() * 8), i % 3 ? '#e8f0ff' : '#4a5488'); } });
  c.view(fine, 1, (g) => { put(g, s.bus, x, y, 1, false, tip); const [hx, hy] = at(-268, -232); put(g, s.him, hx, hy + 6, 1.16, false, tip * .4); });
  c.view(near, 2.4, (g) => { g.drawImage(s.near, -80, 0, 1240, 1920); const q = k.rng(19); for (let i = 0; i < 90; i++) { const z = .5 + q() * 1.6, X = (q() * 1140 + 1140 * 9 - u * 60 * z + Math.sin(u * 2 + i) * 8) % 1140 - 30, Y = (q() * 1920 + u * 130 * z) % 1920; fill(g, oval(X, Y, 3 * z + 1, 3 * z), `rgba(255,255,255,${.45 + q() * .5})`); } glow(g, 1010, 800, 520, '255,190,110', .34); });
  c.title(c.say('{}-{}', s.wins, s.losses), 682, 566, { at: cue.browns, size: 410, hit: cue.rec }); c.note('THE LAST AFC SPOT', 682, 228, { at: cue.last - .5, size: 104, fit: 540 }); c.note(c.say('UP BY {} GAME', s.ahead), 944, 1208, { at: cue.by1 - .1, size: 130, fit: 470, align: 'right' }); c.note(c.say('{} GAMES LEFT', s.left), 944, 1330, { at: cue.left - .05, size: 130, fit: 470, align: 'right', face: 'gold' });
  return { layers: [c.P('dawn', DAWN), far, c.P('fog1', GAP, { top_: 700, deep: .55, much: .62 }), range, c.P('fog2', GAP, { top_: 860, deep: .42, much: .80 }), piers, c.P('fog3', GAP, { top_: 1130, deep: .34, much: .94 }), act, near], fine: 'fine', lean: .35, epic: { to: [430, 1000], deep: .075 }, small: { to: [540, 1000], deep: .022, near: '#5a1a2c', far: '#1c1a3c' }, finish: { glow: .18, from: .90, vignette: .22 } };
}
