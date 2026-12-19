/* The people. One small hero that every film has: a plain orange helmet, and the costume of that film. Brady has a silver helmet and Purdy a
   gold one, plain too: no logos and no likeness. 0, 0 is between the feet, and a person is about 260 high. */
import { fill, grad, inside, line, oval } from './oil.js';
/* light, middle, dark, stripe, the line next to the stripe */
export const ORANGE = ['#ffa040', '#f0641c', '#a03010', '#fff0d0', '#4a2412'], SILVER = ['#fbfaf2', '#b6bfcc', '#56637e', '#e8f0ff', '#1f3a78'], GOLD = ['#ffeaa4', '#d8a544', '#7a4c16', '#fff6da', '#a01c20'];
/** A limb that gets thinner, with a light side. */
export function limb(g, x0, y0, x1, y1, w0, w1, c, d = c) {
  const a = Math.atan2(y1 - y0, x1 - x0), s = Math.sin(a), q = Math.cos(a), p = new Path2D();
  p.moveTo(x0 - s * w0, y0 + q * w0); p.lineTo(x1 - s * w1, y1 + q * w1); p.arc(x1, y1, w1, a + Math.PI / 2, a - Math.PI / 2, true); p.lineTo(x0 + s * w0, y0 - q * w0); p.arc(x0, y0, w0, a - Math.PI / 2, a + Math.PI / 2, true); p.closePath();
  fill(g, p, c === d ? c : grad(g, x0 + s * w0, y0 - q * w0, x0 - s * w0, y0 + q * w0, c, d));
}
/** The helmet from the side, looking right. r is how wide it is to each side. */
export function helmet(g, x, y, r = 26, turn = 0, skin = '#5b3320', [a, b, c, w] = ORANGE) {
  g.save(); g.translate(x, y); g.rotate(turn); g.scale(r / 26, r / 26);
  fill(g, 'M2 4L22 4C24 14 20 24 8 26L-6 24Z', skin);
  fill(g, 'M-25 6C-29 -14 -14 -29 4 -28C20 -27 28 -14 27 -3L12 -2C8 4 9 12 4 17C-2 24 -14 25 -20 20C-24 16 -24 12 -25 6Z', grad(g, -18, -26, 10, 26, a, b, c));
  line(g, 'M-24 -6C-20 -22 -6 -28 8 -27', 4.5, w); fill(g, oval(-4, 4, 4, 5), c);
  line(g, 'M10 6C20 8 28 8 33 6L32 18C28 25 18 25 9 21M31 11L14 13', 3.2, '#f3ead6');
  g.restore();
}
/** The helmet from behind. */
export function back(g, x, y, r = 26, [a, b, c, w, s] = ORANGE) {
  g.save(); g.translate(x, y); g.scale(r / 26, r / 26); fill(g, 'M-25 2C-27 -18 -14 -29 0 -29C14 -29 27 -18 25 2C25 14 20 24 12 25C6 21 -6 21 -12 25C-20 24 -25 14 -25 2Z', grad(g, -22, -22, 22, 20, a, b, c));
  fill(g, 'M-5 -29C-5 -10 -5 6 -4 22L4 22C5 6 5 -10 5 -29Z', s); line(g, 'M-8 -28C-8 -10 -8 6 -7 22M8 -28C8 -10 8 6 7 22', 2.6, w); g.restore();
}
/** A football on its way, nose to the left. */
export function ball(g, r = 30) { const z = r / 30; g.save(); g.scale(z, z); fill(g, 'M-48 0C-30 -30 30 -30 48 0C30 30 -30 30 -48 0Z', grad(g, -10, -26, 12, 26, '#e08a44', '#a24a1c', '#541f0c')); line(g, 'M-28 -18C-33 -6 -33 6 -28 18M28 -18C33 -6 33 6 28 18', 5, '#fff3da'); line(g, 'M-14 -9L14 -9M-9 -14L-9 -4M0 -14L0 -4M9 -14L9 -4', 3, '#fff3da'); g.restore(); }

/** Anybody, from a pose and a costume. The pose has points: neck, hip, head [x, y, turn], arms and legs [[elbow], [hand]], the far one first; `behind`: seen from behind.
 *  The costume has coat, leg [light, dark], boot, skin, belt, hem (how far the coat hangs down), helmet. */
export function man(g, { neck = [0, -206], hip = [0, -112], head, arms = [], legs = [], behind = false, face = 1, wide = 36, nearArmFirst = false }, { coat = ['#9a5428', '#4a2010'], sleeve = coat, leg = ['#f4e6c8', '#b89a74'], boot = '#1c0c0a', skin = '#5b3320', belt = null, hem = 0, trim = null, collar = null, helmet: h = ORANGE, extra = null } = {}) {
  const [nx, ny] = neck, [hx, hy] = hip, H = head ?? [nx, ny - 30, 0];
  const arm = (a, s) => { if (!a) return; const [[ex, ey], [x, y]] = a, sx = nx + s * (wide - 5); limb(g, sx, ny + 15, ex, ey, 14, 12, ...sleeve); limb(g, ex, ey, x, y, 12, 9, ...sleeve); if (trim) line(g, `M${x - (x - ex) * .18 - 8} ${y - (y - ey) * .18}L${x - (x - ex) * .18 + 8} ${y - (y - ey) * .18}`, 6, trim); fill(g, oval(x, y, 9.5, 9.5), skin); };
  const lg = (a, s) => { if (!a) return; const [[kx, ky], [x, y]] = a; limb(g, hx + s * 13, hy, kx, ky, 19, 15, ...leg); limb(g, kx, ky, x, y - 8, 15, 10, ...leg); limb(g, kx * .35 + x * .65, ky * .35 + y * .65, x, y - 8, 12.5, 11, boot); if (behind || !face) fill(g, oval(x, y - 4, 15, 8), boot); else fill(g, `M${x - face * 11} ${y - 14}L${x + face * 9} ${y - 15}L${x + face * 28} ${y - 3}L${x + face * 28} ${y + 2}L${x - face * 13} ${y + 2}Z`, boot); };
  if (!nearArmFirst) arm(arms[0], behind ? -1 : -.55); lg(legs[0], -1); lg(legs[1], 1);
  const a = Math.atan2(hx - nx, hy - ny), T = new Path2D(); g.save(); g.translate(nx, ny); g.rotate(-a); const L = Math.hypot(hx - nx, hy - ny), w = wide, e = L + 10 + hem, q = w * .76 + hem * .34;
  T.moveTo(-w, 10); T.quadraticCurveTo(-w * .7, -6, 0, -7); T.quadraticCurveTo(w * .7, -6, w, 10); T.quadraticCurveTo(w * 1.0, L * .45, w * .74, L * .72); T.lineTo(q, e); T.quadraticCurveTo(0, e + 7, -q, e); T.lineTo(-w * .74, L * .72); T.quadraticCurveTo(-w, L * .45, -w, 10); T.closePath();
  fill(g, T, grad(g, -w, 0, w, L * .6, coat[0], [.45, coat[2] ?? coat[0]], coat[1])); if (hem > 24) line(g, `M0 ${L * .8}L0 ${e}`, 3, coat[1]);
  if (behind) line(g, `M0 0L0 ${L * .7}`, 2.6, coat[1]); else line(g, `M${w * .3} -2C${w * .5} ${L * .3} ${w * .4} ${L * .6} ${w * .3} ${e - 4}`, 3, coat[1]);
  if (belt) fill(g, `M${-w * .78} ${L * .78}Q0 ${L * .78 + 7} ${w * .78} ${L * .78}L${w * .8} ${L * .78 + 15}Q0 ${L * .78 + 22} ${-w * .8} ${L * .78 + 15}Z`, belt); if (collar) fill(g, `M${-w * .5} -8L${w * .5} -8L${w * .42} 6Q0 12 ${-w * .42} 6Z`, collar); extra?.(g, L, w); g.restore();
  arm(arms[1], behind ? 1 : .55); if (nearArmFirst) arm(arms[0], -1);
  if (behind) back(g, H[0], H[1], 29, h); else { if (face < 0) { g.save(); g.translate(H[0], H[1]); g.scale(-1, 1); helmet(g, 0, 0, 29, H[2] ?? 0, skin, h); g.restore(); } else helmet(g, H[0], H[1], 29, H[2] ?? 0, skin, h); }
}

/** In a brown velvet dinner jacket, from behind, with the ball under his arm. */
export function star(g) {
  limb(g, -13, -126, -22, -10, 19, 12, '#4a2014', '#1c0c0e'); limb(g, 14, -126, 24, -10, 19, 12, '#34160f', '#140809'); fill(g, 'M-36 -8C-30 -14 -16 -14 -12 -6L-12 2L-38 2Z', '#0c0608'); fill(g, 'M38 -8C32 -14 16 -14 12 -6L12 2L40 2Z', '#0c0608');
  limb(g, -37, -194, -55, -148, 14, 12, '#8a4a22', '#44200f'); limb(g, -55, -148, -50, -108, 12, 9, '#8a4a22', '#44200f'); fill(g, oval(-50, -98, 8, 10), '#5b3320');
  fill(g, 'M-41 -196C-35 -211 -14 -214 0 -214C14 -214 35 -211 41 -196C42 -168 28 -150 29 -134C31 -118 35 -108 36 -96C18 -90 -18 -90 -36 -96C-35 -108 -31 -118 -29 -134C-28 -150 -42 -168 -41 -196Z', grad(g, -42, -200, 42, -110, '#a35a2a', '#6a3418', '#36180c'));
  line(g, 'M0 -210L0 -94', 3, '#2a1008'); line(g, 'M-38 -186C-32 -160 -27 -146 -29 -130M38 -186C32 -160 27 -146 29 -130', 3.4, '#2a1008');
  fill(g, 'M-16 -216L16 -216L14 -206C6 -202 -6 -202 -14 -206Z', '#f6e7c8');
  limb(g, 40, -196, 56, -150, 15, 13, '#5c2c14', '#36180c'); g.save(); g.translate(50, -132); g.rotate(-.5); fill(g, 'M-34 0C-20 -22 20 -22 34 0C20 22 -20 22 -34 0Z', grad(g, 0, -18, 0, 18, '#b5602a', '#7a3214', '#4a1c0c')); line(g, 'M-22 -12L-22 12M22 -12L22 12', 3.4, '#f6e7c8'); g.restore(); limb(g, 56, -150, 36, -126, 12, 9, '#5c2c14', '#36180c'); fill(g, oval(31, -124, 9, 8), '#5b3320');
  back(g, 0, -238, 30);
}
/** On one leg, like a crane: a loose cream suit with a brown sash that flies behind him. */
export function crane(g, sway = 0) {
  const A = '#fff3d6', B = '#c9a878';
  line(g, `M-18 -128C-60 ${-118 + sway} -96 ${-146 + sway} -140 ${-120 + sway * 2}`, 11, '#8a4a22'); line(g, `M-18 -126C-56 ${-100 + sway} -90 ${-112 + sway} -124 ${-84 + sway * 2}`, 9, '#5c2c14');
  limb(g, -36, -190, -84, -226, 13, 12, A, B); limb(g, -84, -226, -128, -206, 14, 17, A, B); limb(g, -126, -207, -142, -190, 7, 5, '#6a3c26');
  limb(g, -4, -116, -6, -62, 19, 17, A, B); limb(g, -6, -62, 0, -16, 18, 13, A, B); fill(g, 'M-10 -14L10 -14L24 -2L24 3L-11 3Z', '#3a1a10');
  fill(g, 'M-40 -190C-30 -206 22 -208 34 -192C36 -164 22 -140 22 -116C6 -106 -14 -106 -26 -114C-28 -144 -42 -162 -40 -190Z', grad(g, -38, -200, 34, -120, A, '#f0dcb4', B)); line(g, 'M-8 -204C2 -186 12 -170 -14 -134', 4, '#b48a58');
  limb(g, 8, -118, 62, -134, 20, 17, A, B); limb(g, 62, -134, 46, -84, 17, 13, A, B); fill(g, 'M36 -82L56 -82L64 -66L58 -60L38 -68Z', '#3a1a10');
  fill(g, 'M-28 -130C-10 -124 10 -124 24 -130L24 -114C8 -108 -14 -108 -28 -114Z', '#6a3418');
  limb(g, 30, -192, 78, -222, 13, 12, A, B); limb(g, 78, -222, 122, -250, 14, 17, A, B); limb(g, 122, -250, 142, -240, 7, 5, '#6a3c26');
  helmet(g, 2, -232, 30, -.06);
}
/** Leaning back with all his weight, on a rope that runs to the right. */
export function puller(g) {
  const A = '#f4e6c8', B = '#b89a74', C = '#7a3c1a', D = '#4a2010';
  limb(g, 0, -96, 44, -52, 18, 15, A, B); limb(g, 44, -52, 70, -8, 15, 11, A, B); fill(g, 'M60 -14L80 -14L90 2L58 4Z', '#2a100a');
  limb(g, -8, -94, 14, -48, 19, 16, A, B); limb(g, 14, -48, 24, -6, 15, 11, A, B); fill(g, 'M14 -12L34 -12L44 3L12 4Z', '#2a100a');
  fill(g, 'M-62 -166C-50 -184 -14 -180 -4 -164C2 -140 14 -116 12 -94C0 -84 -18 -86 -26 -92C-34 -118 -58 -136 -62 -166Z', grad(g, -60, -170, 14, -96, '#9a5428', C, D));
  limb(g, -22, -160, 32, -136, 13, 11, C, D); limb(g, 32, -136, 78, -132, 11, 8, C, D); limb(g, -40, -158, 8, -124, 13, 11, '#9a5428', D); limb(g, 8, -124, 58, -130, 11, 8, '#9a5428', D); fill(g, oval(62, -131, 9, 8), '#5b3320'); fill(g, oval(82, -132, 9, 8), '#5b3320');
  helmet(g, -48, -200, 29, -.22);
}
