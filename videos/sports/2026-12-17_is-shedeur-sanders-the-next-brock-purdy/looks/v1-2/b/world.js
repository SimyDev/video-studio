/* Running hot. Night in a Cleveland steel mill. A gauge is bolted to a wall of riveted plate, lit orange by molten steel pouring
   just out of view on the left, with sparks in the air. Its dial reads completion, from none of the passes to all of them, and the
   needle stands deep in the red. Under it, a lamp burns for every start. Room for the camera: along the wall to more gauges and
   valves (one per stat), down to the pour, up into the dark of the shed. */
const GX = 528, GY = 760, R = 360;                                // the gauge's middle and the radius of its face
const angle = (v) => (135 + 270 * v / 100) * Math.PI / 180;       // a share on the dial: 0 bottom left, all of it bottom right

/* The wall: steel plates with seams and rivets, rust running down from them, the light of the pour from the left. */
const wall = (k) => k.canvas(1080, 1920, (g) => {
  const r = k.rng(5);
  g.fillStyle = '#1e1a18'; g.fillRect(0, 0, 1080, 1920);
  for (let y = -60, row = 0; y < 1920; y += 420, row++) for (let x = (row % 2) * -260; x < 1080; x += 520) {
    g.fillStyle = k.blend('#2a2420', '#3a2c24', r()); g.fillRect(x + 3, y + 3, 514, 414);
    g.fillStyle = k.ramp(g, x, y, x + 520, y + 420, [[0, k.alpha('#ffffff', .05)], [1, k.alpha('#000000', .2)]]); g.fillRect(x + 3, y + 3, 514, 414);
    for (let i = 0; i < 6; i++) { const sx = x + 20 + r() * 480, sy = y + 30 + r() * 200; g.fillStyle = k.ramp(g, 0, sy, 0, sy + 220, [[0, k.alpha('#7a3a14', .45)], [1, k.alpha('#7a3a14', 0)]]); g.fillRect(sx, sy, 4 + r() * 10, 160 + r() * 120); }
    for (const [a, b, c, d] of [[x + 3, y + 14, x + 517, y + 14], [x + 3, y + 406, x + 517, y + 406], [x + 14, y + 3, x + 14, y + 417], [x + 506, y + 3, x + 506, y + 417]]) for (let q = 0; q <= 1; q += 1 / 12) {
      const rx = k.mix(a, c, q), ry = k.mix(b, d, q); g.fillStyle = k.ball(g, rx, ry, 6, [[0, '#6a5a50'], [.6, '#2a2220'], [1, '#0a0806']], rx - 2, ry - 2); g.beginPath(); g.arc(rx, ry, 6, 0, 7); g.fill();
    }
  }
  k.stipple(g, r, 200000, () => [.35, '#0a0604', .4]);
}, 1);

/* The gauge: a heavy bezel with bolts, an old enamel face, the ticks and the red band. */
const gauge = (k) => k.canvas(1080, 1300, (g) => {
  const r = k.rng(12);
  g.save(); g.filter = 'blur(26px)'; g.fillStyle = k.alpha('#000000', .8); g.beginPath(); g.arc(GX + 40, GY + 30, R + 70, 0, 7); g.fill(); g.restore();
  g.fillStyle = k.ramp(g, GX - R - 70, GY - R - 70, GX + R + 70, GY + R + 70, [[0, '#ffd0a0'], [.2, '#b8784a'], [.55, '#4a3428'], [1, '#140e0a']]); g.beginPath(); g.arc(GX, GY, R + 66, 0, 7); g.fill();     // the bezel, lit from the left
  g.fillStyle = k.ramp(g, GX + R, GY + R, GX - R, GY - R, [[0, '#8a6a50'], [.5, '#2a1e18'], [1, '#e8b080']]); g.beginPath(); g.arc(GX, GY, R + 22, 0, 7); g.fill();
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + .26, x = GX + Math.cos(a) * (R + 44), y = GY + Math.sin(a) * (R + 44); g.fillStyle = k.ball(g, x, y, 13, [[0, '#ffe0b8'], [.4, '#8a6448'], [1, '#1a100a']], x - 5, y - 5); g.beginPath(); g.arc(x, y, 13, 0, 7); g.fill(); g.fillStyle = '#1a100a'; g.fillRect(x - 6, y - 1.5, 12, 3); }
  // the face: cream enamel, darker toward the edge, a little burnt
  g.fillStyle = k.ball(g, GX, GY, R, [[0, '#f6ecd6'], [.75, '#e4d2b0'], [1, '#9a7a56']], GX - 80, GY - 90); g.beginPath(); g.arc(GX, GY, R, 0, 7); g.fill();
  // the red band, from where it starts to run hot to the end of the dial
  g.strokeStyle = '#c4200e'; g.lineWidth = 40; g.beginPath(); g.arc(GX, GY, R - 52, angle(75), angle(100)); g.stroke();
  g.strokeStyle = k.alpha('#000000', .25); g.lineWidth = 2; g.beginPath(); g.arc(GX, GY, R - 32, angle(0), angle(100)); g.stroke(); g.beginPath(); g.arc(GX, GY, R - 72, angle(0), angle(100)); g.stroke();
  for (let v = 0; v <= 100; v += 2) { const a = angle(v), big = v % 10 === 0, r0 = R - (big ? 84 : 58), r1 = R - 30; g.strokeStyle = '#1a1210'; g.lineWidth = big ? 6 : 2.5; g.beginPath(); g.moveTo(GX + Math.cos(a) * r0, GY + Math.sin(a) * r0); g.lineTo(GX + Math.cos(a) * r1, GY + Math.sin(a) * r1); g.stroke(); }
  // engraved rings and the maker's double line
  g.strokeStyle = k.alpha('#5a4030', .4); g.lineWidth = 1.5; g.beginPath(); g.arc(GX, GY, R - 8, 0, 7); g.stroke();
  // the window of the readout, in the gap at the bottom of the dial
  g.fillStyle = '#2a201a'; g.beginPath(); g.roundRect(GX - 190, GY + 150, 380, 170, 14); g.fill();
  g.fillStyle = k.ramp(g, 0, GY + 162, 0, GY + 308, [[0, '#0e0605'], [1, '#2a0c06']]); g.beginPath(); g.roundRect(GX - 174, GY + 164, 348, 142, 8); g.fill();
  k.stipple(g, r, 140000, (x, y) => [Math.hypot(x - GX, y - GY) < R ? .12 + .3 * (Math.hypot(x - GX, y - GY) / R) ** 4 : 0, '#6a4a2a', .3]);
}, 2);

/* A nameplate of brass, riveted to the wall above the gauge, and the lamps under it. */
const plate = (k, w, h) => k.canvas(w, h, (g) => {
  g.fillStyle = k.alpha('#000000', .6); g.fillRect(10, 12, w - 10, h - 10);
  g.fillStyle = k.ramp(g, 0, 0, w, h, [[0, '#f8d898'], [.35, '#b8883e'], [.7, '#7a5420'], [1, '#3a2408']]); g.beginPath(); g.roundRect(0, 0, w - 10, h - 10, 8); g.fill();
  g.strokeStyle = k.alpha('#3a2408', .6); g.lineWidth = 3; g.beginPath(); g.roundRect(10, 10, w - 30, h - 30, 4); g.stroke();
  for (const [x, y] of [[20, (h - 10) / 2], [w - 30, (h - 10) / 2]]) { g.fillStyle = k.ball(g, x, y, 8, [[0, '#fff0c8'], [1, '#5a3a10']], x - 3, y - 3); g.beginPath(); g.arc(x, y, 8, 0, 7); g.fill(); }
}, 2);

/* The pour, just out of view: a stream of molten steel at the left edge, a glow on everything, sparks. */
const HEAT = `
vec4 pixel(vec2 p){
  vec2 q=p+vec2(0.,(n(vec2(p.x*.01,p.y*.01-t*1.5))-.5)*6.*smoothstep(500.,0.,p.x));
  vec3 c=at(scene,q).rgb;
  c*=mix(.38,1.,exp(-length((p-vec2(470.,760.))*vec2(1.,.75))/560.));
  float wob=8.*sin(p.y*.012+t*3.)+4.*sin(p.y*.05-t*7.), pour=exp(-pow((p.x-16.-wob)/26.,2.)); vec3 hot=mix(vec3(1.,.55,.15),vec3(1.,.95,.75),n(vec2(p.x*.1,p.y*.02-t*8.)));
  c=mix(c,hot,clamp(pour*1.3,0.,1.)); c+=vec3(1.,.45,.1)*exp(-max(p.x-20.,0.)/150.)*.45*(1.-pour);
  c+=vec3(1.,.4,.1)*.18*exp(-length((p-vec2(0.,1700.))*vec2(.5,1.))/500.);
  for(int i=0;i<70;i++){ float f=float(i), life=fract(t*.4+h(vec2(f,2.))); vec2 o=vec2(20.,1500.-h(vec2(f,4.))*900.); vec2 v=vec2(380.+h(vec2(f,7.))*700.,-200.-h(vec2(f,9.))*400.); vec2 s=o+v*life+vec2(0.,700.)*life*life;
    vec2 d=p-s; vec2 dir=normalize(v+vec2(0.,1400.)*life); float along=dot(d,dir), across=length(d-dir*along);
    c+=vec3(1.,.7,.3)*smoothstep(2.2,0.,across)*smoothstep(-26.,0.,along)*smoothstep(2.,0.,along)*(1.-life)*1.6; }
  c+=vec3(.9,.45,.15)*.06*fb(p*.003+vec2(t*.05,-t*.08))*smoothstep(1100.,0.,p.x);
  return vec4(c,1.); }`;

/* A steam pipe close to the lens along the bottom, with flanges and a valve wheel, lit from the left. */
const pipe = (k) => k.canvas(1080, 420, (g) => {
  g.filter = 'blur(3px)';
  g.fillStyle = k.ramp(g, 0, 150, 0, 330, [[0, '#6a4a34'], [.2, '#3a2a20'], [.7, '#160e0a'], [1, '#050302']]); g.fillRect(-10, 150, 1100, 180);
  g.fillStyle = k.ramp(g, 0, 150, 1080, 0, [[0, k.alpha('#ff8a3a', .5)], [.4, k.alpha('#ff8a3a', 0)]]); g.fillRect(-10, 150, 1100, 40);
  for (const x of [240, 820]) { g.fillStyle = k.ramp(g, 0, 130, 0, 350, [[0, '#7a5a40'], [.3, '#3a2a20'], [1, '#0a0604']]); g.fillRect(x - 26, 130, 52, 220); for (let i = 0; i < 4; i++) { g.fillStyle = '#0a0604'; g.beginPath(); g.arc(x, 150 + i * 60, 6, 0, 7); g.fill(); } }
  g.fillStyle = '#1a120c'; g.fillRect(526, 40, 28, 120);
  g.strokeStyle = k.ramp(g, 420, 0, 660, 0, [[0, '#ff9a50'], [.3, '#8a2a10'], [1, '#2a0804']]); g.lineWidth = 26; g.beginPath(); g.ellipse(540, 52, 120, 38, 0, 0, 7); g.stroke();
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; g.lineWidth = 10; g.beginPath(); g.moveTo(540, 52); g.lineTo(540 + Math.cos(a) * 112, 52 + Math.sin(a) * 34); g.stroke(); }
}, 1);

export function setup(k) { return { wall: wall(k), gauge: gauge(k), name: plate(k, 600, 110), lamps: plate(k, 520, 120), pipe: pipe(k) }; }

export function draw(k, t, s) {
  const pct = k.stat('shedeur_last2_cmp_pct'), starts = k.stat('shedeur_last2_starts');
  const scene = k.layer('scene'), type = k.layer('type'), front = k.layer('front');
  scene.drawImage(s.wall, 0, 0, 1080, 1920);
  scene.drawImage(s.name, GX - 300, 166, 600, 110);
  scene.drawImage(s.gauge, 0, 0, 1080, 1300);
  /* the scale, engraved on the face */
  for (let v = 20; v < 100; v += 20) { const a = angle(v), x = GX + Math.cos(a) * (R - 124), y = GY + Math.sin(a) * (R - 124) + 16; k.text(scene, k.tick(v), x, y, { font: 'label', size: 40, color: '#2a1a12', align: 'center' }); }
  k.text(scene, 'PASSES', GX, GY - 150, { font: 'label', size: 40, color: '#3a2618', align: 'center', track: .12 });
  k.text(scene, 'COMPLETED', GX, GY - 104, { font: 'label', size: 30, color: '#6a4a30', align: 'center', track: .18 });
  /* the needle: it trembles a little where it stands */
  const a = angle(pct.value + .5 * Math.sin(t * 11) * Math.sin(t * 3.7));
  scene.save(); scene.translate(GX, GY); scene.rotate(a);
  scene.filter = k.blur(6); scene.fillStyle = k.alpha('#000000', .45); scene.beginPath(); scene.moveTo(-60, 14); scene.lineTo(R - 40, 6); scene.lineTo(R - 40, 14); scene.lineTo(-60, 30); scene.fill(); scene.filter = 'none';
  scene.fillStyle = k.ramp(scene, 0, -10, 0, 10, [[0, '#2a0604'], [.4, '#d8301a'], [1, '#5a0804']]); scene.beginPath(); scene.moveTo(-70, -12); scene.lineTo(R - 44, -2.5); scene.lineTo(R - 30, 0); scene.lineTo(R - 44, 2.5); scene.lineTo(-70, 12); scene.fill();
  scene.restore();
  scene.fillStyle = k.ball(scene, GX, GY, 40, [[0, '#ffe0b0'], [.4, '#8a5a30'], [1, '#1a0e08']], GX - 14, GY - 14); scene.beginPath(); scene.arc(GX, GY, 38, 0, 7); scene.fill();
  scene.fillStyle = '#1a0e08'; scene.beginPath(); scene.arc(GX, GY, 8, 0, 7); scene.fill();
  /* the glass over the face: one long reflection of the pour */
  scene.save(); scene.beginPath(); scene.arc(GX, GY, R, 0, 7); scene.clip(); scene.fillStyle = k.ramp(scene, GX - R, GY - R, GX, GY, [[0, k.alpha('#ffd0a0', .28)], [.55, k.alpha('#ffd0a0', .05)], [.6, k.alpha('#ffffff', 0)]]); scene.beginPath(); scene.ellipse(GX - 150, GY - 140, 300, 120, -.8, 0, 7); scene.fill(); scene.restore();
  /* the readout, glowing */
  k.text(type, k.say('{}%', pct), GX, GY + 290, { font: 'number', size: 140, color: '#ff6a1a', align: 'center', fit: 320 });
  /* the name, stamped in brass, and a lamp lit for every start */
  k.text(scene, 'SHEDEUR SANDERS · QB', GX - 4, 236, { font: 'label', size: 40, color: '#3a2408', align: 'center', track: .06, fit: 500 });
  scene.drawImage(s.lamps, GX - 260, 1214, 520, 120);
  const lamps = starts.value;
  for (let i = 0; i < lamps; i++) { const x = GX - 186 + i * 86, y = 1268, glow = .9 + .1 * Math.sin(t * 7 + i);
    scene.fillStyle = '#1a0e08'; scene.beginPath(); scene.arc(x, y, 30, 0, 7); scene.fill();
    const halo = scene.createRadialGradient(x, y, 6, x, y, 70); halo.addColorStop(0, k.alpha('#ff8a30', .6 * glow)); halo.addColorStop(1, k.alpha('#ff5010', 0)); scene.fillStyle = halo; scene.beginPath(); scene.arc(x, y, 70, 0, 7); scene.fill();
    scene.fillStyle = k.ball(scene, x, y, 22, [[0, '#fff4d0'], [.35, '#ffa040'], [1, '#c42a08']], x - 6, y - 6); scene.beginPath(); scene.arc(x, y, 22, 0, 7); scene.fill(); }
  k.text(scene, k.say('{} STARTS', starts), GX - 186 + lamps * 86 - 20, 1282, { font: 'label', size: 40, color: '#3a2408', track: .08 });
  front.drawImage(s.pipe, 0, 1560, 1080, 420);
  for (let i = 0; i < 5; i++) { front.save(); front.filter = k.blur(30); front.fillStyle = k.alpha('#d8c8b8', .08); const x = 600 + i * 90 + 30 * Math.sin(t * .6 + i), y = 1560 - ((t * 60 + i * 120) % 500); front.beginPath(); front.ellipse(x, y, 90, 60, 0, 0, 7); front.fill(); front.restore(); }
  const view = k.pass(HEAT, { scene }, { to: 'heat' });
  k.finish([view, type, front], { print: .2, paper: .1, grain: .045, vignette: .55, glow: .4, from: .88 });
}
