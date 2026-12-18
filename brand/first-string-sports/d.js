/* D · Wood type: an old playbill, two inks on cream paper, a little out of register. */
import { star } from './common.js';
const NAVY = '#14213f', ORANGE = '#e5592a', PAPER = '#efe3c8';
export function draw(k, t, s) {
  const back = k.layer('back'); back.fillStyle = PAPER; back.fillRect(0, 0, 1080, 1920);
  const ink = k.layer('ink');
  ink.strokeStyle = NAVY; ink.lineWidth = 10; ink.strokeRect(84, 504, 912, 912); ink.lineWidth = 3; ink.strokeRect(106, 526, 868, 868);
  ink.fillStyle = NAVY; for (const [x, y] of [[106, 526], [974, 526], [106, 1394], [974, 1394]]) { star(ink, x, y, 22); ink.fill(); }
  k.text(ink, 'SPORTS EXPLAINED WITH DATA', 540, 610, { font: 'inter', size: 34, align: 'center', track: .3, color: NAVY });
  ink.fillRect(170, 640, 740, 4);
  const big = (w, y, fit) => { const o = { font: 'ultra', size: k.fill(w, fit, 'ultra'), align: 'center' };
    ink.globalCompositeOperation = 'source-over'; k.text(ink, w, 548, y + 6, { ...o, color: ORANGE });
    ink.globalCompositeOperation = 'multiply'; k.text(ink, w, 540, y, { ...o, color: NAVY }); ink.globalCompositeOperation = 'source-over'; };
  big('FIRST', 870, 740); big('STRING', 1080, 800);
  ink.fillStyle = ORANGE; ink.fillRect(106, 1128, 868, 150);
  k.text(ink, 'SPORTS', 540, 1238, { font: 'ultra', size: 104, align: 'center', track: .22, color: PAPER });
  ink.fillStyle = NAVY; for (const x of [470, 540, 610]) { star(ink, x, 1338, 20); ink.fill(); }
  const wear = k.pass(`vec4 pixel(vec2 p){ vec4 c=at(ink,p); float m=smoothstep(.18,.34,fb(p*.045)*.55+h(p)*.45); float sq=.92+.08*fb(p*.3); return c*m*sq; }`, { ink }, { to: 'wear' });
  k.finish(['back', wear], { print: .7, paper: .9, grain: .045, vignette: .18, base: PAPER });
}
