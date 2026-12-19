/* The last hour of the night: the card room of the second frame, a neon alley, and then New York: the train, the washing and the roofs. */
import * as frame from './looks/v1-1/a/cards.js';
import { BONE, DUST, GOLD, INK, at, ball, beam, blocks, box, bricks, foot, glow, him, lamp, limb, line, lit, oval, person, poly, put, range, seat, shade, sheet, soft, stand, tec } from './brush.js';
const soft2 = (k, g, px, paint) => { g.save(); g.filter = k.blur(px); paint(g); g.restore(); };

/* ============ 13. The card room, as in the second frame. His touchdowns are on the table, his interceptions in their hands ============ */
const CX = 540, CY = 836, CARD = [112, 160];
const ROOM = `
vec4 pixel(vec2 p){ vec2 c=vec2(540.,836.), q=p-c; float d=length(q);
  float b=floor(p.x/92.), g=fract(p.x/92.); vec3 floorc=vec3(.066,.044,.098)*(.72+.5*h(vec2(b,floor((p.y+h(vec2(b,1.))*700.)/640.))))*(.8+.4*fb(vec2(p.x*.05,p.y*.004))); floorc*=smoothstep(0.,.04,g)*smoothstep(1.,.97,g)*.6+.4; floorc+=vec3(.30,.17,.10)*exp(-max(d-720.,0.)/150.)*.5;
  vec2 l=(p-lamp)/vec2(1.,1.06); float light=exp(-pow(length(l)/530.,3.2)), core=exp(-pow(length(l)/350.,2.));
  float fibre=n(p*vec2(.9,.22))*.5+n(p*vec2(.2,.9))*.5; vec3 felt=mix(vec3(.014,.040,.044),vec3(.110,.330,.235),light)+vec3(.30,.27,.09)*core*.62; felt*=.80+.34*fibre+.16*(fb(p*.012)-.5);
  float ring=smoothstep(3.,0.,abs(d-604.)-1.6); felt=mix(felt,vec3(.80,.60,.26)*(.25+light*1.5),ring*.55);
  float lip=clamp((d-668.)/64.,0.,1.), round=sin(lip*PI); vec3 wood=mix(vec3(.075,.028,.030),vec3(.50,.215,.080),pow(round,1.4))*(.35+1.2*exp(-d/900.)*(1.2+.5*dot(normalize(q),normalize(lamp-c+vec2(.01,-40.)))))*(.82+.36*fb(vec2(atan(q.y,q.x)*9.,d*.09)));
  wood+=vec3(1.,.66,.28)*pow(max(0.,1.-abs(lip-.28)*7.),2.)*.36;
  vec3 o=mix(felt,wood,smoothstep(666.,669.,d)); o=mix(o,floorc*(1.-.8*exp(-max(d-732.,0.)/46.)),smoothstep(731.,734.,d)); o*=mix(1.,.45,smoothstep(668.,640.,d)*smoothstep(606.,668.,d)); return vec4(o,1.); }`;
const SMOKE = `
vec4 pixel(vec2 p){ vec2 q=p*.0031; q.y+=t*.035; vec2 w=vec2(fb(q+vec2(t*.02,3.)),fb(q+vec2(8.,-t*.03))); float f=fb(q*1.5+w*2.6); float a=smoothstep(.47,.80,f);
  float plume=0.; { float y=(1186.-p.y)/900.; if(y>0.){ float x=118.+y*250.+sin(y*9.-t*.9)*46.*y+sin(y*21.-t*1.4)*18.*y, wide=10.+y*130.; plume=exp(-pow((p.x-x)/wide,2.))*smoothstep(0.,.05,y)*smoothstep(1.,.35,y)*(.45+.75*n(vec2((p.x-x)*.03,y*10.-t*.6))); } }
  float l=exp(-pow(length((p-lamp)/vec2(1.,1.1))/620.,2.)); vec3 c=mix(vec3(.46,.38,.66),vec3(1.,.86,.58),l); float m=(a*.26+plume*.46)*(.25+l); return vec4(c*m,m*.8); }`;
export const cardroom = {
  prepare: frame.prepare,
  draw(c, s) {
    const { k, t, u, cue } = c, over = [CX + 26 * Math.sin(t * .9), 760 + 10 * Math.sin(t * 1.3)], g = c.L('g'), type = c.L('type'), men = c.L('men'), near = c.L('near'), away = (x, y, d) => [(x - over[0]) * d, (y - over[1]) * d + 3];
    const lay = (to, art, x, y, turn, z, high = .022) => { const [a, b] = away(x, y, high); to.save(); to.translate(x + a, y + b); to.rotate(turn); to.filter = k.blur(6); to.globalAlpha *= .62; to.fillStyle = '#03080a'; to.beginPath(); to.roundRect(-CARD[0] / 2 * z, -CARD[1] / 2 * z, CARD[0] * z, CARD[1] * z, 12); to.fill(); to.restore(); to.save(); to.translate(x, y); to.rotate(turn); to.scale(z, z); to.drawImage(art, -art.w / 2, -art.h / 2, art.w, art.h); to.restore(); };
    g.drawImage(s.things, 0, 0, 1080, 1920);
    s.dealt.forEach((d, i) => { const q = k.out(t, cue.td - .12 + i * .055, .5); if (q > 0) lay(g, d.art, k.mix(CX, d.x, q), k.mix(1700, d.y, q), d.turn + (1 - q) * 1.4, 1); });
    const a = lamp(t, cue.int - .06), b = lamp(t, cue.td - .04);
    c.ink(type, k.stat('min_int').show(), CX, 566, { size: 250, color: BONE, opacity: a }); c.ink(type, 'INTERCEPTIONS', CX, 628, { size: 50, color: BONE, fit: 400, opacity: a });
    c.ink(type, k.stat('min_pass_td').show(), CX, 828, { size: 220, color: GOLD, opacity: b }); c.ink(type, 'TOUCHDOWNS', CX, 890, { size: 50, color: GOLD, fit: 400, opacity: b });
    /* four men lean in over the table, with what he gave them */
    s.men.forEach((m, i) => {
      const arm = s.arm[i], come = 1 - k.out(t, cue.problem - .25 + i * .12, .8), pull = 6 * Math.sin(t * .8 + i * 2) - 330 * come, dx = Math.sin(m.turn) * -6 * Math.sin(t * .8 + i * 2) * .5 + Math.sin(m.turn) * pull * .9, dy = -Math.cos(m.turn) * pull * .9, part = (q) => men.drawImage(q, -200, -110, 400, 700);
      men.save(); men.translate(m.x + dx, m.y + dy); men.save(); const [sx, sy] = away(m.x, m.y, .05); men.translate(sx, sy); men.rotate(m.turn); men.filter = k.blur(14); men.globalAlpha = .7; men.fillStyle = '#020608'; men.beginPath(); men.ellipse(0, 10, 90, 100, 0, 0, 7); men.fill(); men.restore(); men.rotate(m.turn); part(arm.sleeve); part(arm.cuff); part(arm.hand); men.restore();
      for (let j = 0; j < m.n; j++) { const open = k.out(t, cue.picks - .1 + i * .06, .5), f = m.turn + (j - (m.n - 1) / 2) * (.12 + .5 * open); lay(men, s.back, m.x + dx + Math.sin(f) * 96, m.y + dy - Math.cos(f) * 96, f, .9, .03); }
      men.save(); men.translate(m.x + dx, m.y + dy); men.rotate(m.turn); part(arm.thumb); men.restore();
      men.save(); men.translate(m.hat[0] + dx * 1.2, m.hat[1] + dy * 1.2); men.rotate(Math.atan2(CY - m.hat[1], CX - m.hat[0]) + Math.PI / 2); men.drawImage(s.hats[i], -350, -262, 700, 560); men.restore(); });
    /* his magnifying glass, over the last card that was dealt */
    const d = s.dealt.at(-1), q = k.out(t, cue.td + .62, .7), gx = d.x + 2 - (cue.ints - t) * 12 * q + 520 * (1 - q), gy = d.y + 4 + Math.sin(t * 1.2) * 3 + 760 * (1 - q), R = 116;
    if (q > 0) {
      near.save(); near.filter = k.blur(12); near.fillStyle = 'rgba(2,8,8,.6)'; near.beginPath(); near.arc(gx + 12, gy + 26, R + 4, 0, 7); near.fill(); near.restore();
      near.save(); near.beginPath(); near.arc(gx, gy, R, 0, 7); near.clip(); near.fillStyle = '#1d5a40'; near.fillRect(gx - R, gy - R, R * 2, R * 2); near.translate(gx + (d.x - gx) * 1.7, gy + (d.y - gy) * 1.7); near.rotate(d.turn); near.scale(1.72, 1.72); near.drawImage(d.art, -d.art.w / 2, -d.art.h / 2, d.art.w, d.art.h); near.restore();
      const shine = near.createRadialGradient(gx - 34, gy - 44, 10, gx, gy, R); shine.addColorStop(0, 'rgba(255,255,255,.30)'); shine.addColorStop(.5, 'rgba(255,240,200,0)'); shine.addColorStop(.86, 'rgba(60,20,30,.12)'); shine.addColorStop(1, 'rgba(30,10,30,.62)'); oval(near, shine, gx, gy, R, R);
      for (const [w, color] of [[19, '#1a0f1c'], [13, '#b9742a'], [4, '#ffe2a0']]) { near.strokeStyle = color; near.lineWidth = w; near.beginPath(); near.arc(gx, gy, R + (w === 4 ? -2 : 3), w === 4 ? 2.6 : 0, w === 4 ? 5.4 : 7); near.stroke(); }
      near.drawImage(s.sleuth, gx - 240, gy - 240, 900, 1100); near.drawImage(s.creases, gx - 240, gy - 240, 900, 1100);
    }
    return { layers: [c.P('room', ROOM, { lamp: over }), 'g', 'type', 'men', c.P('smoke', SMOKE, { lamp: over }, .5), 'near'], vignette: .5, glow: .2 };
  },
};

/* ============ 14. The alley. A neon sign for the coolest man in town, and it goes out ============ */
const DRIP = `
vec4 pixel(vec2 p){ vec3 c=vec3(0.); if(p.y>1330.){ float d=p.y-1330., w=(n(vec2(p.x*.03,d*.10-t*.9))-.5)*(6.+d*.06); vec4 m=at(g,vec2(p.x+w,1330.-d*1.35-abs(w))), q=at(neon,vec2(p.x+w,1330.-d*1.35-abs(w))); float wet=smoothstep(.36,.60,fb(vec2(p.x*.005+4.,d*.014))); c+=(m.rgb*.5+q.rgb*1.1)*wet*exp(-d/460.); }
  vec2 s=p-vec2(700.,1380.); float up=-s.y/900.; if(up>0.&&up<1.){ float x=sin(up*6.-t*1.2)*60.*up+up*70., wide=40.+up*190., f=exp(-pow((s.x-x)/wide,2.))*smoothstep(0.,.06,up)*smoothstep(1.,.2,up)*smoothstep(.25,.8,fb(vec2(p.x*.010,p.y*.007+t*.75))); c+=mix(vec3(.52,.44,.74),vec3(1.,.66,.34),on*.55)*f*.55; }
  c+=vec3(1.,.60,.22)*exp(-length((p-vec2(330.,620.))/vec2(520.,460.))*1.7)*on*.30; return vec4(c,0.); }`;
export const alley = {
  prepare(k) {
    const s = {}, r = k.rng(111);
    s.back = sheet(k, (g) => {
      /* the gap: the river is at the end of it, with the bridge */
      g.fillStyle = k.ramp(g, 0, 300, 0, 1060, [[0, '#2c2150'], [.6, '#6a4f88'], [1, '#c08a86']]); g.fillRect(540, -60, 320, 1140); for (const x of [596, 786]) g.fillStyle = '#1c1434'; g.fillStyle = '#34275c'; g.fillRect(560, 830, 260, 12); for (let x = 566; x < 820; x += 36) line(g, '#34275c', 5, x, 834, x + 18, 770, x + 36, 834); g.fillRect(560, 764, 260, 8); g.fillRect(650, 836, 18, 200); blocks(k, g, r, 560, 820, 1050, 40, 130, '#4a3a72', { on: .2, wide: [26, 34], tanks: 0 });
      poly(g, k.ramp(g, 560, 0, 620, 0, [[0, '#150c22'], [1, '#2c1a34']]), 540, -60, 600, 160, 600, 1060, 540, 1180); poly(g, k.ramp(g, 780, 0, 860, 0, [[0, '#1c1230'], [1, '#0e0818']]), 782, 160, 860, -60, 860, 1180, 782, 1060);
      /* the wall with the sign, and the wall across from it */
      bricks(g, r, -100, -60, 552, 1300, 62, 27, ['#5a2a30', '#4a2230', '#6a3234', '#3f1d2c', '#552832'], '#1c0f1c'); bricks(g, r, 852, -60, 1180, 1300, 74, 32, ['#2a1830', '#24142a', '#34203a', '#1f1126'], '#0e0818');
      g.fillStyle = k.ramp(g, -100, 0, 552, 0, [[0, 'rgba(11,8,18,.65)'], [.4, 'rgba(11,8,18,.05)'], [1, 'rgba(11,8,18,.45)']]); g.fillRect(-100, -60, 652, 1360); g.fillStyle = k.ramp(g, 0, -60, 0, 1300, [[0, 'rgba(11,8,18,.75)'], [.3, 'rgba(11,8,18,0)'], [.8, 'rgba(11,8,18,0)'], [1, 'rgba(11,8,18,.6)']]); g.fillRect(-100, -60, 652, 1360);
      /* the fire escape */
      for (const y of [300, 640, 980]) { g.fillStyle = '#0b0714'; g.fillRect(830, y, 350, 12); for (let x = 836; x < 1180; x += 22) line(g, '#0b0714', 4, x, y, x, y - 74); line(g, '#0b0714', 6, 830, y - 74, 1180, y - 74); line(g, 'rgba(255,185,56,.5)', 2, 830, y - 77, 1180, y - 77); if (y < 900) { line(g, '#0b0714', 10, 880, y + 12, 1120, y + 340); line(g, '#0b0714', 10, 930, y + 12, 1170, y + 340); for (let i = 1; i < 9; i++) line(g, '#0b0714', 6, 880 + i * 27, y + 12 + i * 37, 930 + i * 27, y + 12 + i * 37); } box(g, '#0e0818', 930, y - 250, 150, 170, 3); box(g, y === 640 ? '#e0903c' : '#2c2150', 940, y - 240, 130, 150); g.fillStyle = '#0e0818'; g.fillRect(1002, y - 240, 7, 150); g.fillRect(940, y - 170, 130, 7); }
      /* a lamp on the wall, over the bin */
      glow(k, g, 944, 900, 330, '#e8893a', .85); glow(k, g, 944, 800, 120, '#ffd27a', .9); box(g, '#0e0818', 916, 766, 56, 18, 8); box(g, '#fff3cc', 926, 782, 36, 26, [2, 2, 14, 14]);
      for (const x of [64, 512]) { g.fillStyle = k.ramp(g, x, 0, x + 26, 0, [[0, '#0e0818'], [.5, '#6a4050'], [1, '#0e0818']]); g.fillRect(x, -60, 26, 1360); for (const y of [200, 620, 1040]) box(g, '#1c0f1c', x - 6, y, 38, 14); }
      g.fillStyle = k.ramp(g, 0, 1060, 0, 1980, [[0, '#5a4468'], [.16, '#2a1c38'], [1, '#0b0812']]); g.beginPath(); g.moveTo(600, 1060); g.lineTo(782, 1060); g.lineTo(1180, 1330); g.lineTo(1180, 1980); g.lineTo(-100, 1980); g.lineTo(-100, 1300); g.lineTo(552, 1300); g.fill(); for (let i = 0; i < 240; i++) { const y = 1310 + r() ** 1.4 * 640, z = (y - 1060) / 500; g.fillStyle = `rgba(160,138,200,${.04 + r() * .07})`; g.beginPath(); g.ellipse(r() * 1280 - 100, y, 30 * z, 9 * z, 0, 0, 7); g.fill(); }
      oval(g, '#0b0714', 700, 1384, 82, 20); for (let i = -3; i <= 3; i++) line(g, '#4a3a5e', 4, 700 + i * 20 - 3, 1372 + Math.abs(i) * 2, 700 + i * 22, 1396 - Math.abs(i) * 2);
      for (let i = 0; i < 5; i++) { g.fillStyle = 'rgba(8,4,14,.8)'; foot(g, 560 + i * 34 + (i % 2) * 40, 1880 - i * 104, .95 - i * .14, .18, i % 2 === 0, .55); }
      k.stipple(g, r, 240000, () => [.26, '#0b0812', .3]);
    });
    s.can = lit(k, 320, 420, (g) => { g.beginPath(); g.moveTo(40, 80); g.lineTo(280, 80); g.lineTo(262, 410); g.lineTo(58, 410); g.fill(); g.beginPath(); g.ellipse(160, 78, 134, 26, 0, 0, 7); g.fill(); }, { body: '#1c1230', dim: '#4a3a5e', edge: '#ffb45a', to: [-6, -4], size: 1.5 });
    s.cat = lit(k, 320, 340, (g) => { const p = (d) => g.fill(new Path2D(d)); p('M84 330C70 250 96 190 128 162L192 162C226 196 250 250 238 330Z'); oval(g, '#ffffff', 158, 120, 60, 52); p('M104 104L96 30L150 76Z'); p('M212 104L220 30L166 76Z'); g.lineWidth = 20; g.lineCap = 'round'; g.stroke(new Path2D('M232 316C290 320 312 270 290 226')); }, { body: '#0b0714', dim: '#3a2440', edge: '#ffc45c', to: [-7, -3], soft: 2.6, size: 1.5 });
    return s;
  },
  draw(c, s) {
    const { k, t, u, cue } = c, g = c.L('g'), neon = c.L('neon'), near = c.L('near'), lit1 = lamp(t, cue.jameis - .5), off = t > cue.less ? Math.max(0, .9 * k.hit(t, cue.less + .12, 9) * (Math.sin(t * 60) > 0 ? 1 : .2)) : 1, on = lit1 * off; c.cam.z = 1 + .05 * k.ease(u, -.3, 3.6); c.cam.cx = 560; c.cam.cy = 800;
    c.view(g, 1, (g) => { put(g, s.back); g.drawImage(s.can, 800, 1130, 250, 330); g.drawImage(s.cat, 790, 846 + 2 * Math.sin(t * 2), 280, 298);
      /* the cat has a pair too */
      const drop = k.out(t, cue.cool - .12, .5), X = 928, Y = 950 + 2 * Math.sin(t * 2) + 36 * drop; g.save(); g.translate(X, Y); g.rotate(-.04 + .12 * drop); for (const m of [-1, 1]) { box(g, '#2c1c40', m * 25 - 23, -15, 46, 30, 11); g.strokeStyle = '#ffc45c'; g.lineWidth = 3; g.beginPath(); g.roundRect(m * 25 - 23, -15, 46, 30, 11); g.stroke(); line(g, 'rgba(255,240,210,.8)', 3, m * 25 - 12, 4, m * 25 - 2, -8); } line(g, '#ffc45c', 3, -3, -4, 3, -4); g.restore(); if (drop > .4) for (const m of [-1, 1]) { oval(g, '#ffcf72', 928 + m * 24, 946, 11, 9); oval(g, '#0b0714', 928 + m * 24, 946, 3, 8); } });
    /* the neon: a pair of shades that hangs by one nail once it's out */
    const tube = (g, color, w, draw) => { g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = k.alpha('#150c1c', 1); g.lineWidth = w + 7; draw(); if (on > .02) { g.save(); g.shadowColor = color; g.shadowBlur = 34 * k.scale; g.strokeStyle = k.alpha(color, on); g.lineWidth = w; draw(); g.restore(); } g.strokeStyle = on > .02 ? k.alpha('#fff3d0', on) : 'rgba(167,150,198,.5)'; g.lineWidth = w * (on > .02 ? .36 : .5); draw(); };
    c.view(neon, 1, (g) => { const fall = k.out(t, cue.less + .12, .6), sw = fall * (.30 + .10 * Math.sin((t - cue.less) * 8) * Math.exp(-(t - cue.less) * 2.2)); g.save(); g.translate(96, 400); g.rotate(sw); g.translate(-96, -400); tube(g, '#ff9a2c', 13, () => { for (const x of [104, 330]) { g.beginPath(); g.moveTo(x, 400); g.lineTo(x + 190, 400); g.bezierCurveTo(x + 196, 500, x + 160, 548, x + 98, 548); g.bezierCurveTo(x + 34, 548, x - 4, 500, x, 400); g.stroke(); } g.beginPath(); g.moveTo(290, 420); g.quadraticCurveTo(312, 400, 334, 420); g.stroke(); g.beginPath(); g.moveTo(106, 402); g.lineTo(76, 366); g.stroke(); g.beginPath(); g.moveTo(520, 402); g.lineTo(546, 366); g.stroke(); }); tube(g, '#ff9a2c', 8, () => { for (const x of [104, 330]) { g.beginPath(); g.moveTo(x + 40, 500); g.lineTo(x + 92, 428); g.stroke(); } }); g.restore(); });
    const name = { size: 100, edge: '#150c1c', edgeWidth: 5, halo: 30 }, a = lamp(t, cue.jameis - .06); c.ink(near, 'LIKE', 312, 288, { size: 78, color: BONE, opacity: lamp(t, cue.like - .06) });
    c.view(neon, 1, (g) => { c.sign(g, 'JAMEIS', 314, 690, { ...name, size: 110, opacity: a }); c.sign(g, 'WINSTON', 314, 796, { ...name, size: 98, opacity: a }); c.ink(g, 'BUT LESS COOL', 314, 890, { size: 60, color: '#d9d2ff', opacity: lamp(t, cue.less - .06) }); });
    return { layers: ['g', 'neon', c.P('wet', DRIP, { g, neon, on }), 'near'], vignette: .5, glow: .42 };
  },
};

/* ============ 15. The night train. A lit seat for every win in New York ============ */
const RIVER = `
vec3 sky(vec2 p){ float q=clamp(p.y/1120.,0.,1.); vec3 c=mix(vec3(.055,.045,.125),vec3(.24,.18,.40),smoothstep(0.,.6,q)); c=mix(c,vec3(.62,.38,.46),smoothstep(.55,1.,q)); float w=fb(vec2(p.x*.0019+t*.05,p.y*.0075)); c=mix(c,mix(vec3(.13,.10,.24),vec3(.80,.50,.48),smoothstep(.5,1.,q)),smoothstep(.48,.74,w)*.6); vec2 g=floor(p/6.); c+=step(.9975,h(g))*(1.-q)*.6; return c; }
vec4 pixel(vec2 p){ if(p.y<1128.) return vec4(over(sky(p),at(far,p)),1.); float d=p.y-1128., w=(n(vec2(p.x*.010+t*.5,d*.16+t*.9))-.5)*(8.+d*.12)+(n(vec2(p.x*.05,d*.5-t*1.4))-.5)*(2.+d*.04); vec2 q=vec2(p.x+w,1128.-d*1.35-abs(w)*1.4); vec3 c=over(sky(q),at(far,q)); c=over(c,at(train,vec2(q.x,q.y-60.))); c*=mix(vec3(.62,.58,.74),vec3(.16,.13,.28),smoothstep(0.,620.,d)); c+=smoothstep(.80,.95,n(vec2(p.x*.009+3.,d*.2-t*.6)))*vec3(.34,.20,.12)*exp(-d/240.); return vec4(c,1.); }`;
export const train = {
  prepare(k) {
    const s = {}, r = k.rng(121);
    s.far = k.canvas(2200, 560, (g) => { blocks(k, g, r, 0, 2200, 560, 120, 400, '#3a2c62', { on: .16, wide: [50, 80], tanks: .25 }); poly(g, '#3a2c62', 1180, 560, 1180, 130, 1216, 60, 1228, -10, 1240, 60, 1276, 130, 1276, 560); k.mist(g, 180, 560, '#a8647a', .6); blocks(k, g, r, 0, 2200, 560, 40, 170, '#1f1740', { on: .22, wide: [40, 70], tanks: .3 }); k.stipple(g, r, 60000, () => [.3, '#0b0812', .25]); }, 1.25);
    const w = k.stat('nyg_wins').value, n = w + k.stat('nyg_losses').value; s.n = n; s.w = w;
    const step = 128, x0 = 750 - (n - 1) / 2 * step; s.step = step;
    s.car = k.canvas(1500, 420, (g) => {
      g.fillStyle = k.ramp(g, 0, 40, 0, 330, [[0, '#8a7ab0'], [.1, '#4a3a78'], [.5, '#2c2150'], [1, '#150e2a']]); g.beginPath(); g.roundRect(20, 40, 1460, 290, [46, 46, 14, 14]); g.fill(); g.fillStyle = '#ffcf72'; g.fillRect(26, 262, 1448, 7); g.fillStyle = 'rgba(255,207,114,.5)'; g.fillRect(26, 276, 1448, 3); for (let x = 60; x < 1480; x += 110) { g.fillStyle = 'rgba(11,8,18,.35)'; g.fillRect(x, 60, 3, 200); } for (let x = 40; x < 1480; x += 22) { oval(g, 'rgba(200,186,240,.4)', x, 60, 2, 2); oval(g, 'rgba(200,186,240,.25)', x, 318, 2, 2); }
      for (let i = 0; i < 9; i++) box(g, '#1c1434', 110 + i * 150, 22, 84, 24, 6);
      range(n).forEach((i) => { const x = x0 + i * step, won = i < w; box(g, '#0b0812', x - 52, 92, 104, 148, 14); if (won) { g.fillStyle = k.ramp(g, 0, 100, 0, 232, [[0, '#fff0bc'], [.6, '#ffc04e'], [1, '#d98430']]); g.beginPath(); g.roundRect(x - 44, 100, 88, 132, 9); g.fill(); } else { g.fillStyle = k.ramp(g, 0, 100, 0, 232, [[0, '#1f1838'], [1, '#34295a']]); g.beginPath(); g.roundRect(x - 44, 100, 88, 132, 9); g.fill(); line(g, 'rgba(200,186,240,.22)', 6, x - 30, 210, x + 6, 112); }
        g.save(); g.beginPath(); g.roundRect(x - 44, 100, 88, 132, 9); g.clip(); g.translate(x + (i ? 4 : 0), 232); g.scale(.62, .62); g.fillStyle = g.strokeStyle = won ? '#2a1020' : '#120c22'; if (won) seat(i > 0)(g); g.restore(); g.fillStyle = won ? 'rgba(122,52,24,.55)' : 'rgba(11,8,18,.5)'; g.fillRect(x - 44, 160, 88, 5); });
      g.fillStyle = '#0b0812'; g.fillRect(60, 328, 1380, 26); for (const x of [140, 250, 1180, 1290]) { oval(g, '#0b0812', x, 362, 42, 42); oval(g, '#4a3a6c', x, 362, 28, 28); oval(g, '#0b0812', x, 362, 10, 10); } k.stipple(g, r, 60000, () => [.25, '#0b0812', .3]); }, 1.5);
    /* one bay of the bridge, 420 wide */
    s.bay = (z, color, edge) => lit(k, 420 * z + 40, 620 * z, (g) => { g.scale(z, z); for (const [a, b, c, d, w] of [[0, 30, 440, 30, 34], [0, 560, 440, 560, 44], [20, 30, 20, 560, 26], [20, 560, 230, 30, 18], [230, 30, 440, 560, 18], [230, 30, 230, 560, 14]]) limb(g, w, a, b, c, d); for (let x = 20; x < 440; x += 36) g.fillRect(x, 10, 6, 40); }, { body: color, dim: '#2c2150', edge, to: [-3, -4], soft: 2.4, size: 1 });
    s.back = s.bay(1, '#241b44', '#8a74ad'); s.deck = k.canvas(860, 560, (g) => { g.fillStyle = k.ramp(g, 0, 0, 0, 90, [[0, '#a8829a'], [.08, '#34275c'], [1, '#150e2a']]); g.fillRect(0, 0, 860, 84); for (let x = 0; x < 860; x += 43) { g.fillStyle = 'rgba(11,8,18,.6)'; g.fillRect(x, 20, 8, 60); } g.fillStyle = k.ramp(g, 330, 0, 530, 0, [[0, '#1c1434'], [.3, '#4a3a6c'], [1, '#0f0a1e']]); g.fillRect(340, 84, 180, 400); g.fillRect(316, 84, 228, 26); g.fillRect(316, 150, 228, 12); }, 1);
    s.near = lit(k, 1100, 1960, (g) => { limb(g, 90, 120, -60, 120, 2000); limb(g, 46, 120, 1960, 1000, -60); g.fillRect(0, 1500, 1100, 120); }, { body: '#07040d', dim: '#1c1434', edge: '#6a5391', to: [-5, -3], size: .5 });
    return s;
  },
  draw(c, s) {
    const { k, t, u, cue } = c, far = c.L('far'), g = c.L('train'), type = c.L('type'), near = c.L('near'), run = u + 1, jolt = 2.2 * Math.sin(t * 21) * Math.sin(t * 7);
    far.drawImage(s.far, -160 - run * 60, 590, 2200, 560);
    { const w = 420, x = -((run * 1150) % w); for (let i = -1; i < 4; i++) g.drawImage(s.back, x + i * w - 20, 560, 460, 620); }
    { const w = 860, x = -((run * 1500) % w); for (let i = -1; i < 3; i++) g.drawImage(s.deck, x + i * w, 1046, 860, 560); }
    const X = -210 + 60 * (1 - k.out(u, -.4, 1.6)) + u * 8, Y = 660 + jolt; g.drawImage(s.car, X, Y, 1500, 420); for (let i = 0; i < s.w; i++) { const x = X + 750 + (i - (s.n - 1) / 2) * s.step; glow(k, g, x, Y + 166, 150, '#ffb03a', .34 + .5 * k.hit(t, cue.w43 + i * .07, 4)); poly(g, k.ramp(g, 0, Y + 330, 0, Y + 470, [[0, 'rgba(255,190,90,.4)'], [1, 'rgba(255,170,70,0)']]), x - 40, Y + 336, x + 40, Y + 336, x + 70, Y + 470, x - 70, Y + 470); }
    for (let i = 0; i < 12; i++) { const q = (t * 2.3 + i * .37) % 1, x = X + [250, 1180][i % 2] - q * 260; line(g, `rgba(255,214,130,${(1 - q) * .9})`, 3, x, Y + 398 + q * q * 70, x - 22, Y + 396 + q * q * 70 + 9 * q); }
    /* steel that is closer than the train */
    { const w = 2600, x = 1300 - ((run * 4200) % w); near.save(); near.filter = k.blur(9); near.globalAlpha = .96; near.drawImage(s.near, x, 0, 1100 * .9, 1960); near.restore(); }
    const a = lamp(t, cue.w43 - .16); c.sign(type, k.say('{}-{}', k.stat('nyg_wins'), k.stat('nyg_losses')), 510, 384, { size: 280, opacity: a, halo: 40, edgeWidth: 8 }); c.ink(type, 'IN NEW YORK', 510, 468, { size: 72, opacity: lamp(t, cue.york - .1) }); c.ink(type, k.say('{}-{} IN MINNESOTA', k.stat('min_wins'), k.stat('min_losses')), 510, 534, { size: 48, color: '#cfc2e4', opacity: lamp(t, cue.w43 - .02) });
    return { layers: [c.P('river', RIVER, { far, train: g }), 'train', 'near', 'type'], vignette: .46, glow: .4 };
  },
};

/* ============ 16. Washing lines. A gold shirt for every touchdown, a black one for every pick ============ */
const EARLY = `vec4 pixel(vec2 p){ float q=clamp(p.y/1300.,0.,1.); vec3 c=mix(vec3(.22,.17,.40),vec3(.60,.40,.58),smoothstep(0.,.5,q)); c=mix(c,vec3(1.,.70,.56),smoothstep(.35,1.,q)); float w=fb(vec2(p.x*.0028+t*.02,p.y*.0062)); c=mix(c,mix(vec3(.42,.28,.50),vec3(1.,.82,.66),q),smoothstep(.46,.72,w)*.7); return vec4(c,1.); }`;
const shirt = (g) => g.fill(new Path2D('M-22 4C-12 18 12 18 22 4L40 10L66 44L44 60L36 48L36 128L-36 128L-36 48L-44 60L-66 44L-40 10Z'));
export const washing = {
  prepare(k) {
    const s = {}, r = k.rng(131), V = [540, -520];           // looking up: the walls lean together
    s.walls = sheet(k, (g) => {
      blocks(k, g, r, 60, 1040, 1500, 260, 420, '#8a5a70', { on: .18, wide: [90, 120], tanks: .6, edge: 'rgba(255,220,190,.35)', glass: 'rgba(40,20,50,.35)' }); g.fillStyle = '#5a3a58'; g.fillRect(-100, 1440, 1280, 600); k.stipple(g, r, 40000, () => [.2, '#34204a', .25]);
      for (const m of [-1, 1]) {
        const X = (d, y) => 540 + m * (d * (y - V[1]) / 1900), D0 = 400, D1 = 1000; poly(g, k.ramp(g, 540 + m * 250, 0, 540 + m * 660, 0, [[0, m < 0 ? '#a85a48' : '#5a2c3c'], [.5, m < 0 ? '#6a3240' : '#3f1f34'], [1, '#1c1024']]), X(D0, -60), -60, X(D1, -60), -60, X(D1, 1980), 1980, X(D0, 1980), 1980);
        for (let y = -60; y < 1980; y += 20 + (y + 60) * .006) line(g, 'rgba(28,14,30,.28)', 2, X(D0, y), y, X(D1, y), y + 26); line(g, m < 0 ? '#f0b080' : '#8a5060', 5, X(D0, -60), -60, X(D0, 1980), 1980);
        for (let i = 0; i < 6; i++) { const y = 60 + i * 340, h = 190, on = [1, 0, 0, 1, 0, 1][(i + (m > 0 ? 1 : 0)) % 6]; const q = (d, yy) => [X(d, yy), yy]; for (const d of [470, 700]) { poly(g, '#1c1024', ...q(d - 14, y - 14), ...q(d + 144, y - 8), ...q(d + 144, y + h + 14), ...q(d - 14, y + h + 8)); poly(g, on && d < 600 ? '#ffc860' : '#3b2b54', ...q(d, y), ...q(d + 130, y + 6), ...q(d + 130, y + h + 6), ...q(d, y + h)); line(g, '#1c1024', 7, ...q(d, y + h / 2), ...q(d + 130, y + h / 2 + 6)); poly(g, m < 0 ? '#e0a080' : '#8a5a6a', ...q(d - 26, y + h + 10), ...q(d + 156, y + h + 16), ...q(d + 156, y + h + 34), ...q(d - 26, y + h + 28)); } }
      }
      k.stipple(g, r, 200000, () => [.24, '#1c1024', .28]);
    });
    const make = (body, dim, edge, cross) => { const base = lit(k, 170, 170, (g) => { g.translate(85, 20); shirt(g); }, { body, dim, edge, to: [-4, -3], soft: 2.6, size: 2 }); return k.canvas(170, 170, (g) => { g.drawImage(base, 0, 0, 170, 170); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(40,14,30,.28)'; g.beginPath(); g.moveTo(104, 60); g.quadraticCurveTo(90, 110, 104, 160); g.lineTo(130, 160); g.lineTo(130, 50); g.fill(); line(g, 'rgba(40,14,30,.3)', 3, 66, 80, 74, 148); for (const m of [-1, 1]) { line(g, cross ? 'rgba(246,234,210,.55)' : '#7a3418', 6, 85 + m * 46, 70, 85 + m * 62, 60); } if (cross) for (const m of [-1, 1]) line(g, '#f6ead2', 9, 85 - 19 * m, 78, 85 + 19 * m, 122); else ball(g, 85, 100, 25, -.5); g.globalCompositeOperation = 'source-over'; for (const m of [-1, 1]) box(g, '#f0d9a8', 85 + m * 27 - 4, 12, 8, 26, 3); }, 2); };
    s.gold = make('#e8992c', '#ffb938', '#fff0bc', false); s.black = make('#1c1233', '#3b2b63', '#b9a4dc', true);
    s.wheel = lit(k, 100, 100, (g) => { g.beginPath(); g.arc(50, 50, 34, 0, 7); g.arc(50, 50, 20, 0, 7, true); g.fill(); g.fillRect(46, 18, 8, 64); g.fillRect(18, 46, 64, 8); }, { body: '#1c1024', dim: '#5a3040', edge: '#ffc767', to: [-3, -4], size: 1.5 });
    return s;
  },
  draw(c, s) {
    const { k, t, u, cue } = c, g = c.L('g'), near = c.L('near'), type = c.L('type'); c.cam.z = 1.03 - .03 * k.ease(u, -.3, 3); c.cam.y = 24 - 34 * k.ease(u, -.4, 3); c.cam.cy = 760; c.view(g, .85, (g) => put(g, s.walls));
    const rope = (y0, sag, art, n, from, gap) => { const Y = (x) => y0 + sag * (1 - ((x - 540) / 470) ** 2) + 3 * Math.sin(t * 1.4 + x * .01); c.view(g, 1, (g) => { for (const dy of [0, -16]) { g.strokeStyle = dy ? 'rgba(40,20,44,.7)' : '#2a1430'; g.lineWidth = dy ? 2.5 : 4; g.beginPath(); for (let x = 70; x <= 1010; x += 20) g[x === 70 ? 'moveTo' : 'lineTo'](x, dy ? y0 - 18 + 4 * Math.sin(x * .01) : Y(x)); g.stroke(); } for (const x of [70, 1010]) at(g, x, y0 - 8, 1, t * .6, (g) => g.drawImage(s.wheel, -50, -50, 100, 100));
        range(n).forEach((i) => { const q = from === null ? 1 : k.out(t, from + i * .05, .7); if (q <= 0) return; const x = 540 + (i - (n - 1) / 2) * gap + (1 - q) * 900, sway = .07 * Math.sin(t * 2.2 + i * .9) - .5 * (1 - q); if (x < 1060) at(g, x, Y(x) - 16, 1.02, sway, (g) => g.drawImage(art, -85, -14, 170, 170)); }); }); };
    const td = k.stat('nyg_pass_td'), int = k.stat('nyg_int'); rope(512, 34, s.gold, td.value, null, 122); rope(986, 34, s.black, int.value, cue.sixp - .3, 132);
    const L = { align: 'left' }, line2 = (y, n, what, then, a, color) => { c.ink(type, n.show(), 150, y, { ...L, size: 230, color, opacity: a, edge: '#2a1430', edgeWidth: 5 }); c.ink(type, what, 300, y - 76, { ...L, size: 74, color: BONE, opacity: a, edge: '#2a1430', edgeWidth: 4 }); c.ink(type, k.say('{} WITH MINNESOTA', then), 302, y - 12, { ...L, size: 46, color: '#f6ead2', opacity: a, edge: '#2a1430', edgeWidth: 4 }); };
    line2(440, td, 'TOUCHDOWNS', k.stat('min_pass_td'), lamp(t, cue.seven - .02), GOLD); line2(914, int, 'INTERCEPTIONS', k.stat('min_int'), lamp(t, cue.sixp - .05), BONE);
    c.view(near, 1.9, (g) => { g.filter = k.blur(7); g.strokeStyle = '#150b1c'; g.lineWidth = 12; g.beginPath(); g.moveTo(-40, 1560); g.quadraticCurveTo(540, 1700, 1120, 1520); g.stroke(); for (const [x, w] of [[90, 210], [760, 260]]) { g.fillStyle = '#1c1026'; g.beginPath(); g.moveTo(x, 1612); g.lineTo(x + w, 1616); g.lineTo(x + w + 14 * Math.sin(t * 1.6), 2000); g.lineTo(x + 14 * Math.sin(t * 1.6 + 1), 2000); g.fill(); } });
    return { layers: [c.P('sky', EARLY, {}, .5), 'g', 'near', 'type'], vignette: .4, glow: .26 };
  },
};

/* ============ 17. The roofs. Two water towers, each as high as a passer rating ============ */
const BASE = 1330, UNIT = 10;                     // 10 units of the film for every point of passer rating, from the roof up
const FIRST = `vec4 pixel(vec2 p){ float q=clamp(p.y/1260.,0.,1.); vec3 c=mix(vec3(.085,.070,.190),vec3(.30,.22,.46),smoothstep(0.,.45,q)); c=mix(c,vec3(.78,.42,.46),smoothstep(.40,.80,q)); c=mix(c,vec3(1.,.72,.42),smoothstep(.72,1.,q)); float w=fb(vec2(p.x*.0017+t*.014,p.y*.0095)); c=mix(c,mix(vec3(.20,.14,.34),vec3(1.,.62,.46),smoothstep(.45,.95,q)),smoothstep(.50,.72,w)*.65); c+=vec3(1.,.55,.22)*exp(-length((p-vec2(900.,1210.))*vec2(.6,1.2))/260.)*.5; return vec4(c,1.); }`;
export const rooftops = {
  prepare(k) {
    const s = {}, r = k.rng(141);
    s.far = sheet(k, (g) => { blocks(k, g, r, -90, 1180, 1300, 120, 430, '#7a4f78', { on: .12, wide: [46, 70], edge: 'rgba(255,200,150,.4)', glass: 'rgba(40,20,60,.3)' }); k.mist(g, 900, 1300, '#e8907a', .55); blocks(k, g, r, -90, 1180, 1330, 60, 260, '#3f2c5c', { on: .14, wide: [70, 100], tanks: .5, edge: 'rgba(255,180,120,.45)' }); k.mist(g, 1060, 1340, '#a8647a', .45); }, 1);
    s.roof = sheet(k, (g) => {
      g.fillStyle = k.ramp(g, 0, BASE, 0, 1980, [[0, '#6a4a72'], [.1, '#3a2a54'], [1, '#100a1c']]); g.fillRect(-100, BASE - 4, 1280, 660); g.fillStyle = '#2a1c40'; g.fillRect(-100, BASE - 34, 1280, 40); g.fillStyle = '#ffb27a'; g.fillRect(-100, BASE - 36, 1280, 4); for (let x = -100; x < 1180; x += 96) { g.fillStyle = 'rgba(11,8,18,.4)'; g.fillRect(x, BASE - 30, 3, 34); }
      for (const [x, y, a, b] of [[250, 1470, 210, 22], [760, 1440, 240, 20], [560, 1600, 330, 34], [130, 1740, 260, 36], [900, 1760, 300, 44]]) { oval(g, k.ramp(g, 0, y - b, 0, y + b, [[0, '#f0a07a'], [1, '#6a4a82']]), x, y, a, b); oval(g, 'rgba(255,226,180,.35)', x + a * .2, y - b * .2, a * .4, b * .3); }
      for (const [x, w, h] of [[452, 64, 112], [528, 38, 76], [1010, 120, 150], [10, 70, 130]]) { box(g, k.ramp(g, x, 0, x + w, 0, [[0, '#2a1c40'], [.8, '#5a3050'], [1, '#ffb27a']]), x, BASE - h, w, h + 4); box(g, '#1c1230', x - 7, BASE - h - 10, w + 14, 14); }
      line(g, '#1c1230', 5, 484, BASE - 116, 484, BASE - 290); for (const [y, w] of [[1060, 46], [1084, 34], [1108, 52]]) line(g, '#1c1230', 4, 484 - w, y, 484 + w, y); for (let i = 0; i < 5; i++) { g.fillStyle = 'rgba(11,6,20,.65)'; foot(g, 470 + i * 46, 1830 - i * 92, .9 - i * .12, .34, i % 2 === 0, .5); }
      k.stipple(g, r, 160000, () => [.28, '#100a1c', .3]);
    });
    /* a tower that is `high` units from the roof to the rim of its tank */
    const tower = (high, wood, seed) => { const W = 300, T = 236, q = k.rng(seed), legs = lit(k, W + 60, high + 120, (g) => { g.translate(W / 2 + 30, 110); for (const x of [-112, -38, 38, 112]) limb(g, 14, x * .92, T, x * 1.08, high); for (let y = T; y < high - 60; y += 150) { const z = Math.min(high, y + 150); limb(g, 7, -108, y, 112, z); limb(g, 7, 108, y, -112, z); limb(g, 9, -114, z, 114, z); } g.fillRect(-132, T - 4, 264, 20); }, { body: '#1c1230', dim: '#5a3050', edge: '#ffb27a', to: [5, -4], size: 1.25 });
      return k.canvas(W + 60, high + 120, (g) => { g.drawImage(legs, 0, 0, W + 60, high + 120); g.translate(W / 2 + 30, 110); for (let x = -120, i = 0; x < 120; x += 16, i++) { g.fillStyle = k.ramp(g, 0, 0, 0, T, [[0, k.blend(wood, '#fff0c4', .05 + .12 * q() + .22 * Math.max(0, Math.sin((x + 120) / 240 * Math.PI)))], [1, k.blend(wood, '#150c22', .45 + .2 * q())]]); g.fillRect(x, 0, 15, T); } for (const y of [22, 92, 166, 220]) { g.fillStyle = '#1c1024'; g.fillRect(-123, y, 246, 7); g.fillStyle = 'rgba(255,210,150,.5)'; g.fillRect(-123, y, 246, 1.6); } g.fillStyle = k.ramp(g, -120, 0, 120, 0, [[0, 'rgba(16,10,28,.65)'], [.3, 'rgba(16,10,28,0)'], [.8, 'rgba(16,10,28,0)'], [.96, 'rgba(255,190,120,.55)'], [1, 'rgba(255,190,120,.8)']]); g.fillRect(-120, 0, 240, T); poly(g, k.ramp(g, -140, 0, 140, 0, [[0, '#1c1230'], [.6, '#4a2c54'], [1, '#ffb27a']]), -140, 4, 0, -100, 140, 4); line(g, '#2a1c40', 6, 0, -98, 0, -108); k.stipple(g, q, 60000, () => [.25, '#150c22', .3]); }, 1.5); };
    s.min = tower(k.stat('min_rating').value * UNIT, '#6a5391', 5); s.nyg = tower(k.stat('nyg_rating').value * UNIT, '#c8802c', 6);
    s.tec = person(k, tec, .62, { body: '#120b20', dim: '#5a3050', edge: '#ffc48a', to: [5, -3] });
    s.pots = lit(k, 420, 560, (g) => { g.fillRect(40, 190, 330, 380); g.fillRect(20, 170, 370, 34); for (const x of [80, 190, 296]) { g.beginPath(); g.moveTo(x - 4, 170); g.lineTo(x + 6, 60); g.lineTo(x + 52, 60); g.lineTo(x + 62, 170); g.fill(); g.fillRect(x - 4, 48, 66, 18); } }, { body: '#0b0714', dim: '#3a2048', edge: '#ffa868', to: [6, -4], size: 1 });
    return s;
  },
  draw(c, s) {
    const { k, t, u, cue } = c, far = c.L('far'), g = c.L('g'), type = c.L('type'), near = c.L('near'), a = k.stat('min_rating'), b = k.stat('nyg_rating'), X = [290, 760], on = lamp(t, cue.r82 - .06), first = lamp(t, cue.r73 - .06); c.cam.z = 1.02 + .03 * k.ease(u, 0, 3); c.cam.cy = 1200; c.cam.y = 40 * (1 - k.out(u, -.4, 1.5));
    c.view(far, .35, (g) => put(g, s.far)); c.view(g, 1, (g) => {
      put(g, s.roof); stand(g, s.tec, 566, BASE + 34); [[a, s.min, X[0]], [b, s.nyg, X[1]]].forEach(([v, art, x]) => { shade(g, x, BASE + 8, 170, 12, .5, 8); g.drawImage(art, x - 180, BASE - v.value * UNIT - 110, art.w, art.h); });
      if (on) { glow(k, g, X[1], BASE - b.value * UNIT + 110, 330, '#ffb03a', .5 * on); }
      /* where the old one came to, carried over to the new one */
      const y0 = BASE - a.value * UNIT, y1 = BASE - b.value * UNIT, q = k.out(t, cue.r82 - .1, .5); if (q > 0) { g.save(); g.setLineDash([16, 12]); g.strokeStyle = '#fff0c4'; g.lineWidth = 4; g.beginPath(); g.moveTo(X[0] + 126, y0); g.lineTo(k.mix(X[0] + 126, X[1] - 190, q), y0); g.stroke(); g.setLineDash([]); g.restore(); line(g, GOLD, 7, X[1] - 168, y0, X[1] - 168, k.mix(y0, y1 + 12, q)); if (q > .9) poly(g, GOLD, X[1] - 186, y1 + 22, X[1] - 168, y1 - 8, X[1] - 150, y1 + 22); } });
    c.ink(type, 'PASSER RATING', 510, 240, { size: 88, opacity: lamp(t, c.start + .3) }); c.ink(type, 'AN ALL-IN-ONE QB GRADE', 510, 300, { size: 44, color: GOLD, opacity: lamp(t, c.start + .42) });
    c.view(type, 1, (g) => { const tank = (v, x, name, lit1, color) => { const y = BASE - v.value * UNIT; c.ink(g, v.show(), x, y + 160, { size: 170, color, opacity: lit1 }); c.ink(g, name, x, y + 320, { size: 46, color, opacity: lit1, edge: '#1c1230', edgeWidth: 8 }); }; tank(a, X[0], 'MINNESOTA', first, BONE); tank(b, X[1], 'NEW YORK', on, '#fff3cc'); });
    c.view(near, 1.7, (g) => { g.filter = k.blur(5); g.drawImage(s.pots, 760, 1480, 420, 560); for (let i = 0; i < 3; i++) { const q = (t * .25 + i / 3) % 1; oval(g, `rgba(60,40,80,${.35 * Math.sin(Math.PI * q)})`, 860 + i * 40 + q * 60, 1500 - q * 300, 30 + 70 * q, 24 + 50 * q); } });
    return { layers: [c.P('sky', FIRST, {}, .5), 'far', 'g', 'near', 'type'], vignette: .42, glow: .34 };
  },
};
