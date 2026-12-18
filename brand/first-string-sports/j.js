/* J · Laurel: a championship mark, 1ST inside a wreath. */
let C, NAVY, DARK, ORANGE, WHITE, GOLD;
const use = (k) => { C = k.color; NAVY = C.base; DARK = C.dark; ORANGE = C.accent; WHITE = C.ink; GOLD = [C.hi, C.accent, C.lo]; };
export function draw(k, t, s) {
  use(k);
  const g = k.layer('mark'), cx = 540, cy = 900, R = 330;
  const leafFill = k.ramp(g, 0, 560, 0, 1240, [[0, GOLD[0]], [.5, GOLD[1]], [1, GOLD[2]]]);
  for (const sgn of [-1, 1]) {
    const from = Math.PI / 2 + sgn * .28, to = Math.PI / 2 + sgn * 2.35, n = 11;
    g.strokeStyle = leafFill; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i <= 40; i++) { const a = from + (to - from) * i / 40; g.lineTo(cx + R * Math.cos(a), cy + R * Math.sin(a)); } g.stroke();
    for (let i = 0; i < n; i++) {
      const a = from + (to - from) * (i + .5) / n, size = 1 - i / n * .45, tang = a + sgn * Math.PI / 2;
      for (const side of [-1, 1]) {
        const off = R + side * 34 * size, x = cx + off * Math.cos(a), y = cy + off * Math.sin(a);
        g.save(); g.translate(x, y); g.rotate(tang + side * sgn * .5); g.fillStyle = leafFill; g.strokeStyle = C.shade; g.lineWidth = 4;
        g.beginPath(); g.ellipse(0, 0, 46 * size, 17 * size, 0, 0, 7); g.fill(); g.stroke();
        g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 3; g.beginPath(); g.moveTo(-34 * size, 0); g.lineTo(30 * size, 0); g.stroke(); g.restore();
      }
    }
  }
  k.text(g, '1', 515, 1060, { font: 'abril', size: 470, align: 'center', color: C.dark, edge: C.dark, edgeWidth: 16 });
  k.text(g, '1', 515, 1060, { font: 'abril', size: 470, align: 'center', color: k.ramp(g, 0, 720, 0, 1060, [[0, WHITE], [1, C.inkLo]]) });
  k.text(g, 'ST', 640, 800, { font: 'abril', size: 110, color: GOLD[1], edge: C.dark, edgeWidth: 6 });
  k.text(g, 'FIRST STRING', 540, 1370, { font: 'abril', size: k.fill('FIRST STRING', 800, 'abril'), align: 'center', color: WHITE, track: .04 });
  k.text(g, 'SPORTS', 540, 1446, { font: 'black', size: 40, align: 'center', track: .9, color: GOLD[1] });
  g.fillStyle = GOLD[1]; g.fillRect(170, 1428, 200, 4); g.fillRect(710, 1428, 200, 4);
  const bg = k.pass(`vec4 pixel(vec2 p){ float d=length(p-vec2(540.,900.)); vec3 c=mix(lit,dark,smoothstep(0.,780.,d)); c+=gold*.12*smoothstep(380.,0.,d); return vec4(c,1.); }`, { lit: C.bgLit, dark: C.bgDark, gold: C.accent }, { to: 'bg', size: .5 });
  k.finish([bg, 'mark'], { glow: .12, from: .75, grain: .015, vignette: .3 });
}
