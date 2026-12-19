/* The show ring: a stage with gold curtains, one spotlight, and the star of the show on the podium. In the dark in front of it sits
   everybody who was picked before him: one dog for every pick, with the collar of the team that took them. */
import { C, box, fiber, lay, oval, poly, sheet, words } from './paper.js';
import { head, sitting } from './dog.js';
const X = 540, STAGE = 1010, ROWS = [26, 24, 21, 18, 16, 14, 11, 8, 5], FUR = ['#8a5638', '#6c6f8e', '#a87f5c', '#54506c', '#7a4a52', '#9a9298', '#5e4436'];

export function prepare(k) {
  const s = { pick: k.stat('shedeur_draft_pick') };

  /* the back of the stage: a burst of paper rays, and three arches in front of each other */
  s.burst = sheet(k, 1240, 1300, (p, g) => {
    p.cut(box(-80, 0, 1240, 1300, 0), '#22386c', { lift: 0 }); const cy = 760, n = 34;
    for (let i = 0; i < n; i += 2) { const a = (i / n) * Math.PI * 2 + .05, b = ((i + 1) / n) * Math.PI * 2 + .05, R = 1300; p.cut(poly(X, cy, X + Math.cos(a) * R, cy + Math.sin(a) * R, X + Math.cos(b) * R, cy + Math.sin(b) * R), '#2d4a88', { lift: 4, a: .35 }); }
    g.fillStyle = (() => { const q = g.createRadialGradient(X, cy, 60, X, cy, 720); q.addColorStop(0, 'rgba(255,186,74,.78)'); q.addColorStop(.30, 'rgba(250,150,56,.50)'); q.addColorStop(.58, 'rgba(240,110,50,.10)'); q.addColorStop(1, 'rgba(8,10,34,.62)'); return q; })(); g.fillRect(-80, 0, 1240, 1300);
  }, { ox: 80, seed: 11 });
  const arch = (w, top, color, lift, seed) => sheet(k, 1240, 1300, (p) => {
    const hole = `M${X - w} 1300L${X - w} ${top + w * .72}C${X - w} ${top + w * .18} ${X - w * .5} ${top} ${X} ${top}C${X + w * .5} ${top} ${X + w} ${top + w * .18} ${X + w} ${top + w * .72}L${X + w} 1300Z`;
    p.cut(`M-80 -20L1160 -20L1160 1300L-80 1300Z${hole}`, color, { lift, rule: 'evenodd', a: .62, edge: .24, shade: [X - w - 200, 0, X + w + 200, 0, 'rgba(255,220,170,.16)', 'rgba(8,8,30,.0)', 'rgba(8,8,30,.45)'] });  }, { ox: 80, seed });
  s.arches = [arch(350, 500, '#27407c', 18, 12), arch(425, 330, '#1d3064', 22, 13), arch(505, 130, '#16234c', 24, 14)];

  /* the boards of the stage, and its lip with footlights */
  s.stage = sheet(k, 1240, 330, (p) => {
    p.cut(poly(-80, 250, -80, 60, 130, 0, 950, 0, 1160, 60, 1160, 250), '#b9713a', { lift: 12, shade: [X - 560, 0, X + 560, 0, 'rgba(60,20,20,.55)', 'rgba(255,214,140,.25)', 'rgba(30,8,24,.7)'] });
    for (let i = -14; i <= 14; i++) p.line(`M${X + i * 34} 2L${X + i * 62} 190`, 2.4, 'rgba(60,22,14,.45)');
    p.cut(box(-80, 168, 1240, 62, 0), '#7d2d1c', { lift: 12, shade: [0, 168, 0, 230, 'rgba(255,180,90,.35)', 'rgba(30,6,20,.35)'] }); p.cut(box(-80, 166, 1240, 12, 0), C.gold, { lift: 3 });
    for (let x = -30; x < 1120; x += 82) p.cut(`M${x - 25} 182C${x - 27} 146 ${x + 27} 146 ${x + 25} 182Z`, C.gold, { lift: 6, shade: [x - 24, 150, x + 24, 182, 'rgba(255,246,200,.8)', 'rgba(150,70,10,.5)'] });
  }, { ox: 80, seed: 15 });

  /* the podium, round, with a rosette on each side */
  s.podium = sheet(k, 760, 300, (p) => {
    const drum = (w, y, h, color, top) => { p.cut(`M${-w} ${y}L${-w} ${y + h}C${-w * .6} ${y + h + 34} ${w * .6} ${y + h + 34} ${w} ${y + h}L${w} ${y}Z`, color, { lift: 14, shade: [-w, 0, w, 0, 'rgba(255,240,200,.35)', 'rgba(255,255,255,.12)', 'rgba(40,10,30,.55)'] }); p.cut(oval(0, y, w, w * .11), top, { lift: 4, shade: [-w, 0, w, 0, 'rgba(255,250,225,.6)', 'rgba(80,30,30,.25)'] }); };
    drum(330, 152, 62, C.orange, '#ff9a5c'); for (let i = -6; i <= 6; i++) { const x = Math.sin(i * .235) * 322; p.tint(poly(x - 9, 186 + Math.cos(i * .235) * 20, x, 172 + Math.cos(i * .235) * 20, x + 9, 186 + Math.cos(i * .235) * 20, x, 200 + Math.cos(i * .235) * 20), 'rgba(255,241,216,.9)'); }
    drum(258, 30, 118, '#fff1d8', '#fffaf0');
  }, { ox: 380, oy: 20, seed: 16 });
  s.dog = sheet(k, 420, 580, (p) => sitting(p), { ox: 200, oy: 560, size: 1.6, seed: 17 });

  /* gold curtains, in folds, held back with a rope */
  const curtain = (mirror) => sheet(k, 470, 1330, (p) => {
    const right = (y) => (y < 820 ? k.mix(420, 118, k.ease(y, -100, 840) ** 1.25) : k.mix(118, 218, k.ease(y, 820, 1330))), n = 9;
    for (let i = n - 1; i >= 0; i--) { const at = (q, y) => -60 + (right(y) + 60) * q + Math.sin(y * .006 + i * 2.1) * 7 * q; let d = ''; const a = i / n, b = (i + 1.35) / n; for (let y = -20; y <= 1330; y += 30) d += `${d ? 'L' : 'M'}${at(b, y)} ${y}`; for (let y = 1330; y >= -20; y -= 30) d += `L${at(a, y) - 6} ${y}`;
      p.cut(d + 'Z', ['#d98f24', '#f0ab35', '#c97a1c'][i % 3], { lift: 8, a: .5, shade: [at(a, 500), 0, at(b, 500), 0, 'rgba(255,240,180,.55)', 'rgba(255,200,90,.05)', 'rgba(90,24,20,.62)'] }); }
    p.cut('M-60 792C10 836 80 836 136 800L140 838C84 876 4 872 -60 832Z', C.orange, { lift: 9, shade: [0, 800, 0, 870, 'rgba(255,220,150,.45)', 'rgba(110,10,20,.4)'] });
    p.cut(oval(126, 826, 21), C.orange, { lift: 6 }); p.cut('M110 844L104 944C118 954 136 954 150 944L142 844Z', C.gold, { lift: 7 }); for (let x = 112; x < 146; x += 8) p.line(`M${x} 866L${x + (x - 127) * .22} 944`, 2, 'rgba(120,50,10,.55)'); p.cut(box(106, 846, 40, 16, 6), '#fff1d8', { lift: 3 });
  }, { ox: 0, seed: mirror ? 19 : 18 });
  s.left = curtain(false); s.right = curtain(true);

  /* the valance along the top */
  s.valance = sheet(k, 1240, 250, (p) => {
    p.cut(box(-80, -20, 1240, 70, 0), '#b96a18', { lift: 10 });
    for (let i = 0; i < 6; i++) { const x = -50 + i * 200; for (let j = 3; j >= 0; j--) { const h = 62 + j * 30; p.cut(`M${x} 18C${x + 34} ${18 + h * 1.28} ${x + 146} ${18 + h * 1.28} ${x + 180} 18Z`, ['#f7be4e', '#e8a02e', '#d48a22', '#bd7019'][j], { lift: 6, shade: [x, 0, x + 180, 0, 'rgba(255,244,190,.4)', 'rgba(120,40,10,.28)'] }); } }
    for (let i = 0; i < 7; i++) { const x = -60 + i * 200; p.cut(`M${x - 16} 10L${x - 22} 150C${x - 8} 164 ${x + 8} 164 ${x + 22} 150L${x + 16} 10Z`, C.orange, { lift: 8, shade: [x - 20, 0, x + 20, 0, 'rgba(255,214,140,.5)', 'rgba(120,10,20,.4)'] }); p.cut(oval(x, 12, 24, 22), C.gold, { lift: 5 }); }
  }, { ox: 80, seed: 20 });

  /* the ribbon for the question */
  s.ribbon = sheet(k, 860, 190, (p) => {
    for (const m of [false, true]) p.at(0, 0, 1, () => p.cut('M-312 -12L-414 4L-380 46L-408 96L-300 76Z', '#b83f16', { lift: 8 }), 0, m);
    p.cut('M-356 -46C-160 -20 160 -20 356 -46L350 54C160 80 -160 80 -350 54Z', C.orange, { lift: 12, shade: [-356, 0, 356, 0, 'rgba(255,214,140,.4)', 'rgba(255,180,90,0)', 'rgba(120,10,20,.35)'] });
    p.line('M-340 -30C-150 -5 150 -5 340 -30M-336 40C-150 64 150 64 336 40', 3, 'rgba(255,241,216,.6)');
  }, { ox: 430, oy: 70, seed: 21 });

  /* everybody who was picked before him */
  const n = s.pick.value - 1, sum = ROWS.reduce((a, b) => a + b), rows = ROWS.map((w) => Math.floor(w * n / sum)); for (let i = 0; rows.reduce((a, b) => a + b) < n; i++) rows[i % rows.length]++;
  const teams = ['#c8352b', '#2f7fc1', '#f2c230', '#3f9a5c', '#e8e2d6', '#7a4fb0', '#1fa3a3', '#e06a9a'], r = k.rng(31), drawn = []; let y = 1216;
  rows.forEach((c, i) => { const gap = 1080 / c, z = gap / 100 * (i > 6 ? 1.0 : 1.1), q = i / (rows.length - 1); drawn.push({ c, gap, z, y, q, i }); y += gap * k.mix(.78, .60, q) + 4; });
  const group = (from, to, seed) => sheet(k, 1240, 900, (p) => { for (const { c, gap, z, y: yy, q, i } of drawn.slice(from, to)) for (let j = 0; j < c; j++) {
    const x = (j + .5 + (i % 2 ? .12 : -.12)) * gap + (r() - .5) * gap * .12, any = (j * 5 + i * 3 + (r() * 2 | 0)) % 6, kind = i === rows.length - 1 ? [0, 1, 2, 3, 1][j % 5] : i === rows.length - 2 ? [1, 4, 2, 0, 1, 5, 3, 2][j % 8] : any, fur = FUR[(j * 3 + i * 5 + (r() * 2 | 0)) % FUR.length], dusk = k.mix(.46, .84, q), coat = k.blend(fur, '#1a1433', dusk), ear = k.blend(k.blend(fur, r() < .5 ? '#2a1a24' : '#b98a6a', .34), '#1a1433', dusk);
    p.at(x, yy - 1130 + (r() - .5) * gap * .16 + gap * .42, z, () => head(p, kind, coat, ear, k.blend(teams[r() * teams.length | 0], '#1a1433', .05 + q * .25), k.blend('#ffd08a', '#f09a5c', q)), (r() - .5) * .18); } }, { ox: 80, size: 1.2, seed });
  s.crowd = [group(0, 5, 41), group(5, 7, 42), group(7, 9, 43)];
  return s;
}

const LIGHT = `
vec4 pixel(vec2 p){ vec2 s=vec2(70.,-120.), d=normalize(vec2(540.,900.)-s), q=p-s; float l=dot(q,d), w=abs(dot(q,vec2(-d.y,d.x))), r=l*.235+14.;
  float beam=smoothstep(r*1.06,r*.58,w)*smoothstep(60.,420.,l)*(.62+.38*exp(-l/700.))*smoothstep(1190.,960.,p.y); float dust=smoothstep(.72,.9,n(p*.05+vec2(t*.3,-t*.5)))*.5+fb(p*.006+t*.05)*.5;
  float pool=smoothstep(1.,.6,length((p-vec2(540.,1030.))/vec2(340.,74.)))*strength, away=smoothstep(330.,760.,length((p-vec2(470.,720.))*vec2(1.12,.86)))*step(p.y,1330.)*(1.-beam*.8);
  return vec4(vec3(1.,.70,.32)*(beam*(.20+.22*dust)*air+pool*.22)+vec3(.030,.018,.070)*away*dark, away*dark); }`;

export function draw(k, t, s, t0) {
  const u = t - t0, drift = Math.sin(u * .5), back = k.layer('ring-back'), mid = k.layer('ring-mid'), type = k.layer('ring-type'), front = k.layer('ring-front');
  lay(k, back, s.burst, -80 + drift * 3, 0); s.arches.forEach((c, i) => lay(k, back, c, -80 + drift * (4 + i * 3), 0)); lay(k, back, s.stage, -80 + drift * 12, STAGE);
  lay(k, mid, s.podium, X - 380 + drift * 13, 925); lay(k, mid, s.dog, X - 200 * .83 + drift * 13, 964 - 560 * .83, { z: .83, lift: 13, a: .55 });
  words(k, mid, k.say('{}TH PICK', s.pick), X + drift * 13, 1070, { size: 108, fit: 440, color: '#c8431a', lift: 2, a: .3 }); fiber(k, mid, .3);
  lay(k, type, s.left, -50 - 4 * drift, -20, { lift: 22, a: .6 }); type.save(); type.translate(1130 + 4 * drift, -20); type.scale(-1, 1); lay(k, type, s.right, 0, 0, { lift: 22, a: .6 }); type.restore();
  lay(k, type, s.valance, -80, -38, { lift: 14, a: .6 });
  const g = k.layer('ring-words'), name = 'SHEDEUR'; for (const x of [172, 905]) { g.strokeStyle = 'rgba(255,220,150,.8)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, 90); g.lineTo(x, 210); g.stroke(); }
  words(k, g, name, X, 364, { size: k.fill(name, 836), color: C.cream, edge: '#5a2413', edgeWidth: 12, lift: 15, a: .7 }); lay(k, g, s.ribbon, X - 430 * .86, 366, { z: .86 });
  words(k, g, 'THE NEXT PURDY?', X, 463, { size: 80, fit: 540, color: C.cream, lift: 4, a: .45 }); fiber(k, g, .45);
  s.crowd.forEach((c, i) => lay(k, front, c, -80 + drift * (18 + i * 14), 1130 + i * 2, { lift: 14, a: .7 }));
  const beam = (to, air, strength, dark) => k.pass(LIGHT, { air, strength, dark }, { to, size: .5 });
  return ['ring-back', beam('ring-air', .80, 1, .40), 'ring-mid', 'ring-type', beam('ring-glow', .42, 0, .42), 'ring-words', 'ring-front'];
}
export const finish = { glow: .34, from: .80, vignette: .42 };
