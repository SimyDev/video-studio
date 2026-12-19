/* 13. The space film. As far out of nowhere as it gets: two men on the moon, with the picks they were on their flags, and nobody in the seats. */
import { fill, glow, grad, line, oval, poly, put, round, sprite } from './oil.js';
import { GOLD, SILVER, ball, helmet, limb } from './hero.js';
const BALL = [806, 452, 96];
/** The earth, which is the way to the next film. */
export const EARTH = [BALL[0] - 66, BALL[1] - 66, 132, 132];

/** A space suit, with a football helmet under the glass. */
function astronaut(g, trim, deep, h, skin) {
  const A = '#ffffff', B = '#8a90a8', L = '#e6e8ee';
  fill(g, 'M-64 -226C-70 -240 -30 -246 -22 -236L-16 -112L-58 -108Z', grad(g, -66, 0, -16, 0, '#c9ccd8', '#4a5068')); limb(g, -18, -108, -34, -54, 25, 23, A, B); limb(g, -34, -54, -42, -12, 23, 21, A, B); limb(g, 20, -108, 32, -56, 25, 23, L, B); limb(g, 32, -56, 40, -12, 23, 21, L, B); fill(g, 'M-68 -18L-18 -18L-12 4L-72 4Z', '#5a6078'); fill(g, 'M18 -18L66 -18L78 4L14 4Z', '#4a5068'); line(g, 'M-54 -40L-20 -40M20 -42L56 -42', 8, trim);
  limb(g, -38, -200, -78, -156, 21, 19, A, B); limb(g, -78, -156, -62, -112, 19, 16, A, B); fill(g, oval(-58, -100, 16, 16), deep); fill(g, 'M-50 -206C-40 -224 40 -224 50 -206C54 -160 46 -130 44 -100C20 -88 -20 -88 -44 -100C-46 -130 -54 -160 -50 -206Z', grad(g, -50, -210, 50, -100, '#ffffff', '#d8dbe6', '#8a90a8')); fill(g, poly(-26, -176, 26, -176, 26, -134, -26, -134), '#5a6078'); fill(g, oval(-12, -156, 7, 7), trim); fill(g, oval(10, -156, 7, 7), '#ffd27a'); line(g, 'M-46 -112Q0 -100 46 -112', 9, trim);
  limb(g, 40, -200, 82, -176, 21, 19, A, B); limb(g, 82, -176, 116, -206, 19, 16, A, B); fill(g, oval(124, -214, 16, 16), deep); line(g, 'M94 -196L106 -184', 8, trim);
  helmet(g, 0, -252, 33, 0, skin, h); const G = round(g, -18, -276, 74, 'rgba(255,255,255,.50)', [.3, 'rgba(190,214,255,.16)'], [.85, 'rgba(150,180,255,.12)'], 'rgba(210,226,255,.55)'); fill(g, oval(4, -252, 56, 54), G); line(g, oval(4, -252, 56, 54), 5, '#dfe6f8'); line(g, 'M-34 -276C-26 -296 -8 -302 8 -300', 8, '#ffffff'); fill(g, 'M-40 -212L44 -212L40 -200L-36 -200Z', '#b8bccb');
}
const flag = (g, c0, c1) => { line(g, 'M0 0L0 -330', 11, '#d8dbe6'); line(g, 'M0 -326L262 -326', 8, '#d8dbe6'); fill(g, 'M6 -326C70 -318 120 -334 180 -324C210 -320 240 -328 262 -324L258 -184C220 -190 190 -178 150 -186C100 -194 60 -178 6 -188Z', grad(g, 0, -326, 262, -190, c0, c1)); line(g, 'M70 -322C76 -280 66 -230 72 -188M190 -322C184 -280 196 -230 188 -186', 5, 'rgba(255,255,255,.16)'); };

export function prepare(k) {
  const s = { brady: k.stat('brady_draft_pick'), purdy: k.stat('purdy_draft_pick') }, r = k.rng(69);
  s.ground = k.canvas(1400, 1200, (g) => { g.translate(160, -760); const top = (x) => 930 + ((x - 540) / 900) ** 2 * 120 + k.hill(x * 1.4, 6, 10); let d = 'M-160 1960'; for (let x = -160; x <= 1240; x += 10) d += `L${x} ${top(x)}`; fill(g, `${d}L1240 1960Z`, grad(g, 0, 920, 0, 1700, '#f6f4ee', [.10, '#cfd0d6'], [.5, '#8a8c9c'], [1, '#3a3c50']));
    /* far hills, then craters */
    for (const [x, w, h] of [[-60, 260, 90], [260, 200, 60], [900, 320, 120], [1160, 200, 80]]) fill(g, `M${x - w} ${top(x) + 24}Q${x - w * .3} ${top(x) - h} ${x} ${top(x) - h}Q${x + w * .5} ${top(x) - h * .8} ${x + w} ${top(x) + 24}Z`, grad(g, x - w, 0, x + w, 0, '#ffffff', '#a8aab8', '#3a3c50'));
    for (let i = 0; i < 46; i++) { const y = 970 + r() ** 1.2 * 760, z = (y - 900) / 520, x = r() * 1400 - 160, w = (18 + r() * 80) * z; fill(g, oval(x, y, w, w * .30), '#4a4c62'); fill(g, oval(x + w * .12, y + w * .06, w * .86, w * .22), '#8a8ca0'); line(g, `M${x - w} ${y}A${w} ${w * .3} 0 0 1 ${x + w} ${y}`, 5 * z, 'rgba(255,255,255,0)'); line(g, `M${x - w * .96} ${y + w * .08}A${w} ${w * .3} 0 0 0 ${x + w * .96} ${y + w * .08}`, 6 * z + 1, '#ffffff'); }
    /* their footprints, which come from nowhere */
    for (const [x0, y0, x1, y1, n] of [[610, 950, 330, 1210, 15], [660, 946, 770, 1070, 11]]) for (let i = 0; i < n; i++) { const q = i / n, z = .25 + .75 * q; fill(g, oval(x0 + (x1 - x0) * q + (i % 2 ? 11 : -11) * z, y0 + (y1 - y0) * q ** 1.2, 12 * z, 5 * z), '#4a4c62'); } });
  const rims = [[-6, -5, '#ffffff', 1, 1.6], [6, 4, '#4a6ab0', .6, 3]]; s.one = sprite(k, 340, 340, (g) => astronaut(g, '#2c4c9c', '#1f3a78', SILVER, '#d8a884'), { size: 2, ox: 150, oy: 325, rims }); s.two = sprite(k, 340, 340, (g) => astronaut(g, '#d0302a', '#a01c20', GOLD, '#e0a884'), { size: 2, ox: 150, oy: 325, rims });
  s.blue = sprite(k, 300, 350, (g) => flag(g, '#3a5ab0', '#142454'), { size: 1.8, ox: 16, oy: 340 }); s.red = sprite(k, 300, 350, (g) => flag(g, '#e0402e', '#6a1018'), { size: 1.8, ox: 16, oy: 340 });
  /* the cinema: rows of seats, and nobody in them */
  s.seats = k.canvas(1400, 620, (g) => { g.translate(160, 0); for (const [y, z, n] of [[150, .8, 12], [360, 1.15, 9]]) for (let i = 0; i < n; i++) { const x = 540 + (i - (n - 1) / 2) * 128 * z; fill(g, `M${x - 56 * z} ${y + 320}L${x - 56 * z} ${y + 30 * z}C${x - 54 * z} ${y - 22 * z} ${x + 54 * z} ${y - 22 * z} ${x + 56 * z} ${y + 30 * z}L${x + 56 * z} ${y + 320}Z`, grad(g, 0, y - 10, 0, y + 190, '#c8303a', '#5a1020', '#1c0610')); line(g, `M${x - 48 * z} ${y + 24 * z}C${x - 44 * z} ${y - 8 * z} ${x + 44 * z} ${y - 8 * z} ${x + 48 * z} ${y + 24 * z}`, 7 * z, '#ffc0a0'); for (const q of [-18, 18]) line(g, `M${x + q * z} ${y + 34 * z}L${x + q * z} ${y + 190 * z}`, 5 * z, '#3a0a16'); fill(g, poly(x + 56 * z, y + 100 * z, x + 72 * z, y + 100 * z, x + 72 * z, y + 330, x + 56 * z, y + 330), '#14060c'); } });
  return s;
}

const SPACE = `float star(vec2 p, float s, float m){ vec2 g=floor(p/s), q=fract(p/s)-.5; float a=h(g+3.7); return step(m,a)*smoothstep(.34,.04,length(q-(vec2(h(g+1.),h(g+2.))-.5)*.5))*(.55+.45*sin(t*3.+a*90.)); }
vec4 pixel(vec2 p){ vec3 c=vec3(.012,.014,.050); float f=fb(p*vec2(.0020,.0024)+vec2(0.,4.)), g=fb(p*vec2(.006,.005)+9.), w=p.y*.8+p.x*.6-760.; float band=exp(-w*w/90000.); c+=mix(vec3(.10,.08,.32),vec3(.46,.20,.44),g)*band*smoothstep(.30,.75,f*.6+g*.5)*1.1; c+=vec3(.05,.10,.26)*smoothstep(.5,.8,f); c+=vec3(1.,.96,.86)*(star(p,26.,.90)*.9+star(p+90.,44.,.86)*1.2)*(.6+band*.6);
  vec2 q=(p-e.xy)/e.z; float d=length(q); c+=vec3(.20,.46,1.)*exp(-max(d-1.,0.)*5.5)*.75; if(d<1.){ float lon=q.x+t*.03, l=fb(vec2(lon*2.4,q.y*2.6)+2.), cl=fb(vec2(lon*4.+3.,q.y*8.+t*.02)); vec3 b=mix(vec3(.05,.28,.66),vec3(.10,.50,.82),l); b=mix(b,mix(vec3(.30,.54,.22),vec3(.84,.66,.34),l),smoothstep(.50,.56,l)); b=mix(b,vec3(1.),smoothstep(.52,.68,cl)*.9); float li=clamp(dot(normalize(vec3(q,sqrt(max(0.,1.-d*d)))),normalize(vec3(-.7,-.5,.55))),0.,1.); c=mix(b*(.10+1.1*li),c,smoothstep(.97,1.,d)); } return vec4(c,1.); }`;

export function draw(c, s) {
  const { k, t, u, cue, cam } = c, mid = c.L('mid'), near = c.L('near'), fine = c.L('fine');
  cam.cx = 620; cam.cy = 780; cam.z = 1 + .012 * u; cam.x = -10 + 5 * u; c.view(mid, 1, (g) => g.drawImage(s.ground, -160, 760, 1400, 1200));
  const A = k.out(t, cue.nbrady - .12, .5), B = k.out(t, cue.npurdy - .12, .5), hop = (q, at) => Math.sin(Math.PI * k.sat((t - at) / 1.1)) * q, ya = 1250 - hop(54, cue.nowhere) - (1 - A) * 60, yb = 1076 - hop(36, cue.nowhere + .25) - (1 - B) * 46, wave = (x, y, z) => { mid.save(); mid.globalAlpha = .7; c.view(mid, 1, (g) => fill(g, poly(x - 50 * z, y - 2, x + 56 * z, y - 2, x + 330 * z, y + 62 * z, x + 190 * z, y + 70 * z), '#1c1e32')); mid.restore(); };
  wave(872, 1076, .86); wave(250, 1250, 1.3);
  c.view(mid, 1, (g) => { put(g, s.red, 764, 1086, .86 * (.2 + .8 * B), true); put(g, s.blue, 372, 1264, 1.0 * (.2 + .8 * A)); });
  for (const g of [mid, fine]) c.view(g, 1, () => { put(g, s.two, 874, yb, .84, true); put(g, s.one, 226, ya, 1.24, false, -.02 + .03 * Math.sin(u)); });
  c.view(near, 2.2, (g) => { g.drawImage(s.seats, -160, 1400, 1400, 620); });
  /* on the flags */ const spot = (x, y) => [620 + (x - 620 - cam.x) * cam.z, 780 + (y - 780) * cam.z]; c.note(c.say('PICK {}', s.brady), ...spot(504, 1034), { at: cue.nbrady + .1, size: 100, fit: 204 }); c.note(c.say('PICK {}', s.purdy), ...spot(652, 892), { at: cue.npurdy + .1, size: 88, fit: 178 });
  c.title('NOBODY WAS', 60, 330, { at: cue.nobody - .04, fit: 620, size: 240, align: 'left' }); c.title('WATCHING', 60, 506, { at: cue.nobody + .30, fit: 560, size: 240, align: 'left' });
  return { layers: [c.P('space', SPACE, { e: BALL }, 1), 'mid', 'near'], fine: 'fine', lean: 2.6, epic: { to: [700, 900], deep: .07 }, finish: { glow: .26, from: .84, vignette: .30 } };
}
