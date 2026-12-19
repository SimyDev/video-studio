/* 8. The prison film. An island in the fog, with a cell for every player that was picked in his draft. One light is on: the very last one. He's the
   one who got out, and nobody is in the water with him. */
import { beam, chip, fill, glow, grad, inside, line, oval, poly, put, sprite } from './oil.js';
import { GOLD, helmet, limb } from './hero.js';
const COLS = 44, X0 = 154, Y0 = 424, STEP = 17.4, ROW = 37;
/** The last cell of the last pick, and the way to the next film. */
const cell = (n) => [X0 + (n % COLS) * STEP, Y0 + Math.floor(n / COLS) * ROW];
export const LAST = [X0 + 41 * STEP - 9, Y0 + 5 * ROW - 17, 18, 34];

export function prepare(k) {
  const s = { pick: k.stat('purdy_draft_pick') }, r = k.rng(262);
  s.island = k.canvas(1240, 1000, (g) => { g.translate(80, 0);
    /* the rock */
    let d = 'M-20 800'; for (let x = -20; x <= 1100; x += 30) d += `L${x} ${690 + 40 * Math.abs((x - 540) / 560) ** 3 * 2.2 + (r() - .5) * 20}`; fill(g, `${d}L1100 800Z`, grad(g, 0, 660, 0, 790, '#5a7a84', '#2c4450', '#122430')); for (let i = 0; i < 90; i++) { const x = r() * 1060, y = 690 + r() * 90, w = 16 + r() * 50; chip(g, r, x + w / 2, y + 20, w * .75, 24, ['#3a5660', '#16303c', '#6a8e94', '#0e222e'][i % 4]); }
    /* the block */
    fill(g, poly(112, 384, 948, 384, 948, 690, 112, 690), grad(g, 112, 0, 948, 0, '#8aa6a8', [.04, '#64828a'], [.5, '#4a6672'], [1, '#2c4452'])); fill(g, poly(96, 366, 964, 366, 964, 390, 96, 390), '#9ab4b4'); fill(g, poly(96, 388, 964, 388, 964, 396, 96, 396), '#22363f'); for (let j = 1; j < 6; j++) line(g, `M112 ${Y0 + j * ROW - ROW / 2}L948 ${Y0 + j * ROW - ROW / 2}`, 4, 'rgba(16,34,44,.55)');
    for (const [x, w, h] of [[300, 90, 46], [470, 150, 70], [720, 80, 40]]) { fill(g, poly(x, 368, x, 368 - h, x + w, 368 - h, x + w, 368), grad(g, x, 0, x + w, 0, '#7a969a', '#3a545e')); fill(g, poly(x - 6, 368 - h, x + w + 6, 368 - h, x + w + 6, 356 - h, x - 6, 356 - h), '#9ab4b4'); }
    for (let n = 0; n < s.pick.value; n++) { const [x, y] = cell(n); fill(g, poly(x - 5, y - 12, x + 5, y - 12, x + 5, y + 12, x - 5, y + 12), '#0c1c28'); line(g, `M${x - 6} ${y + 14}L${x + 6} ${y + 14}`, 3, '#8aa6a8'); }
    /* the lighthouse, the water tower and the wall */
    fill(g, poly(34, 700, 46, 250, 92, 250, 104, 700), grad(g, 34, 0, 104, 0, '#c2d4cc', '#7a969a', '#2c4452')); fill(g, poly(26, 252, 112, 252, 112, 238, 26, 238), '#2c4452'); fill(g, poly(46, 238, 92, 238, 92, 196, 46, 196), '#fff2b8'); fill(g, 'M38 196L100 196L69 158Z', '#2c4452'); line(g, 'M69 158L69 130', 5, '#2c4452'); line(g, 'M58 238L58 196M80 238L80 196', 5, '#2c4452');
    line(g, 'M1000 690L1010 470M1070 690L1060 470M1002 640L1068 540M1068 640L1002 540', 9, '#3a545e'); fill(g, 'M992 470L1078 470L1078 396L992 396Z', grad(g, 992, 0, 1078, 0, '#8aa6a8', '#2c4452')); fill(g, 'M984 398L1086 398L1035 356Z', '#4a6672');
    for (let x = -10; x < 1100; x += 44) line(g, `M${x} 706L${x} 664`, 5, '#1c323c'); line(g, 'M-10 672L1100 672M-10 688L1100 688', 4, '#1c323c');
    /* the last cell: the bars are bent, the light is on, and a rope of sheets hangs out */
    const [x, y] = cell(s.pick.value - 1); fill(g, poly(x - 10, y - 19, x + 10, y - 19, x + 10, y + 18, x - 10, y + 18), grad(g, 0, y - 18, 0, y + 18, '#fffbd0', '#ffb838', '#ff7a1c')); line(g, `M${x - 4} ${y - 18}Q${x - 9} ${y} ${x - 4} ${y + 18}M${x + 4} ${y - 18}Q${x + 9} ${y} ${x + 4} ${y + 18}`, 2.6, '#2a1410'); line(g, `M${x} ${y + 18}C${x + 12} ${y + 50} ${x - 8} ${y + 76} ${x + 8} ${y + 116}`, 7, '#f2ead0'); for (const q of [38, 62, 88]) fill(g, oval(x + 3, y + q, 6, 5), '#f2ead0'); }, 1.4);
  s.near = k.canvas(1320, 700, (g) => { g.translate(120, 0); for (const [d, c, x0] of [['M-120 250L-60 224L-8 238L38 246L78 290L130 322L162 378L206 420L216 486L246 560L260 700L-120 700Z', grad(g, 0, 220, 140, 700, '#3a5a66', '#0c1c28', '#050e16'), -100], ['M1200 180L1150 190L1096 232L1040 262L1014 320L966 372L948 440L916 508L912 590L896 700L1200 700Z', grad(g, 960, 200, 1200, 700, '#4a6c76', '#0c1c28', '#050e16'), 920]]) { fill(g, d, c); inside(g, d, () => { for (let i = 0; i < 26; i++) { const x = x0 + r() * 300, y = 240 + r() * 420; chip(g, r, x, y, 34 + r() * 40, 26 + r() * 34, i % 2 ? 'rgba(110,150,158,.16)' : 'rgba(4,10,16,.36)'); } }); } });
  s.head = sprite(k, 120, 120, (g) => helmet(g, 0, 0, 36, -.12, '#e0a884', GOLD), { size: 2.4, ox: 60, oy: 60, rims: [[-4, -5, '#fff8d8', .9, 1.4]] });
  return s;
}

const NIGHT = `vec4 pixel(vec2 p){ float y=p.y/720.; vec3 c=mix(vec3(.05,.11,.17),vec3(.26,.42,.46),smoothstep(0.,1.,y)); float m=length(p-vec2(790.,190.)); c+=vec3(.70,.86,.80)*exp(-m/150.)*.5; c=mix(c,vec3(.93,.97,.86),smoothstep(64.,52.,m)*.85); float f=fb(vec2(p.x*.0024+t*.03,p.y*.0070)), g=fb(vec2(p.x*.006-t*.04,p.y*.014)); c=mix(c,vec3(.42,.58,.60),smoothstep(.42,.74,f*.7+g*.36)*.62); return vec4(c,1.); }`;
const WATER = `vec4 pixel(vec2 p){ float d=p.y-736.; if(d<0.) return vec4(0.); float z=d/900., w=n(vec2(p.x*.009/(.2+z),d*.11/(.25+z)+t*.7)), v=n(vec2(p.x*.026/(.2+z)+5.,d*.30/(.25+z)-t)); vec3 c=mix(vec3(.30,.48,.50),vec3(.04,.14,.20),smoothstep(0.,.42,z)); c=mix(c,vec3(.012,.05,.085),smoothstep(.4,1.2,z)); c+=vec3(.16,.26,.26)*smoothstep(.58,.80,w*.6+v*.45)*(1.2-z); c*=1.-.4*smoothstep(.42,.24,w*.6+v*.45); float way=exp(-abs(p.x-790.)/(34.+d*.24)); c+=vec3(.60,.76,.66)*way*smoothstep(.52,.74,w*.5+v*.56)*exp(-d/340.)*.8; float l=length((p-spot)*vec2(1.,2.7)); c+=vec3(1.,.90,.58)*lamp*(smoothstep(330.,210.,l)*.34+smoothstep(.5,.75,w*.5+v*.56)*smoothstep(360.,120.,l)*.5); return vec4(c,1.); }`;
const FOG = `vec4 pixel(vec2 p){ float f=fb(vec2(p.x*.0022-t*.05*way,p.y*.0075+seed)), g=fb(vec2(p.x*.006-t*.09*way,p.y*.016)); float a=smoothstep(.36,.78,f*.75+g*.3)*smoothstep(top_-120.,top_+40.,p.y)*smoothstep(low+170.,low,p.y)*much; return vec4(vec3(.56,.70,.70)*a,a); }`;

export function draw(c, s) {
  const { k, t, u, cue, cam } = c, mid = c.L('mid'), act = c.L('act'), near = c.L('near'), fine = c.L('fine'), dead = k.ease(t, cue.dead - .5, cue.dead + .2);
  cam.cx = 700; cam.cy = 700; cam.z = 1 + .010 * u + .02 * k.ease(t, cue.p262, c.end); const hx = 250 + 46 * u, hy = 912 + Math.sin(u * 2.4) * 7, sx = k.mix(1150, hx + 20, dead), sy = k.mix(900, hy + 10, dead);
  c.view(mid, .8, (g) => { g.drawImage(s.island, -80, 0, 1240, 1000); const [x, y] = cell(s.pick.value - 1), q = .7 + .3 * Math.sin(t * 8) * Math.sin(t * 2.7) + 1.2 * k.hit(t, cue.p262, 3); glow(g, x, y, 130, '255,176,70', q); glow(g, x, y, 46, '255,240,180', q); glow(g, 69, 217, 150, '255,244,200', .95); });
  c.view(act, 1, (g) => { beam(g, 69, 217, 12, sx, sy, 140, '255,246,200', .46, .16); beam(g, 69, 217, 10, -300, 120, 90, '255,246,200', .5, 0);
    /* Purdy, the last one in the water */
    const wake = (o, a) => { for (let i = 0; i < 6; i++) line(g, `M${hx - 60 - i * 34} ${hy + 22 + o * (10 + i * 9)}q-26 ${-8 * o} -54 ${o * 4}`, 9 - i, `rgba(226,244,236,${a * (1 - i / 7)})`); }; wake(-1, .75); wake(1, .9);
    const a = t * 5.2, arm = (q, front) => { const X = hx + 30, Y = hy + 4, ex = X + Math.cos(q) * 62, ey = Y - Math.max(-.12, Math.sin(q)) * 62, ax = ex + Math.cos(q - .9) * 54, ay = ey - Math.sin(q - .9) * 54 * (Math.sin(q) > 0 ? 1 : .1); if (Math.sin(q) > -.2) { limb(g, X, Y, ex, ey, 18, 15, front ? '#e8483a' : '#8a1c1e', '#5a0e14'); limb(g, ex, ey, ax, ay, 15, 10, front ? '#e8483a' : '#8a1c1e', '#5a0e14'); fill(g, oval(ax, ay, 12, 9, -.4), '#e0a884'); } if (Math.sin(q) < .1 && Math.sin(q) > -.5) for (let i = 0; i < 7; i++) fill(g, oval(X + 108 + (i - 3) * 14, hy + 10 - Math.abs(Math.sin(i * 2 + t * 9)) * 40, 8, 9), 'rgba(240,250,244,.85)'); };
    arm(-a + Math.PI, false); fill(g, `M${hx - 110} ${hy + 26}C${hx - 90} ${hy - 18} ${hx + 10} ${hy - 30} ${hx + 48} ${hy + 4}L${hx + 40} ${hy + 34}Z`, grad(g, 0, hy - 24, 0, hy + 30, '#f25a42', '#a81f22', '#4a0c14')); arm(-a, true); put(g, s.head, hx + 72, hy - 30 + Math.sin(t * 5.2) * 4, 1.4);
    line(g, `M${hx - 130} ${hy + 30}Q${hx - 20} ${hy + 16} ${hx + 120} ${hy + 30}`, 13, 'rgba(232,248,240,.9)'); for (let i = 0; i < 6; i++) fill(g, oval(hx - 150 - i * 12, hy + 14 - Math.abs(Math.sin(t * 11 + i * 1.3)) * 44, 11, 12), 'rgba(236,250,244,.8)'); });
  c.view(fine, 1, (g) => put(g, s.head, hx + 72, hy - 30 + Math.sin(t * 5.2) * 4, 1.4));
  c.view(near, 2.2, (g) => g.drawImage(s.near, -120, 1300, 1320, 700));
  c.note('BROCK PURDY', 64, 1096, { at: cue.purdy + .1, size: 104, align: 'left' }); c.note('DEAD LAST', 960, 1096, { at: cue.dead, size: 104, align: 'right', face: 'gold' }); c.title(c.say('PICK {}', s.pick), 512, 1326, { at: cue.p262 - .05, fit: 720, size: 320, sy: 1, hit: cue.p262 });
  return { layers: [c.P('night', NIGHT), c.P('fog1', FOG, { way: 1, seed: 2, top_: 260, low: 640, much: .55 }), 'mid', c.P('fog2', FOG, { way: -1, seed: 7, top_: 560, low: 760, much: .75 }), c.P('water', WATER, { spot: [sx, sy], lamp: .25 + .75 * dead }), 'act', c.P('fog3', FOG, { way: 1.6, seed: 11, top_: 1330, low: 1760, much: .5 }), 'near'], fine: 'fine', lean: .1, epic: { to: [700, 800], deep: .06 }, finish: { glow: .30, from: .78, vignette: .32 } };
}
