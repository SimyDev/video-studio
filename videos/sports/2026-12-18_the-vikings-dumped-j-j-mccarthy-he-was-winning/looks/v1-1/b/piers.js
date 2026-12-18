/* The Hudson in the fog. Every touchdown is a ball that landed safely on a pile of the old pier. Every interception is a gull that has
   just picked one off. The sheds carry the numbers, as the piers do here. */
import { BLUE, CREAM, NAVY, RED, TEAL, YELLOW, ball, gull, oval, path, plane, print, round, sheet, walker } from './pen.js';
const WATER = 968;

/* A pier shed on its piles, 460 wide, the waterline on 0. */
const shed = (k, color, deep, trim) => (p) => {
  const r = k.rng(color.length + deep.charCodeAt(2)); for (let x = -214; x <= 214; x += 47) p.fill(round(x - 9, -46, 18, 62, 2), '#4a4560', 4, [x - 9, 0, x + 9, 0, .8, .2]); p.fill(round(-236, -62, 472, 24, 3), '#7a6a78', 5, [0, -62, 0, -38, 0, .7]);
  p.fill('M-222 -62L-222 -398L-150 -398L-150 -440L-84 -440L0 -506L84 -440L150 -440L150 -398L222 -398L222 -62Z', color, 6, [-222, 0, 222, 0, .75, .05]); for (let x = -204; x < 222; x += 18) p.line(`M${x} -396L${x} -66`, 1.8, deep);
  p.fill('M-236 -398L-236 -416L-164 -416L-164 -458L-88 -458L0 -528L88 -458L164 -458L164 -416L236 -416L236 -398L150 -398L150 -440L84 -440L0 -506L-84 -440L-150 -440L-150 -398Z', trim, 5); p.line('M0 -528L0 -600', 5); p.fill('M2 -598C26 -608 40 -588 66 -598L66 -566C40 -556 26 -576 2 -566Z', trim, 4);
  p.fill(round(-178, -392, 356, 206, 8), CREAM, 5.5, [-178, 0, 178, 0, .35, 0]); for (const x of [-196, 196]) { p.fill(round(x - 12, -360, 24, 60, 12), '#33518c', 4); p.fill(round(x - 12, -276, 24, 60, 12), '#33518c', 4); }
  for (const x of [-132, 0, 132]) { p.fill(`M${x - 52} -62L${x - 52} -124C${x - 50} -176 ${x + 50} -176 ${x + 52} -124L${x + 52} -62Z`, '#22345e', 5, [0, -170, 0, -62, .2, .8]); p.line(`M${x} -162L${x} -62M${x - 52} -112L${x + 52} -112`, 3, '#4a62a0'); } if (r() > 2) p.line('M0 0L1 1', 1);
};
/* One old pile, its top on 0, 0. */
const pile = (p, high, seed) => {
  for (const [x, y, w] of [[-3, 22, 50], [4, 38, 42], [-5, 53, 34], [3, 67, 24]]) p.tint(round(x - w / 2, high + y, w, 7, 4), 'rgba(74,52,66,.62)'); p.fill(oval(0, high + 4, 54, 13), '#e4f2ea', 3.4, null, '#3f7f90'); p.line(`M-74 ${high + 10}Q-40 ${high + 26} 4 ${high + 25}`, 3, '#eaf6ee');
  p.fill(`M-30 0L-28 ${high}Q0 ${high + 14} 28 ${high}L30 0Z`, '#a67c66', 6, [-30, 0, 30, 0, .9, .05]); p.tint(`M-27 ${high - 34}Q0 ${high - 22} 27 ${high - 34}L26 ${high - 1}Q0 ${high + 11} -26 ${high - 1}Z`, '#4f6b5c'); for (const [x, a, b] of [[-14, 64, 120], [2, 70, 140], [14, 60, 104]]) p.line(`M${x} ${a}L${x - 2 + seed % 3} ${b}`, 3); p.fill(oval(0, 0, 30, 10), '#e3bd98', 6); p.line(oval(1, 0, 15, 4.6), 2.4, '#8a6a5c');
  for (const y of [34, 46]) { p.line(`M-30 ${y}C-10 ${y + 12} 12 ${y + 12} 30 ${y}`, 9); p.line(`M-29 ${y}C-10 ${y + 12} 12 ${y + 12} 29 ${y}`, 5, '#f0dcae'); } };

export function prepare(k) {
  const s = { td: k.stat('min_pass_td'), int: k.stat('min_int') }, r = k.rng(19);
  s.shore = sheet(k, 1240, 420, (p) => { for (let x = 0; x < 1240;) { const w = 26 + r() * 52, h = 50 + r() * 130 * (.5 + .5 * Math.sin(x * .009 + 1)); p.fill(round(x, 400 - h, w, h + 20, 0), '#a9c3cb', 1.6, null, '#8aa9b6'); if (r() < .25) p.line(`M${x + w / 2} ${400 - h}L${x + w / 2} ${370 - h}`, 1.8, '#8aa9b6'); x += w + 2; } });
  s.sheds = [shed(k, '#3f8fb0', '#2a6a88', CREAM), shed(k, '#d2573f', '#9c3628', CREAM)].map((paint) => sheet(k, 560, 720, paint, { ox: 280, oy: 660, size: 1.4 }));
  s.tug = sheet(k, 340, 240, (p) => { p.fill('M-130 -10L-146 -58L-60 -50L90 -50L134 -70L116 -8C60 6 -80 6 -130 -10Z', RED, 5, [0, -60, 0, 0, 0, .8]); p.fill(round(-40, -104, 110, 54, 4), CREAM, 5, [-40, 0, 70, 0, .6, 0]); p.fill(round(-6, -146, 62, 42, 4), CREAM, 5, [-6, 0, 56, 0, .6, 0]); for (const x of [2, 28]) p.fill(round(x, -138, 20, 20, 3), '#33518c', 4); for (const x of [-22, 10, 42]) p.fill(oval(x, -78, 9), '#33518c', 4); p.fill(round(-38, -164, 26, 60, 3), NAVY, 5); p.fill(round(-38, -150, 26, 14, 0), YELLOW, 4); for (const x of [-90, -50, 60]) p.line(oval(x, -36, 13), 6); }, { ox: 170, oy: 200 });
  s.pile = [0, 1, 2].map((i) => sheet(k, 180, 320, (p) => pile(p, 172, i), { ox: 90, oy: 40, size: 1.4 }));
  s.gull = [0, .3, .62, 1].map((f) => sheet(k, 480, 440, (p) => gull(p, f), { ox: 220, oy: 230, size: 1.8 }));
  /* the waves: small strokes, larger towards us */
  s.waves = sheet(k, 1200, 960, (p) => { for (let i = 0; i < 74; i++) { const q = r() ** .8, y = 26 + q * 900, z = .25 + q * 1.25, x = r() * 1200, c = r() < .6 ? '#e6f4ec' : '#1d5468'; p.line(`M${x} ${y}q${16 * z} ${-9 * z} ${32 * z} 0${r() < .5 ? `q${16 * z} ${-9 * z} ${32 * z} 0` : ''}`, 1.4 + 2.2 * z, c); } });
  s.him = sheet(k, 440, 520, (p) => walker(p, 'ask', 5.4), { ox: 220, oy: 480, size: 1.6 });
  /* the end of the dock he stands on */
  s.dock = sheet(k, 760, 620, (p) => { const X = 118; for (const x of [X + 40, X + 250, X + 470]) p.fill(round(x - 34, 110, 68, 520, 4), '#5d4a56', 7, [x - 34, 0, x + 34, 0, 1, .5]); p.fill(path(X + 50, 0, 760, 0, 760, 110, X - 22, 110), '#c79c78', 7, [X, 0, 500, 0, .45, 0]); for (let i = 1; i < 9; i++) p.line(`M${X + 50 + i * 78} 2L${X - 22 + i * 92} 108`, 4); for (let i = 0; i < 26; i++) { const x = X + 40 + r() * 560, y = 10 + r() * 90; p.line(`M${x} ${y}l${14 + r() * 34} 1`, 2, '#8a6250'); } p.fill(path(X - 22, 110, 760, 110, 760, 172, X - 22, 172), '#7a5a54', 7, [0, 110, 0, 172, .4, .95]); for (let i = 1; i < 9; i++) p.fill(oval(X - 22 + i * 92, 140, 6), '#d9c9b4', 3); p.line(`M${X + 20} 172C${X + 60} 260 ${X + 160} 270 ${X + 250} 182`, 10, '#e8cf9c'); }, { size: 1.25 });
  s.front = sheet(k, 330, 1000, (p) => { p.fill('M-40 60L-30 1000L150 1000L146 60Z', '#3a3450', 9, [-40, 0, 150, 0, 1, .55]); p.fill(oval(53, 60, 94, 28), '#6f5c78', 9, [-40, 0, 146, 0, .9, .2]); p.line(oval(56, 60, 52, 14), 4); for (const x of [0, 44, 96]) p.line(`M${x} 120L${x + 4} ${420 + x * 3}`, 5); for (const y of [250, 282, 314]) p.line(`M-38 ${y}C20 ${y + 34} 90 ${y + 34} 148 ${y}`, 22); for (const y of [250, 282, 314]) p.line(`M-38 ${y}C20 ${y + 34} 90 ${y + 34} 148 ${y}`, 13, '#b89a78'); }, { ox: 60, oy: 0 });
  /* where the balls landed: two rows of piles that run to the shed. And where the gulls are */
  const n = s.td.value; s.row = Array.from({ length: n }, (_, i) => { const side = i % 2, q = (i / (n - 1)) ** .8, z = k.mix(.32, 1.02, q ** 1.5); return { x: side ? k.mix(338, 526, q) : k.mix(270, 168, q), y: k.mix(996, 1214, q ** 1.3) - (side ? 8 : 0) + (r() - .5) * 8, z, art: i % 3 }; });
  const sky = [[800, 1000, 1.04, 1], [838, 262, .98, 0], [536, 236, .74, 2], [286, 300, .84, 1], [98, 214, .58, 0], [676, 392, .50, 3], [474, 396, .46, 0], [150, 428, .44, 2], [968, 452, .50, 1], [390, 148, .44, 3], [694, 138, .46, 1], [958, 112, .40, 2], [60, 330, .4, 1], [300, 130, .36, 2]]; s.flock = Array.from({ length: s.int.value }, (_, i) => sky[i % sky.length].map((v, j) => (j < 2 ? v + (i >= sky.length ? 60 : 0) : v)));
  return s;
}

const SKY = `vec4 pixel(vec2 p){ float q=clamp(p.y/968.,0.,1.); vec3 c=mix(vec3(.60,.78,.80),vec3(.90,.93,.84),smoothstep(0.,1.,q)); float far=length(p-vec2(250.,330.)); for(int i=0;i<3;i++) c=mix(c,vec3(1.,.95,.74),smoothstep(3.,-3.,far-(150.+float(i)*70.))*.28); c=mix(c,vec3(1.,.975,.86),smoothstep(2.,-2.,far-104.)); float w=fb(vec2(p.x*.0034-t*.014,p.y*.013)); c=mix(c,vec3(.97,.98,.93),smoothstep(.53,.545,w)*.55); return vec4(c*(.96+.07*fb(p*.01)),1.); }`;
/* The river: what stands behind it, upside down and in bands, with lines of light. */
const RIVER = `vec4 pixel(vec2 p){ float d=p.y-${WATER}.; if(d<0.) return vec4(0.); float y=log(1.+d*.022)*13., z=1.+d*.0034, x=(p.x-540.)/z; float w=(n(vec2(x*.016,y*1.25-t*.9))-.5)*(14.+d*.11)+sin(y*3.1+t*1.7)*(1.5+d*.012); vec2 q=vec2(p.x+w,${WATER}.-d*1.12); vec4 m=over4(at(far,q),at(farl,q)); vec3 c=mix(vec3(.66,.83,.80),vec3(.17,.46,.55),smoothstep(0.,560.,d)); c=mix(c,m.rgb/max(m.a,.01)*vec3(.74,.86,.90),m.a*.62*smoothstep(430.,60.,d));
  float glare=exp(-pow((p.x-262.+w)/(80.+d*.16),2.)); float f=n(vec2(x*.0105+t*.06,y*1.15-t*.25)); float light=smoothstep(.0,.02,f-(.70-glare*.22)); c=mix(c,vec3(.97,.97,.88),light*(.40+.45*glare)*smoothstep(900.,120.,d)); float deep=n(vec2(x*.0080-t*.05+30.,y*.95-t*.2)); c=mix(c,c*vec3(.66,.80,.90),smoothstep(0.,.02,deep-.60)*.75*smoothstep(10.,200.,d)); return vec4(c*(.96+.07*fb(p*.01)),1.); }`.replace('vec4 pixel', 'vec4 over4(vec4 a, vec4 b){ return a*(1.-b.a)+b; }\nvec4 pixel');
const FOG = `vec4 pixel(vec2 p){ float band=exp(-pow((p.y-${WATER - 18}.)/115.,2.)), w=fb(vec2(p.x*.0042-t*.03,p.y*.012+t*.01)); float a=smoothstep(.34,.36,w+band*.18-.10)*band*.50+smoothstep(.47,.485,w)*band*.42; a+=.10*smoothstep(1100.,400.,p.y); a=min(a,.94); return vec4(vec3(.93,.96,.90)*a,a); }`;

export function draw(k, t, s, t0) {
  const u = t - t0, far = plane(k, 'b2far'), mid = plane(k, 'b2mid'), near = plane(k, 'b2near'), type = k.layer('b2type'), write = { font: 'number', align: 'center' };
  far.lay(s.shore, -60 - u * 3, WATER - 404); far.lay(s.tug, 452 - u * 5, WATER - 148, .5);
  const sheds = [[262, 1], [770, 1]]; sheds.forEach(([x, z], i) => far.lay(s.sheds[i], x - 280 * z, WATER - 660 * z, z));
  k.text(type, s.td.show(), 262, WATER - 238, { ...write, size: 176, color: BLUE }); k.text(type, 'TOUCHDOWNS', 262, WATER - 198, { ...write, size: 38, color: NAVY, fit: 316 });
  k.text(type, s.int.show(), 770, WATER - 238, { ...write, size: 176, color: RED }); k.text(type, 'INTERCEPTIONS', 770, WATER - 198, { ...write, size: 38, color: NAVY, fit: 326 });

  /* the piles, each with a ball that stayed where it should */
  mid.lay(s.waves, -60 + 8 * Math.sin(t * .6), WATER);
  for (const c of s.row) { const z = c.z * .98; mid.lay(s.pile[c.art], c.x - 90 * z, c.y - 40 * z, z); ball(mid, c.x, c.y - 24 * z, 41 * z, -.22 + (c.art - 1) * .2, Math.max(2, 4.6 * z)); }
  const birds = (to, list) => list.forEach(([x, y, z, f], i) => { const beat = (f + Math.floor(t * 5 + i * 1.7)) % 4, pose = t > 0 ? [0, 1, 2, 3, 2, 1][(Math.floor(t * 6) + f * 2 + i) % 6] : beat; to.lay(s.gull[pose], x - u * 7 * z - 220 * z + 14, y - 230 * z + 5 * Math.sin(t * 2 + i), z); });
  const close = s.flock.filter((g) => g[2] > 1), rest = s.flock.filter((g) => g[2] <= 1); birds(mid, rest);

  near.lay(s.dock, 508, 1370); const hx = 800; near.S.save(); near.tone(oval(hx + 60, 1444, 110, 14), 0, 0, 1, 0, .8, .8); near.S.restore(); near.lay(s.him, hx - 220 * .86, 1440 - 480 * .86, .86); k.text(type, 'JJ', hx, 1440 - 236 * .86, { ...write, size: 56, color: CREAM }); birds(near, close);
  near.lay(s.front, -96 - u * 4, 1330);
  return [k.pass(SKY, {}, { to: 'b2sky' }), k.pass(RIVER, { far: far.F, farl: far.L }, { to: 'b2river' }), far.print(), k.pass(FOG, {}, { to: 'b2fog', size: .5 }), mid.print(), near.print(), 'b2type'];
}
