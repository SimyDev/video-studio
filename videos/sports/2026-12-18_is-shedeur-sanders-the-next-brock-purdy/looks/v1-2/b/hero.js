/* The one small hero that every film has: a plain orange helmet, and the costume of that film. About 260 high from head to foot. */
import { C, INK, fill, group, hatch, inside, limb, line, oval, shape } from './ink.js';
const SHADE = 'rgba(58,32,90,.30)';
/** The helmet from the front. r is half as wide as it is. */
export function front(g, x, y, r = 34) {
  g.save(); g.translate(x, y); g.scale(r / 34, r / 34);
  const shell = 'M-33 8C-38 -24 -22 -40 0 -40C22 -40 38 -24 33 8C33 20 29 29 22 33L-22 33C-29 29 -33 20 -33 8Z'; shape(g, shell, C.orange, { w: 3, dark: ['M-40 -44L-12 -44C-26 -20 -24 10 -16 36L-40 36Z', '#d8501a'], lines: [[-40, -40, 30, 76], { gap: 5, w: 1.3, a: -.7, fade: [-34, 0, -14, 0] }] });
  shape(g, 'M-6 -40L6 -40L5 -8L-5 -8Z', C.dark, { w: 1.8 }); line(g, 'M-10 -39L-8 -8M10 -39L8 -8', 3, C.cream); line(g, 'M14 -30C22 -24 26 -16 27 -8', 4, '#ffc08a');
  shape(g, 'M-23 -6C-10 -13 10 -13 23 -6L21 24C11 35 -11 35 -21 24Z', C.skin, { w: 2.4, dark: ['M-24 -12L24 -12L24 2C8 -4 -8 -4 -24 2Z', '#5c3422'] });
  for (const m of [-1, 1]) { shape(g, oval(m * 9.5, 5, 6, 5.4), C.white, { w: 1.6 }); fill(g, oval(m * 9.5 + 1.6, 5.6, 2.5, 2.8), INK); } line(g, 'M-17 -4L-4 -6M17 -7L4 -5', 2.6);
  line(g, 'M-26 15C-12 22 12 22 26 15M-23 26C-10 34 10 34 23 26M0 19L0 34M-26 15L-23 26M26 15L23 26', 5.4); line(g, 'M-26 15C-12 22 12 22 26 15M-23 26C-10 34 10 34 23 26M0 19L0 34M-26 15L-23 26M26 15L23 26', 2.6, C.cream); g.restore();
}
/** The helmet from the side, looking right. */
export function side(g, x, y, r = 30, turn = 0) {
  g.save(); g.translate(x, y); g.rotate(turn); g.scale(r / 30, r / 30); shape(g, 'M2 4L24 2C28 14 24 26 10 30L-6 26Z', C.skin, { w: 2.2 }); shape(g, oval(17, 7, 4, 4.4), C.white, { w: 1.4 }); fill(g, oval(18.6, 7.4, 1.8, 2.2), INK);
  const shell = 'M-29 8C-34 -16 -16 -34 5 -33C24 -32 33 -17 31 -4L14 -2C9 5 10 14 5 20C-2 28 -16 29 -23 23C-28 19 -28 14 -29 8Z'; shape(g, shell, C.orange, { w: 3, dark: ['M-40 10C-20 22 -4 18 8 -2L14 30L-40 40Z', '#d8501a'], lines: [[-34, 0, 44, 34], { gap: 5, w: 1.3, a: .9, fade: [-20, 30, 0, -4] }] });
  line(g, 'M-28 -7C-23 -26 -6 -33 10 -32', 5, C.dark); line(g, 'M-24 -5C-19 -21 -5 -27 11 -26', 2.4, C.cream); shape(g, oval(-5, 5, 4.4, 5.6), '#b5411a', { w: 1.8 }); line(g, 'M12 7C22 10 32 10 38 8L37 21C32 29 21 29 10 24M36 14L16 16', 5.6); line(g, 'M12 7C22 10 32 10 38 8L37 21C32 29 21 29 10 24M36 14L16 16', 2.6, C.cream); g.restore();
}
/** At the premiere: he shrugs at the cameras, with his number on a paddle. 0, 0 is between the feet. `paddle` gets the hand. */
export function shrug(g) {
  group(g, [[limb(-15, -124, -22, -8, 18, 12), C.dark], [limb(15, -124, 24, -8, 18, 12), C.dark]], 2.4); line(g, 'M0 -108L1 -20', 2); hatch(g, limb(-15, -124, -22, -8, 18, 12), [-44, -130, 36, 130], { gap: 6, w: 1.4, a: -.9 });
  shape(g, 'M-38 -6C-32 -16 -14 -16 -9 -6L-9 3L-42 3Z', INK, { w: 2 }); shape(g, 'M40 -6C34 -16 15 -16 10 -6L10 3L44 3Z', INK, { w: 2 });
  const J = '#a8592c'; group(g, [[limb(-36, -190, -88, -156, 15, 13), J], [limb(-88, -156, -96, -206, 12, 10), J]], 2.4); group(g, [[limb(36, -190, 66, -144, 15, 13), J], [limb(66, -144, 100, -172, 12, 10), J]], 2.4);
  hatch(g, limb(-36, -190, -88, -156, 15, 13), [-110, -190, 70, 60], { gap: 6, w: 1.4, a: 1.1 }); line(g, 'M56 -158L72 -150M58 -146L68 -140M-76 -172L-82 -148', 1.8);
  g.save(); g.translate(-12, 0); group(g, [[limb(114, -174, 130, -182, 8, 7), C.skin], [limb(130, -182, 146, -194, 4, 3.4), C.skin], [limb(132, -180, 150, -184, 4, 3.4), C.skin], [limb(130, -178, 148, -174, 4, 3.4), C.skin], [limb(120, -180, 120, -198, 4, 3.6), C.skin]], 2); group(g, [[limb(109, -170, 114, -174, 10, 10), C.white]], 2); g.restore();
  shape(g, 'M-42 -192C-34 -208 -14 -212 0 -212C14 -212 34 -208 42 -192C46 -166 33 -150 33 -132C34 -118 38 -108 39 -96C18 -88 -18 -88 -39 -96C-38 -108 -34 -118 -33 -132C-33 -150 -46 -166 -42 -192Z', J, { w: 3, dark: ['M-60 -220L-22 -214C-30 -170 -22 -130 -26 -84L-60 -84Z', C.brown], lines: [[-46, -212, 40, 130], { gap: 6, w: 1.5, a: -.9, fade: [-42, 0, -10, 0] }] });
  shape(g, 'M-15 -211L0 -142L15 -211C6 -206 -6 -206 -15 -211Z', C.white, { w: 2 }); shape(g, 'M-17 -212L-30 -184L-18 -180L0 -134L-13 -210Z', C.dark, { w: 2 }); shape(g, 'M17 -212L30 -184L18 -180L0 -134L13 -210Z', C.dark, { w: 2 }); line(g, 'M0 -134L0 -92', 2.2); fill(g, oval(5, -122, 2.6), INK); fill(g, oval(5, -108, 2.6), INK);
  shape(g, 'M0 -204L-17 -213L-17 -194ZM0 -204L17 -213L17 -194Z', C.orange, { w: 2 }); shape(g, oval(0, -204, 4.4, 5), C.orange, { w: 2 }); line(g, 'M18 -164L30 -168', 3, C.white);
  front(g, 0, -244, 36);
  group(g, [[limb(-96, -216, -96, -224, 9, 9), C.skin]], 2); group(g, [[limb(-96, -206, -96, -213, 10, 10), C.white]], 2); line(g, 'M-104 -219L-92 -219M-104 -225L-92 -225', 1.6);
}
/** A flying kick to the right. 0, 0 is his belt. */
export function kick(g) {
  const A = C.cream; line(g, 'M-14 -2C-50 10 -84 -10 -124 14', 11); line(g, 'M-14 -2C-50 10 -84 -10 -124 14', 6, C.brown); line(g, 'M-12 2C-46 26 -70 14 -104 44', 11); line(g, 'M-12 2C-46 26 -70 14 -104 44', 6, C.brown);
  group(g, [[limb(-58, -58, -102, -34, 14, 13), A], [limb(-102, -34, -126, -76, 14, 17), A]], 2.6); group(g, [[limb(-127, -80, -132, -92, 7, 7), C.skin]], 2.2);
  group(g, [[limb(-4, 6, 34, 54, 21, 18), A], [limb(34, 54, -20, 82, 17, 14), A]], 2.6); shape(g, 'M-22 68L-18 96L-42 104C-52 100 -50 86 -40 80Z', C.dark, { w: 2.4 }); hatch(g, limb(34, 54, -20, 82, 17, 14), [-30, 40, 80, 60], { gap: 6, w: 1.4, a: .5 });
  group(g, [[limb(2, -2, 74, -22, 22, 18), A], [limb(74, -22, 142, -44, 17, 14), A]], 2.6); shape(g, 'M138 -62L150 -30L166 -28C174 -40 168 -66 158 -78L146 -78Z', C.dark, { w: 2.6 }); line(g, 'M60 -34L78 -8M84 -34L92 -16M18 8L46 2', 1.8);
  shape(g, 'M-84 -62C-74 -88 -46 -96 -30 -84C-14 -62 8 -36 20 -12C14 10 -8 20 -26 14C-40 -8 -70 -36 -84 -62Z', A, { w: 3, dark: ['M-90 -60C-60 -50 -40 -20 -20 20L-60 20Z', '#e6cba0'], lines: [[-90, -70, 80, 90], { gap: 6, w: 1.4, a: .2, fade: [-60, 0, -24, -30] }] }); line(g, 'M-40 -88C-40 -60 -22 -32 -2 -8', 2.6); shape(g, 'M-30 2C-14 4 8 -8 16 -24L26 -12C18 6 -6 20 -22 18Z', C.brown, { w: 2.4 });
  group(g, [[limb(-42, -70, 6, -86, 14, 13), A], [limb(6, -86, 46, -118, 13, 16), A]], 2.6); group(g, [[limb(50, -121, 58, -127, 8, 8), C.skin]], 2.2); line(g, 'M-6 -90L2 -74M22 -108L34 -94', 1.8);
  side(g, -62, -116, 33, .10);
}
/** Both heels in the snow, pulling with everything he has on something to his left, which is at -86, -132. */
export function pull(g) {
  const T = C.cream, J = '#a8592c'; g.save(); g.scale(-1, 1);
  line(g, 'M-58 -168C-96 -176 -110 -150 -146 -164M-56 -160C-90 -150 -104 -134 -130 -138', 12); line(g, 'M-58 -168C-96 -176 -110 -150 -146 -164M-56 -160C-90 -150 -104 -134 -130 -138', 7, C.teal);
  group(g, [[limb(-8, -94, 22, -48, 19, 16), T], [limb(22, -48, 34, -8, 15, 12), T]], 2.6); shape(g, 'M22 -16L44 -14L56 2L20 4Z', INK, { w: 2 }); hatch(g, limb(-8, -94, 22, -48, 19, 16), [-30, -110, 70, 80], { gap: 6, w: 1.4, a: .2 });
  group(g, [[limb(0, -96, 48, -54, 19, 16), T], [limb(48, -54, 74, -10, 15, 12), T]], 2.6); shape(g, 'M62 -18L84 -14L96 2L60 4Z', INK, { w: 2 }); line(g, 'M36 -74L50 -44M44 -66L58 -50', 1.8);
  group(g, [[limb(-38, -156, 10, -126, 13, 12), C.brown], [limb(10, -126, 66, -132, 12, 10), C.brown]], 2.6);
  shape(g, 'M-64 -168C-52 -188 -14 -184 -2 -166C4 -142 16 -116 14 -92C0 -82 -20 -84 -28 -90C-36 -118 -60 -138 -64 -168Z', J, { w: 3, dark: ['M-70 -180C-40 -150 -20 -120 -10 -80L-40 -80Z', C.brown], lines: [[-70, -180, 70, 100], { gap: 6, w: 1.5, a: .3, fade: [-50, -110, -16, -140] }] }); line(g, 'M-28 -98C-14 -92 2 -92 14 -100', 5, C.orange);
  group(g, [[limb(-20, -162, 34, -140, 14, 12), J], [limb(34, -140, 80, -134, 12, 10), J]], 2.6); line(g, 'M20 -152L26 -134M28 -150L34 -132', 1.8); group(g, [[limb(70, -132, 76, -132, 9, 9), C.skin], [limb(88, -134, 92, -134, 9, 9), C.skin]], 2);
  side(g, -50, -204, 32, -.24); shape(g, 'M-72 -178C-60 -164 -38 -162 -24 -174L-20 -162C-38 -148 -66 -152 -78 -166Z', C.teal, { w: 2.6 }); g.restore();
}
