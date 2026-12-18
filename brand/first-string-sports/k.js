/* K · The jersey: the starter's shirt on a hanger, name on the back, number 1. */
import { arc, rings } from './common.js';
let C, NAVY, DARK, ORANGE, WHITE, GOLD;
const use = (k) => { C = k.color; NAVY = C.base; DARK = C.dark; ORANGE = C.accent; WHITE = C.ink; GOLD = [C.hi, C.accent, C.lo]; };
const shirt = () => { const p = new Path2D(); p.moveTo(400, 560); p.quadraticCurveTo(540, 620, 680, 560); p.lineTo(850, 600); p.lineTo(985, 770); p.lineTo(880, 860); p.lineTo(830, 800); p.lineTo(830, 1390); p.lineTo(250, 1390); p.lineTo(250, 800); p.lineTo(200, 860); p.lineTo(95, 770); p.lineTo(230, 600); p.closePath(); return p; };
export async function setup(k) {
  use(k);
  const mesh = k.canvas(1080, 1920, (g) => { const P = shirt(); g.fillStyle = NAVY; g.fill(P); g.save(); g.clip(P);
    g.fillStyle = 'rgba(255,255,255,.05)'; for (let y = 500; y < 1400; y += 9) for (let x = 90 + (y / 9 % 2) * 4.5; x < 1000; x += 9) { g.beginPath(); g.arc(x, y, 1.6, 0, 7); g.fill(); }
    g.fillStyle = k.ramp(g, 200, 0, 880, 0, [[0, 'rgba(0,0,0,.35)'], [.35, 'rgba(255,255,255,.06)'], [.65, 'rgba(0,0,0,.05)'], [1, 'rgba(0,0,0,.4)']]); g.fillRect(0, 0, 1080, 1920);
    g.restore(); }, 2);
  return { mesh };
}
export function draw(k, t, s) {
  use(k);
  const g = k.layer('shirt'), P = shirt();
  g.strokeStyle = '#9aa3b5'; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.moveTo(540, 568); g.lineTo(540, 500); g.arc(570, 500, 30, Math.PI, Math.PI * 1.9); g.stroke();
  g.lineWidth = 9; g.beginPath(); g.moveTo(300, 610); g.lineTo(540, 552); g.lineTo(780, 610); g.stroke();
  g.save(); g.filter = k.blur(22); g.translate(12, 24); g.fillStyle = 'rgba(0,0,0,.6)'; g.fill(P); g.restore();
  g.strokeStyle = DARK; g.lineWidth = 16; g.lineJoin = 'round'; g.stroke(P); g.drawImage(s.mesh, 0, 0, 1080, 1920);
  g.save(); g.clip(P);
  for (const [sgn, x0] of [[-1, 95], [1, 985]]) for (const [d, c, w] of [[56, ORANGE, 26], [92, WHITE, 12]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); const ax = x0 - sgn * d * .63, ay = 770 + d * .78; g.moveTo(ax - sgn * 60, ay - 75); g.lineTo(ax + sgn * 70, ay + 60); g.stroke(); }
  g.strokeStyle = ORANGE; g.lineWidth = 22; g.beginPath(); g.moveTo(390, 556); g.quadraticCurveTo(540, 620, 690, 556); g.stroke();
  for (const [y, c, h] of [[1300, ORANGE, 26], [1338, WHITE, 10]]) { g.fillStyle = c; g.fillRect(0, y, 1080, h); }
  g.restore();
  arc(k, g, 'FIRST STRING', 540, 1900, 1220, -Math.PI / 2, { font: 'graduate', size: 64, color: WHITE, gap: .1 });
  rings(k, g, '1', 540, 1225, { font: 'graduate', size: 500, align: 'center', color: WHITE }, [[DARK, 36], [ORANGE, 26], [DARK, 10]]);
  k.text(g, 'SPORTS', 540, 1470, { font: 'black', size: 46, align: 'center', track: .7, color: WHITE });
  const bg = k.pass(`vec4 pixel(vec2 p){ float d=length((p-vec2(540.,820.))*vec2(1.,.8)); vec3 c=mix(lit,dark,smoothstep(0.,820.,d)); return vec4(c,1.); }`, { lit: C.bgLit, dark: C.bgDark }, { to: 'bg', size: .5 });
  k.finish([bg, 'shirt'], { grain: .02, vignette: .3 });
}
