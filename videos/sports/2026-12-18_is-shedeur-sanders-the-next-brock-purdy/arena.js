/* 15. The Roman film. Everybody looks at him, so he isn't overlooked. And then all the thumbs go down. */
import { fill, glow, grad, line, oval, poly, put, round, sprite } from './oil.js';
import { limb, man } from './hero.js';
/** The gate in the wall, which is the way to the next film. */
export const GATE = [474, 742, 132, 196];
/* The wall goes all the way around us: it's higher and nearer at the sides. */
const q2 = (x) => ((x - 540) / 620) ** 2, FOOT = (x) => 944 + 150 * q2(x), ROW = (x, j) => 728 - j * 54 - (150 + j * 34) * q2(x);

/** The emperor's hand: the arm comes from the right, the thumb is up. 0, 0 is the middle of the fist. */
function fist(g) {
  fill(g, 'M170 -96C300 -120 420 -130 640 -150L640 250C520 220 420 250 330 190C260 160 200 130 170 96Z', grad(g, 0, -130, 0, 230, '#c03a5c', '#7a1638', '#3a0a24')); for (const d of ['M210 -80C260 20 300 90 380 190', 'M300 -90C350 10 420 90 500 200', 'M420 -100C450 0 520 80 620 150']) line(g, d, 12, 'rgba(40,6,24,.6)'); line(g, 'M170 -96C186 -40 186 40 170 96', 24, '#f2c04a');
  limb(g, 40, 4, 176, 0, 56, 50, '#e8ac7c', '#8a4c30'); line(g, 'M118 -54C130 -20 130 20 118 54', 26, '#ffd264'); line(g, 'M118 -54C130 -20 130 20 118 54', 7, '#a8641c');
  fill(g, 'M-64 -66C-20 -84 50 -76 72 -50L76 52C50 82 -30 86 -66 70Z', grad(g, 0, -80, 0, 84, '#f6c290', '#d08a5c', '#8a4c30')); limb(g, 22, -50, -4, -154, 32, 23, '#f6c290', '#b06a42'); fill(g, oval(-12, -158, 13, 18, -.25), '#ffe0bc');
  for (let i = 0; i < 4; i++) { const y = -42 + i * 35; limb(g, 6, y, -70, y + 2, 19, 18, i ? '#eab084' : '#f6c290', '#a05c3a'); line(g, `M8 ${y + 17}L-74 ${y + 19}`, 4, '#6a3420'); } fill(g, oval(-38, -6, 13, 17), '#ffd264'); fill(g, oval(-38, -6, 7, 10), '#c8283c');
}

export function prepare(k) {
  const s = { fists: [] }, r = k.rng(64);
  s.stands = k.canvas(1240, 1920, (g) => { g.translate(80, 0); const band = (y0, y1, c) => { let d = ''; for (let x = -80; x <= 1160; x += 20) d += `${d ? 'L' : 'M'}${x} ${y0(x)}`; for (let x = 1160; x >= -80; x -= 20) d += `L${x} ${y1(x)}`; fill(g, `${d}Z`, c); };
    /* the arches at the top */
    band((x) => ROW(x, 8) - 150, (x) => ROW(x, 8) + 20, grad(g, 0, 60, 0, 320, '#f6d8a0', '#c08a58')); for (let x = -60; x < 1160; x += 76) { const y = ROW(x, 8), z = 1 + q2(x) * .35; fill(g, `M${x - 23 * z} ${y + 12}L${x - 23 * z} ${y - 70}C${x - 23 * z} ${y - 106} ${x + 23 * z} ${y - 106} ${x + 23 * z} ${y - 70}L${x + 23 * z} ${y + 12}Z`, '#4a2038'); line(g, `M${x + 38} ${y - 140}L${x + 38} ${y + 10}`, 8, '#fff0c8'); }
    band((x) => ROW(x, 8) - 164, (x) => ROW(x, 8) - 142, '#fff0c8');
    /* the people */
    for (let j = 8; j >= 0; j--) { band((x) => ROW(x, j) + 12, (x) => ROW(x, j - 1) + 14, j % 2 ? '#c89060' : '#a86e4c'); for (let x = -80; x < 1160; x += 25 + 5 * r()) { const y = ROW(x, j), z = (.62 + (8 - j) * .045) * (1 + q2(x) * .5), c = ['#f6ead0', '#d8442c', '#f0b848', '#e8d0a8', '#7a3a6a', '#f6f0e0', '#3a6a7a'][Math.floor(r() * 7)]; fill(g, `M${x - 21 * z} ${y + 54 * z}C${x - 23 * z} ${y + 14 * z} ${x - 12 * z} ${y + 10 * z} ${x} ${y + 10 * z}C${x + 12 * z} ${y + 10 * z} ${x + 23 * z} ${y + 14 * z} ${x + 21 * z} ${y + 54 * z}Z`, c); fill(g, oval(x, y, 10.5 * z, 12.5 * z), ['#c88a5c', '#8a5436', '#e0a87c', '#5b3320'][Math.floor(r() * 4)]); fill(g, oval(x, y - 6 * z, 11 * z, 8 * z), '#3a1c1c'); if (r() < .34) s.fists.push([x + 17 * z, y - 12 * z, z * 1.25, r()]); } }
    /* the wall, the drapes and the gate */
    band((x) => ROW(x, 0) + 30, FOOT, grad(g, 0, 720, 0, 1060, '#f2cc94', '#c88e5c', '#8a5440')); band((x) => ROW(x, 0) + 24, (x) => ROW(x, 0) + 46, '#fff0c8'); for (const x of [-10, 150, 320, 760, 930, 1090]) { const y = ROW(x, 0) + 44, e = FOOT(x) - 34, w = 46 * (1 + q2(x) * .7); fill(g, `M${x - w} ${y}L${x + w} ${y}L${x + w} ${e - 30}L${x} ${e}L${x - w} ${e - 30}Z`, grad(g, x - w, 0, x + w, 0, '#e03a34', '#a81c28', '#6a0e20')); line(g, `M${x - w} ${e - 32}L${x} ${e - 2}L${x + w} ${e - 32}`, 8, '#ffd264'); fill(g, oval(x, (y + e) / 2 - 16, 18, 22), '#ffd264'); }
    const [x, y, w, h] = GATE; fill(g, `M${x - 26} ${y + h + 8}L${x - 26} ${y + 50}C${x - 26} ${y - 50} ${x + w + 26} ${y - 50} ${x + w + 26} ${y + 50}L${x + w + 26} ${y + h + 8}Z`, '#ffe6b4'); fill(g, `M${x} ${y + h + 4}L${x} ${y + 56}C${x} ${y - 18} ${x + w} ${y - 18} ${x + w} ${y + 56}L${x + w} ${y + h + 4}Z`, grad(g, 0, y, 0, y + h, '#12081e', '#3a1630')); for (let i = 1; i < 5; i++) line(g, `M${x + i * w / 5} ${y + 4}L${x + i * w / 5} ${y + 74}`, 8, '#7a5a6a'); line(g, `M${x + 4} ${y + 44}L${x + w - 4} ${y + 44}`, 7, '#7a5a6a');
    /* the sand */
    band(FOOT, () => 1920, grad(g, 0, 950, 0, 1900, '#ffe2a4', [.25, '#f2bc70'], [.7, '#c47a44'], [1, '#6a3430'])); for (let i = 0; i < 420; i++) { const Y = 970 + r() ** 1.4 * 940, z = (Y - 800) / 500, X = r() * 1240 - 80; line(g, `M${X} ${Y}q${30 * z} ${(r() - .5) * 10} ${70 * z} 0`, 2 + 4 * z, i % 2 ? 'rgba(255,240,196,.6)' : 'rgba(130,66,44,.42)'); }
    for (const [X, Y, a, l] of [[800, 1130, .2, 90], [160, 1180, -.3, 110], [930, 1400, .5, 130]]) { g.save(); g.translate(X, Y); g.rotate(a); line(g, `M${-l} 0L${l} 0`, 9, '#5a2c20'); fill(g, poly(l, -14, l + 44, 0, l, 14), '#d8dbe6'); g.restore(); }
    /* the shade: the sun only gets to one side */
    g.save(); g.globalCompositeOperation = 'multiply'; fill(g, 'M-80 -10L760 -10L640 560L610 960L420 1130L-80 1330Z', 'rgba(104,74,168,.86)'); fill(g, 'M-80 1330L420 1130L460 1150L-80 1390Z', 'rgba(170,120,170,.6)'); g.restore(); });
  s.hand = sprite(k, 900, 560, fist, { size: 1.2, ox: 200, oy: 250, rims: [[-6, -8, '#fff4c8', .9, 2.4], [8, 9, '#3a1040', .6, 5]] });
  s.him = sprite(k, 380, 340, (g) => { man(g, { behind: true, neck: [0, -206], hip: [0, -112], arms: [[[-64, -160], [-76, -112]], [[62, -158], [86, -116]]], legs: [[[-24, -58], [-36, 0]], [[24, -58], [36, 0]]] }, { coat: ['#b8783c', '#5a2c14'], sleeve: ['#8a5436', '#4a2418'], leg: ['#8a5436', '#4a2418'], boot: '#5a2c14', belt: '#ffd264', skin: '#5b3320', extra: (q, L) => { for (let i = -3; i <= 3; i++) fill(q, poly(i * 11 - 6, L + 2, i * 11 + 6, L + 2, i * 13 + 6, L + 44, i * 13 - 6, L + 44), i % 2 ? '#8a4a22' : '#c88a44'); line(q, 'M-28 4L24 70M28 4L-24 70', 6, '#5a2c14'); } });
    fill(g, 'M-30 -206C-64 -176 -86 -120 -92 -50C-70 -40 -50 -60 -34 -46C-18 -60 -6 -50 8 -62C6 -120 10 -170 22 -206Z', grad(g, -90, 0, 10, 0, '#f0503c', '#b82430', '#5a0e20')); line(g, 'M-40 -180C-56 -140 -62 -100 -62 -56M-14 -190C-22 -150 -22 -110 -20 -62', 4, '#5a0e20');
    /* the shield and the ball, instead of a sword */ fill(g, oval(98, -128, 46, 52), grad(g, 60, -170, 140, -80, '#ffe6a0', '#d09038', '#7a4418')); line(g, oval(98, -128, 46, 52), 6, '#7a4418'); fill(g, 'M62 -128C80 -152 116 -152 134 -128C116 -104 80 -104 62 -128Z', '#a24a1c'); line(g, 'M84 -128L112 -128M91 -134L91 -122M98 -135L98 -121M105 -134L105 -122', 4, '#fff3da'); }, { size: 2, ox: 190, oy: 325, rims: [[7, -6, '#fff4c8', 1, 1.8]] });
  s.near = k.canvas(1320, 820, (g) => { g.translate(120, 0); /* the heads in front of us, with a wreath on each */ for (const [x, y, z] of [[-20, 270, 1.5], [190, 420, 1.2], [860, 430, 1.2], [1060, 260, 1.5]]) { g.save(); g.translate(x, y); g.scale(z, z); fill(g, 'M-120 480C-130 130 -84 84 -30 70L30 70C84 84 130 130 120 480Z', '#1c0a20'); fill(g, oval(0, 0, 50, 62), '#1c0a20'); fill(g, oval(-52, 10, 10, 17), '#1c0a20'); fill(g, oval(52, 10, 10, 17), '#1c0a20'); for (let i = 0; i < 9; i++) { const a = -2.9 + i * .33; fill(g, oval(Math.cos(a) * 56, -12 + Math.sin(a) * 46, 19, 8, a + 1.2), '#4a3a1c'); } line(g, 'M34 -44C50 -28 56 10 46 40', 6, '#e8a050'); line(g, 'M34 76C74 86 100 112 110 170', 7, '#e8a050'); g.restore(); } });
  return s;
}

const SKY = `vec4 pixel(vec2 p){ vec3 c=mix(vec3(.30,.52,.80),vec3(.98,.88,.66),smoothstep(0.,340.,p.y)); float d=length(p-vec2(1010.,70.)); c+=vec3(1.,.84,.46)*exp(-d/260.)*.9; return vec4(c,1.); }`;
const DUST = `vec4 pixel(vec2 p){ float f=fb(vec2(p.x*.003-t*.10,p.y*.008)), y=smoothstep(850.,1010.,p.y)*smoothstep(1300.,1040.,p.y), a=smoothstep(.40,.80,f)*y*.6; vec2 q=p-vec2(1010.,70.); float an=atan(q.y,q.x), ray=smoothstep(.45,.8,n(vec2(an*16.,t*.25)))*smoothstep(1200.,200.,length(q))*.22; vec3 c=vec3(1.,.82,.52)*a+vec3(1.,.82,.46)*ray; return vec4(c,a*.8); }`;

export function draw(c, s) {
  const { k, t, u, cue, cam } = c, back = c.L('back'), mid = c.L('mid'), hand = c.L('hand'), near = c.L('near'), fine = c.L('fine'), down = k.ease(t, cue.doubted - .12, cue.doubted + .22);
  cam.cy = 860; cam.z = 1 + .022 * u; c.view(back, 1, (g) => { g.drawImage(s.stands, -80, 0, 1240, 1920);
    /* all the thumbs */
    for (const [x, y, z, q] of s.fists) { const e = k.ease(t, cue.doubted - .16 + q * .20, cue.doubted + .10 + q * .24), Y = y - 9 * z * Math.abs(Math.sin(t * 6 + q * 20)), shade = x < 600; line(g, `M${x - 4 * z} ${y + 34 * z}L${x} ${Y}`, 8 * z, shade ? '#7a4a58' : '#c88a5c'); fill(g, oval(x, Y, 8.5 * z, 8 * z), shade ? '#a06a6a' : '#f0b484'); line(g, `M${x} ${Y}L${x + Math.sin(e * Math.PI) * 10 * z} ${Y - Math.cos(e * Math.PI) * 19 * z}`, 6.5 * z, shade ? '#b87a70' : '#ffc898'); } });
  for (const g of [mid, fine]) c.view(g, 1, () => { if (g === mid) { g.save(); g.globalAlpha = .62; fill(g, 'M250 1128L330 1128L40 1320L-160 1322Z', '#4a1c34'); g.restore(); } put(g, s.him, 300, 1130, 1.16, false, .012 * Math.sin(u * 2.4)); });
  c.view(hand, 1.5, (g) => { g.save(); g.filter = k.blur(26); fill(g, oval(800, 590, 260, 190), 'rgba(52,14,58,.62)'); g.restore(); const roll = Math.cos(Math.PI * down); g.save(); g.translate(760 + 60 * (1 - k.out(t, c.start - .2, .6)), 560 + 8 * Math.sin(u * 2) + 16 * k.hit(t, cue.doubted + .2, 8)); g.scale(1.02, 1.02 * (Math.abs(roll) < .12 ? .12 * (roll < 0 ? -1 : 1) : roll)); put(g, s.hand, 0, 0); g.restore(); });
  c.view(near, 2.2, (g) => g.drawImage(s.near, -120, 1290, 1320, 820));
  c.note('NOT OVERLOOKED', 64, 300, { at: cue.over, size: 112, fit: 620, align: 'left' }); c.title('DOUBTED', 512, 1340, { at: cue.doubted - .05, fit: 868, size: 330, sy: .84, hit: cue.doubted + .2 });
  return { layers: [c.P('sky', SKY), 'back', c.P('dust', DUST), 'mid', 'hand', 'near'], fine: 'fine', lean: 1.3, epic: { to: [540, 900], deep: .06 }, finish: { glow: .16, from: .92, vignette: .22 } };
}
