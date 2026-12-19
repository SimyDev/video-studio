/* Cleveland, a winter sunrise on the bridge. A stone giant holds the phone that everybody waited for. The games are lamps: the wins burn on
   his one side, the losses are out on his other side, and every game that is left is a step up to the phone. */
import { C, SPARK, box, oval, phone, plane, poly, sheet, sky } from './brush.js';
const X = 540, HY = 1080, TOP = 962, STONE = '#e2bf92', LAMP = 1.15;
/** A point on the parapet: side -1 or 1, z is how far away. */
const spot = (side, z, up = 0) => [X + side * 560 / z, HY + (520 - up) / z];

/** The giant, from his crown to his feet: 0, 0 is the middle of the stone he stands on, and he is 790 high. The sun is on his left. */
function giant(p) {
  const both = (paint) => { paint(1); p.at(0, 0, 1, () => paint(-1), 0, true); }, stone = (d, o = {}, c = STONE) => p.fill(d, c, o);
  /* the pillar behind him */
  for (const [w, h, c] of [[232, 372, '#b9956c'], [262, 250, '#a9845e'], [290, 120, '#987250']]) { stone(box(-w, -h, w * 2, h), { shade: [-w, 0, w, 0, .05, .4, 1], light: [-w, 0, -w + 40, 0, .9, 0] }, c); for (let x = -w + 22; x < w; x += 24) p.line(`M${x} ${-h + 14}L${x} 0`, 4, '#7d5a3e', 'butt'); }
  /* the robe, in pleats */
  stone('M-160 0L-172 -290L-206 -420C-200 -462 -152 -490 -90 -496L90 -496C152 -490 200 -462 206 -420L172 -290L160 0Z', { shade: [-170, 0, 200, 0, 0, .35, 1], light: [-206, 0, -120, 0, .9, 0] });
  for (let i = 0; i < 9; i++) { const x = -150 + i * 33.4, o = `M${x} -250L${x + 33} -250L${x + 35 + (i - 4) * .6} 0L${x - 2 + (i - 4) * .6} 0Z`; stone(o, { shade: [x, 0, x + 34, 0, .04 + i * .05, .75 + i * .03], light: [x, 0, x + 12, 0, Math.max(0, .8 - i * .11), 0] }); }
  stone('M-60 -496L0 -420L60 -496L88 -496L0 -376L-88 -496Z', { shade: [-60, 0, 80, 0, .1, .8] }, '#c99f70');
  /* neck and head */
  stone(box(-44, -560, 88, 76), { shade: [0, -560, 0, -500, 1, .5] });
  both((m) => { stone('M-70 -716L-108 -704L-124 -530L-92 -504L-70 -580Z', m > 0 ? { light: [-124, 0, -84, 0, .9, 0], shade: [-100, 0, -70, 0, 0, .6] } : { shade: [-124, 0, -70, 0, 1, .7] }, '#cfa577'); for (const x of [-112, -100, -88]) p.line(`M${x + 8} -700L${x - 4} -524`, 3, '#8f6a48'); });
  stone('M-80 -712L-80 -606C-78 -572 -52 -540 -24 -526L24 -526C52 -540 78 -572 80 -606L80 -712Z', { shade: [-60, 0, 84, 0, 0, .25, 1], light: [-80, 0, -34, 0, .85, 0] });
  stone('M-76 -672L76 -672L66 -648L16 -648L11 -640L-11 -640L-16 -648L-66 -648Z', { light: [0, -672, 0, -650, .7, 0], shade: [-20, 0, 76, 0, 0, .8] }, '#c99f70');
  for (const m of [-1, 1]) { p.fill(`M${m * 60} -646L${m * 18} -646L${m * 22} -620L${m * 54} -620Z`, '#6a4630', { shade: [0, -646, 0, -620, .9, .2] }); p.fill(`M${m * 56} -630C${m * 46} -638 ${m * 30} -638 ${m * 22} -630L${m * 24} -621L${m * 54} -621Z`, m < 0 ? '#e9cda0' : '#a8845c'); }
  stone('M-11 -648L0 -648L2 -590L-22 -586Z', { light: [-22, 0, -4, 0, .9, 0] }); stone('M0 -648L11 -648L24 -586L-22 -586L2 -592Z', { shade: [0, 0, 22, 0, .7, 1] }, '#b58c62');
  p.fill('M-30 -568C-12 -576 12 -576 30 -568L24 -560L-24 -560Z', '#8f6a48'); p.fill('M-22 -557L22 -557L16 -548L-16 -548Z', '#c99f70', { light: [-22, 0, 4, 0, .6, 0] }); p.dim(oval(0, -530, 46, 12), 0, -530, 40, .8, 0);
  /* his crown, in steps */
  for (const [w, y, h] of [[98, -716, 34], [78, -748, 32], [54, -776, 28]]) { stone(box(-w, y - 4, w * 2, h + 4), { shade: [-w * .4, 0, w, 0, 0, 1], light: [-w, 0, -w * .4, 0, .95, 0] }, '#d9b384'); for (let x = -w + 13; x < w; x += 15) p.line(`M${x} ${y + 6}L${x} ${y + h - 4}`, 3.4, '#8f6a48'); }
  /* the arms, and the phone on his hands */
  both((m) => {
    stone('M-188 -474C-236 -452 -248 -340 -234 -266C-226 -230 -198 -216 -164 -218L-60 -222L-60 -284L-146 -290C-164 -330 -158 -400 -140 -440Z', m > 0 ? { light: [-246, 0, -176, 0, .95, 0], shade: [0, -330, 0, -214, 0, .75] } : { shade: [-246, -300, -60, -300, 1, .55] });
    p.line('M-206 -452C-222 -400 -222 -330 -212 -284M-186 -452C-198 -400 -196 -340 -186 -298', 4, m > 0 ? '#b08a60' : '#7d5a3e'); stone(poly(-98, -292, -80, -294, -80, -214, -98, -214), m > 0 ? { light: [-98, 0, -80, 0, .5, 0] } : { shade: [-98, 0, -80, 0, .8, .8] }, '#b58c62');
  });
  /* snow that stayed on him */
  const snow = (d) => p.fill(d, '#f6fbf4', { shade: [0, -20, 120, 0, 0, .12] });
  snow('M-222 -430C-214 -474 -164 -500 -92 -506C-116 -488 -146 -480 -166 -466C-188 -454 -206 -444 -222 -430Z'); snow('M222 -430C214 -474 164 -500 92 -506C116 -488 146 -480 166 -466C188 -454 206 -444 222 -430Z');
  p.dim(oval(0, -300, 170, 120), 0, -290, 160, .9, 0); p.at(0, -250, .56, () => phone(p));
  both((m) => { for (let i = 0; i < 4; i++) { const x = -172 + i * 31; stone(`M${x} -258C${x - 2} -284 ${x + 30} -284 ${x + 29} -258L${x + 29} -216C${x + 20} -208 ${x + 8} -208 ${x} -216Z`, m > 0 ? { light: [0, -282, 0, -246, .7, 0], shade: [x, 0, x + 30, 0, 0, .75] } : { shade: [x + 30, 0, x, 0, .45, 1] }); } });
  snow('M-56 -776C-40 -796 -10 -800 10 -794C32 -800 50 -790 56 -776C30 -772 -30 -770 -56 -776Z'); snow('M-102 -716C-96 -728 -84 -728 -78 -720L-78 -714ZM102 -716C96 -728 84 -728 78 -720L78 -714Z');
}

/** A street lamp, 900 high, on 0, 0. A win burns, a loss is broken. */
function lamp(p, won) {
  p.at(0, 0, 1, () => {
    const o = { light: [-14, 0, 0, 0, .75, 0] }; p.fill('M-34 0L-28 -104L-16 -124L16 -124L28 -104L34 0Z', C.deep, { light: [-34, 0, -6, 0, .7, 0] }); p.fill('M-12 -120L-7 -812L7 -812L12 -120Z', C.deep, o); for (const y of [-250, -640]) p.fill(box(-15, y, 30, 14, 4), C.deep, o); p.fill('M-26 -812L26 -812L18 -842L-18 -842Z', C.deep, { light: [-26, 0, 0, 0, .7, 0] });
    if (won) { p.fill(oval(0, -880, 47, 49), '#ffa81f', { glow: [-8, -890, 46, 1, 0] }); p.line(oval(0, -880, 47, 49), 5, '#a8400f'); p.fill('M-40 -912C-30 -944 30 -944 40 -912C20 -922 -20 -922 -40 -912Z', '#f6fbf4'); }
    else { p.fill('M-46 -880L-30 -898L-18 -872L-2 -902L12 -870L28 -892L46 -876C46 -850 26 -834 0 -834C-26 -834 -46 -850 -46 -880Z', '#4b6a6c', { shade: [-40, 0, 46, 0, 0, .8], light: [-46, 0, -20, 0, .5, 0] }); p.line('M0 -842L0 -866M-7 -874L0 -866L7 -876', 4, C.dark); p.fill('M28 -928L44 -946L50 -920Z', '#7f9c9a'); p.fill('M-34 -938L-20 -950L-22 -928Z', '#7f9c9a'); }
  }, won ? 0 : .035);
}

export function prepare(k) {
  const s = { w: k.stat('browns_wins'), l: k.stat('browns_losses'), left: k.stat('browns_games_left') }, r = k.rng(61);

  /* Cleveland in the haze, and the valley under the bridge */
  s.town = sheet(k, 1240, 620, (p) => {
    const row = (color, seed, low, high) => { const q = k.rng(seed); for (let x = -90; x < 1160;) { const w = 34 + q() * 50, h = low + q() * high; p.fill(box(x, 420 - h, w, h + 100), color, { light: [x, 0, x + w * .6, 0, .7, 0] }); x += w + q() * 10; } };
    row('#a9d0c6', 3, 40, 130); const c = '#7fb5b0', o = (x, w) => ({ light: [x, 0, x + w * .5, 0, .8, 0], shade: [x + w * .4, 0, x + w, 0, 0, .35] });
    p.fill(poly(838, 520, 838, 214, 852, 214, 852, 150, 864, 150, 864, 104, 874, 94, 880, 30, 886, 94, 896, 104, 896, 150, 908, 150, 908, 214, 922, 214, 922, 520), c, o(838, 84)); p.fill(poly(956, 520, 956, 190, 990, 160, 1024, 190, 1024, 520), c, o(956, 68)); p.fill(poly(120, 520, 120, 196, 196, 170, 196, 520), c, o(120, 76)); p.fill(box(22, 250, 68, 270), c, o(22, 68)); p.fill(box(236, 236, 60, 270), c, o(236, 60));
    row('#6aa5a3', 8, 20, 70); for (let i = 0; i < 70; i++) p.fill(box(-60 + r() * 1180, 330 + r() * 90, 4, 6), '#fff0b4'); p.fill(box(-80, 412, 1240, 210), '#9fcdc4', { shade: [0, 412, 0, 620, 0, .5] });
  }, { ox: 80 });

  /* the bridge: snow on the road, the parapets, and the stripes of the line down the middle */
  s.road = sheet(k, 1240, 900, (p) => {
    const at = (side, z, up) => { const [x, y] = spot(side, z, up); return `${x} ${y - HY}`; };
    p.fill(`M${at(-1, 12)}L${at(1, 12)}L${at(1, .5)}L${at(-1, .5)}Z`, '#e4f0e6', { shade: [0, 60, 0, 840, 0, .22, .8] });
    for (const [a, b] of [[-.62, 20], [-.40, 20], [.40, 20], [.62, 20]]) p.fill(poly(X + a * 60, 60, X + a * 60 + 4, 60, X + a * 1500 + b * 4, 900, X + a * 1500, 900), '#a9cdc6', { shade: [0, 60, 0, 900, 0, .7] });
    const W = .40; [C.brown, C.rust, C.orange, C.mustard, C.cream].forEach((c, i) => { const a = -W + i * W * 2 / 5, b = a + W * 2 / 5; p.fill(poly(X + a * 120, 110, X + b * 120, 110, X + b * 560, 900, X + a * 560, 900), c, { shade: [0, 110, 0, 900, 0, .25, .9] }); });
    for (const m of [-1, 1]) { p.fill(`M${at(m, 9)}L${at(m, .62)}L${at(m, .62, 230)}L${at(m, 9, 230)}Z`, m < 0 ? '#4f8f8e' : '#8fb9ae', m < 0 ? { shade: [0, 0, 0, 840, .2, .9] } : { light: [1080, 0, 700, 0, .5, 0], shade: [0, 60, 0, 840, 0, .7] });
      for (let i = 0; i < 26; i++) { const z = .66 * 1.11 ** i, z2 = z * 1.045; p.fill(`M${at(m, z, 40)}L${at(m, z2, 40)}L${at(m, z2, 170)}L${at(m, z, 170)}Z`, m < 0 ? '#2f6f70' : '#6f9f97', { shade: [0, 0, 0, 800, .1, .8] }); }
      p.fill(`M${at(m, 9, 226)}L${at(m, .62, 226)}L${at(m, .62, 290)}L${at(m, 9, 290)}Z`, '#f6fbf4', { shade: [0, 100, 0, 700, 0, .35] }); p.fill(`M${at(m, 9, -14)}L${at(m, .62, -14)}L${at(m, .62, 30)}L${at(m, 9, 30)}Z`, '#f6fbf4', { shade: [0, 100, 0, 800, 0, .5] }); }
  }, { ox: 80 });

  /* where he stands, and one step for every game that is left */
  const n = s.left.value; s.steps = sheet(k, 900, 330, (p) => {
    p.fill(box(-214, 0, 428, 92), '#cfa577', { shade: [-214, 0, 214, 0, 0, .25, .9], light: [-214, 0, -170, 0, .9, 0] }); p.fill(box(-226, -10, 452, 16), '#f0d3a6', { shade: [0, 0, 226, 0, 0, .7] }); p.line('M-200 82L200 82', 3, '#8f6a48');
    for (let i = 0; i < n; i++) { const w = 236 + i * 30, y = 92 + i * 38; p.fill(box(-w, y + 12, w * 2, 28), '#b9825a', { shade: [-w, 0, w, 0, .05, .35, 1], light: [-w, 0, -w + 60, 0, .8, 0] }); p.fill(poly(-w + 14, y, w - 14, y, w, y + 14, -w, y + 14), i % 2 ? '#ffd56a' : '#ffe08c', { shade: [0, 0, w, 0, 0, .55] }); p.line(`M${-w + 2} ${y + 15}L${w - 2} ${y + 15}`, 2.6, '#8f4118'); }
  }, { ox: 450, oy: 30 });
  s.giant = sheet(k, 660, 860, (p) => giant(p), { ox: 330, oy: 830, size: 1.5 });
  s.lamps = [true, false].map((won) => sheet(k, 200, 1000, (p) => lamp(p, won), { ox: 100, oy: 980, size: 1.4 }));
  const row = (count, side) => Array.from({ length: count }, (_, i) => { const z = 1.12 * LAMP ** i, [x, y] = spot(side, z, 150); return { x, y, z }; }); s.rows = [row(s.w.value, -1), row(s.l.value, 1)];
  /* steel right next to us */
  s.near = sheet(k, 1240, 520, (p) => { for (const g of [p.F, p.S, p.H]) g.filter = 'blur(4px)'; for (const m of [0, 1]) p.at(m ? 1080 : 0, 0, 1, () => { p.fill(poly(-90, 0, 46, 60, 150, 520, -90, 520), '#0b2a33', { light: [-40, 0, 130, 0, 0, m ? 0 : .12] }); p.fill(poly(-90, -20, 60, 40, 60, 78, -90, 20), '#f0f7ee', { shade: [0, 0, 0, 80, 0, .6] }); for (let i = 0; i < 5; i++) p.fill(oval(10 + i * 22, 130 + i * 84, 11, 11), '#1d4e56'); }, 0, !!m); }, { ox: 80, oy: 40 });
  return s;
}

const AIRY = `float flakes(vec2 p, float size, float seed){ vec2 q=p/size; q.y-=t*.9; q.x+=sin(q.y*.8+seed)*.3-t*.3; vec2 g=floor(q), o=vec2(h(g+seed),h(g+seed+7.))*.6+.2; float d=length(fract(q)-o), r=.06+.08*h(g+seed+3.); return smoothstep(r,r*.4,d)*step(.52,h(g+seed+11.)); }
${SPARK} vec4 pixel(vec2 p){ float f=max(flakes(p,70.,1.)*.75,flakes(p,150.,5.)*.9); vec4 c=vec4(vec3(1.,.995,.96)*f,f); return vec4(c.rgb+spark(p,at_,150.)*(1.-f),c.a); }`;

export function draw(k, t, s, t0) {
  const u = t - t0, d = Math.sin(u * .5), bg = sky(k, 'bridge-sky', [[0, '#fff8d8'], [.14, '#ffe9a2'], [.28, '#fed28c'], [.42, '#f6c9a2'], [.56, '#cfe0cb'], [.74, '#93cbc2'], [.90, '#57a6a5'], [1, '#358a8e']], { x: 250, y: 660, far: 1180, count: 14, disc: 118, color: '#fffbe6' });
  const far = plane(k, 'bridge-far'), mid = plane(k, 'bridge-mid'), front = plane(k, 'bridge-front'), lens = plane(k, 'bridge-lens');
  far.lay(s.town, -80 - d * 4, HY - 400); mid.lay(s.road, -80, HY); mid.lay(s.steps, X - 450, TOP - 30); mid.lay(s.giant, X - 330, TOP - 830);
  const halo = k.layer('bridge-halo'); for (const [row, won] of [[s.rows[0], 0], [s.rows[1], 1]]) for (const { x, y, z } of [...row].reverse()) { front.lay(s.lamps[won], x - 100 / z, y - 980 / z, 1 / z); if (!won) { const gx = x, gy = y - 880 / z, R = 190 / z * (1 + .03 * Math.sin(u * 5 + x)); halo.fillStyle = (() => { const q = halo.createRadialGradient(gx, gy, 0, gx, gy, R); q.addColorStop(0, 'rgba(255,190,60,.30)'); q.addColorStop(.32, 'rgba(255,150,40,.34)'); q.addColorStop(1, 'rgba(255,130,40,0)'); return q; })(); halo.fillRect(gx - R, gy - R, R * 2, R * 2); } }
  lens.lay(s.near, -80 + d * 10, 1500);
  const type = k.layer('bridge-type'), o = { font: 'number', size: 310, align: 'center', edge: '#8a2c0c', edgeWidth: 9 };
  k.text(type, s.w.show(), 178, 446, { ...o, color: '#ffb92a' }); k.text(type, 'wins', 178, 530, { size: 76, align: 'center', color: C.cream, edge: '#8a2c0c', edgeWidth: 7 });
  k.text(type, s.l.show(), 838, 446, { ...o, color: '#cfe3da', edge: C.deep }); k.text(type, 'losses', 846, 530, { size: 76, fit: 190, align: 'center', color: C.cream, edge: C.deep, edgeWidth: 7 });
  k.text(type, 'the  last  AFC  spot', X + 14, TOP + 60, { size: 52, fit: 348, align: 'center', color: '#54190a' }); k.text(type, k.say('{}  games  left', s.left), X, 1318, { size: 88, fit: 500, align: 'center', color: C.cream, edge: '#8a2c0c', edgeWidth: 9 });
  return [bg, far.print({ haze: ['#f3e6c0', .30] }), mid.print({ warm: '#fff0bc', dark: [.50, .40, .46] }), front.print(), 'bridge-halo', k.pass(AIRY, { at_: [X, TOP + 92 + s.left.value * 38 + 20] }, { to: 'bridge-air' }), lens.print(), 'bridge-type'];
}
export const finish = { glow: .16, from: .93, vignette: .10 };
