/* 6. The silent film, with the coats coloured in by hand. Everyone who was picked before Brady marches through the snow: one redcoat for every
   pick, and he comes last, in blue. */
import { fill, fork, grad, line, oval, poly, put, sprite } from './oil.js';
import { SILVER, ball, limb, man } from './hero.js';
const COLS = 18;

/** A redcoat from the side, marching to the right. step: -1 or 1. */
function redcoat(g, step) {
  const W = ['#f2eee6', '#a09c98'], B = '#1c1a1e', a = 26 * step;
  limb(g, 0, -100, a * .6 + 6, -54, 15, 12, '#c9c4bc', '#86827e'); limb(g, a * .6 + 6, -54, a * 1.5, -8, 11, 9, B); fill(g, oval(a * 1.5 + 8, -4, 17, 7), B); limb(g, 0, -100, -a * .5 + 10, -54, 16, 12, ...W); limb(g, -a * .5 + 10, -54, -a * 1.3, -8, 12, 9, B); fill(g, oval(-a * 1.3 + 8, -4, 17, 7), B);
  fill(g, 'M-26 -176C-18 -190 20 -190 26 -174C30 -140 24 -110 26 -92C10 -84 -18 -84 -40 -70C-34 -110 -32 -140 -26 -176Z', grad(g, -30, -180, 30, -90, '#e8584a', '#c02c26', '#6e1418')); line(g, 'M-20 -180L22 -100M22 -178L-18 -104', 7, '#f6f2ea');
  line(g, 'M22 -92L-22 -300', 7, '#3a3230'); line(g, 'M-20 -290L-26 -330', 4, '#d8d8de'); limb(g, 6, -168, 26, -130, 12, 10, '#d8443a', '#7a181a'); limb(g, 26, -130, 16, -100, 10, 8, '#d8443a', '#7a181a'); fill(g, oval(14, -98, 8, 7), '#d8b8a0');
  fill(g, oval(4, -202, 15, 18), '#d8b8a0'); fill(g, 'M-20 -208C-24 -274 26 -276 24 -208C10 -216 -8 -216 -20 -208Z', grad(g, -20, -260, 24, -210, '#4a4650', '#16141a')); line(g, 'M16 -206C20 -240 16 -262 6 -268', 4, '#f2eee6');
}

export function prepare(k) {
  const s = { pick: k.stat('brady_draft_pick') }, r = k.rng(1776);
  const rims = [[-4, -5, '#ffffff', .75, 1.4]]; s.men = [1, -1].map((q) => sprite(k, 150, 360, (g) => redcoat(g, q), { size: 1.1, ox: 75, oy: 350, rims }));
  s.brady = [1, -1].map((q) => sprite(k, 320, 360, (g) => { man(g, { neck: [4, -206], head: [10, -238, 0], arms: [[[40, -158], [66, -186]], [[-26, -150], [-4 + 14 * q, -112]]], legs: [[[-18 * q, -58], [-40 * q, -2]], [[22 * q + 8, -62], [44 * q, 0]]], face: 1 }, { coat: ['#4a6ab8', '#142454'], leg: ['#f2eee6', '#8a8894'], boot: '#16141a', hem: 26, belt: '#f2eee6', collar: '#d8c08a', skin: '#d8b090', helmet: SILVER }); line(g, 'M-30 -196L36 -120', 8, '#f2eee6'); g.save(); g.translate(82, -198); g.rotate(-.4); ball(g, 28); g.restore(); }, { size: 2.2, ox: 140, oy: 340, rims: [[-6, -5, '#ffffff', 1, 1.8], [6, 5, '#2a3048', .5, 3]] }));
  s.land = k.canvas(1240, 1920, (g) => { g.translate(80, 0);
    /* the village, in grey */
    for (const [x, w, h] of [[40, 110, 60], [170, 80, 46], [690, 120, 60], [840, 90, 50], [960, 130, 66]]) { const y = 640; fill(g, poly(x, y, x, y - h, x + w, y - h, x + w, y), '#8e8c90'); fill(g, poly(x - 10, y - h, x + w * .5, y - h - 46, x + w + 10, y - h), '#e6e6ea'); for (let i = 0; i < 3; i++) fill(g, poly(x + 14 + i * 30, y - h + 18, x + 28 + i * 30, y - h + 18, x + 28 + i * 30, y - 12, x + 14 + i * 30, y - 12), i === 1 ? '#e8d8b0' : '#5a585e'); }
    fill(g, poly(560, 640, 560, 520, 630, 520, 630, 640), '#9a989c'); fill(g, poly(552, 520, 595, 400, 638, 520), '#6a686e'); line(g, 'M595 400L595 372', 5, '#4a484e');
    for (const [x, y, l] of [[-20, 650, 80], [330, 646, 70], [480, 642, 52], [1090, 650, 84]]) fork(g, r, x, y, l, -1.57, 10, '#6e6c72', 5, .5);
    fill(g, 'M-80 660C200 612 420 640 620 632C860 620 1000 650 1160 630L1160 1920L-80 1920Z', grad(g, 0, 620, 0, 1500, '#f4f4f6', [.3, '#dadbe2'], [.7, '#b4b6c2'], [1, '#74768a'])); for (let i = 0; i < 240; i++) { const y = 650 + r() ** 1.6 * 1200, z = (y - 600) / 700, x = r() * 1240 - 80, w = (20 + r() * 120) * (.3 + z); line(g, `M${x} ${y}q${w * .5} ${-6 * z - 3} ${w} 0`, 2 + 5 * z, i % 2 ? 'rgba(255,255,255,.7)' : 'rgba(112,116,138,.35)'); }
    /* the trail behind him */
    for (let i = 0; i < 12; i++) fill(g, oval(120 - i * 40, 1340 + (i % 2) * 18, 17, 7), 'rgba(84,88,112,.6)'); });
  s.near = k.canvas(1320, 1920, (g) => { g.translate(120, 0); const q = k.rng(3); fork(g, q, 1130, 1640, 420, -1.9, 70, '#1c1a20', 6, .42); fill(g, 'M-120 1660C200 1580 500 1660 760 1620C960 1590 1100 1640 1200 1610L1200 1920L-120 1920Z', grad(g, 0, 1600, 0, 1920, '#c9cbd6', '#5a5c70', '#1c1c26')); for (const [x, h] of [[40, 190], [140, 150], [250, 176], [880, 160], [980, 190]]) { line(g, `M${x} 1800L${x + 8} ${1700 - h * .3}`, 22, '#1c1a20'); fill(g, oval(x + 8, 1700 - h * .3 - 4, 18, 8), '#eceef4'); } line(g, 'M20 1716L300 1700M840 1712L1040 1700', 12, '#1c1a20'); });
  return s;
}

const GREY = `vec4 pixel(vec2 p){ float y=p.y/700.; vec3 c=mix(vec3(.44,.43,.46),vec3(.86,.84,.80),smoothstep(0.,.95,y)); float f=fb(vec2(p.x*.0026+t*.03,p.y*.0064)), g=fb(vec2(p.x*.007-t*.02,p.y*.015)); c=mix(c,vec3(.28,.27,.32),smoothstep(.45,.75,f*.7+g*.36)*(1.-y*.6)*.75); c+=.10*smoothstep(.4,.2,f); return vec4(c,1.); }`;
/* An old print: it flickers, it has scratches, and the picture is round. */
const PRINT = `vec4 pixel(vec2 p){ float b=floor(t*14.), j=h(vec2(b,3.)); vec2 q=(p-vec2(540.,900.))/vec2(690.,1010.); float a=smoothstep(.86,1.16,length(q)+(j-.5)*.03), f=.05+.07*j; vec3 c=vec3(.03,.025,.03); float all=max(a,f); vec4 o=vec4(c*all,all); for(int i=0;i<3;i++){ float x=h(vec2(b*.5+float(i)*7.,9.))*1080.; float s=smoothstep(2.6,.6,abs(p.x-x+sin(p.y*.004+float(i))*8.))*step(.45,h(vec2(b,float(i)+20.))); o=mix(o,vec4(1.),s*.34*(1.-a)); } return o; }`;

export function draw(c, s) {
  const { k, t, u, cue, cam } = c, back = c.L('back'), mid = c.L('mid'), near = c.L('near'), fine = c.L('fine'), type = c.L('type');
  cam.cy = 900; cam.z = 1.02 + .02 * u; cam.x = u * 14;
  c.view(back, .6, (g) => g.drawImage(s.land, -80, 0, 1240, 1920));
  /* the ranks, the farthest first: everyone who was picked before him. In step, at the speed of an old camera */
  const ahead = s.pick.value - 1, rows = Math.ceil(ahead / COLS), beat = Math.floor((t - c.start + 8) * 4.2), foot = beat % 2;
  c.view(mid, 1, (g) => { for (let j = 0; j < rows; j++) { const q = j / (rows - 1), z = k.mix(.30, .60, q), y = k.mix(690, 1118, q ** 1.15), n = Math.min(COLS, ahead - j * COLS), gap = 94 * z; g.save(); g.globalAlpha = .35; fill(g, oval(560, y, gap * COLS * .52, 12 * z + 4), '#3a3c50'); g.restore(); for (let i = 0; i < n; i++) put(g, s.men[(i + j + foot) % 2], 556 + (i - (COLS - 1) / 2) * gap + u * 20 * z + (j % 2 ? gap * .35 : 0), y - ((i + foot) % 2 ? 4 : 0) * z, z); if (j === 2 || j === 6) { const x = 556 + gap * (j === 2 ? -5 : 4) + u * 20 * z, w = Math.sin(t * 5 + j) * 10; line(g, `M${x} ${y}L${x} ${y - 470 * z}`, 8 * z, '#3a3230'); fill(g, `M${x} ${y - 466 * z}C${x - 50 * z} ${y - 490 * z + w} ${x - 110 * z} ${y - 440 * z - w} ${x - 170 * z} ${y - 462 * z}L${x - 164 * z} ${y - 344 * z}C${x - 110 * z} ${y - 326 * z - w} ${x - 50 * z} ${y - 370 * z + w} ${x} ${y - 350 * z}Z`, j === 2 ? '#f2eee6' : '#c02c26'); } } });
  const bx = 214 + u * 26, by = 1334 - (foot ? 5 : 0); c.view(mid, 1.15, (g) => { g.save(); g.globalAlpha = .4; fill(g, oval(bx + 34, by + 2, 100, 15), '#2a2c44'); g.restore(); }); for (const g of [mid, fine]) c.view(g, 1.15, () => put(g, s.brady[foot], bx, by, 1.2));
  c.view(near, 2.3, (g) => g.drawImage(s.near, -120, 0, 1320, 1920));
  const q = k.rng(12); for (let i = 0; i < 130; i++) { const z = .5 + q() * 1.8, x = (q() * 1180 + 11800 - u * 90 * z + Math.sin(u * 2 + i) * 14) % 1180 - 50, y = (q() * 1960 + (u + 2) * 190 * z) % 1960 - 20; fill(near, oval(x, y, 2.6 * z, 2.6 * z), `rgba(255,255,255,${.5 + q() * .5})`); }
  c.note('TOM BRADY', 540, 240, { at: cue.brady - .3, size: 112 }); c.title(c.say('{}TH', s.pick), 540, 536, { at: cue.b199 - .06, size: 344, face: 'silver', hit: cue.b199 });
  return { layers: [c.P('grey', GREY), 'back', 'mid', 'near', c.P('print', PRINT)], fine: 'fine', lean: 2.7, epic: { to: [540, 1000], deep: .07, near: '#4a4850', far: '#141318', rim: '#ffffff' }, small: { near: '#3a383e', far: '#141318' }, finish: { glow: .14, from: .92, vignette: .2 } };
}
