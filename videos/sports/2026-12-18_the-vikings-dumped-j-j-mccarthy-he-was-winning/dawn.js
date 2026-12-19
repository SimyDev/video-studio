/* The morning: a bridge in a park, the courthouse of the third frame, its courtroom, a palm house, and the diner again by daylight. */
import * as frame from './looks/v1-1/a/court.js';
import { BONE, DUST, FLAKES, GOLD, INK, at, ball, beam, blocks, blt, box, foot, glow, him, lamp, limb, line, lit, oval, person, poly, pushing, put, range, seat, shade, sheet, soft, stand, suit } from './brush.js';
import { diner, street } from './night1.js';
const soft2 = (k, g, px, paint) => { g.save(); g.filter = k.blur(px); paint(g); g.restore(); };

/* ============ 18. The stone bridge. He pushes the Giants over the hump ============ */
const MID = 590, BIG = .78, hump = (x) => 1122 - 252 * Math.exp(-(((x - MID) / 270) ** 2));
const MISTY = `
vec3 sky(vec2 p){ float q=clamp(p.y/1150.,0.,1.); vec3 c=mix(vec3(.42,.33,.60),vec3(.80,.58,.68),smoothstep(0.,.55,q)); c=mix(c,vec3(1.,.84,.70),smoothstep(.40,1.,q)); float w=fb(vec2(p.x*.0018+t*.015,p.y*.008)); c=mix(c,vec3(.97,.80,.76),smoothstep(.46,.74,w)*.5); c+=vec3(1.,.78,.5)*exp(-length((p-vec2(860.,960.))*vec2(.8,1.))/300.)*.30; return c; }
vec4 pixel(vec2 p){ if(p.y<hy) return vec4(over(over(sky(p),at(far,p)),at(g,p)),1.); float d=p.y-hy, w=(n(vec2(p.x*.012,d*.14+t*.6))-.5)*(5.+d*.07)+(n(vec2(p.x*.05,d*.4-t))-.5)*(2.+d*.02); vec2 q=vec2(p.x+w,hy-d*1.05-abs(w)); vec3 c=over(over(sky(q),at(far,q)),at(g,q)); c*=mix(vec3(.82,.76,.86),vec3(.34,.27,.46),smoothstep(0.,640.,d)); c+=smoothstep(.82,.95,n(vec2(p.x*.008,d*.22-t*.4)))*vec3(.25,.18,.16)*exp(-d/260.); return vec4(c,1.); }`;
const FOG = `vec4 pixel(vec2 p){ float b=smoothstep(760.,1180.,p.y)*smoothstep(1500.,1220.,p.y), f=smoothstep(.34,.72,fb(vec2(p.x*.0026-t*.05,p.y*.008+t*.01))); float a=b*f*.55; return vec4(vec3(1.,.88,.84)*a*.92,a); }`;
const tree = (g, r, x, y, h, w, lean = 0) => { const grow = (x, y, a, l, w, n) => { const X = x + Math.cos(a) * l, Y = y + Math.sin(a) * l; limb(g, w, x, y, X, Y); if (n) for (const d of [-.42, .34]) grow(X, Y, a + d + (r() - .5) * .34, l * (.68 + r() * .14), w * .66, n - 1); }; grow(x, y, -Math.PI / 2 + lean, h * .30, w, 6); };
export const park = {
  prepare(k) {
    const s = {}, r = k.rng(151), tone = (c) => (g) => { g.strokeStyle = g.fillStyle = c; return g; };
    s.far = sheet(k, (g) => { blocks(k, g, r, -90, 1180, 1200, 300, 620, '#b98aa6', { on: .05, wide: [60, 90], edge: 'rgba(255,230,210,.5)', glass: 'rgba(90,50,110,.12)', tanks: .3 }); k.mist(g, 560, 1150, '#f4cfc4', .9); for (const [x, h] of [[40, 560], [210, 430], [880, 470], [1050, 620]]) tree(tone('#a57a98')(g), r, x, 1160, h, 15); k.mist(g, 700, 1180, '#eec4c0', .75); }, 1);
    s.mid = sheet(k, (g) => { for (const [x, h, w] of [[-20, 900, 34], [1090, 980, 38]]) tree(tone('#6a4a76')(g), r, x, 1190, h, w, x < 500 ? .10 : -.10); k.mist(g, 780, 1200, '#d8a2ac', .5); g.fillStyle = '#7a5a84'; g.beginPath(); g.moveTo(-100, 1240); for (let x = -100; x <= 1180; x += 14) g.lineTo(x, 1150 + Math.abs(x - 540) * -.05 + k.hill(x, 3, 10)); g.lineTo(1180, 1240); g.fill(); }, 1);
    s.bridge = sheet(k, (g) => {
      const edge = () => { g.beginPath(); g.moveTo(-100, 1260); for (let x = -100; x <= 1180; x += 8) g.lineTo(x, hump(x)); g.lineTo(1180, 1260); g.closePath(); };
      g.save(); edge(); g.clip(); g.fillStyle = k.ramp(g, 0, 0, 1080, 0, [[0, '#5a4478'], [.55, '#8a6a8c'], [1, '#e0a690']]); g.fillRect(-100, 700, 1280, 600); for (let y = 790, i = 0; y < 1260; y += 33, i++) for (let x = -100 - (i % 2) * 34; x < 1180; x += 68) { g.fillStyle = `rgba(${r() < .5 ? '40,24,66' : '255,226,206'},${.05 + r() * .13})`; g.beginPath(); g.roundRect(x + 2, y + 2, 64, 29, 5); g.fill(); g.strokeStyle = 'rgba(40,24,66,.32)'; g.lineWidth = 2; g.stroke(); } g.restore();
      /* the rim that catches the sun, and the arch */
      g.strokeStyle = '#3f2c5c'; g.lineWidth = 30; g.beginPath(); for (let x = -100; x <= 1180; x += 8) g[x === -100 ? 'moveTo' : 'lineTo'](x, hump(x) + 15); g.stroke(); g.strokeStyle = '#ffd9b4'; g.lineWidth = 6; g.beginPath(); for (let x = -100; x <= 1180; x += 8) g[x === -100 ? 'moveTo' : 'lineTo'](x, hump(x)); g.stroke();
      for (let i = 0; i <= 18; i++) { const a = Math.PI * (1 + i / 18), b = Math.PI * (1 + (i + 1) / 18); if (i < 18) { g.fillStyle = k.blend('#6a5088', '#f0bc9c', (.5 + .5 * Math.cos(a)) * .8 + r() * .15); g.strokeStyle = 'rgba(40,24,66,.5)'; g.lineWidth = 3; g.beginPath(); g.arc(MID, 1200, 242, a, b); g.arc(MID, 1200, 198, b, a, true); g.closePath(); g.fill(); g.stroke(); } }
      g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(MID, 1200, 198, Math.PI, 2 * Math.PI); g.fill(); g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgba(50,32,80,.62)'; g.beginPath(); g.arc(MID, 1200, 198, Math.PI, 2 * Math.PI); g.arc(MID + 32, 1200, 190, 2 * Math.PI, Math.PI, true); g.fill();
      k.stipple(g, r, 170000, () => [.26, '#3f2c5c', .25]);
    });
    const look = { body: '#22153c', dim: '#6a4a76', edge: '#ffe0bc', to: [4, -4], soft: 2.4 }; s.giants = [1.22, 1.36, 1.18].map((z) => person(k, suit, z, look)); s.push = range(5).map((i) => person(k, pushing(i / 2 - 1), .66, look));
    s.cart = lit(k, 460, 170, (g) => { g.fillRect(40, 20, 380, 74); g.fillRect(8, 8, 60, 12); for (const x of [110, 350]) { g.beginPath(); g.arc(x, 112, 44, 0, 7); g.fill(); } }, { body: '#3f2444', dim: '#8a5a6a', edge: '#ffe0bc', to: [3, -5], size: 1.5 });
    s.wheel = k.canvas(100, 100, (g) => { oval(g, '#1c1230', 50, 50, 44, 44); oval(g, '#8a5a6a', 50, 50, 33, 33); oval(g, '#22153c', 50, 50, 28, 28); for (let i = 0; i < 6; i++) line(g, '#c98a7a', 5, 50, 50, 50 + 31 * Math.cos(i * Math.PI / 3), 50 + 31 * Math.sin(i * Math.PI / 3)); oval(g, '#ffd9b4', 50, 50, 8, 8); }, 1.5);
    s.near = lit(k, 700, 1300, (g) => { g.strokeStyle = g.fillStyle = '#fff'; tree(g, k.rng(9), 90, 1290, 1180, 62, .16); }, { body: '#150c26', dim: '#3f2c5c', edge: '#e8a68c', to: [5, -2], size: 1 });
    s.post = lit(k, 160, 900, (g) => { g.fillRect(74, 170, 12, 730); g.beginPath(); g.roundRect(54, 840, 52, 60, 6); g.fill(); g.beginPath(); g.moveTo(52, 160); g.lineTo(108, 160); g.lineTo(98, 176); g.lineTo(62, 176); g.fill(); g.beginPath(); g.moveTo(44, 66); g.lineTo(80, 26); g.lineTo(116, 66); g.fill(); g.lineWidth = 6; g.stroke(new Path2D('M50 66L60 160M110 66L100 160')); }, { body: '#22153c', dim: '#5a4478', edge: '#ffe0bc', to: [4, -3], size: 1.25 });
    return s;
  },
  draw(c, s) {
    const { k, t, u, cue } = c, far = c.L('far'), g = c.L('g'), type = c.L('type'), near = c.L('near'); c.cam.z = 1 + .05 * k.ease(u, 0, 4.4); c.cam.cx = 560; c.cam.cy = 900;
    c.view(far, .3, (g) => put(g, s.far)); c.view(far, .6, (g) => put(g, s.mid));
    /* he leans into it, loses a step, and then gets them over */
    const strain = t < cue.but ? 12 * Math.sin((t - c.start) * 2.6) : 0, up = k.ease(t, cue.but, cue.over + .1), down = Math.max(0, t - cue.over - .1), X = k.mix(344 + strain, MID, up) + 420 * down ** 1.7, slope = Math.atan2(hump(X + 8) - hump(X - 8), 16) * .9, roll = (X - 268) / 34, Y = hump(X);
    c.view(g, 1, (g) => {
      g.drawImage(s.post, 946, hump(1020) - 560, 160 * .72, 900 * .72); glow(k, g, 1003, hump(1020) - 470, 130, '#ffe2a0', .75);
      g.save(); g.translate(X, Y); g.rotate(slope); g.scale(BIG, BIG); s.giants.forEach((art, i) => stand(g, art, (i - 1) * 118, -118 + [0, 4, 0][i], 1, .03 * Math.sin(t * 5 + i * 1.6) - slope * .35)); g.drawImage(s.cart, -230, -156, 460, 170); for (const x of [-120, 120]) { g.save(); g.translate(x, -44); g.rotate(roll); g.drawImage(s.wheel, -50, -50, 100, 100); g.restore(); } g.restore();
      const back = down > 0 ? Math.min(X - 252, MID - 252 + 130 * k.out(t, cue.over + .1, .9)) : X - 252, pace = t < cue.but ? Math.sin((t - c.start) * 5.2) : Math.sin(X * .06), pose = Math.round((pace + 1) * 2); if (down < .12) stand(g, s.push[pose], back + 14, hump(back) + 3, 1, Math.atan2(hump(back + 8) - hump(back - 8), 16) * .55); else stand(g, s.push[2], back + 14, hump(back) + 3, 1, Math.atan2(hump(back + 8) - hump(back - 8), 16) * .3);
      put(g, s.bridge);
    });
    { const q = k.sat((t - cue.over) / 1.4); if (q > 0) for (let i = 0; i < 9; i++) { const x = 300 + i * 62 + q * (i % 2 ? 260 : -200) + 30 * Math.sin(i), y = 900 - q * (360 + i * 46) + 60 * Math.sin(i * 2), f = Math.sin(t * 22 + i) * 12; line(far, '#5a3f70', 5, x - 18, y - f, x, y, x + 18, y - f); } }
    c.view(type, 1, (g) => { g.translate(X, Y); g.rotate(slope); g.scale(BIG, BIG); c.text(g, 'GIANTS', 0, -78, { size: 66, color: '#ffe9c8', track: .06 }); });
    c.ink(type, 'NOT ELITE', 510, 276, { size: k.fill('NOT ELITE', 660), opacity: lamp(t, cue.elite - .06), color: '#fff6e6', edge: '#3a1f52', edgeWidth: 5 }); c.ink(type, 'BUT OVER THE HUMP', 510, 366, { size: 80, opacity: lamp(t, cue.getting - .06), color: '#ffd27a', edgeWidth: 10, edge: '#3a1f52' });
    /* bare branches, close by, at the edge that he's leaving for */
    c.view(near, 1.7, (g) => { g.filter = k.blur(5); g.translate(1080, 0); g.scale(-1, 1); g.drawImage(s.near, -250, 860 + 3 * Math.sin(t), 700, 1300); });
    return { layers: [c.P('water', MISTY, { far, g, hy: 1204 }), c.P('fog', FOG, {}, .5), 'near', 'type'], vignette: .3, glow: .24 };
  },
};

/* ============ 19. The courthouse, as in the third frame. Every game is a step, and the sun has reached the wins ============ */
const TOP = 892, SUN = [1010, 690];
const SUNRISE = `vec4 pixel(vec2 p){ float q=clamp(p.y/1000.,0.,1.); vec2 d=p-sun; float far=length(d); vec3 c=mix(vec3(.400,.265,.480),vec3(.900,.520,.450),smoothstep(0.,.42,q)); c=mix(c,vec3(1.,.780,.440),smoothstep(.22,.72,q)*.92);
  float w=fb(vec2(p.x*.0016+t*.008,p.y*.0085)), lit=exp(-far/620.); c=mix(c,mix(vec3(.62,.36,.48),vec3(1.,.86,.60),lit*1.3),smoothstep(.48,.70,w)*.70);
  float a=atan(d.y,d.x), ray=n(vec2(a*13.,t*.10))*.6+n(vec2(a*31.,-t*.07))*.4; c+=vec3(1.,.62,.28)*smoothstep(.45,.95,ray)*exp(-far/760.)*.42; c+=vec3(1.,.70,.36)*exp(-far/210.)*.85; c=mix(c,vec3(1.,.95,.80),smoothstep(64.,58.,far)); return vec4(c,1.); }`;
const RAYS = `vec4 pixel(vec2 p){ vec2 d=p-sun; float far=length(d), a=atan(d.y,d.x), ray=smoothstep(.42,.9,n(vec2(a*11.,t*.10))*.6+n(vec2(a*27.,-t*.07))*.4); vec3 c=vec3(1.,.64,.30)*(ray*smoothstep(40.,260.,far)*exp(-far/560.)*.34+exp(-far/230.)*.22)+vec3(1.,.86,.58)*(exp(-far/46.)*1.3+exp(-abs(d.y)/5.)*exp(-abs(d.x)/150.)*.5); float low=smoothstep(1180.,1400.,p.y)*smoothstep(1760.,1440.,p.y)*smoothstep(.36,.72,fb(vec2(p.x*.003-t*.03,p.y*.007)))*.30; return vec4((c+vec3(.55,.42,.66)*low)*up,low); }`;
export const courthouse = {
  prepare(k) { const s = frame.prepare(k); s.other = person(k, suit, .5, { body: '#3a2450', dim: '#8a6488', edge: '#ffe2b4', to: [5, -2], soft: 2 }); return s; },
  draw(c, s) {
    const { k, t, u, cue } = c, rise = u * 4, far = c.L('far'), g = c.L('g'), near = c.L('near'), type = c.L('type'), up = k.ease(t, c.start - .3, cue.sitting), sun = [SUN[0] - u * 1.5, SUN[1] + 8 - u * 4 + 130 * (1 - up)];
    far.drawImage(s.city, -90 - rise * .2, -250 + rise * .3, 1240, 1500); g.drawImage(s.house, -80, 0, 1240, 1920);
    /* until the sun is up, the steps are still in the shadow */
    if (up < 1) { g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = `rgba(44,24,78,${.62 * (1 - up)})`; g.fillRect(0, 400, 1080, 1520); g.restore(); }
    for (const x of [96, 988]) g.drawImage(s.lamp, x - 80 * .92, TOP - 30 - 358 * .92, 160 * .92, 360 * .92);
    /* Washington stands one step down for every game they are behind */
    const down = k.stat('div_lead_games'), b = lamp(t, cue.top + .2); if (b) { g.save(); g.globalAlpha = b; stand(g, s.other, 752, s.y[down.value] + 12, 1); g.restore(); }
    const z = .56; g.drawImage(s.him, 545 - 110 * z, TOP + 4 - 322 * z, 240 * z, 340 * z);
    const q = .86, floor = s.y[s.all - 1] + 14; soft2(k, g, 4, (g) => oval(g, 'rgba(10,5,22,.55)', 426, floor, 66, 8)); g.drawImage(s.tec, 462 - 90 * q, floor - 308 * q, 180 * q, 330 * q);
    near.save(); near.translate(-62 - rise * .8, 806 + rise * .3); near.drawImage(s.justice, 0, 0, 480, 1300); near.drawImage(s.folds, 0, 0, 480, 1300); near.restore();
    const w = k.stat('nyg_team_wins'), l = k.stat('nyg_team_losses'), d = k.stat('nyg_team_ties'), a1 = lamp(t, cue.theg - .06), a2 = lamp(t, cue.sitting - .1), a3 = lamp(t, cue.top - .06);
    type.save(); type.shadowColor = 'rgba(34,12,56,.85)'; type.shadowBlur = 26 * k.scale; c.text(type, 'GIANTS', 510, 224, { size: 96, color: BONE, track: .06, edge: '#3a1f52', opacity: a1 }); c.text(type, k.say('{}-{}-{}', w, l, d), 510, 420, { size: 246, color: k.ramp(type, 0, -170, 0, 0, [[0, '#fffbe9'], [1, '#ffd58a']]), edge: '#3a1f52', edgeWidth: 8, opacity: a2 }); type.restore();
    c.text(type, 'TOP OF THE NFC EAST', 540, 628, { size: 56, color: '#2c1545', fit: 700, track: .03, opacity: a3 });
    const side = (a, b) => (s.y[a] + s.y[b]) / 2 + 15, tag = { align: 'right', color: '#2c1040' }; c.text(type, k.say('{} WINS', w), 936, side(0, s.win) + 22, { ...tag, size: 64, opacity: a2 }); c.text(type, k.say('{} TIE', d), 936, side(s.win, s.win + s.tie) - 1, { ...tag, size: 40, opacity: a2 }); c.text(type, k.say('{} LOSSES', l), 936, side(s.win + s.tie, s.all) + 8, { ...tag, color: '#f1e6ff', size: 64, opacity: a2 });
    c.text(type, k.say('WASHINGTON, {} GAME BACK', down), 936, 972, { ...tag, size: 36, edge: '#ffe6b4', edgeWidth: 8, opacity: b });
    return { layers: [c.P('sky', SUNRISE, { sun }), 'far', 'g', c.P('haze', RAYS, { sun, up: .3 + .7 * up }, .5), 'type', 'near'], vignette: .18, glow: .34 };
  },
};

/* ============ 20. The courtroom. Two exhibits on the table: his bare foot, and the sandwich ============ */
const SHAFTS = `${DUST}
vec4 pixel(vec2 p){ vec3 c=vec3(0.); for(int i=0;i<3;i++){ float x0=-40.+float(i)*150., along=(p.y+60.)/1500., x=p.x-(x0+along*560.), w=54.+along*46.; c+=vec3(1.,.74,.40)*smoothstep(w,w*.55,abs(x))*(1.-along*.75)*(.16+.16*fb(vec2(x*.01+float(i),p.y*.004-t*.06))); }
  for(int i=0;i<2;i++){ float on=i==0?left:right, cx=i==0?292.:770., y=clamp(p.y/1160.,0.,1.), w=36.+y*190.; float l=smoothstep(w,w*.5,abs(p.x-cx))*on*smoothstep(1330.,1140.,p.y); c+=vec3(1.,.82,.50)*l*(.13+.05*y)*(.7+.5*fb(vec2(p.x*.012,p.y*.004-t*.1))); }
  float lum=max(c.r,max(c.g,c.b)); return vec4(c+vec3(1.,.88,.62)*dust(p)*(.25+lum*2.5),0.); }`;
export const courtroom = {
  prepare(k) {
    const s = {}, r = k.rng(161);
    s.back = sheet(k, (g) => {
      g.fillStyle = k.ramp(g, 0, 0, 0, 1200, [[0, '#24102a'], [.5, '#4a2430'], [1, '#2a1424']]); g.fillRect(-100, -60, 1280, 1300); const panel = (x, y, w, h) => { box(g, '#1c0c20', x, y, w, h, 4); g.fillStyle = k.ramp(g, x, y, x + w, y + h, [[0, '#7a4034'], [.5, '#572a30'], [1, '#34182a']]); g.fillRect(x + 8, y + 8, w - 16, h - 16); box(g, 'rgba(28,12,32,.45)', x + 26, y + 26, w - 52, h - 52, 2); g.fillStyle = 'rgba(255,200,130,.25)'; g.fillRect(x + 26, y + h - 28, w - 52, 3); g.fillRect(x + w - 28, y + 26, 2, h - 52); }; for (let i = 0; i < 6; i++) { panel(-90 + i * 212, -50, 204, 330); panel(-90 + i * 212, 300, 204, 420); }
      g.fillStyle = '#c98a3c'; g.fillRect(-100, 286, 1280, 7);
      /* the scales on the wall, carved */
      g.save(); g.translate(540, 250); for (const [c, d] of [['#1c0c20', 4], ['#d09a52', 0]]) { g.save(); g.translate(d, d); line(g, c, 11, 0, -70, 0, 120); line(g, c, 9, -120, -44, 120, -44); for (const m of [-1, 1]) { line(g, c, 4, m * 120, -44, m * 160, 40); line(g, c, 4, m * 120, -44, m * 80, 40); g.fillStyle = c; g.beginPath(); g.arc(m * 120, 38, 44, 0, Math.PI); g.fill(); } oval(g, c, 0, -80, 15, 15); poly(g, c, -50, 128, 50, 128, 34, 108, -34, 108); g.restore(); } g.restore();
      /* the bench, its empty chair, and a green lamp */
      box(g, '#12070f', 442, 398, 196, 300, [90, 90, 0, 0]); box(g, '#6a1c2c', 456, 414, 168, 280, [78, 78, 0, 0]); for (let y = 450; y < 600; y += 46) for (let x = 490; x < 600; x += 50) oval(g, '#c98a3c', x, y, 5, 5); line(g, 'rgba(255,200,130,.6)', 4, 620, 520, 620, 690);
      box(g, '#1c0c16', 120, 634, 840, 40, 5); g.fillStyle = k.ramp(g, 120, 0, 960, 0, [[0, '#8a4a34'], [.6, '#d08a4a'], [1, '#f0b860']]); g.fillRect(124, 636, 832, 14); g.fillStyle = k.ramp(g, 0, 674, 0, 1110, [[0, '#5a2a2a'], [1, '#2a1220']]); g.fillRect(150, 674, 780, 440); for (let i = 0; i < 3; i++) { box(g, '#1c0c18', 176 + i * 246, 704, 236, 380, 3); g.fillStyle = k.ramp(g, 0, 710, 0, 1080, [[0, '#4a2228'], [1, '#2a1220']]); g.fillRect(184 + i * 246, 712, 220, 364); }
      box(g, '#c98a3c', 790, 628, 60, 8, 3); line(g, '#c98a3c', 7, 820, 630, 820, 580); g.fillStyle = k.ramp(g, 0, 546, 0, 590, [[0, '#5fae84'], [1, '#1f5a44']]); g.beginPath(); g.roundRect(766, 548, 108, 36, [30, 30, 5, 5]); g.fill(); glow(k, g, 820, 600, 120, '#ffd88c', .6); g.save(); g.translate(262, 618); g.rotate(-.35); box(g, '#8a4a22', -8, -4, 110, 12, 5); box(g, '#c8742c', -30, -24, 48, 50, 7); g.restore(); oval(g, '#6a2c18', 262, 634, 52, 9);
      g.fillStyle = k.ramp(g, 0, 1100, 0, 1980, [[0, '#6a3a30'], [.1, '#3a1c24'], [1, '#12070f']]); g.fillRect(-100, 1108, 1280, 900); k.stipple(g, r, 220000, () => [.26, '#12070f', .32]);
    });
    s.table = sheet(k, (g) => { shade(g, 540, 1376, 520, 30, .7, 16); g.fillStyle = k.ramp(g, 0, 1150, 0, 1216, [[0, '#ffdca0'], [.1, '#c8783a'], [1, '#6a3020']]); g.beginPath(); g.moveTo(96, 1150); g.lineTo(984, 1150); g.lineTo(1030, 1216); g.lineTo(50, 1216); g.fill(); g.fillStyle = k.ramp(g, 0, 1216, 0, 1260, [[0, '#4a2018'], [1, '#2a1018']]); g.fillRect(50, 1216, 980, 46); g.fillStyle = 'rgba(255,200,120,.6)'; g.fillRect(50, 1214, 980, 3); for (const x of [76, 958]) { g.fillStyle = k.ramp(g, x, 0, x + 46, 0, [[0, '#1c0c16'], [.7, '#5a2a22'], [1, '#c8783a']]); g.fillRect(x, 1262, 46, 330); } for (const x of [292, 770]) shade(g, x, 1190, 150, 14, .55, 8); k.stipple(g, r, 60000, () => [.26, '#2a1018', .3]); });
    /* exhibit A: a plaster cast of a bare foot */
    s.cast = k.canvas(280, 380, (g) => { g.translate(140, 360); g.fillStyle = '#4a3040'; g.beginPath(); g.roundRect(-116, -330, 244, 336, 22); g.fill(); g.fillStyle = k.ramp(g, -120, 0, 120, 0, [[0, '#8f7a7c'], [.6, '#cdb79a'], [1, '#d9b684']]); g.beginPath(); g.roundRect(-122, -334, 240, 334, 20); g.fill(); soft(g, 3, (g) => { g.fillStyle = 'rgba(50,24,50,.9)'; foot(g, -3, -150, 2.06, .06, false); }); g.fillStyle = '#f0dcb4'; foot(g, 7, -140, 1.94, .06, false); g.fillStyle = '#6a4650'; foot(g, 3, -145, 1.92, .06, false); k.stipple(g, r, 60000, () => [.3, '#8a6a78', .22]); }, 2);
    /* exhibit B: the sandwich, under glass */
    s.blt = k.canvas(360, 420, (g) => { g.translate(180, 400); oval(g, '#2a1018', 0, 0, 160, 18); oval(g, '#c8783a', 0, -6, 156, 17); oval(g, '#ffdca0', 0, -9, 146, 13); at(g, 0, -14, 1.14, 0, (g) => blt(g, k.rng(4))); g.save(); g.beginPath(); g.moveTo(-142, -10); g.lineTo(-142, -220); g.bezierCurveTo(-142, -350, 142, -350, 142, -220); g.lineTo(142, -10); g.closePath(); g.fillStyle = 'rgba(255,236,200,.10)'; g.fill(); g.strokeStyle = 'rgba(255,244,220,.75)'; g.lineWidth = 4; g.stroke(); g.clip(); g.globalCompositeOperation = 'lighter'; poly(g, 'rgba(255,255,255,.18)', -116, -20, -96, -20, -70, -330, -104, -330); poly(g, 'rgba(255,255,255,.10)', 84, -20, 120, -20, 112, -300, 92, -300); g.restore(); oval(g, '#ffdca0', 0, -330, 17, 17); }, 2);
    s.rail = lit(k, 1280, 560, (g) => { g.fillRect(0, 30, 1280, 46); for (let x = 20; x < 1280; x += 92) { g.beginPath(); g.moveTo(x + 10, 76); g.bezierCurveTo(x - 10, 200, x + 10, 230, x + 14, 260); g.lineTo(x + 14, 560); g.lineTo(x + 46, 560); g.lineTo(x + 46, 260); g.bezierCurveTo(x + 50, 230, x + 70, 200, x + 50, 76); g.fill(); } }, { body: '#0f0714', dim: '#4a2028', edge: '#ffc070', to: [2, -5], size: 1 });
    return s;
  },
  draw(c, s) {
    const { k, t, u, cue } = c, g = c.L('g'), type = c.L('type'), near = c.L('near'), left = lamp(t, cue.immat - .5), right = lamp(t, cue.gaveup - .3); c.cam.z = 1 + .05 * k.ease(u, -.4, 3.4); c.cam.cy = 960;
    c.view(g, .8, (g) => put(g, s.back)); c.view(g, 1, (g) => { put(g, s.table); for (const [art, x, on, z] of [[s.cast, 292, left, 1], [s.blt, 770, right, 1]]) { g.save(); g.filter = on > .5 ? 'none' : 'brightness(.38)'; g.drawImage(art, x - art.w / 2, 1196 - art.h + 20, art.w, art.h); g.restore(); } });
    c.view(type, 1, (g) => { c.ink(g, 'IMMATURE?', 292, 800, { size: 80, fit: 400, color: '#fff3d8', opacity: lamp(t, cue.immat - .1) }); c.ink(g, 'QUIT ON', 770, 750, { size: 76, color: GOLD, opacity: lamp(t, cue.gaveup - .08) }); c.ink(g, 'TOO EARLY?', 770, 814, { size: 58, color: GOLD, opacity: lamp(t, cue.early - .25) }); });
    c.view(near, 1.6, (g) => g.drawImage(s.rail, -100, 1500, 1280, 560));
    return { layers: ['g', c.P('shafts', SHAFTS, { left, right }, .5), 'type', 'near'], vignette: .48, glow: .34 };
  },
};

/* ============ 21. The palm house: everything grows here ============ */
const frond = (g, x, y, a, l, w, color, drop = .9) => { g.strokeStyle = g.fillStyle = color; const N = 16, pts = range(N + 1).map((i) => { const q = i / N; return [x + Math.cos(a) * l * q, y + Math.sin(a) * l * q + drop * l * q * q * .5]; }); g.lineWidth = w * .12; g.lineCap = 'round'; g.beginPath(); pts.forEach(([X, Y], i) => g[i ? 'lineTo' : 'moveTo'](X, Y)); g.stroke(); for (let i = 1; i < N; i++) { const [X, Y] = pts[i], [A, B] = pts[i + 1], d = Math.atan2(B - Y, A - X), z = w * Math.sin(Math.PI * Math.min(1, i / N + .12)) * 1.1; for (const m of [-1, 1]) { const e = d + m * 1.05, ex = X + Math.cos(e) * z, ey = Y + Math.sin(e) * z + z * .22; g.beginPath(); g.moveTo(X, Y); g.quadraticCurveTo((X + ex) / 2 + Math.cos(d) * z * .24, (Y + ey) / 2 + Math.sin(d) * z * .24, ex, ey); g.quadraticCurveTo((X + ex) / 2, (Y + ey) / 2, X, Y); g.fill(); } } };
const palm = (g, r, x, y, h, size, colors) => { g.strokeStyle = colors[0]; g.lineWidth = size * .11; g.lineCap = 'butt'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + size * .12, y - h * .5, x, y - h); g.stroke(); for (let i = 0; i < 11; i++) frond(g, x, y - h, -Math.PI * (i / 10) + (r() - .5) * .16, size * (.82 + r() * .3), size * .20, colors[1 + i % (colors.length - 1)], .85 + .5 * Math.abs(i / 10 - .5)); };
const leaf = (g, x, y, a, l, color, rib) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = color; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(l * .22, -l * .34, l * .8, -l * .26, l, 0); g.bezierCurveTo(l * .8, l * .26, l * .22, l * .34, 0, 0); g.fill(); line(g, rib, l * .014, 0, 0, l * .94, 0); for (let i = 1; i < 7; i++) for (const m of [-1, 1]) line(g, rib, l * .007, l * i * .12, 0, l * (i * .12 + .12), m * l * .19 * Math.sin(Math.PI * (i / 8 + .12))); g.restore(); };
const SUNNY = `vec4 pixel(vec2 p){ float q=clamp(p.y/1250.,0.,1.); vec3 c=mix(vec3(.62,.74,.70),vec3(1.,.93,.70),smoothstep(0.,.75,q)); vec2 d=p-vec2(700.,420.); c+=vec3(1.,.85,.5)*exp(-length(d)/330.)*.40; c=mix(c,vec3(1.),smoothstep(.5,.8,fb(p*.004+vec2(t*.03,0.)))*.25); c*=mix(vec3(.34,.50,.50),vec3(1.),smoothstep(60.,800.,p.y)); return vec4(c*.94,1.); }`;
const MOIST = `${DUST}
vec4 pixel(vec2 p){ vec2 a=vec2(720.,-160.), d=p-a; float an=atan(d.x,d.y), ray=smoothstep(.45,.85,n(vec2(an*15.+t*.05,3.))*.65+n(vec2(an*37.-t*.06,9.))*.35); float l=ray*exp(-length(d)/1200.)*smoothstep(1.2,.2,abs(an)); float m=smoothstep(.45,.8,fb(vec2(p.x*.003-t*.03,p.y*.005)))*smoothstep(800.,1250.,p.y)*.20; return vec4(vec3(1.,.92,.62)*(l*.42+dust(p)*.5)+vec3(.8,.95,.75)*m,m*.7); }`;
export const palms = {
  prepare(k) {
    const s = {}, r = k.rng(171);
    s.house = sheet(k, (g) => {
      /* iron and glass: arches that get smaller, and the ribs between them */
      const arch = (z, w, c) => { const cx = 540, cy = 700, R = 640 * z; g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(cx - R, cy + 620 * z); g.lineTo(cx - R, cy); g.arc(cx, cy, R, Math.PI, 2 * Math.PI); g.lineTo(cx + R, cy + 620 * z); g.stroke(); }; const Z = [1, .72, .52, .38, .28];
      for (let i = 0; i <= 14; i++) { const a = Math.PI * (1 + i / 14); line(g, '#4f8a72', 5, 540 + Math.cos(a) * 640 * .28, 700 + Math.sin(a) * 640 * .28, 540 + Math.cos(a) * 1100, 700 + Math.sin(a) * 1100); } for (const y of [.25, .6]) for (const m of [-1, 1]) line(g, '#4f8a72', 5, 540 + m * 640 * .28, 700 + 620 * .28 * y, 540 + m * 900, 700 + 872 * y); Z.forEach((z, i) => { arch(z, 20 * z + 3, k.blend('#1f5a44', '#8ab89a', i / 5)); arch(z * .985, 4 * z, 'rgba(255,250,220,.7)'); });
      for (let i = 0; i < 12; i++) { const a = Math.PI * i / 12 * 2; line(g, '#5f9a80', 4, 540, 700, 540 + Math.cos(a) * 178, 700 + Math.sin(a) * 178); } for (const z of [178, 110, 46]) { g.strokeStyle = '#5f9a80'; g.lineWidth = 5; g.beginPath(); g.arc(540, 700, z, 0, 7); g.stroke(); }
    });
    s.mid = sheet(k, (g) => { for (const [x, h, z] of [[250, 330, 170], [830, 380, 180], [400, 230, 120], [700, 250, 130]]) palm(g, r, x, 1080, h, z, ['#7a9a78', '#6aa47c', '#82b88a', '#5c9470']); k.mist(g, 600, 1120, '#e6e6b4', .62); for (const [x, h, z] of [[90, 560, 300], [1000, 620, 320]]) palm(g, r, x, 1180, h, z, ['#4a4a38', '#2c7a52', '#3f9460', '#236446', '#57a86a']); for (let i = 0; i < 40; i++) { const m = i % 2 ? 1 : -1, x = 540 + m * (190 + r() * 420); leaf(g, x, 1180 - r() * 40, -Math.PI / 2 + m * r() * .9, 90 + r() * 150, k.blend('#2c6b52', '#5aa86a', r()), 'rgba(255,250,200,.35)'); } k.stipple(g, r, 120000, () => [.22, '#173f34', .25]); });
    s.ground = sheet(k, (g) => {
      g.fillStyle = k.ramp(g, 0, 1130, 0, 1980, [[0, '#8fc46a'], [.25, '#3f8f56'], [1, '#123428']]); g.beginPath(); g.moveTo(-100, 1980); for (let x = -100; x <= 1180; x += 14) g.lineTo(x, 1160 + k.hill(x, 6, 12)); g.lineTo(1180, 1980); g.fill(); soft(g, 18, (g) => { g.globalCompositeOperation = 'lighter'; oval(g, 'rgba(255,230,130,.42)', 540, 1250, 330, 70); }); for (let i = 0; i < 2600; i++) { const y = 1170 + r() ** 1.5 * 760, z = .5 + (y - 1170) / 420, x = r() * 1280 - 100; line(g, r() < .5 ? `rgba(200,240,130,${.15 + r() * .35})` : `rgba(16,52,40,${.2 + r() * .4})`, 1.6 * z, x, y, x + (r() - .5) * 9 * z, y - (10 + r() * 16) * z); }
      for (let i = 0; i < 40; i++) { const y = 1230 + r() * 420, z = .6 + (y - 1230) / 400, x = r() < .5 ? r() * 360 - 40 : 740 + r() * 380; for (let j = 0; j < 5; j++) oval(g, ['#ffd86a', '#fff3dc', '#f0946a'][i % 3], x + Math.cos(j * 1.257) * 6 * z, y + Math.sin(j * 1.257) * 4 * z, 4.4 * z, 3.4 * z); oval(g, '#c8701f', x, y, 3 * z, 2.4 * z); }
    });
    s.him = person(k, him, 1.36, { body: '#1c2a2a', dim: '#5a6a44', edge: '#fff0b4', to: [6, -5] });
    s.near = k.canvas(760, 900, (g) => { for (const [a, l, c] of [[-1.42, 500, '#14382e'], [.12, 470, '#12332a'], [-.30, 600, '#1a4636'], [-1.06, 600, '#1d4c3a'], [-.68, 660, '#225a42']]) { soft(g, 10, (g) => leaf(g, 24, 700, a + .03, l, 'rgba(6,20,18,.6)', 'rgba(6,20,18,0)')); leaf(g, 20, 690, a, l, '#b9d87a', '#b9d87a'); leaf(g, 20, 692, a + .006, l * .988, c, 'rgba(170,214,130,.42)'); } }, 1.25);
    s.top = lit(k, 900, 560, (g) => { for (const a of [.15, .5, .85, 1.2]) frond(g, 0, 0, a, 760, 120, '#ffffff', .5); }, { body: '#0f2e28', dim: '#2c6b52', edge: '#d8e88a', to: [5, 3], size: 1 });
    return s;
  },
  draw(c, s) {
    const { k, t, u, cue } = c, g = c.L('g'), type = c.L('type'), near = c.L('near'); c.cam.z = 1 + .07 * k.ease(u, -.4, 2.8); c.cam.cy = 1000; const air = .02 * Math.sin(t * 1.3);
    c.view(g, .5, (g) => put(g, s.house)); c.view(g, .75, (g) => { g.save(); g.translate(540, 1180); g.transform(1, 0, air * .5, 1, 0, 0); g.translate(-540, -1180); put(g, s.mid); g.restore(); }); c.view(g, 1, (g) => { put(g, s.ground); soft2(k, g, 5, (g) => poly(g, 'rgba(12,44,36,.5)', 514, 1262, 566, 1262, 430, 1400, 330, 1400)); stand(g, s.him, 540, 1264 + 1.5 * Math.sin(t * 2)); });
    for (let i = 0; i < 5; i++) { const x = [150, 270, 390, 730, 880][i] + 45 * Math.sin(t * .9 + i * 2), y = 860 + 70 * Math.sin(t * 1.4 + i * 1.7) + i * 28, f = Math.abs(Math.sin(t * 13 + i)) * 13 + 3; for (const m of [-1, 1]) { g.fillStyle = i % 2 ? '#fff3dc' : '#ffb938'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + m * f, y - 14); g.lineTo(x + m * f * .9, y + 8); g.fill(); } }
    const o = { edge: '#0f2e28', edgeWidth: 9 }; c.ink(type, 'OR A BETTER', 510, 310, { ...o, size: 92, color: '#fffaf0', opacity: lamp(t, cue.better - .5) }); c.ink(type, 'ECOSYSTEM?', 510, 444, { ...o, size: k.fill('ECOSYSTEM?', 800), color: '#ffcf5c', opacity: lamp(t, cue.better - .06) });
    c.view(near, 1.7, (g) => { g.filter = k.blur(4); for (const m of [0, 1]) { g.save(); if (m) { g.translate(1080, 0); g.scale(-1, 1); } g.save(); g.translate(-70, 1960); g.rotate(air); g.drawImage(s.near, 0, -690 * .86, 760 * .86, 900 * .86); g.restore(); g.save(); g.translate(-90, -70); g.rotate(-air * 1.4 - .06); g.scale(.62, .62); g.drawImage(s.top, 0, 0, 900, 560); g.restore(); g.restore(); } });
    return { layers: [c.P('sky', SUNNY, {}, .5), 'g', c.P('air', MOIST, {}, .5), 'near', 'type'], vignette: .34, glow: .2 };
  },
};

/* ============ 22. The diner again, by daylight. The sign asks for a verdict, and the detective has sat down next to the BLT ============ */
const DAWN = `vec4 pixel(vec2 p){ float q=clamp(p.y/1150.,0.,1.); vec3 c=mix(vec3(.46,.34,.60),vec3(.92,.56,.56),smoothstep(0.,.5,q)); c=mix(c,vec3(1.,.82,.56),smoothstep(.28,.9,q)); float w=fb(vec2(p.x*.0022+t*.012,p.y*.0080)); c=mix(c,mix(vec3(.72,.46,.60),vec3(1.,.86,.70),q),smoothstep(.46,.70,w)*.7); vec2 d=p-vec2(1010.,560.); c+=vec3(1.,.72,.40)*exp(-length(d)/300.)*.55; return vec4(c,1.); }`;
const DAYLIGHT = `${FLAKES}
vec4 pixel(vec2 p){ vec2 d=p-vec2(1010.,560.); float far=length(d), a=atan(d.y,d.x), ray=smoothstep(.42,.9,n(vec2(a*11.,t*.10))*.6+n(vec2(a*27.,-t*.07))*.4); vec3 c=vec3(1.,.60,.36)*(ray*exp(-far/620.)*.30+exp(-far/420.)*.20); float low=smoothstep(1120.,1920.,p.y); c+=vec3(.95,.50,.42)*.10*low+vec3(.70,.36,.40)*.07; float s=snowing(p)*.5; return vec4(c+vec3(1.,.90,.84)*s*.7,s*.5); }`;
/* The street again: first light on the snow, and in the light of the counter only one shadow is left. */
const snowfield = (k, man) => k.canvas(1160, 1920, (g) => {
  const r = k.rng(12), Y = 1150, EYE = 520, WIDE = 2.15, FAR = 1640; g.translate(40, 0); g.fillStyle = k.ramp(g, 0, Y - 6, 0, 1920, [[0, '#d9a6b4'], [.10, '#a67a9c'], [.4, '#5f4880'], [1, '#2a1c44']]); g.beginPath(); g.moveTo(-60, 1920); g.lineTo(-60, Y - 4); for (let x = -60; x <= 1140; x += 10) g.lineTo(x, Y - 4 + Math.sin(x * .03) * 3 + (x > 1000 ? (1000 - x) * .25 : 0)); g.lineTo(1140, 1920); g.fill();
  for (let i = 0; i < 46; i++) { const y = Y + 30 + r() ** 1.4 * 740, f = (y - Y) / 770, x = r() * 1160 - 40, w = 60 + f * 360; g.fillStyle = r() < .55 ? `rgba(255,206,196,${.06 + r() * .12})` : `rgba(30,16,50,${.07 + r() * .10})`; g.beginPath(); g.moveTo(x - w, y); g.bezierCurveTo(x - w * .4, y - 10 - 26 * f, x + w * .3, y - 8 - 20 * f, x + w, y + 8); g.bezierCurveTo(x + w * .3, y + 10 + 8 * f, x - w * .4, y + 12 + 8 * f, x - w, y); g.fill(); }
  const spill = k.canvas(1160, 1920, (c) => { c.translate(40, 0); for (const [a, b, q] of [[-40, 18, .5], [32, 303, .6], [318, 588, .66], [604, 750, .78], [790, 902, .85]]) { c.fillStyle = k.ramp(c, 0, Y, 0, FAR, [[0, k.alpha('#ffd98a', q)], [.35, k.alpha('#ffb04a', q * .5)], [1, k.alpha('#e08a50', 0)]]); c.beginPath(); c.moveTo(a, Y - 4); c.lineTo(b, Y - 4); c.lineTo(EYE + (b - EYE) * WIDE, FAR); c.lineTo(EYE + (a - EYE) * WIDE, FAR); c.fill(); } c.globalCompositeOperation = 'destination-out'; c.globalAlpha = .85; c.save(); c.translate(500, Y + 60); c.transform(1, 0, .05, -1.35, 0, 0); c.fillStyle = c.strokeStyle = '#000'; man(c); c.restore(); });
  soft(g, 3, (g) => g.drawImage(spill, -40, 0, 1160, 1920)); const way = (q) => { const f = q ** 1.55; return [846 - 700 * Math.sin(Math.min(1, q * 1.02) * 1.45) * (.35 + .65 * q), Y + 34 + 690 * f, .20 + 1.02 * f]; };
  for (let i = 0; i < 13; i++) { const q = i / 12.4, [x, y, z] = way(q), [x1, y1] = way(q + .02), turn = Math.atan2((y1 - y) * 1.9, x1 - x) + Math.PI / 2, m = i % 2 ? 1 : -1, X = x + m * 30 * z, flat = .46 + .12 * q; g.fillStyle = 'rgba(255,232,200,.9)'; foot(g, X + 1.5 * z, y + 7 * z, 1.02 * z, turn, m < 0, flat); g.fillStyle = '#2a1638'; foot(g, X, y, z, turn, m < 0, flat); g.fillStyle = 'rgba(150,96,140,.75)'; foot(g, X - z, y + 4.5 * z, .82 * z, turn, m < 0, flat); }
  k.stipple(g, r, 150000, (x, y) => (y < 1560 ? [.30, '#fff0dc', .22] : [.34, '#1c1030', .3])); k.stipple(g, r, 100000, (x, y) => [.10 + (y - Y) / 1900, '#2c1a40', .35]);
}, 1.25);
export const morning = {
  prepare(k) {
    const s = diner.prepare(k); s.street = snowfield(k, (g) => { g.scale(1.3, 1.3); seat(true)(g); }); s.him2 = lit(k, 300, 420, (g) => { g.translate(150, 290); g.scale(1.16, 1.16); seat(true)(g); g.fillRect(-5, 30, 10, 90); g.beginPath(); g.ellipse(0, 96, 34, 8, 0, 0, 7); g.lineWidth = 6; g.stroke(); limb(g, 22, 70, -20, 104, 6, 92, -34); }, { body: '#1a0c1c', dim: '#5a2417', edge: '#ffc767', to: [0, -4], soft: 2.4, size: 2 }); return s; },
  draw(c, s) {
    const { k, t, u, cue } = c, drift = -4 + u * 5, g = c.L('g'), inside = c.L('inside'), near = c.L('near'), type = c.L('type'); street(c, s, g, near, { drift, man: false });
    inside.save(); inside.beginPath(); inside.rect(316 - drift, 652, 268, 416); inside.clip(); inside.drawImage(s.him2, 520 - 150 - drift, 968 - 290 + 2 * Math.sin(t * 1.5), 300, 420); inside.restore();
    const on = .93 + .07 * Math.sin(t * 9) * Math.sin(t * 2.3); c.sign(type, 'VERDICT?', 506, 440, { size: k.fill('VERDICT?', 862), halo: 34, opacity: on, edgeWidth: 7 });
    c.text(type, 'TELL ME', 506, 556, { size: 72, color: BONE, opacity: lamp(t, cue.tell - .08) }); c.text(type, 'IN THE COMMENTS', 506, 618, { size: 56, color: GOLD, opacity: lamp(t, cue.tell + .18), track: .02 });
    return { layers: [c.P('sky', DAWN, {}, .5), 'g', 'inside', c.P('day', DAYLIGHT), 'type', 'near'], vignette: .34, glow: .34 };
  },
};
