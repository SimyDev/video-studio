/* Tire drill. A December morning in an indoor practice hall: steel trusses overhead, a row of high windows in the back wall with the
   low sun coming in from the left, green turf with yard lines. A tire hangs on a long rope in front of a catch net. Of every 100 balls
   thrown at it, the completions went through and lie heaped in the net; the misses lie on the turf. The numbers are painted on the
   back wall in big slab letters. Room for the camera: along the wall, up to the trusses, low over the turf to the balls. */
const WALL = 300, FLOOR = 930, HY = 700;                         // where the ceiling meets the wall, where the wall meets the turf, eye height
const PIVOT = [560, 236], ROPE = 624, TIRE = 104;                 // the rope's hook, its length, the tire's radius
const NX0 = 292, NX1 = 828, NTOP = 758, NBASE = 1174;             // the catch net

/* A football lying on its side, lit from the upper left. */
function football(g, k, x, y, w, turn = 0) {
  const h = w * .62; g.save(); g.translate(x, y);
  g.fillStyle = k.alpha('#1a0e06', .3); g.beginPath(); g.ellipse(w * .16, h * .4, w * .5, h * .2, 0, 0, 7); g.fill(); g.rotate(turn);
  g.beginPath(); g.moveTo(-w / 2, 0); g.bezierCurveTo(-w * .3, -h * .66, w * .3, -h * .66, w / 2, 0); g.bezierCurveTo(w * .3, h * .66, -w * .3, h * .66, -w / 2, 0);
  g.fillStyle = k.ball(g, 0, 0, w / 2, [[0, '#c07a44'], [.5, '#7a3a18'], [1, '#2e1206']], -w * .16, -h * .3); g.fill();
  g.strokeStyle = '#f4ece0'; g.lineWidth = Math.max(.8, w * .045); g.beginPath(); g.moveTo(-w * .16, -h * .3); g.lineTo(w * .16, -h * .3); g.stroke();
  g.lineWidth = Math.max(.6, w * .03); for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i * w * .06, -h * .38); g.lineTo(i * w * .06, -h * .22); g.stroke(); }
  g.restore();
}

/* The hall: the ceiling with its trusses and lamps, the back wall with its panels, pads and high windows. */
const hall = (k) => k.canvas(1080, FLOOR + 10, (g) => {
  const r = k.rng(3);
  g.fillStyle = k.ramp(g, 0, 0, 0, WALL, [[0, '#1c2228'], [1, '#3a4048']]); g.fillRect(0, 0, 1080, WALL);
  for (const y of [70, 200]) { g.fillStyle = '#12161a'; g.fillRect(0, y, 1080, 10); g.fillRect(0, y + 64, 1080, 8); g.strokeStyle = '#161a1e'; g.lineWidth = 5; g.beginPath(); for (let x = -40; x < 1120; x += 64) { g.moveTo(x, y + 8); g.lineTo(x + 32, y + 66); g.lineTo(x + 64, y + 8); } g.stroke(); }
  for (const x of [180, 540, 900]) { g.fillStyle = '#0e1014'; g.fillRect(x - 2, 0, 4, 130); g.fillStyle = k.ramp(g, x - 50, 0, x + 50, 0, [[0, '#2a2e34'], [1, '#5a5e64']]); g.beginPath(); g.moveTo(x - 50, 150); g.lineTo(x + 50, 150); g.lineTo(x + 34, 128); g.lineTo(x - 34, 128); g.fill(); g.fillStyle = '#fff6e0'; g.fillRect(x - 44, 148, 88, 6); }
  // the back wall: painted block in warm grey, with seams, lit more on the right where the sun lands
  g.fillStyle = k.ramp(g, 0, 0, 1080, 0, [[0, '#bdb6aa'], [.6, '#d8d1c4'], [1, '#e6dfd2']]); g.fillRect(0, WALL, 1080, FLOOR - WALL);
  for (let y = WALL + 90; y < FLOOR; y += 34) { g.fillStyle = k.alpha('#8a8274', .22); g.fillRect(0, y, 1080, 2); }
  for (let y = WALL + 90, row = 0; y < FLOOR; y += 34, row++) for (let x = (row % 2) * 60; x < 1080; x += 120) { g.fillStyle = k.alpha('#8a8274', .16); g.fillRect(x, y, 2, 34); }
  // the high windows, bright
  g.fillStyle = '#2a2e34'; g.fillRect(0, WALL + 6, 1080, 74);
  for (let x = 20; x < 1080; x += 132) { g.fillStyle = k.ramp(g, 0, WALL + 12, 0, WALL + 74, [[0, '#ffffff'], [1, '#ffe8c4']]); g.fillRect(x, WALL + 12, 116, 62); g.fillStyle = '#3a3e44'; g.fillRect(x + 56, WALL + 12, 4, 62); }
  // the pads along the bottom of the wall
  g.fillStyle = k.ramp(g, 0, FLOOR - 96, 0, FLOOR, [[0, '#4a2a18'], [.15, '#6a3c22'], [1, '#2a160c']]); g.fillRect(0, FLOOR - 96, 1080, 96);
  for (let x = 0; x < 1080; x += 150) { g.fillStyle = k.alpha('#1a0c04', .5); g.fillRect(x, FLOOR - 96, 3, 96); }
  g.fillStyle = '#ff4f00'; g.fillRect(0, FLOOR - 104, 1080, 8);
  k.stipple(g, r, 120000, (x, y) => [y > WALL + 80 ? .3 : .1, '#6a6256', .22]);
}, 1.5);

/* The net: two posts, a top bar, a mesh that sags into a pocket. */
const net = (k) => k.canvas(1080, 1300, (g) => {
  g.strokeStyle = k.alpha('#1e2226', .55); g.lineWidth = 1.6;
  for (let i = -30; i < 30; i++) { g.beginPath(); for (let j = 0; j <= 40; j++) { const v = j / 40, y = k.mix(NTOP, NBASE, v), x = k.mix(NX0, NX1, .5) + i * 26 + (v - .5) * 260 * 0 + v * 36 * Math.sign(i + .5) * 0 + (j % 2 ? 6 : -6) + i * 0; const xx = x + v * 120; xx >= NX0 && xx <= NX1 && (j ? g.lineTo(xx, y) : g.moveTo(xx, y)); } g.stroke(); }
  for (let i = -30; i < 30; i++) { g.beginPath(); for (let j = 0; j <= 40; j++) { const v = j / 40, y = k.mix(NTOP, NBASE, v), xx = k.mix(NX0, NX1, .5) + i * 26 - v * 120; if (xx >= NX0 && xx <= NX1) (j ? g.lineTo(xx, y) : g.moveTo(xx, y)); } g.stroke(); }
  for (const x of [NX0, NX1]) { g.fillStyle = k.ramp(g, x - 9, 0, x + 9, 0, [[0, '#4a4e54'], [.3, '#c8ccd2'], [1, '#1a1c20']]); g.fillRect(x - 9, NTOP - 10, 18, NBASE - NTOP + 10); g.fillStyle = '#16181c'; g.fillRect(x - 26, NBASE - 6, 52, 12); }
  g.fillStyle = k.ramp(g, 0, NTOP - 12, 0, NTOP + 8, [[0, '#d0d4da'], [1, '#2a2c30']]); g.fillRect(NX0 - 12, NTOP - 12, NX1 - NX0 + 24, 18);
  g.fillStyle = k.alpha('#000000', .28); g.beginPath(); g.ellipse((NX0 + NX1) / 2 + 40, NBASE + 6, (NX1 - NX0) / 2 + 40, 18, 0, 0, 7); g.fill();
}, 1.5);

/* The heap in the net: the completions, a row at a time, each row one ball shorter, until they are all there. */
const heap = (k, count) => k.canvas(1080, 1300, (g) => {
  const r = k.rng(9), w = 38, h = 22, mid = (NX0 + NX1) / 2; let left = count, row = 0, width = 13;
  while (left > 0) { const n = Math.min(width, left); for (let i = 0; i < n; i++) { const x = mid + (i - (n - 1) / 2) * (w - 1) + (r() - .5) * 4, y = NBASE - 14 - row * (h - 1); football(g, k, x, y, w, (r() - .5) * .5); } left -= n; row++; width = Math.max(1, width - 1); }
  g.beginPath(); g.rect(NX0, NTOP, NX1 - NX0, NBASE - NTOP); g.clip();
  g.strokeStyle = k.alpha('#1e2226', .3); g.lineWidth = 1.2; for (let i = -20; i < 24; i++) { g.beginPath(); g.moveTo(mid + i * 26 - 40, NBASE - 230); g.lineTo(mid + i * 26 + 40, NBASE); g.stroke(); g.beginPath(); g.moveTo(mid + i * 26 + 40, NBASE - 230); g.lineTo(mid + i * 26 - 40, NBASE); g.stroke(); }   // the front of the pocket, over them
}, 2);

/* The misses, lying on the turf, bigger the closer they are. */
const misses = (k, count) => k.canvas(1080, 1920, (g) => {
  const r = k.rng(27), spots = [];
  for (let i = 0; i < count; i++) { const near = i < 3, y = near ? 1590 + r() * 140 : 1196 + r() ** 1.4 * 220, x = near ? 120 + i * 360 + r() * 120 : 60 + r() * 960; spots.push([x, y]); }
  spots.sort((a, b) => a[1] - b[1]);
  for (const [x, y] of spots) football(g, k, x, y, 38 * (y - HY) / (NBASE - HY), r() * 6.28);
}, 1.5);

/* The tire: worn black rubber with tread, lit from the left, and a hole you can see the net through. */
const tire = (k) => k.canvas(2 * TIRE + 40, 2 * TIRE + 40, (g) => {
  const c = TIRE + 20;
  g.fillStyle = k.ball(g, c, c, TIRE, [[0, '#6a6a6a'], [.5, '#2a2a2a'], [1, '#0a0a0a']], c - 50, c - 50); g.beginPath(); g.arc(c, c, TIRE, 0, 7); g.fill();
  for (let i = 0; i < 64; i++) { const a = i / 64 * 6.283; g.strokeStyle = k.alpha('#000000', .5); g.lineWidth = 3; g.beginPath(); g.moveTo(c + Math.cos(a) * (TIRE - 2), c + Math.sin(a) * (TIRE - 2)); g.lineTo(c + Math.cos(a + .05) * (TIRE - 14), c + Math.sin(a + .05) * (TIRE - 14)); g.stroke(); }
  g.strokeStyle = k.alpha('#c8c0b0', .5); g.lineWidth = 4; g.beginPath(); g.arc(c, c, TIRE - 4, 3.3, 4.6); g.stroke();
  g.fillStyle = k.ball(g, c, c, TIRE * .62, [[0, '#0a0a0a'], [.7, '#1a1a1a'], [1, '#4a4a4a']], c + 20, c + 20); g.beginPath(); g.arc(c, c, TIRE * .62, 0, 7); g.fill();
  g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(c + 6, c + 6, TIRE * .48, 0, 7); g.fill();
}, 2);

/* A padded post close to the lens on the right, out of focus. */
const pad = (k) => k.canvas(260, 1920, (g) => {
  g.filter = 'blur(14px)'; g.fillStyle = k.ramp(g, 60, 0, 240, 0, [[0, '#6a2a0e'], [.25, '#3a1608'], [1, '#120604']]); g.fillRect(80, -20, 200, 1960);
  for (const y of [520, 1180]) { g.fillStyle = '#0a0402'; g.fillRect(80, y, 200, 26); }
}, 1);

const LIGHT = `
vec3 turf(vec2 p){
  float z=600./max(p.y-hy,1.), u=(p.x-540.)*z/600.;
  float lines=smoothstep(.06*z,0.,abs(fract(z*.9)-.5)-.47)*0.; float yard=1.-smoothstep(0.,1.6,abs(mod(z*3.,1.)-.5)*2.*(p.y-hy)/40.);
  vec3 c=mix(vec3(.20,.42,.20),vec3(.26,.50,.24),step(.5,fract(z*1.5)));
  c=mix(c,vec3(.93,.95,.9),smoothstep(.985,.995,1.-abs(fract(z*1.5+.02)-.5)*2.*1.)*0.);
  float l=abs(fract(z*1.5)-.0); float lw=.012*z; c=mix(c,vec3(.94,.95,.92),smoothstep(lw*1.4,lw*.6,min(l,1.-l))*.95);
  c*=.88+.24*n(p*vec2(.08,.25)); c+=(h(floor(p/2.))-.5)*.06;
  return c; }
vec4 pixel(vec2 p){
  vec3 c = p.y<floor0 ? at(back,p).rgb : turf(p);
  vec4 pt=at(paint,p); float wear=smoothstep(.62,.7,fb(p*.05))*.35+step(.985,h(floor(p/3.)))*.5; c=over(c,pt*(1.-wear)*.94);
  float lane=(p.x-(p.y-380.)*.62); float shaft=smoothstep(.45,.95,.5+.5*sin(lane*.011+.8))*(.55+.45*n(vec2(lane*.02,1.)))*smoothstep(380.,700.,p.y);
  if(p.y>floor0){ c*=1.+.32*shaft*smoothstep(floor0,floor0+30.,p.y); c=mix(c,c*vec3(.70,.74,.84),.25*(1.-shaft)); }
  c=over(c,at(stuff,p));
  c+=vec3(1.,.86,.62)*.11*shaft*smoothstep(1300.,500.,p.y);
  for(int i=0;i<36;i++){ float f=float(i); vec2 q=vec2(h(vec2(f,3.))*1080.,380.+mod(h(vec2(f,5.))*700.+t*(10.+f*.5),700.)); c+=vec3(1.,.9,.7)*.35*smoothstep(2.2,0.,length(p-q))*shaft; }
  return vec4(c,1.); }`;

export function setup(k) {
  const done = k.stat('shedeur_last2_cmp_pct').value;
  return { hall: hall(k), net: net(k), heap: heap(k, done), misses: misses(k, 100 - done), tire: tire(k), pad: pad(k) };
}

export function draw(k, t, s) {
  const pct = k.stat('shedeur_last2_cmp_pct'), starts = k.stat('shedeur_last2_starts');
  const back = k.layer('back'), paint = k.layer('paint'), stuff = k.layer('stuff'), type = k.layer('type'), front = k.layer('front');
  back.drawImage(s.hall, 0, 0, 1080, FLOOR + 10);
  /* the wall, painted: who, the share, what it counts */
  k.text(paint, k.say('SHEDEUR SANDERS · {} STARTS IN', starts), 512, 432, { font: 'label', size: 40, color: '#3a2312', align: 'center', track: .08, fit: 820 });
  k.text(paint, k.say('{}%', pct), 512, 636, { font: 'number', size: 236, color: '#ff4f00', align: 'center', fit: 820 });
  k.text(paint, 'OF HIS PASSES COMPLETED', 512, 704, { font: 'label', size: 48, color: '#3a2312', align: 'center', track: .06, fit: 820 });
  /* the net and the completions in it, the tire on its rope in front, the misses on the turf */
  stuff.drawImage(s.net, 0, 0, 1080, 1300); stuff.drawImage(s.heap, 0, 0, 1080, 1300);
  const swing = .045 * Math.sin(t * 1.2), cx = PIVOT[0] + Math.sin(swing) * ROPE, cy = PIVOT[1] + Math.cos(swing) * ROPE;
  stuff.strokeStyle = '#2a2016'; stuff.lineWidth = 5; stuff.beginPath(); stuff.moveTo(...PIVOT); stuff.lineTo(cx, cy - TIRE + 6); stuff.stroke();
  stuff.strokeStyle = k.alpha('#c8b48a', .5); stuff.lineWidth = 1.5; stuff.beginPath(); stuff.moveTo(PIVOT[0] - 2, PIVOT[1]); stuff.lineTo(cx - 2, cy - TIRE + 6); stuff.stroke();
  stuff.save(); stuff.filter = k.blur(12); stuff.fillStyle = k.alpha('#000000', .3); stuff.beginPath(); stuff.ellipse(cx + 110, NBASE + 8, 90, 14, 0, 0, 7); stuff.fill(); stuff.restore();
  stuff.save(); stuff.translate(cx, cy); stuff.rotate(-swing); stuff.drawImage(s.tire, -TIRE - 20, -TIRE - 20, s.tire.w, s.tire.h); stuff.restore();
  stuff.drawImage(s.misses, 0, 0, 1080, 1920);
  front.drawImage(s.pad, 900, 0, 260, 1920);
  const view = k.pass(LIGHT, { back, paint, stuff, hy: HY, floor0: FLOOR }, { to: 'view' });
  k.finish([view, type, front], { print: .3, paper: .35, grain: .03, vignette: .3, glow: .25, from: .86 });
}
