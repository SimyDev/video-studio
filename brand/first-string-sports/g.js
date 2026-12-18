/* G · Shield crest: a team crest with an FS monogram and a ribbon. */
import { star, arc, rings } from './common.js';
let C, NAVY, DARK, ORANGE, WHITE, GOLD;
const use = (k) => { C = k.color; NAVY = C.base; DARK = C.dark; ORANGE = C.accent; WHITE = C.ink; GOLD = [C.hi, C.accent, C.lo]; };
const shield = () => { const p = new Path2D(); p.moveTo(200, 540); p.lineTo(540, 490); p.lineTo(880, 540); p.lineTo(880, 880); p.bezierCurveTo(880, 1130, 720, 1300, 540, 1410); p.bezierCurveTo(360, 1300, 200, 1130, 200, 880); p.closePath(); return p; };
export function draw(k, t, s) {
  use(k);
  const g = k.layer('crest'), P = shield();
  g.save(); g.filter = k.blur(26); g.translate(14, 26); g.fillStyle = 'rgba(0,0,0,.6)'; g.fill(P); g.restore();
  g.lineJoin = 'round';
  for (const [c, w] of [[DARK, 64], [WHITE, 44], [ORANGE, 28], [WHITE, 12]]) { g.strokeStyle = c; g.lineWidth = w; g.stroke(P); }
  g.fillStyle = k.ramp(g, 0, 500, 0, 1400, [[0, C.baseHi], [1, NAVY]]); g.fill(P);
  g.save(); g.clip(P);
  g.fillStyle = ORANGE; g.fillRect(0, 0, 1080, 690); g.fillStyle = WHITE; g.fillRect(0, 690, 1080, 10); g.fillStyle = DARK; g.fillRect(0, 700, 1080, 8);
  g.fillStyle = 'rgba(255,255,255,.05)'; g.beginPath(); g.moveTo(540, 400); g.lineTo(540, 1500); g.lineTo(1000, 1500); g.lineTo(1000, 400); g.fill();
  g.restore();
  g.fillStyle = C.on; for (const [x, y, r] of [[420, 618, 26], [540, 606, 34], [660, 618, 26]]) { star(g, x, y, r); g.fill(); }
  rings(k, g, 'FS', 540, 1045, { font: 'graduate', size: 320, align: 'center', color: WHITE }, [[DARK, 40], [ORANGE, 28], [DARK, 12]]);
  // the ribbon: a smile across the bottom, tails folded behind
  const cy = -420, R1 = 1560, R2 = 1665, a = .27;
  g.fillStyle = C.shade;
  for (const sgn of [-1, 1]) { const x = 540 + sgn * 425; g.beginPath(); g.moveTo(x - sgn * 70, 1145); g.lineTo(x + sgn * 70, 1145); g.lineTo(x + sgn * 30, 1200); g.lineTo(x + sgn * 70, 1255); g.lineTo(x - sgn * 70, 1255); g.closePath(); g.fill(); g.strokeStyle = DARK; g.lineWidth = 8; g.stroke(); }
  const band = new Path2D(); band.arc(540, cy, R2, Math.PI / 2 + a, Math.PI / 2 - a, true); band.arc(540, cy, R1, Math.PI / 2 - a, Math.PI / 2 + a); band.closePath();
  g.strokeStyle = DARK; g.lineWidth = 18; g.stroke(band); g.fillStyle = k.ramp(g, 0, 1130, 0, 1250, [[0, C.hi], [1, C.lo]]); g.fill(band);
  g.strokeStyle = WHITE; g.lineWidth = 4; for (const r of [R1 + 12, R2 - 12]) { g.beginPath(); g.arc(540, cy, r, Math.PI / 2 + a - .01, Math.PI / 2 - a + .01, true); g.stroke(); }
  arc(k, g, 'FIRST STRING', 540, cy, R2 - 30, Math.PI / 2, { font: 'graduate', size: 64, color: C.on, gap: .12, bottom: true, edge: C.on === C.ink ? DARK : C.hi, edgeWidth: 4 });
  k.text(g, 'SPORTS', 540, 1330, { font: 'black', size: 34, align: 'center', track: .5, color: WHITE });
  const bg = k.pass(`vec4 pixel(vec2 p){ float d=length(p-vec2(540.,900.)); return vec4(mix(lit,dark,smoothstep(0.,760.,d)),1.); }`, { lit: C.bgLit, dark: C.bgDark }, { to: 'bg', size: .5 });
  k.finish([bg, 'crest'], { grain: .015, vignette: .25 });
}
