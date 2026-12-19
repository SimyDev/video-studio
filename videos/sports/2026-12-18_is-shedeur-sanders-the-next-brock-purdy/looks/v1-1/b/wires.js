/* Above Atlanta at sunset. One bird on the top wire for every pass in a row, from right in front of us to far over the trees: brown
   thrashers, the state bird of Georgia. The spark of the call runs along underneath them. */
import { C, SPARK, box, oval, plane, poly, sheet, sky, striped } from './brush.js';
const VX = 1500, VY = 1132, X0 = 106, X1 = 918, NEAR = VX - X0, WIRES = [[996, C.cream, 15], [1058, C.mustard, 13], [1118, C.orange, 13], [1178, C.teal, 13]];
/** How large something is at x, and how high wire i hangs there. */
const size = (x) => (VX - x) / NEAR, hang = (x, i) => VY + (WIRES[i][0] - VY) * size(x) + 46 * Math.sin(Math.max(0, Math.min(1, (x - 30) / 940)) * Math.PI) * size(x);

/** A bird on a wire, with its beak to the right. 0, 0 is the wire between its feet. */
function bird(p, mood) {
  p.line('M-2 -14L-4 2M12 -14L12 2', 4.5, C.dark);
  p.fill('M-26 -44C-46 -14 -68 36 -78 88C-70 98 -54 96 -48 86C-38 46 -18 10 -2 -18Z', '#9a3f16', { shade: [-60, 0, -10, 40, 0, .85], light: [-80, 0, -40, 0, .75, 0] });
  p.fill('M-42 -46C-44 -94 -12 -124 22 -130C54 -130 62 -96 52 -64C44 -28 22 -6 -8 -6C-30 -8 -42 -24 -42 -46Z', '#fbe0b0', { shade: [0, -110, 34, 0, 0, .25, .9] });
  p.inside('M-42 -46C-44 -94 -12 -124 22 -130C54 -130 62 -96 52 -64C44 -28 22 -6 -8 -6C-30 -8 -42 -24 -42 -46Z', () => { for (const [x, y] of [[30, -88], [42, -78], [34, -68], [22, -58], [36, -52], [24, -42], [10, -36], [26, -28], [12, -22], [-4, -20], [0, -32]]) p.fill(`M${x - 4} ${y - 6}L${x + 4} ${y - 6}L${x} ${y + 7}Z`, '#6a2a10'); });
  p.fill('M-44 -44C-48 -96 -14 -126 18 -132C34 -126 30 -100 20 -80C8 -52 -14 -26 -38 -20C-42 -28 -44 -36 -44 -44Z', '#b54a18', { shade: [-30, -110, 10, -20, 0, .7], light: [-50, 0, -20, 0, .9, 0] });
  p.fill('M-40 -66C-32 -96 -4 -106 10 -94C12 -66 -10 -36 -48 -18C-50 -34 -48 -50 -40 -66Z', '#8a3512', { shade: [-20, -90, -10, -20, 0, .8], light: [-50, 0, -30, 0, .6, 0] }); p.line('M-34 -62C-20 -58 -6 -62 4 -74M-38 -46C-26 -42 -12 -46 -4 -56', 4, C.cream);
  p.at(22, -132, 1, () => {
    p.fill('M22 -8L58 2C50 10 34 12 20 8Z', C.dark); p.fill(oval(0, 0, 29, 27), '#b54a18', { shade: [0, -20, 14, 26, 0, .75], light: [-30, 0, -6, 0, .9, 0] }); p.fill('M4 10C14 2 26 2 29 6C26 20 14 27 2 27C-4 22 -2 14 4 10Z', '#fbe0b0', { shade: [0, 6, 0, 28, .1, .8] });
    p.fill(oval(10, -5, 8, 8), C.mustard); p.fill(oval(11.5, -5, 4.2, 4.2), C.dark); p.fill(oval(13, -7, 1.6, 1.6), C.cream); if (mood === 'sing') p.fill('M24 4L52 16C42 20 30 18 20 12Z', C.dark);
  }, mood === 'look' ? .34 : mood === 'sing' ? -.26 : 0);
}

export function prepare(k) {
  const s = { streak: k.stat('shedeur_record_streak') }, n = s.streak.value, rate = ((VX - X1) / NEAR) ** (1 / (n - 1)), r = k.rng(21);
  s.spots = Array.from({ length: n }, (_, i) => VX - NEAR * rate ** i); s.birds = ['', 'look', 'sing'].map((mood) => sheet(k, 200, 300, (p) => bird(p, mood), { ox: 100, oy: 180, size: 1.7 }));

  /* the city in the haze */
  s.city = sheet(k, 1240, 420, (p) => {
    const row = (color, seed, low, high, o) => { const q = k.rng(seed); for (let x = -90; x < 1160;) { const w = 30 + q() * 46, h = low + q() * high; p.fill(box(x, 300 - h, w, h + 120), color, { light: [x, 0, x + w * .6, 0, o, 0], shade: [0, 300 - h, 0, 420, 0, .35] }); if (q() < .4) p.line(`M${x + w / 2} ${300 - h}L${x + w / 2} ${300 - h - 24}`, 3, color); x += w + q() * 12; } };
    row('#d9633c', 4, 20, 70, .45); const T = '#b8452c', o = (x, w) => ({ light: [x, 0, x + w * .5, 0, .7, 0], shade: [x + w * .4, 0, x + w, 0, 0, .6] });
    p.fill(poly(300, 420, 300, 132, 306, 132, 306, 112, 314, 112, 338, 34, 341, 0, 344, 34, 368, 112, 376, 112, 376, 132, 382, 132, 382, 420), T, o(300, 82)); for (let i = 1; i < 5; i++) p.line(`M${338 - i * 5.6} ${34 + i * 18}L${344 + i * 5.6} ${34 + i * 18}`, 2.4, '#ffcf7a');
    p.fill('M640 420L640 96C640 76 712 76 712 96L712 420Z', T, o(640, 72)); p.fill(box(648, 72, 56, 14, 5), T); p.fill(poly(478, 420, 478, 150, 498, 150, 498, 128, 518, 106, 538, 128, 538, 150, 558, 150, 558, 420), T, o(478, 80)); p.fill(poly(776, 420, 776, 176, 812, 140, 848, 176, 848, 420), T, o(776, 72)); p.fill(poly(170, 420, 170, 170, 232, 148, 232, 420), T, o(170, 62));
    row('#8f3424', 9, 16, 52, .35); for (let i = 0; i < 90; i++) p.fill(box(-60 + r() * 1180, 226 + r() * 80, 4, 6), '#ffd27a');
  }, { ox: 80 });

  /* a city in a forest: crowns in rows, darker as they come closer */
  s.woods = [0, 1].map((part) => sheet(k, 1240, 820, (p) => {
    const q = k.rng(31 + part), rows = part ? [4, 5, 6] : [0, 1, 2, 3]; for (const j of rows) { const y = [70, 108, 158, 224, 316, 440, 590][j] - (part ? 200 : 0), R = [24, 34, 48, 66, 92, 130, 170][j], c = ['#8a3a2c', '#5e3b36', '#2f4a48', '#1b4a4c', '#123a42', '#0c2a33', '#081d26'][j];
      let d = `M-90 ${y + 500}`; for (let x = -90; x <= 1170; x += 20) d += `L${x} ${y + R * .3}`; p.fill(`${d}L1170 ${y + 500}Z`, c, { shade: [0, y, 0, y + 260, .2, .9] });
      for (let x = -90; x < 1170; x += R * .92) { const cx = x + (q() - .5) * R * .5, cy = y + (q() - .5) * R * .5 - (j === 4 && (Math.abs(cx - 962) < 56 || Math.abs(cx - 14) < 56) ? R * .42 : 0); for (const [a, b, e] of [[-.55, .22, .62], [.55, .26, .60], [0, -.12, .78]]) {
        const ox = cx + a * R, oy = cy + b * R, w = R * e, m = 11 + j * 2, turn = q() * 6; let o = ''; for (let i = 0; i <= m; i++) { const u = turn + i / m * Math.PI * 2, v = turn + (i - .5) / m * Math.PI * 2; o += i ? `Q${ox + Math.cos(v) * w * 1.26} ${oy + Math.sin(v) * w * 1.12} ${ox + Math.cos(u) * w} ${oy + Math.sin(u) * w * .88}` : `M${ox + Math.cos(u) * w} ${oy + Math.sin(u) * w * .88}`; }
        const lit = [.62, .60, .54, .46, .42, .36, .28][j]; p.fill(`${o}Z`, c, { ball: [ox - R * .3, oy - R * .4, R * 1.3, 0, 1], glow: [ox - w * .45, oy - w * .65, w * 1.05, lit * 1.15, 0] });
        if (j > 1) for (let i = 0; i < 9 + j * 4; i++) { const u = q() * 6.3, v = Math.sqrt(q()) * .84, x1 = ox + Math.cos(u) * w * v, y1 = oy + Math.sin(u) * w * v * .86, l = w * (.07 + q() * .05), up = k.sat(.40 - (Math.cos(u) * .5 + Math.sin(u) * .8) * v * .8); p.shine(oval(x1, y1, l, l * .52, -.5 + q()), x1 - l * .3, y1 - l * .4, l * 1.1, lit * up * 1.1, 0); p.dim(oval(x1 + l * .3, y1 + l * .62, l, l * .42, -.5 + q()), x1 + l * .3, y1 + l * .6, l, .55, 0); }       /* tufts of leaves */
      } } }
  }, { ox: 80, oy: 60 }));

  /* the pole next to us, with glass on it, and the next one down the line */
  s.pole = sheet(k, 260, 1300, (p) => {
    p.fill(poly(66, 0, 130, 0, 142, 1300, 56, 1300), '#34150d', { light: [60, 0, 96, 0, .55, 0], shade: [90, 0, 142, 0, 0, .9] }); p.fill(poly(58, 2, 98, -24, 138, 2), '#1c0b0a'); for (let i = 0; i < 26; i++) { const x = 70 + r() * 56, y = 20 + r() * 1200; p.line(`M${x} ${y}L${x + r() * 4 - 2} ${y + 50 + r() * 120}`, 2, '#1c0b0a'); }
    WIRES.forEach(([y]) => { const yy = y - 860 + 30; p.fill(box(120, yy + 6, 62, 14, 3), '#1c0b0a'); p.fill(`M152 ${yy + 8}L150 ${yy - 26}C150 ${yy - 46} 190 ${yy - 46} 190 ${yy - 26}L188 ${yy + 8}Z`, C.teal, { shade: [160, 0, 190, 0, 0, .8], light: [150, 0, 168, 0, .8, 0] }); p.line(`M146 ${yy - 10}L194 ${yy - 10}`, 6, '#185a5c'); });
    for (let i = 0; i < 4; i++) p.fill(box(40, 470 + i * 150, 30, 11, 3), '#8a4420');
  }, { ox: 0, oy: 30 });
  return s;
}

export function draw(k, t, s, t0) {
  const u = t - t0, d = Math.sin(u * .5), SX = 540, SY = 590, R = 392;
  const bg = sky(k, 'wires-sky', [[0, '#ffe7ae'], [.30, '#ffd291'], [.46, '#fdb078'], [.62, '#f58a5e'], [.78, '#dc6450'], [.92, '#ab4650'], [1, '#7c3648']], { x: SX, y: SY, far: 1250, count: 12, disc: R, color: '#fff2c8',
    extra: 'float y=p.y-sun.y, on=smoothstep(disc+1.5,disc-1.5,length(p-sun)); c=mix(c,mix(vec3(1.,.965,.82),vec3(.985,.72,.26),smoothstep(-280.,390.,y+g*60.)),on); float z=(y-288.)/34.; c=mix(c,vec3(.965,.52,.33),on*step(0.,z)*smoothstep(.06,-.06,abs(fract(z)-.5)-.09-z*.075));' });
  const far = plane(k, 'wires-far'), mid = plane(k, 'wires-mid'), near = plane(k, 'wires-near');
  far.lay(s.city, -80 - d * 3, 1012); mid.lay(s.woods[0], -80 - d * 6, 1216);
  /* the line, and everybody on it */
  near.fill(poly(946, 1018, 974, 1018, 982, 1580, 939, 1580), '#34150d', { light: [942, 0, 958, 0, .6, 0] });
  for (let i = WIRES.length - 1; i >= 0; i--) { const [, c, w] = WIRES[i]; for (let j = 0; j < 55; j++) { const x = 20 + j * 20; near.line(`M${x} ${hang(x, i)}L${x + 20} ${hang(x + 20, i)}`, w * size(x), c); } }
  s.spots.map((x, i) => [x, i]).reverse().forEach(([x, i]) => { const z = size(x) * .98, hop = Math.max(0, Math.sin(u * 2.2 - i * .4)) ** 8 * 5; near.lay(s.birds[i === 4 || i === 11 ? 1 : i === 8 || i === 2 ? 2 : 0], x - 100 * z, hang(x, 0) - 180 * z - hop * z, z); });
  near.lay(s.pole, -86 + d * 5, 830); const lens = plane(k, 'wires-lens'); lens.lay(s.woods[1], -80 - d * 10, 1460);
  const num = k.layer('wires-num'), type = k.layer('wires-type'); k.text(num, s.streak.show(), SX - 22, 650, { font: 'number', size: 500, fit: 580, align: 'center', color: '#8f2f10' });
  k.text(type, 'straight  completions', SX, 762, { size: 74, fit: 640, align: 'center', color: '#8f2f10' }); k.text(type, 'a  Browns  record', SX, 836, { size: 60, fit: 450, align: 'center', color: '#d9480f' });
  const sx = 590 + u * 26, spark = k.pass(`${SPARK} vec4 pixel(vec2 p){ return vec4(spark(p,at_,120.),0.); }`, { at_: [sx, hang(sx, 1)] }, { to: 'wires-spark' });
  return [bg, far.print({ haze: ['#f9a070', .34] }), mid.print({ haze: ['#f07a50', .10], dark: [.34, .34, .46] }), striped(k, 'wires-num', { deep: 34, dir: [.62, .78], list: [C.orange, C.mustard, '#f58a5e', '#ffdf9a'] }), near.print(), spark, lens.print({ dark: [.34, .40, .5] }), 'wires-type'];
}
export const finish = { glow: .22, from: .9 };
