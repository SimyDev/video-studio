/* H · Roundel: a broadcast-style badge, italic FS with speed lines. */
import { arc } from './common.js';
let C, NAVY, DARK, ORANGE, WHITE, GOLD;
const use = (k) => { C = k.color; NAVY = C.base; DARK = C.dark; ORANGE = C.accent; WHITE = C.ink; GOLD = [C.hi, C.accent, C.lo]; };
export function draw(k, t, s) {
  use(k);
  const g = k.layer('badge'), cx = 540, cy = 960, disc = (r, f) => { g.fillStyle = f; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); };
  g.save(); g.filter = k.blur(24); g.translate(10, 24); disc(450, 'rgba(0,0,0,.6)'); g.restore();
  disc(450, DARK); disc(436, WHITE); disc(422, k.ramp(g, 0, 540, 0, 1380, [[0, C.hi], [1, C.lo]]));
  disc(296, WHITE); disc(282, DARK); disc(272, k.ball(g, cx, cy, 272, [[0, C.baseHi], [1, NAVY]], cx - 80, cy - 120));
  arc(k, g, 'FIRST STRING', cx, cy, 330, -Math.PI / 2, { font: 'black', size: 64, color: C.on, gap: .14 });
  arc(k, g, 'SPORTS', cx, cy, 390, Math.PI / 2, { font: 'black', size: 64, color: C.on, gap: .34, bottom: true });
  for (const sgn of [-1, 1]) { g.fillStyle = C.on; g.beginPath(); g.arc(cx + sgn * 359, cy + 4, 11, 0, 7); g.fill(); }
  g.save(); g.beginPath(); g.arc(cx, cy, 272, 0, 7); g.clip();
  g.fillStyle = ORANGE; for (const [y, x0, w] of [[880, 250, 190], [940, 210, 200], [1000, 240, 150]]) { g.beginPath(); g.moveTo(x0 + 16, y); g.lineTo(x0 + w + 16, y); g.lineTo(x0 + w, y + 26); g.lineTo(x0, y + 26); g.closePath(); g.fill(); }
  g.restore();
  for (const [c, w] of [[DARK, 18]]) k.text(g, 'FS', 560, 1062, { font: 'blackit', size: 290, align: 'center', color: c, edge: c, edgeWidth: w });
  k.text(g, 'FS', 560, 1062, { font: 'blackit', size: 290, align: 'center', color: k.ramp(g, 0, 840, 0, 1060, [[0, C.ink], [1, C.inkLo]]) });
  const bg = k.pass(`vec4 pixel(vec2 p){ float d=length(p-vec2(540.,900.)); vec3 c=mix(lit,dark,smoothstep(0.,760.,d)); c+=.025*step(.5,fract((p.x+p.y)/48.)); return vec4(c,1.); }`, { lit: C.bgLit, dark: C.bgDark }, { to: 'bg', size: .5 });
  k.finish([bg, 'badge'], { grain: .015, vignette: .25 });
}
