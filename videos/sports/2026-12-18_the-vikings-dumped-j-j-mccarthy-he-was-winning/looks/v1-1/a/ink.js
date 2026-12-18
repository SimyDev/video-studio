/* The brushes of the barefoot case: dark figures with light on one side, bare footprints, a hat, a football and a BLT. */
export const INK = '#0b0812', DEEP = '#191128', VIOLET = '#3b2b63', HAZE = '#7d69a3', BONE = '#f6ead2', GOLD = '#ffb938', AMBER = '#c8701f', RUST = '#7a3418', GREEN = '#2c6b52';

/** Runs paint on g, moved, turned and scaled. */
export function at(g, x, y, size, turn, paint, mirror = false) { g.save(); g.translate(x, y); if (turn) g.rotate(turn); g.scale(mirror ? -size : size, size); paint(g); g.restore(); }

/** A dark shape with light on the side that faces the light. [dx, dy] points at the light. `soft` is a second, wider and dimmer edge. */
export function lit(k, w, h, paint, { body = INK, edge = GOLD, dim = VIOLET, to = [-5, -3], soft = 3, size = 1.5 } = {}) {
  const shape = k.canvas(w, h, (g) => { g.fillStyle = '#ffffff'; g.strokeStyle = '#ffffff'; paint(g); }, size);
  const tint = (color, cut) => k.canvas(w, h, (g) => {
    g.drawImage(shape, 0, 0, w, h); if (cut) { g.globalCompositeOperation = 'destination-in'; g.drawImage(shape, -to[0] * cut, -to[1] * cut, w, h); }
    g.globalCompositeOperation = 'source-in'; g.fillStyle = color; g.fillRect(0, 0, w, h); }, size);
  const c = k.canvas(w, h, (g) => { g.drawImage(tint(edge, 0), 0, 0, w, h); g.drawImage(tint(dim, 1), 0, 0, w, h); g.filter = `blur(${2.5 * size}px)`; g.globalCompositeOperation = 'source-atop'; g.drawImage(tint(body, soft), 0, 0, w, h); g.drawImage(tint(body, soft + 1), 0, 0, w, h); }, size);
  c.shape = shape; return c;
}

/** One bare footprint, toes up, about 120 high at size 1. */
export function foot(g, x, y, size, turn, left, flat = 1) {
  g.save(); g.translate(x, y); g.scale(1, flat); g.rotate(turn); g.scale(left ? -size : size, size);
  g.beginPath(); g.moveTo(0, 50); g.bezierCurveTo(-20, 50, -24, 34, -19, 16); g.bezierCurveTo(-15, 0, -27, -10, -30, -26); g.bezierCurveTo(-32, -44, -14, -51, 2, -48); g.bezierCurveTo(20, -45, 28, -36, 27, -20); g.bezierCurveTo(26, 0, 21, 10, 20, 26); g.bezierCurveTo(19, 43, 14, 50, 0, 50); g.fill();
  for (const [a, b, w, h] of [[-19, -65, 10.5, 12.5], [-1, -67, 7, 9.5], [11.5, -62, 6.2, 8.4], [21.5, -54, 5.5, 7.4], [29.5, -44, 4.8, 6.4]]) { g.beginPath(); g.ellipse(a, b, w, h, a * .012, 0, 7); g.fill(); }
  g.restore();
}

/** A football on its side, 2 x `w` long. */
export function ball(g, x, y, w, turn = -.5, { body = '#8a421d', light = '#e08a3c', lace = BONE } = {}) {
  g.save(); g.translate(x, y); g.rotate(turn); const h = w * .6, shape = () => { g.beginPath(); g.moveTo(-w, 0); g.bezierCurveTo(-w * .62, -h * 1.12, w * .62, -h * 1.12, w, 0); g.bezierCurveTo(w * .62, h * 1.12, -w * .62, h * 1.12, -w, 0); };
  shape(); const q = g.createLinearGradient(0, -h, 0, h); q.addColorStop(0, light); q.addColorStop(.55, body); q.addColorStop(1, '#2c1210'); g.fillStyle = q; g.fill(); g.save(); shape(); g.clip();
  g.strokeStyle = lace; g.lineWidth = w * .1; for (const m of [-1, 1]) { g.beginPath(); g.moveTo(m * w * .64, -h); g.quadraticCurveTo(m * w * .78, 0, m * w * .64, h); g.stroke(); } g.restore();
  g.lineCap = 'round'; g.lineWidth = w * .07; g.strokeStyle = lace; g.beginPath(); g.moveTo(-w * .32, -h * .2); g.lineTo(w * .32, -h * .2); g.stroke(); for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i * w * .14, -h * .38); g.lineTo(i * w * .14, -h * .02); g.stroke(); }
  g.restore();
}

/** The man with the hat, from behind. 0, 0 is the middle of the brim, and his coat runs down to 900. */
export function detective(g) {
  const p = (d) => g.fill(new Path2D(d));
  p('M-104 -4C-108 -60 -102 -106 -80 -128C-60 -146 -30 -130 -4 -118C24 -134 62 -148 84 -126C104 -102 108 -58 107 -6Z');
  p('M-186 16C-158 -14 -118 -24 -104 -20L107 -22C134 -26 168 -14 190 4C160 42 84 56 0 56C-84 56 -156 48 -186 16Z');
  p('M-78 30L-72 120L74 120L80 30Z'); p('M-84 30C-100 52 -118 84 -130 164L0 204L138 160C124 82 104 50 86 28Z');
  p('M-122 132C-184 156 -282 172 -322 236C-352 300 -364 480 -376 940L384 940C374 480 358 300 330 236C292 170 192 154 124 132Z');
}
export function detectiveSeams(g) {
  g.lineCap = 'round'; g.strokeStyle = 'rgba(125,105,163,.34)'; g.lineWidth = 4; const s = (d) => g.stroke(new Path2D(d));
  s('M-106 -22C-40 -8 40 -8 108 -24'); s('M-104 -42C-40 -26 40 -26 108 -44'); s('M-60 -110C-30 -92 30 -92 64 -112');
  s('M-130 164C-60 194 60 194 138 160'); s('M-98 84C-50 108 50 108 104 80'); s('M0 200C6 400 2 600 4 900'); s('M-250 190C-230 250 -226 420 -240 620'); s('M256 190C238 250 234 420 246 620'); s('M-356 480C-200 520 200 520 364 480'); s('M-358 530C-200 570 200 570 366 530');
}

/** A Viking on a bar stool, from behind. 0, 0 is the seat, the tips of the horns are at -236. */
export function viking(g, arm) {
  const p = (d) => g.fill(new Path2D(d));
  p('M-60 2C-72 -50 -78 -96 -58 -118C-42 -134 42 -134 58 -118C78 -96 72 -50 60 2Z');
  g.beginPath(); for (let i = 0; i <= 14; i++) { const a = Math.PI * (1 - i / 14), d = i % 2 ? 1 : 1.14; g.lineTo(Math.cos(a) * 62 * d, -112 - Math.sin(a) * 26 * d); } g.lineTo(54, -92); for (let i = 0; i <= 8; i++) g.lineTo(54 - i * 13.5, i % 2 ? -82 : -96); g.fill();
  p('M-27 -126C-31 -160 31 -160 27 -126Z'); p('M-35 -148C-36 -206 36 -206 35 -148Z'); g.fillRect(-38, -156, 76, 11);
  for (const m of [1, -1]) { g.save(); g.scale(m, 1); p('M28 -170C58 -164 80 -186 74 -238C64 -206 50 -196 26 -192Z'); g.restore(); }
  p('M-24 -134C-32 -110 -30 -92 -24 -74L-16 -74C-18 -96 -14 -112 -10 -130Z'); p('M24 -134C32 -110 30 -92 24 -74L16 -74C18 -96 14 -112 10 -130Z');
  if (arm) p('M50 -116C86 -110 104 -86 100 -62L112 -116L96 -120L84 -90C76 -104 64 -112 50 -116Z'); else p('M52 -112C80 -100 96 -78 98 -60L84 -54C76 -70 62 -84 50 -90Z'); p('M-52 -112C-80 -100 -96 -78 -98 -60L-84 -54C-76 -70 -62 -84 -50 -90Z');
}

/** The sandwich: 2 x 100 wide, standing on 0, with a pick through it. */
export function blt(g, r) {
  const wave = (y, high, n, seed, color, edge) => { g.beginPath(); g.moveTo(-104, y - high * .4); for (let i = 0; i <= n; i++) { const x = -106 + 212 * i / n; g.quadraticCurveTo(x - 106 / n, y + (i % 2 ? 1 : -.2) * high + Math.sin(i * 2.1 + seed) * 3, x, y + (i % 2 ? .2 : .75) * high); } g.lineTo(104, y - high * .5); g.closePath(); g.fillStyle = color; g.fill(); if (edge) { g.strokeStyle = edge; g.lineWidth = 2.6; g.stroke(); } };
  const slab = (y, h, bulge) => { const q = g.createLinearGradient(0, y - h - bulge, 0, y); q.addColorStop(0, '#dd9a42'); q.addColorStop(.3, '#a85a1e'); q.addColorStop(.55, '#e2b673'); q.addColorStop(1, '#b8752f'); g.fillStyle = q; g.beginPath(); g.moveTo(-96, y); g.bezierCurveTo(-108, y - 6, -106, y - h, -90, y - h); g.quadraticCurveTo(0, y - h - bulge, 90, y - h); g.bezierCurveTo(106, y - h, 108, y - 6, 96, y); g.closePath(); g.fill(); g.strokeStyle = '#8a4a1a'; g.lineWidth = 3; g.stroke(); for (let i = 0; i < 26; i++) { g.fillStyle = 'rgba(120,62,20,.35)'; g.beginPath(); g.ellipse(-84 + r() * 168, y - h * (.25 + r() * .55), 3.4, 2, 0, 0, 7); g.fill(); } };
  slab(0, 25, 2); wave(-30, 13, 9, 2, '#3f7a30', '#8fbe4e');
  for (const x of [-58, 6, 64]) { const q = g.createLinearGradient(0, -50, 0, -32); q.addColorStop(0, '#ff7350'); q.addColorStop(1, '#a32617'); g.fillStyle = q; g.beginPath(); g.roundRect(x - 36, -51, 70, 18, 8); g.fill(); g.fillStyle = 'rgba(255,220,180,.7)'; g.fillRect(x - 24, -48, 34, 3); }
  for (const [y, s] of [[-58, 0], [-67, 1.4]]) { g.lineCap = 'round'; for (const [w, c, d] of [[12, '#7a2415', 0], [4, '#f0a884', -1]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (let x = -102; x <= 102; x += 6) g[x === -102 ? 'moveTo' : 'lineTo'](x, y + d + Math.sin(x * .085 + s) * 5); g.stroke(); } }
  wave(-76, 12, 11, 5, '#34702a', '#96c452'); slab(-84, 26, 20);
  g.strokeStyle = '#ffe9bf'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, -116); g.lineTo(0, -176); g.stroke(); g.fillStyle = '#86a044'; g.beginPath(); g.ellipse(0, -150, 13, 16, 0, 0, 7); g.fill(); g.fillStyle = '#e2502e'; g.beginPath(); g.arc(0, -139, 5, 0, 7); g.fill();
}

/* Snow in the air, for a pass: three sheets of it, the nearest is the largest. Gives how white it is. */
export const FLAKES = `
float flakes(vec2 p, float size, float fall, float seed){ vec2 q=p/size; q.y-=t*fall; q.x+=sin(q.y*.7+seed)*.35+t*.12; vec2 g=floor(q); vec2 o=vec2(h(g+seed),h(g+seed+7.))*.6+.2; float d=length(fract(q)-o), r=.05+.09*h(g+seed+3.); return smoothstep(r,r*.35,d)*step(.45,h(g+seed+11.)); }
float snowing(vec2 p){ return flakes(p,46.,1.5,1.)*.45+flakes(p,88.,1.15,5.)*.7+flakes(p,190.,.9,9.)*.55; }`;
