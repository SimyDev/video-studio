/* Draft night on a ranch in Texas. Every balloon is a pick: the ones that were called before him have floated off, and the last one is
   still tied to the phone. Everybody waits, and the phone stays quiet. */
import { C, balloon, box, oval, phone, plane, poly, sheet, sky, striped } from './brush.js';
const HY = 1010, PX = 500, PY = 1352;

/** Somebody at the party, from the front, without a face. 0, 0 is the middle of the waist, and they are 400 high. */
function guest(p, { shirt, skin, hair = C.dark, hat = null, kind = 'short', arm = 'cup', collar = C.cream, cup = C.mustard, lean = 0 }) {
  p.at(0, 0, 1, () => {
    if (kind === 'afro') p.fill(oval(0, -330, 68, 62), hair, { light: [-70, -380, -10, -330, .8, 0] });
    if (kind === 'long') p.fill('M-50 -312C-60 -384 60 -384 50 -312C52 -270 70 -240 74 -196C40 -180 -40 -180 -74 -196C-70 -240 -52 -270 -50 -312Z', hair, { light: [-74, 0, -20, 0, .7, 0] });
    if (arm !== 'fold') p.fill('M-56 -214C-92 -200 -108 -130 -106 -60C-106 -20 -98 20 -90 20L-62 20C-76 -50 -70 -130 -50 -170Z', shirt, { shade: [0, -200, 0, 20, .15, .85], light: [-108, 0, -86, 0, .9, 0] });
    p.fill('M-80 20C-86 -90 -94 -170 -72 -206C-50 -230 -24 -234 0 -234C24 -234 50 -230 72 -206C94 -170 86 -90 80 20Z', shirt, { shade: [-40, -230, 70, 20, .05, .45, .95], light: [-90, 0, -52, 0, .85, 0] });
    p.fill('M-21 -222L-19 -268L19 -268L21 -222C10 -202 -10 -202 -21 -222Z', skin, { shade: [0, -262, 0, -210, .9, .4] });
    p.fill('M-20 -230L-58 -196L-24 -172L0 -208L24 -172L58 -196L20 -230L0 -206Z', collar, { shade: [-40, 0, 60, 0, .1, .7] });
    p.fill('M-39 -314C-39 -356 39 -356 39 -314C39 -276 21 -248 0 -248C-21 -248 -39 -276 -39 -314Z', skin, { shade: [-30, -330, 40, -260, 0, .35, .95], light: [-40, 0, -16, 0, .8, 0] });
    if (kind === 'short') p.fill('M-42 -308C-48 -366 48 -366 42 -308C38 -322 34 -332 20 -334C0 -330 -22 -330 -34 -326C-38 -320 -40 -316 -42 -308Z', hair, { light: [-44, -350, 0, -330, .7, 0] });
    if (kind === 'long') p.fill('M-44 -300C-50 -364 50 -364 44 -300C38 -326 16 -338 0 -340C-16 -338 -38 -326 -44 -300Z', hair, { light: [-44, -350, 0, -330, .7, 0] });
    if (hat) { p.fill('M-44 -330C-50 -378 -36 -406 -16 -398C-6 -390 6 -390 16 -398C36 -406 50 -378 44 -330Z', hat, { shade: [-30, -400, 50, -330, 0, .7], light: [-50, 0, -14, 0, .9, 0] }); p.fill(box(-45, -346, 90, 14), C.rust, { shade: [-40, 0, 50, 0, 0, .7] }); p.fill('M-94 -334C-70 -352 -50 -336 0 -336C50 -336 70 -352 94 -334C76 -308 36 -318 0 -318C-36 -318 -76 -308 -94 -334Z', hat, { shade: [-60, 0, 94, 0, .05, .75], light: [-94, 0, -30, 0, .9, 0] }); }
    if (arm === 'cup') { p.fill('M52 -212C94 -204 112 -150 114 -98C112 -78 94 -76 82 -88L38 -134L56 -154L84 -128C82 -156 70 -176 52 -180Z', shirt, { shade: [50, -200, 110, -90, .2, .9] }); p.fill(oval(44, -146, 17, 16), skin, { shade: [30, 0, 60, 0, .1, .8] }); p.fill(poly(26, -188, 64, -188, 58, -138, 32, -138), cup, { shade: [26, 0, 64, 0, 0, .7], light: [26, 0, 40, 0, .7, 0] }); }
    else if (arm === 'fold') { p.fill('M-78 -190C-106 -160 -104 -108 -76 -92L60 -84C78 -92 76 -114 60 -120L-40 -134Z', shirt, { shade: [0, -190, 0, -80, .1, .8], light: [-100, 0, -70, 0, .9, 0] }); p.fill('M78 -190C106 -160 104 -120 76 -108L-40 -100C-56 -108 -54 -126 -40 -130L44 -146Z', shirt, { shade: [0, -190, 60, -90, .3, .9] }); p.fill(oval(-46, -116, 17, 14), skin, { shade: [-60, 0, -30, 0, 0, .5] }); }
    else { p.fill('M52 -212C92 -200 110 -130 106 -60C104 -10 96 20 88 20L62 20C76 -50 70 -130 50 -170Z', shirt, { shade: [50, -200, 108, 0, .3, 1] }); }
  }, lean);
}

export function prepare(k) {
  const s = { pick: k.stat('shedeur_draft_pick') }, r = k.rng(7);

  /* the land: low hills, a fence, a wind pump and the barn, with the sun low on the left */
  s.land = sheet(k, 1240, 500, (p) => {
    const hills = (y0, h, seed, color, o) => { let d = 'M-80 480'; for (let x = -80; x <= 1160; x += 12) d += `L${x} ${y0 + k.hill(x * 1.3, seed, h)}`; p.fill(`${d}L1160 480Z`, color, o); };
    hills(146, 20, 2, '#c45428', { light: [0, 120, 700, 200, .55, 0], shade: [0, 140, 0, 260, 0, .5] }); hills(184, 12, 5, '#8a3a1c', { shade: [0, 180, 0, 320, .1, .9], light: [0, 170, 500, 210, .5, 0] });
    /* the barn */
    p.fill(poly(690, 200, 690, 112, 738, 66, 842, 66, 890, 112, 890, 200), C.rust, { shade: [690, 0, 890, 0, .15, .95], light: [690, 0, 716, 0, .8, 0] }); p.fill(poly(676, 118, 732, 58, 848, 58, 904, 118, 890, 124, 842, 72, 738, 72, 690, 124), C.brown, { light: [676, 0, 740, 0, .9, 0] }); p.fill(box(758, 132, 64, 68), C.dark); p.line('M758 132L822 200M822 132L758 200', 4, C.rust); p.fill(box(776, 88, 28, 24, 3), '#ffcf6a');
    /* the wind pump */
    const X = 196, Y = -20; for (const [a, b] of [[-44, -9], [44, 9], [-14, -3], [16, 4]]) p.line(`M${X + a} 190L${X + b} ${Y}`, 5, C.dark); for (let i = 0; i < 5; i++) { const q = i / 5, w = k.mix(44, 12, q), y = 190 - 200 * q, w2 = k.mix(44, 12, q + .2); p.line(`M${X - w} ${y}L${X + w2} ${y - 40}M${X + w} ${y}L${X - w2} ${y - 40}`, 2.4, C.dark); }
    p.fill(poly(X + 8, Y - 4, X + 92, Y - 34, X + 104, Y + 12, X + 8, Y + 4), C.dark); for (let i = 0; i < 18; i++) p.at(X, Y, 1, () => p.fill(poly(12, -3, 66, -11, 66, 6, 12, 3), i % 2 ? C.dark : '#4a1f12', { light: [12, 0, 66, 0, 0, i > 8 && i < 15 ? .7 : 0] }), i / 18 * Math.PI * 2); p.line(oval(X, Y, 46), 2.4, C.dark); p.fill(oval(X, Y, 11), C.rust);
    for (let x = -60; x < 680; x += 58) { p.line(`M${x} 236L${x} 196`, 6, C.dark); } p.line('M-80 206L680 206M-80 222L680 222', 2.6, C.dark);
  }, { ox: 80, oy: 120 });

  /* the ones that were called before him, on their way */
  const colors = [C.orange, C.mustard, C.cream, C.rust, C.teal, C.pink], n = s.pick.value - 1, put = [];
  for (let i = 0; i < n; i++) { const q = ((i + .5) / n) ** .80, size = k.mix(5, 27, (1 - q) ** 1.5); let best = null; for (let c = 0; c < 26; c++) { const u = k.clamp(q + (r() - .5) * .07, 0, 1), x = k.mix(650, 84, u) + (r() - .5) * 60, y = 300 - 96 * Math.sin(u * 2.5) + (r() - .5) * k.mix(330, 60, u ** .8), gap = put.reduce((m, o) => Math.min(m, Math.hypot(o.x - x, (o.y - y) * .85) - (o.r + size) * 1.05), 99); if (y - size * 1.2 < 26 || y + size * 1.4 > 446) continue; if (!best || gap > best.gap) best = { x, y, r: size, gap }; } put.push({ ...best, color: colors[r() * colors.length | 0] }); }
  s.gone = sheet(k, 1080, 520, (p) => { for (const o of [...put].sort((a, b) => a.r - b.r)) balloon(p, o.x, o.y, o.r, o.color, o.r * 2.1, o.r * .4); }, { size: 1.5 });

  /* everybody who came */
  const who = [[352, .80, 372, { shirt: C.cream, skin: '#c98252', kind: 'long', hair: '#8a3a16', arm: 'none', collar: C.orange }], [500, .78, 362, { shirt: C.teal, skin: '#8a4a28', kind: 'afro', arm: 'none' }], [650, .80, 374, { shirt: C.rust, skin: '#b87246', hat: '#e2b878', arm: 'none' }], [176, .95, 470, { shirt: C.mustard, skin: '#8f4c2a', kind: 'afro', arm: 'fold', collar: C.rust }], [30, 1.04, 480, { shirt: C.teal, skin: '#c47c4c', hat: '#c98a44', arm: 'cup', cup: C.cream }], [838, .95, 470, { shirt: C.deep, skin: '#a05c34', kind: 'short', arm: 'fold', collar: C.mustard }], [962, 1.0, 474, { shirt: C.orange, skin: '#c98252', kind: 'long', hair: C.dark, arm: 'cup', cup: C.cream }], [1080, 1.10, 486, { shirt: C.brown, skin: '#8f4c2a', hat: C.dark, arm: 'none' }]];
  s.party = sheet(k, 1240, 560, (p) => { for (const [x, z, y, o] of who) p.at(x, y, z, () => guest(p, { ...o, lean: (PX - x) * .00016 })); }, { ox: 80, oy: 10 });

  /* the table, with what is left of the party */
  s.table = sheet(k, 1240, 900, (p) => {
    p.fill('M-80 40C200 10 880 10 1160 40L1160 740L-80 740Z', '#9a4719', { shade: [0, 10, 0, 640, 0, .35, 1], light: [-80, 0, 420, 260, .34, 0] });
    for (let i = 0; i < 15; i++) { const y = 46 + i ** 1.5 * 13; p.line(`M-80 ${y + 10}C200 ${y - 12} 880 ${y - 12} 1160 ${y + 10}`, 1.6 + i * .3, '#6b2c12'); }
    p.dim(oval(560, 108, 420, 70), 560, 108, 400, .95, 0);
    /* the cake, with a football on it */
    p.at(916, 92, 1, () => { p.dim(oval(26, 8, 150, 30), 26, 8, 150, .9, 0); p.fill(oval(0, 0, 122, 24), C.cream, { shade: [-100, 0, 120, 0, 0, .7] }); p.fill('M-92 -6L-92 -84L92 -84L92 -6C60 14 -60 14 -92 -6Z', C.brown, { shade: [-60, 0, 92, 0, 0, .9], light: [-92, 0, -60, 0, .6, 0] }); p.fill('M-92 -84C-60 -102 60 -102 92 -84L92 -58C80 -44 70 -70 56 -54C42 -36 30 -66 14 -52C0 -38 -14 -66 -30 -50C-44 -38 -54 -68 -68 -52C-80 -40 -88 -54 -92 -60Z', C.cream, { shade: [-60, 0, 92, 0, 0, .7] }); p.fill(oval(0, -88, 92, 15), '#fff6df', { shade: [-40, 0, 92, 0, 0, .5] });
      p.at(0, -118, 1, () => { p.fill('M-54 0C-32 -38 32 -38 54 0C32 38 -32 38 -54 0Z', '#a04a1c', { shade: [0, -30, 0, 34, 0, .9], light: [0, -34, 0, -10, .6, 0] }); p.line('M-18 -6L18 -6M-12 -13L-12 1M0 -14L0 0M12 -13L12 1', 4, C.cream); }, -.16); });
    /* a party hat, cups, and a wristwatch: he has been checking the time */
    p.at(120, 148, 1, () => { p.dim(oval(40, 0, 110, 22), 40, 0, 100, .9, 0); p.fill('M-58 0L2 -158L64 -4C40 14 -34 16 -58 0Z', C.teal, { shade: [-30, 0, 64, 0, 0, .85], light: [-58, 0, -20, 0, .5, 0] }); p.inside('M-58 0L2 -158L64 -4C40 14 -34 16 -58 0Z', () => { for (const y of [-112, -66, -20]) p.line(`M-70 ${y + 14}C-20 ${y + 26} 30 ${y + 20} 76 ${y}`, 13, C.mustard); p.shade(box(-60, -160, 130, 180), -20, 0, 64, 0, 0, .8); }); p.fill(oval(2, -160, 17), C.cream, { ball: [-4, -166, 26, 0, .9] }); });
    p.at(300, 402, 1.12, () => { p.dim(oval(20, 18, 190, 30), 20, 18, 180, .8, 0); for (const m of [-1, 1]) { p.fill(`M${m * 186} -12C${m * 196} -4 ${m * 196} 10 ${m * 186} 16L${m * 50} 24L${m * 50} -22Z`, C.teal, { shade: [0, -10, 0, 24, 0, .85], light: [0, -24, 0, -4, .55, 0] }); p.line(`M${m * 74} -14L${m * 178} -6M${m * 74} 16L${m * 178} 10`, 2, C.cream); for (const x of [112, 134, 156]) p.fill(oval(m * x, 1, 4, 2.6), C.night); } p.fill(oval(0, 0, 66, 34), C.mustard, { shade: [-40, -20, 60, 30, 0, .8], light: [-60, -20, 0, 0, .9, 0] }); p.fill(oval(0, -2, 52, 25), C.cream, { shade: [-30, -20, 50, 20, .3, 0] }); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; p.line(`M${Math.cos(a) * 42} ${-2 + Math.sin(a) * 19}L${Math.cos(a) * 47} ${-2 + Math.sin(a) * 22}`, 3, C.brown); } p.line('M0 -2L-22 -12M0 -2L32 -6', 5, C.dark); p.fill(oval(0, -2, 5), C.rust); });
    const q = k.rng(19); for (let i = 0; i < 70; i++) { const x = -40 + q() * 1160, y = 60 + q() * 340; p.at(x, y, 1, () => p.fill(i % 3 ? box(-7, -3, 14, 6, 1) : oval(0, 0, 5, 3.4), [C.orange, C.mustard, C.cream, C.teal, C.pink][q() * 5 | 0], { shade: [-8, 0, 8, 0, 0, .4] }), q() * 3); }
  }, { ox: 80, oy: 140 });
  /* the cord, off on its way through the whole film */
  s.cord = sheet(k, 1240, 800, (p) => { const d = 'M690 84C900 86 1046 160 1010 290C964 450 590 400 372 500C210 574 70 660 -50 810'; p.S.save(); p.S.filter = 'blur(14px)'; p.S.translate(16, 26); p.S.lineWidth = 110; p.S.strokeStyle = 'rgba(0,0,0,.7)'; p.S.stroke(new Path2D(d)); p.S.restore(); p.band(d, 104); }, { ox: 80 });
  s.phone = sheet(k, 760, 520, (p) => phone(p), { ox: 380, oy: 490, size: 1.5 });

  /* a hat on the table, right in front of the lens */
  s.near = sheet(k, 1000, 520, (p) => { for (const g of [p.F, p.S, p.H]) g.filter = 'blur(3px)'; const crown = 'M176 270C150 100 240 4 326 44C372 78 428 78 476 44C566 8 650 110 626 270Z', brim = 'M-40 236C70 150 150 262 400 262C650 262 730 150 840 236C770 392 560 430 400 430C240 430 30 392 -40 236Z'; p.fill(crown, '#43190d', { light: [150, 20, 320, 190, .75, 0], shade: [260, 0, 640, 0, 0, 1] }); p.dim('M330 60C372 90 428 90 470 60L440 230L360 230Z', 400, 60, 150, .9, 0); p.rim('M186 200C168 100 240 22 324 56C372 88 428 88 478 56', 7, .7); p.fill('M170 218C300 262 500 262 632 218L630 262C500 300 300 300 172 262Z', C.rust, { shade: [170, 0, 632, 0, .2, 1] }); p.fill(brim, '#43190d', { light: [-40, 190, 260, 350, .75, 0], shade: [160, 0, 760, 0, 0, 1] }); p.rim('M-34 240C70 158 150 270 400 270C600 270 700 206 780 206', 6, .55); }, { ox: 80 });
  return s;
}

export function draw(k, t, s, t0) {
  const u = t - t0, d = Math.sin(u * .5), bg = sky(k, 'ranch-sky', [[0, '#fff0b8'], [.12, '#fdc65a'], [.26, '#f78f30'], [.42, '#e0592a'], [.58, '#a33b34'], [.74, '#4d4350'], [.88, '#1c5058'], [1, '#0d3640']], { x: 250, y: HY + 10, far: 1240, flat: 1.08, count: 13, disc: 96, color: '#fff3c9' });
  const far = plane(k, 'ranch-far'), mid = plane(k, 'ranch-mid'), near = plane(k, 'ranch-near');
  far.lay(s.gone, d * 5, -4 * u); far.lay(s.land, -80 - d * 3, HY - 290);
  /* his own balloon, tied to the phone */
  const bx = 800 + d * 7, by = 282 + Math.sin(u * .9) * 5; mid.line(`M${bx} ${by + 170}C${bx + 30} 560 ${bx - 120} 760 ${PX + 218} ${PY - 396}`, 4, C.cream); balloon(mid, bx, by, 140, C.orange);
  /* lamps on a wire between the house and the pole */
  const sag = (x) => 806 + 46 * Math.sin((x + 40) / 1160 * Math.PI); mid.line(Array.from({ length: 41 }, (_, i) => `${i ? 'L' : 'M'}${-40 + i * 29} ${sag(-40 + i * 29)}`).join(''), 3.4, C.dark); for (let i = 0; i < 12; i++) { const x = 14 + i * 96; mid.fill(box(x - 6, sag(x), 12, 13, 2), C.dark); mid.fill(oval(x, sag(x) + 27, 15, 17), '#fff0b4', { glow: [x, sag(x) + 27, 17, 1, .3] }); }
  mid.lay(s.party, -80 + d * 6, 790); near.lay(s.table, -80 + d * 9, 1196 - 140); near.lay(s.cord, -80 + d * 9, 1240); near.lay(s.phone, PX - 380 + d * 9, PY - 490);
  const lens = plane(k, 'ranch-lens'); lens.lay(s.near, 360 + d * 22, 1580);
  const type = k.layer('ranch-type'), fine = k.layer('ranch-fine'), X = 506; k.text(type, 'Shedeur', X, 628, { font: 'number', size: k.fill('Shedeur', 850), align: 'center', color: C.cream });
  k.text(fine, 'the  next  Purdy?', X, 738, { size: 96, fit: 660, align: 'center', color: '#ffd56a', edge: C.dark, edgeWidth: 9 });
  k.text(fine, k.say('{}th', s.pick), bx - 4, by + 24, { font: 'number', size: 106, fit: 226, align: 'center', color: C.cream, edge: '#8a2c0c', edgeWidth: 5 }); k.text(fine, 'pick', bx, by + 88, { size: 62, align: 'center', color: C.cream, edge: '#8a2c0c', edgeWidth: 4 });
  return [bg, far.print({ haze: ['#f78f30', .12] }), mid.print(), near.print(), lens.print(), striped(k, 'ranch-type'), 'ranch-fine'];
}
export const finish = { glow: .30, from: .84 };
