/* The back room, from the lamp's point of view. His touchdowns lie face up on the felt. His interceptions are in other people's hands:
   four men in hats hold them, and every card is one. */
import { BONE, GOLD, INK, at, ball, foot, lit } from './ink.js';
const CX = 540, CY = 836, CARD = [112, 160];
export const dark = .5, glow = .2;

/* One card, with a football on it. A picked one is black. */
const card = (k, picked, seed) => k.canvas(CARD[0] + 16, CARD[1] + 16, (g) => {
  const [w, h] = CARD, r = k.rng(seed); g.translate(8, 8); g.fillStyle = picked ? '#1d1233' : k.ramp(g, 0, 0, w, h, [[0, '#fff8e6'], [1, '#e6d2ab']]); g.beginPath(); g.roundRect(0, 0, w, h, 11); g.fill(); g.strokeStyle = picked ? '#f6ead2' : '#b98f4e'; g.lineWidth = picked ? 3.4 : 2; g.beginPath(); g.roundRect(picked ? 2 : 1, picked ? 2 : 1, w - (picked ? 4 : 2), h - (picked ? 4 : 2), 10); g.stroke();
  g.strokeStyle = picked ? 'rgba(246,234,210,.45)' : 'rgba(200,112,31,.8)'; g.lineWidth = 1.8; g.beginPath(); g.roundRect(10, 10, w - 20, h - 20, 6); g.stroke();
  if (picked) { ball(g, w / 2, h / 2, 33, -.6, { body: '#8d1f2b', light: '#e4573c', lace: '#f6ead2' }); g.strokeStyle = '#f6ead2'; g.lineCap = 'round'; g.lineWidth = 7; for (const m of [1, -1]) { g.beginPath(); g.moveTo(w / 2 - 27 * m, h / 2 - 34); g.lineTo(w / 2 + 27 * m, h / 2 + 34); g.stroke(); } for (const [x, y] of [[21, 25], [w - 21, h - 25]]) { g.lineWidth = 3.4; for (const m of [1, -1]) { g.beginPath(); g.moveTo(x - 5 * m, y - 6); g.lineTo(x + 5 * m, y + 6); g.stroke(); } } }
  else { ball(g, w / 2, h / 2, 37, -.6); for (const [x, y] of [[22, 24], [w - 22, h - 24]]) ball(g, x, y, 10, -.6); }
  k.stipple(g, r, 9000, () => [.3, picked ? '#0b0812' : '#b98f4e', .22]);
}, 2);

/* A gloved hand that holds a fan: sleeve, cuff, palm, and the thumb over the cards. It points up. */
const arm = (g) => { const p = (d) => g.fill(new Path2D(d)); p('M-78 96L78 92L128 560L-132 560Z'); };
const hand = (g) => { const p = (d) => g.fill(new Path2D(d)); p('M-50 84C-70 40 -66 0 -40 -18C-16 -32 22 -32 42 -18C66 0 68 40 50 84Z'); for (const [x, y, q] of [[50, -14, .5], [60, 8, .25], [61, 31, .05], [55, 53, -.15]]) { g.beginPath(); g.ellipse(x, y, 25, 12.5, q, 0, 7); g.fill(); } };
const thumb = (g) => g.fill(new Path2D('M-52 44C-78 14 -72 -36 -46 -66C-34 -80 -14 -72 -18 -54C-28 -28 -24 -8 -14 18C-10 46 -34 60 -52 44Z'));

/* A hat from above, with the shoulders under it. */
const hat = (k, to, size = 1.5) => {
  const back = lit(k, 700, 560, (g) => { g.beginPath(); g.ellipse(350, 290, 320, 168, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(350, 226, 130, 120, 0, 0, 7); g.fill(); }, { body: '#0b0813', edge: '#b4793a', dim: '#2c1d3e', to, soft: 4, size });
  const brim = lit(k, 700, 560, (g) => { g.beginPath(); g.ellipse(350, 262, 186, 170, 0, 0, 7); g.fill(); }, { body: '#2b1d45', edge: '#ffd27a', dim: '#8a5a58', to: to.map((v) => v * 1.1), soft: 4.5, size });
  const crown = lit(k, 700, 560, (g) => g.fill(new Path2D('M350 136C398 138 432 182 440 250C446 318 412 366 350 368C288 366 254 318 260 250C268 182 302 138 350 136Z')), { body: '#33234f', edge: '#ffd27a', dim: '#a06a58', to, soft: 5, size });
  return k.canvas(700, 560, (g) => { g.drawImage(back, 0, 0, 700, 560); g.save(); g.shadowColor = 'rgba(0,0,0,.8)'; g.shadowBlur = 40; g.drawImage(brim, 0, 0, 700, 560); g.shadowBlur = 26; g.drawImage(crown, 0, 0, 700, 560); g.restore();
    /* the ribbon with its bow on the side, the crease along the top, and the pinches at the front */
    g.strokeStyle = '#120b20'; g.lineWidth = 15; g.stroke(new Path2D('M350 130C402 132 438 180 446 250C452 322 416 373 350 375C284 373 248 322 254 250C262 180 298 132 350 130Z')); g.fillStyle = '#120b20'; g.fill(new Path2D('M446 236L488 214L480 252L490 286L446 268Z'));    g.save(); g.filter = `blur(${9 * size}px)`; g.strokeStyle = 'rgba(12,7,22,.85)'; g.lineCap = 'round'; g.lineWidth = 26; g.stroke(new Path2D('M350 196L350 320')); g.lineWidth = 22; g.stroke(new Path2D('M296 196C314 182 326 176 338 160')); g.stroke(new Path2D('M404 196C386 182 374 176 362 160')); g.restore();
    g.save(); g.filter = `blur(${2.5 * size}px)`; g.strokeStyle = 'rgba(255,196,110,.42)'; g.lineWidth = 6; g.lineCap = 'round'; const m = to[0] > 0 ? 1 : -1; g.stroke(new Path2D(`M${350 - m * 20} 204L${350 - m * 18} 316`)); g.restore(); }, size);
};

export function prepare(k) {
  const s = {}, td = k.stat('min_pass_td').value, int = k.stat('min_int').value, r = k.rng(31);
  s.face = [1, 2, 3].map((n) => card(k, false, n)); s.back = card(k, true, 9);
  /* the touchdowns, in two rows, dealt by hand */
  const top = Math.ceil(td / 2); s.dealt = Array.from({ length: td }, (_, i) => { const row = i < top ? 0 : 1, n = row ? td - top : top, j = row ? i - top : i; return { x: CX + (j - (n - 1) / 2) * 132 + (r() - .5) * 12, y: 1014 + row * 184 + (r() - .5) * 14, turn: (r() - .5) * .17, art: s.face[i % 3] }; });
  /* the interceptions, shared out over four men */
  const men = [{ x: 196, y: 372, turn: 2.36, hat: [84, 118] }, { x: 884, y: 372, turn: -2.36, hat: [996, 118] }, { x: 84, y: 728, turn: 1.62, hat: [-128, 752] }, { x: 996, y: 728, turn: -1.62, hat: [1208, 752] }];
  s.men = men.map((m, i) => ({ ...m, n: Math.floor(int / 4) + (i < int % 4 ? 1 : 0) }));
  const glove = { edge: '#ffc767', dim: '#6a4a3a', soft: 3.4, size: 2 };
  s.arm = s.men.map((m) => { const c = Math.cos(-m.turn), d = Math.sin(-m.turn), to = [CX - m.x, CY - m.y], far = Math.hypot(...to), v = [to[0] / far * 5, to[1] / far * 5], q = [v[0] * c - v[1] * d, v[0] * d + v[1] * c], box = (paint, look) => lit(k, 400, 700, (g) => { g.translate(200, 110); paint(g); }, { ...glove, ...look, to: q });
    return { sleeve: box(arm, { body: '#0f0a19', edge: '#a8723a', dim: '#2f2042' }), cuff: k.canvas(400, 700, (g) => { g.translate(200, 110); g.fillStyle = '#e8d8b8'; g.beginPath(); g.moveTo(-58, 74); g.lineTo(58, 72); g.lineTo(70, 108); g.lineTo(-70, 110); g.fill(); g.fillStyle = 'rgba(40,24,50,.45)'; g.fillRect(-70, 94, 140, 16); g.fillStyle = GOLD; g.beginPath(); g.arc(40, 90, 5, 0, 7); g.fill(); }, 2), hand: box(hand, { body: '#1c1226' }), thumb: box(thumb, { body: '#2a1b36' }) }; });
  s.hats = s.men.map((m) => { const to = [CX - m.hat[0], CY - m.hat[1]], far = Math.hypot(...to); return hat(k, [to[0] / far * 7, to[1] / far * 7]); });
  /* the detective's own hand, with a magnifying glass. 0, 0 is the middle of the glass, at 240, 240 */
  s.sleuth = lit(k, 900, 1100, (g) => { g.translate(240, 240); g.save(); g.rotate(-.62); const p = (d) => g.fill(new Path2D(d)); g.beginPath(); g.roundRect(-13, 122, 26, 70, 5); g.fill(); g.beginPath(); g.roundRect(-21, 180, 42, 190, 18); g.fill();
    p('M-62 300C-84 330 -84 420 -60 462L66 462C92 420 88 336 66 300C40 276 -36 276 -62 300Z'); for (const [x, y, q] of [[-36, 292, -.2], [-40, 326, -.1], [-40, 360, 0], [-36, 394, .1]]) { g.beginPath(); g.ellipse(x, y, 44, 19, q, 0, 7); g.fill(); } p('M60 350C82 306 70 250 40 222C26 212 10 224 18 242C28 270 22 300 8 330Z'); p('M-84 440L96 440L210 1000L-190 1000Z'); g.restore(); }, { body: '#120b20', edge: '#ffc767', dim: '#553556', to: [-5, -6], soft: 4, size: 1.5 });
  s.creases = k.canvas(900, 1100, (g) => { g.save(); g.translate(240, 240); g.rotate(-.62); g.strokeStyle = 'rgba(255,199,103,.5)'; g.lineWidth = 3.4; g.lineCap = 'round'; for (const d of ['M-70 308C-40 316 -14 314 4 304', 'M-74 342C-44 350 -16 348 4 338', 'M-72 377C-44 384 -16 382 2 372']) g.stroke(new Path2D(d)); g.strokeStyle = 'rgba(140,112,180,.5)'; for (const d of ['M-86 470C-30 486 50 486 98 468', 'M-60 520C-70 640 -90 800 -120 980', 'M40 520C60 640 80 800 100 980']) g.stroke(new Path2D(d)); g.restore(); }, 1.5);

  /* what stands on the table: chips, a glass and a cigar in its tray */
  s.things = k.canvas(1080, 1920, (g) => {
    const shade = (x, y, w) => { g.save(); g.filter = 'blur(9px)'; g.fillStyle = 'rgba(4,10,12,.7)'; g.beginPath(); g.ellipse(x + (x - CX) * .05, y + (y - CY) * .05 + 4, w, w, 0, 0, 7); g.fill(); g.restore(); };
    const chip = (x, y, w, color) => { g.fillStyle = color; g.beginPath(); g.arc(x, y, w, 0, 7); g.fill(); g.strokeStyle = BONE; g.lineWidth = w * .24; g.setLineDash([w * .36, w * .425]); g.beginPath(); g.arc(x, y, w * .87, 0, 7); g.stroke(); g.setLineDash([]); g.strokeStyle = 'rgba(246,234,210,.6)'; g.lineWidth = 1.6; g.beginPath(); g.arc(x, y, w * .6, 0, 7); g.stroke(); g.strokeStyle = 'rgba(8,5,16,.6)'; g.beginPath(); g.arc(x, y, w, 0, 7); g.stroke(); };
    for (const [x, y, color, n] of [[446, 268, '#8d1f2b', 5], [512, 252, '#3b2b63', 3], [490, 312, '#c8801f', 2], [622, 268, '#3b2b63', 6], [576, 316, '#8d1f2b', 2]]) { shade(x, y, 34); for (let i = 0; i < n; i++) chip(x + (x - CX) * .014 * i + r() * 2, y - i * 3.4, 29, color); }
    /* the glass */
    const X = 1000, Y = 966; shade(X + 2, Y + 6, 60); const q = g.createRadialGradient(X - 20, Y - 20, 4, X, Y, 54); q.addColorStop(0, '#ffe2a0'); q.addColorStop(.4, '#d07a24'); q.addColorStop(.85, '#7a3414'); q.addColorStop(1, '#f6ead2'); g.fillStyle = q; g.beginPath(); g.arc(X, Y, 50, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,246,220,.85)'; g.lineWidth = 4; g.beginPath(); g.arc(X, Y, 52, 0, 7); g.stroke(); g.fillStyle = 'rgba(255,248,226,.5)'; at(g, X - 6, Y + 6, 1, .5, (c) => c.fillRect(-19, -19, 38, 38)); g.strokeStyle = 'rgba(255,255,240,.8)'; g.lineWidth = 2; at(g, X - 6, Y + 6, 1, .5, (c) => c.strokeRect(-19, -19, 38, 38));
    /* he was here: wet bare feet on the boards, up to the table */
    [[150, 1880], [262, 1800], [226, 1692], [346, 1622]].forEach(([x, y], i) => { g.fillStyle = 'rgba(8,4,14,.75)'; foot(g, x + 3, y + 5, .92, .42, i % 2 === 0); g.fillStyle = `rgba(190,150,170,${.22 + i * .07})`; foot(g, x, y, .9, .42, i % 2 === 0); });
    /* the tray */
    shade(118, 1196, 74); g.fillStyle = k.ramp(g, 60, 1140, 180, 1260, [[0, '#4a3a5e'], [1, '#d09a5e']]); g.beginPath(); g.arc(118, 1192, 66, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,220,160,.7)'; g.lineWidth = 3; g.beginPath(); g.arc(118, 1192, 64, 4.2, 6.6); g.stroke(); g.fillStyle = k.ramp(g, 70, 1150, 170, 1240, [[0, '#0d0916'], [1, '#33263f']]); g.beginPath(); g.arc(118, 1192, 48, 0, 7); g.fill(); for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(200,190,200,${.2 + r() * .5})`; g.beginPath(); g.arc(112 + (r() - .5) * 46, 1196 + (r() - .5) * 42, 1 + r() * 3.4, 0, 7); g.fill(); }
    at(g, 112, 1186, 1, -.55, (c) => { c.fillStyle = k.ramp(c, 0, -11, 0, 11, [[0, '#b5682c'], [.5, '#7a3c18'], [1, '#34180f']]); c.beginPath(); c.roundRect(-8, -11, 112, 22, 10); c.fill(); c.fillStyle = GOLD; c.fillRect(62, -11, 13, 22); c.fillStyle = '#cfc4cc'; c.beginPath(); c.roundRect(-22, -10, 18, 20, 6); c.fill(); c.fillStyle = '#ff7a2c'; c.beginPath(); c.ellipse(-5, 0, 4, 10, 0, 0, 7); c.fill(); });
  }, 1.5);
  return s;
}

/* The floor, the rim and the felt under one swinging lamp. */
const ROOM = `
vec4 pixel(vec2 p){ vec2 c=vec2(540.,836.), q=p-c; float d=length(q);
  float b=floor(p.x/92.), g=fract(p.x/92.); vec3 floorc=vec3(.066,.044,.098)*(.72+.5*h(vec2(b,floor((p.y+h(vec2(b,1.))*700.)/640.))))*(.8+.4*fb(vec2(p.x*.05,p.y*.004))); floorc*=smoothstep(0.,.04,g)*smoothstep(1.,.97,g)*.6+.4; floorc+=vec3(.30,.17,.10)*exp(-max(d-720.,0.)/150.)*.5;
  vec2 l=(p-lamp)/vec2(1.,1.06); float light=exp(-pow(length(l)/530.,3.2)), core=exp(-pow(length(l)/350.,2.));
  float fibre=n(p*vec2(.9,.22))*.5+n(p*vec2(.2,.9))*.5; vec3 felt=mix(vec3(.014,.040,.044),vec3(.110,.330,.235),light)+vec3(.30,.27,.09)*core*.62; felt*=.80+.34*fibre+.16*(fb(p*.012)-.5);
  float ring=smoothstep(3.,0.,abs(d-604.)-1.6); felt=mix(felt,vec3(.80,.60,.26)*(.25+light*1.5),ring*.55);
  float lip=clamp((d-668.)/64.,0.,1.), round=sin(lip*PI); vec3 wood=mix(vec3(.075,.028,.030),vec3(.50,.215,.080),pow(round,1.4))*(.35+1.2*exp(-d/900.)*(1.2+.5*dot(normalize(q),normalize(lamp-c+vec2(.01,-40.)))))*(.82+.36*fb(vec2(atan(q.y,q.x)*9.,d*.09)));
  wood+=vec3(1.,.66,.28)*pow(max(0.,1.-abs(lip-.28)*7.),2.)*.36;
  vec3 o=mix(felt,wood,smoothstep(666.,669.,d)); o=mix(o,floorc*(1.-.8*exp(-max(d-732.,0.)/46.)),smoothstep(731.,734.,d)); o*=mix(1.,.45,smoothstep(668.,640.,d)*smoothstep(606.,668.,d)); return vec4(o,1.); }`;
/* Smoke, and only where the lamp lights it. */
const SMOKE = `
vec4 pixel(vec2 p){ vec2 q=p*.0031; q.y+=t*.035; vec2 w=vec2(fb(q+vec2(t*.02,3.)),fb(q+vec2(8.,-t*.03))); float f=fb(q*1.5+w*2.6); float a=smoothstep(.47,.80,f);
  float plume=0.; { float y=(1186.-p.y)/900.; if(y>0.){ float x=118.+y*250.+sin(y*9.-t*.9)*46.*y+sin(y*21.-t*1.4)*18.*y, wide=10.+y*130.; plume=exp(-pow((p.x-x)/wide,2.))*smoothstep(0.,.05,y)*smoothstep(1.,.35,y)*(.45+.75*n(vec2((p.x-x)*.03,y*10.-t*.6))); } }
  float l=exp(-pow(length((p-lamp)/vec2(1.,1.1))/620.,2.)); vec3 c=mix(vec3(.46,.38,.66),vec3(1.,.86,.58),l); float m=(a*.26+plume*.46)*(.25+l); return vec4(c*m,m*.8); }`;

export function draw(k, t, s, t0) {
  const u = t - t0, lamp = [CX + 26 * Math.sin(t * .9), 760 + 10 * Math.sin(t * 1.3)], g = k.layer('a2'), type = k.layer('a2type'), men = k.layer('a2men'), near = k.layer('a2near');
  const away = (x, y, d) => [(x - lamp[0]) * d, (y - lamp[1]) * d + 3];
  const lay = (to, c, x, y, turn, z, high = .022) => { const [a, b] = away(x, y, high); to.save(); to.translate(x + a, y + b); to.rotate(turn); to.filter = k.blur(6); to.globalAlpha = .62; to.globalCompositeOperation = 'source-over'; to.fillStyle = '#03080a'; to.beginPath(); to.roundRect(-CARD[0] / 2 * z, -CARD[1] / 2 * z, CARD[0] * z, CARD[1] * z, 12); to.fill(); to.restore(); to.save(); to.translate(x, y); to.rotate(turn); to.scale(z, z); to.drawImage(c, -c.w / 2, -c.h / 2, c.w, c.h); to.restore(); };
  g.drawImage(s.things, 0, 0, 1080, 1920);
  s.dealt.forEach((c, i) => { const q = k.out(t, t0 + .1 + i * .07, .5); if (q > 0) lay(g, c.art, k.mix(CX, c.x, q), k.mix(1700, c.y, q), c.turn + (1 - q) * 1.4, 1); });

  const write = { font: 'number', align: 'center' }, ink = (words, x, y, o) => { type.save(); type.shadowColor = 'rgba(2,12,10,.75)'; type.shadowBlur = 10 * k.scale; type.shadowOffsetY = 5 * k.scale; k.text(type, words, x, y, { ...write, ...o }); type.restore(); };
  ink(k.stat('min_int').show(), CX, 566, { size: 250, color: BONE }); ink('INTERCEPTIONS', CX, 628, { size: 50, color: BONE, fit: 400 });
  ink(k.stat('min_pass_td').show(), CX, 828, { size: 220, color: GOLD }); ink('TOUCHDOWNS', CX, 890, { size: 50, color: GOLD, fit: 400 });

  s.men.forEach((m, i) => { const a = s.arm[i], pull = 6 * Math.sin(t * .8 + i * 2), dx = Math.sin(m.turn) * -pull, dy = Math.cos(m.turn) * pull, part = (c) => men.drawImage(c, -200, -110, 400, 700);
    men.save(); men.translate(m.x + dx, m.y + dy); men.save(); const [sx, sy] = away(m.x, m.y, .05); men.translate(sx, sy); men.rotate(m.turn); men.filter = k.blur(14); men.globalAlpha = .7; men.fillStyle = '#020608'; men.beginPath(); men.ellipse(0, 10, 90, 100, 0, 0, 7); men.fill(); men.restore(); men.rotate(m.turn); part(a.sleeve); part(a.cuff); part(a.hand); men.restore();
    for (let j = 0; j < m.n; j++) { const f = m.turn + (j - (m.n - 1) / 2) * .62; lay(men, s.back, m.x + dx + Math.sin(f) * 96, m.y + dy - Math.cos(f) * 96, f, .9, .03); }
    men.save(); men.translate(m.x + dx, m.y + dy); men.rotate(m.turn); part(a.thumb); men.restore();
    men.save(); men.translate(m.hat[0] + dx * 1.5, m.hat[1] + dy * 1.5); men.rotate(Math.atan2(CY - m.hat[1], CX - m.hat[0]) + Math.PI / 2); men.drawImage(s.hats[i], -350, -262, 700, 560); men.restore(); });
  /* the glass over the last card he dealt: the same card, larger */
  const c = s.dealt.at(-1), gx = c.x + 2 - (2 - u) * 22, gy = c.y + 4 + Math.sin(t * 1.2) * 3, R = 116;
  near.save(); near.filter = k.blur(12); near.fillStyle = 'rgba(2,8,8,.6)'; near.beginPath(); near.arc(gx + 12, gy + 26, R + 4, 0, 7); near.fill(); near.restore();
  near.save(); near.beginPath(); near.arc(gx, gy, R, 0, 7); near.clip(); near.fillStyle = '#1d5a40'; near.fillRect(gx - R, gy - R, R * 2, R * 2); near.translate(gx + (c.x - gx) * 1.7, gy + (c.y - gy) * 1.7); near.rotate(c.turn); near.scale(1.72, 1.72); near.drawImage(c.art, -c.art.w / 2, -c.art.h / 2, c.art.w, c.art.h); near.restore();
  const shine = near.createRadialGradient(gx - 34, gy - 44, 10, gx, gy, R); shine.addColorStop(0, 'rgba(255,255,255,.30)'); shine.addColorStop(.5, 'rgba(255,240,200,0)'); shine.addColorStop(.86, 'rgba(60,20,30,.12)'); shine.addColorStop(1, 'rgba(30,10,30,.62)'); near.fillStyle = shine; near.beginPath(); near.arc(gx, gy, R, 0, 7); near.fill();
  for (const [w, color] of [[19, '#1a0f1c'], [13, '#b9742a'], [4, '#ffe2a0']]) { near.strokeStyle = color; near.lineWidth = w; near.beginPath(); near.arc(gx, gy, R + (w === 4 ? -2 : 3), w === 4 ? 2.6 : 0, w === 4 ? 5.4 : 7); near.stroke(); }
  near.drawImage(s.sleuth, gx - 240, gy - 240, 900, 1100); near.drawImage(s.creases, gx - 240, gy - 240, 900, 1100);
  return [k.pass(ROOM, { lamp }, { to: 'a2room' }), 'a2', 'a2type', 'a2men', k.pass(SMOKE, { lamp }, { to: 'a2smoke', size: .5 }), 'a2near'];
}
