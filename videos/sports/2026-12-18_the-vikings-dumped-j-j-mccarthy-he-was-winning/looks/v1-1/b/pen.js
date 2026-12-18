/* The pens of Barefoot in Manhattan. Everything is drawn three times at once: its flat colour, its shade, and its ink line. INK in GLSL
   prints them on top of each other: the colour a little out of register, the shade as halftone dots, and the line last. */
export const NAVY = '#14213d', CREAM = '#fff4df', YELLOW = '#ffc629', RED = '#e4472e', BLUE = '#2456b8', TEAL = '#4fa79c', PEACH = '#ffcf9f', CORAL = '#ff8a5c', SKIN = '#f0ab82', BROWN = '#8c4a24';
export const path = (...xy) => { const p = new Path2D(); for (let i = 0; i < xy.length; i += 2) p[i ? 'lineTo' : 'moveTo'](xy[i], xy[i + 1]); p.closePath(); return p; };
export const round = (x, y, w, h, r = 8) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
export const oval = (x, y, w, h = w, q = 0) => { const p = new Path2D(); p.ellipse(x, y, w, h, q, 0, Math.PI * 2); return p; };
const as = (d) => (typeof d === 'string' ? new Path2D(d) : d);

/** A pen on three sheets: F colour, S shade, L line. */
function pen(F, S, L) {
  const all = [F, S, L], cut = (g, d) => { g.save(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; g.fill(d); g.restore(); };
  const stroke = (d, w, color) => { L.lineWidth = w; L.strokeStyle = color; L.lineJoin = L.lineCap = 'round'; L.stroke(d); };
  const p = {
    F, S, L,
    /** moved, turned and scaled */
    at(x, y, size, paint, turn = 0, mirror = false) { for (const g of all) { g.save(); g.translate(x, y); if (turn) g.rotate(turn); g.scale(mirror ? -size : size, size); } paint(p); for (const g of all) g.restore(); return p; },
    inside(d, paint) { for (const g of all) { g.save(); g.clip(as(d)); } paint(p); for (const g of all) g.restore(); return p; },
    /** a shape with an outline `w` wide. dots: [x0, y0, x1, y1, from, to], how dense the shade is along that line */
    fill(d, color, w = 5, dots = null, line = NAVY) { d = as(d); F.fillStyle = color; F.fill(d); cut(S, d); cut(L, d); if (dots) p.tone(d, ...dots); if (w) stroke(d, w, line); return p; },
    /** only shade */
    tone(d, x0, y0, x1, y1, from, to) { const q = S.createLinearGradient(x0, y0, x1, y1); q.addColorStop(0, `rgba(0,0,0,${from})`); q.addColorStop(1, `rgba(0,0,0,${to})`); S.fillStyle = q; S.fill(as(d)); return p; },
    /** only colour, such as light on an edge */
    tint(d, color) { F.fillStyle = color; F.fill(as(d)); return p; },
    line(d, w = 4, color = NAVY) { stroke(as(d), w, color); return p; },
    /** many circles [x, y, r] with one outline around all of them: steam and clouds */
    puff(list, color, w = 5, dots = null, line = NAVY, low = 0) { const c = new Path2D(); if (low) c.rect(-200, low, 1600, 2200 - low); for (const [x, y, r] of list) { c.moveTo(x + r, y); c.arc(x, y, r, 0, Math.PI * 2); } F.fillStyle = color; F.fill(c); cut(S, c); if (dots) { S.save(); S.clip(c); p.tone(c, ...dots); S.restore(); } cut(L, c); if (w) { stroke(c, w * 2, line); cut(L, c); } return p; },
    /** a sheet that was drawn before, over what is here */
    lay(s, x = 0, y = 0, z = 1) { F.drawImage(s.f, x, y, s.w * z, s.h * z); for (const [g, c] of [[S, s.s], [L, s.l]]) { g.save(); g.globalCompositeOperation = 'destination-out'; g.drawImage(s.f, x, y, s.w * z, s.h * z); g.restore(); g.drawImage(c, x, y, s.w * z, s.h * z); } return p; },
  };
  return p;
}
/** Three pictures that are painted once. paint(pen) draws on them, from ox, oy. */
export function sheet(k, w, h, paint, { size = 1.25, ox = 0, oy = 0 } = {}) { const [f, s, l] = [0, 1, 2].map(() => k.canvas(w, h, null, size)), g = [f, s, l].map((c) => c.getContext('2d')); for (const c of g) c.translate(ox, oy); paint(pen(...g)); return { w, h, f, s, l }; }
/** The three layers of one plane in this frame. */
export function plane(k, name) { const g = ['f', 's', 'l'].map((c) => k.layer(`${name}-${c}`)), p = pen(...g); p.print = (paint = 1) => k.pass(INK, { col: g[0], shd: g[1], lin: g[2], paint }, { to: name }); return p; }

const INK = `vec4 pixel(vec2 p){ vec2 j=(vec2(n(p*.045),n(p*.045+40.))-.5)*1.8; vec4 f=at(col,p+vec2(3.2,2.4)); vec3 c=f.rgb;
  c*=mix(1.,.94+.12*fb(p*.007)+(n(p*vec2(.30,.11))-.5)*.035,paint);
  float a=texture(shd,p/vec2(1080.,1920.)).a; vec2 q=mat2(.7071,-.7071,.7071,.7071)*p/8.6; float d=length(fract(q)-.5), r=sqrt(clamp(a,0.,1.))*.62; float m=smoothstep(r+.10,r-.10,d)*smoothstep(.01,.05,a); c=mix(c,c*vec3(.54,.50,.78),m*.76);
  vec4 l=at(lin,p+j); return vec4(c*(1.-l.a)+l.rgb, f.a*(1.-l.a)+l.a); }`;

/* ---------- what comes back in every place ---------- */
/** A football, 2 x w long. */
export function ball(p, x, y, w, turn = -.5, line = 3.4) {
  const h = w * .62; p.at(x, y, 1, () => { p.fill(`M${-w} 0C${-w * .6} ${-h * 1.1} ${w * .6} ${-h * 1.1} ${w} 0C${w * .6} ${h * 1.1} ${-w * .6} ${h * 1.1} ${-w} 0Z`, BROWN, line, [0, -h, 0, h, 0, .75]);
    for (const m of [-1, 1]) p.line(`M${m * w * .62} ${-h * .56}Q${m * w * .76} 0 ${m * w * .62} ${h * .56}`, w * .12, CREAM); p.line(`M${-w * .3} ${-h * .2}L${w * .3} ${-h * .2}`, w * .075, CREAM); for (let i = -2; i <= 2; i++) p.line(`M${i * w * .13} ${-h * .38}L${i * w * .13} ${-h * .02}`, w * .065, CREAM); }, turn);
}
/** The sole of a bare foot, toes up, about 120 high. */
export const sole = () => { const c = new Path2D('M0 50C-20 50 -24 34 -19 16C-15 0 -27 -10 -30 -26C-32 -44 -14 -51 2 -48C20 -45 28 -36 27 -20C26 0 21 10 20 26C19 43 14 50 0 50Z'); for (const [a, b, w, h] of [[-19, -65, 10.5, 12.5], [-1, -67, 7, 9.5], [11.5, -62, 6.2, 8.4], [21.5, -54, 5.5, 7.4], [29.5, -44, 4.8, 6.4]]) { c.moveTo(a + w, b); c.ellipse(a, b, w, h, 0, 0, Math.PI * 2); } return c; };
/** A wet print on the ground, toes up. flat squeezes it into the distance. */
export function print(p, x, y, size, turn, left, flat, color) { const g = p.F; g.save(); g.translate(x, y); g.scale(1, flat); g.rotate(turn); g.scale(left ? -size : size, size); g.fillStyle = color; g.fill(sole()); g.restore(); }

/** The sandwich, 200 wide, standing on 0. */
export function blt(p, r, w = 4) {
  const wave = (y, high, n, seed) => { let d = `M-104 ${y - high * .5}`; for (let i = 0; i <= n; i++) { const x = -106 + 212 * i / n; d += `Q${x - 106 / n} ${y + (i % 2 ? 1.2 : -.1) * high + Math.sin(i * 2.1 + seed) * 3} ${x} ${y + (i % 2 ? .2 : .8) * high}`; } return `${d}L104 ${y - high * .6}Z`; };
  const bread = (y, h, up) => { p.fill(`M-94 ${y}C-110 ${y - 5} -108 ${y - h} -90 ${y - h}Q0 ${y - h - up} 90 ${y - h}C108 ${y - h} 110 ${y - 5} 94 ${y}Z`, '#e8a24c', w, [0, y - h - up, 0, y, 0, .5]); p.tint(`M-86 ${y - 4}L86 ${y - 4}L88 ${y - h * .42}L-88 ${y - h * .42}Z`, '#ffe3b0'); };
  bread(0, 26, 2); p.fill(wave(-31, 13, 9, 2), '#5fa83e', w); for (const x of [-60, 4, 64]) p.fill(round(x - 35, -53, 70, 19, 8), RED, w, [0, -53, 0, -34, 0, .6]);
  for (const [y, s] of [[-60, 0], [-70, 1.5]]) { let d = ''; for (let x = -102; x <= 102; x += 6) d += `${d ? 'L' : 'M'}${x} ${y + Math.sin(x * .085 + s) * 5}`; p.line(d, 15, NAVY); p.line(d, 9, '#b23a26'); p.line(d, 3, '#ffc9a4'); }
  p.fill(wave(-79, 12, 11, 5), '#7cc24e', w); bread(-87, 27, 20); for (let i = 0; i < 9; i++) p.tint(oval(-66 + i * 16 + r() * 6, -104 - Math.sin(i / 8 * 3.1) * 13 + r() * 6, 4, 2.3, .4), '#fff0c8');
  p.line('M0 -122L0 -186', 7); p.line('M0 -122L0 -186', 3, '#ffe9bf'); p.fill(oval(0, -156, 13, 16), '#8fae3e', w); p.tint(oval(0, -145, 4.5), RED);
}

/** The man who walks: a blue hoodie, a hat with a pompom, trousers rolled up, and nothing on his feet. From behind, 400 high, on 0, 0.
 *  pose: 'walk' shows the sole of one foot, 'ask' throws up his arms. */
export function walker(p, pose = 'walk', w = 5) {
  const ask = pose === 'ask', foot = (x, m) => { p.fill(`M${x - 15} -66L${x - 12} -14C${x - 20} 2 ${x - 14} 8 ${x} 8C${x + 15} 8 ${x + 19} 2 ${x + 12} -14L${x + 15} -66Z`, SKIN, w, [x - 14, 0, x + 14, 0, .65, 0]); p.fill(`M${x - 13} -8C${x - 34 * m - 8} -2 ${x - 34 * m - 8} 9 ${x - 8} 8C${x + 12} 10 ${x + 18} 4 ${x + 12} -8Z`, SKIN, w); p.line(`M${x - 5} -30L${x - 5} -14M${x + 5} -30L${x + 5} -14`, 2.4, '#b8663f'); };
  if (!ask) { p.fill('M14 -70L18 -40L50 -40L50 -72Z', SKIN, w, [10, 0, 50, 0, .7, .2]); p.at(35, -34, .66, () => { p.fill(sole(), '#f8c3a2', w * 1.3); p.tint(oval(-1, 34, 13, 11), '#ec8e74'); p.tint(oval(-2, -28, 20, 12), '#ec8e74'); for (const [a, b] of [[-19, -65], [-1, -67], [11.5, -62], [21.5, -54]]) p.tint(oval(a, b, 5), '#e8573f'); }, Math.PI + .14); } else foot(32, -1);
  foot(-30, 1);
  p.fill('M-52 -204L-56 -62C-44 -54 -22 -54 -10 -62L-2 -176L6 -70C20 -60 44 -60 56 -70L52 -204Z', '#f1dcb4', w, [-60, 0, 60, 0, .7, 0]); p.line('M-56 -74C-44 -66 -22 -66 -10 -74M6 -82C20 -74 44 -74 55 -82', 3.4); p.line('M0 -196L-2 -170', 3.4); p.line('M-40 -186L-22 -182M22 -182L40 -186', 3);
  const left = ask ? 'M-52 -318C-86 -316 -112 -338 -132 -374L-112 -388C-96 -362 -78 -350 -50 -350Z' : 'M-54 -322C-92 -306 -98 -250 -88 -196L-64 -198C-68 -240 -60 -262 -48 -282Z', right = ask ? 'M52 -318C86 -316 112 -338 132 -374L112 -388C96 -362 78 -350 50 -350Z' : 'M54 -322C92 -308 106 -262 92 -216L64 -204L52 -226L68 -242C68 -262 60 -274 48 -284Z';
  if (ask) for (const m of [-1, 1]) { p.fill(`M${m * 114} -384L${m * 112} -408C${m * 112} -420 ${m * 122} -420 ${m * 124} -410L${m * 136} -414C${m * 148} -412 ${m * 150} -400 ${m * 144} -386L${m * 134} -374Z`, SKIN, w); }
  else p.fill(oval(-77, -186, 13, 16), SKIN, w);
  p.fill(left, BLUE, w, [-100, 0, -50, 0, .9, .4]);
  p.fill('M-60 -322C-40 -344 40 -344 60 -322C68 -280 64 -230 60 -190C30 -180 -30 -180 -60 -190C-64 -230 -68 -280 -60 -322Z', BLUE, w, [-64, 0, 50, 0, .85, 0]); p.line('M-61 -206C-30 -196 30 -196 61 -206', 3.4); p.tint('M-60 -204C-30 -194 30 -194 60 -204L59 -192C30 -182 -30 -182 -59 -192Z', RED);
  if (!ask) { ball(p, 86, -206, 37, -.35, w * .8); } p.fill(right, BLUE, w, [40, 0, 110, 0, .35, 0]); if (!ask) p.fill(oval(66, -202, 13, 12), SKIN, w);
  p.fill('M-40 -336C-34 -308 34 -308 40 -336C30 -350 -30 -350 -40 -336Z', '#1b4699', w, [0, -346, 0, -310, .1, .6]);
  p.fill('M-31 -372C-33 -338 -18 -326 0 -326C18 -326 33 -338 31 -372Z', SKIN, w, [-30, 0, 24, 0, .7, 0]); for (const m of [-1, 1]) p.fill(oval(m * 33, -362, 7, 10), SKIN, w * .8); p.fill('M-30 -374C-31 -352 -24 -346 -14 -345C-4 -343 4 -343 14 -345C24 -346 31 -352 30 -374Z', '#8a5530', 2.6, [-30, 0, 24, 0, .6, 0]); p.line('M-12 -362L-11 -351M0 -362L0 -350M12 -362L11 -351', 2, '#5c351c');
  p.fill('M-36 -374C-40 -428 40 -428 36 -374Z', RED, w, [-36, 0, 30, 0, .8, 0]); p.line('M-14 -410C-18 -398 -18 -388 -17 -380M14 -410C18 -398 18 -388 17 -380M0 -412L0 -380', 2.6); p.fill(round(-40, -384, 80, 19, 9), CREAM, w); p.fill(oval(0, -418, 14), CREAM, w, [0, -430, 0, -404, 0, .5]);
}

/** A gull that has just picked off a ball. It comes towards us from the right, about 280 wide. flap: 0 is wings high, 1 is wings low. */
export function gull(p, flap = 0, w = 4.5) {
  const wing = (color, dots) => { p.fill('M-4 -15C22 -48 58 -60 84 -48C118 -42 146 -20 166 16C142 4 122 2 104 8C70 6 34 14 0 16Z', color, w, dots); p.fill('M122 -33C142 -22 156 -4 166 16C150 8 138 4 120 5C126 -8 126 -20 122 -33Z', NAVY, w * .6); p.tint(oval(141, -8, 4.5), '#fffaf0'); p.line('M18 2C44 -8 72 -12 100 -8M30 -14C52 -24 74 -28 98 -22', 2.6, '#8496b8'); }, deg = Math.PI / 180;
  p.at(4, -14, .92, () => wing('#b4c2da', [0, 0, 150, 0, .7, .2]), (54 - flap * 66) * deg, true);                                         /* the far one */
  p.fill('M44 -8C70 -14 92 -10 104 -2L98 8L106 18C84 22 60 18 44 12Z', '#fffaf0', w, [0, -10, 0, 20, 0, .6]);                                /* tail */
  p.line('M-8 18L-12 34M16 18L16 34', w * 1.3, '#f08a24'); ball(p, 2, 47, 37, .10, w * .8); p.line('M-24 36L-14 29L-4 34M8 34L18 29L26 35', w * 1.1, '#f08a24');
  p.fill('M-40 -20C-10 -34 34 -24 56 -6C52 16 14 28 -18 24C-44 20 -54 -6 -40 -20Z', '#fffaf0', w, [0, -16, 0, 24, 0, .65]);
  p.fill('M-30 -34C-38 -52 -70 -54 -78 -34C-84 -16 -70 -4 -54 -2C-40 0 -26 -14 -30 -34Z', '#fffaf0', w, [0, -30, 0, 4, 0, .45]); p.tint('M-48 -22C-40 -14 -34 -10 -26 -8L-24 -22L-36 -30Z', '#fffaf0');
  p.fill('M-77 -32L-108 -20C-112 -12 -106 -8 -100 -10L-74 -15Z', YELLOW, w * .8); p.line('M-101 -15L-78 -22', 2.4); p.tint(oval(-104, -14, 3.4), RED); p.tint(oval(-60, -32, 4.4), NAVY); p.line('M-70 -42L-55 -40', 3.4);
  p.at(0, -14, 1, () => wing('#dde5f1', [0, -50, 0, 16, 0, .55]), (-58 + flap * 70) * deg);                                                  /* the near one */
}
