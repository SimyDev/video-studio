/* Card stunt. A night game in December: the end-zone bleachers of the Dawg Pound under the floodlights, snow falling through the
   beams. A hundred fans in ten rows of ten each hold a card over their heads, one for every pass: orange for a completion, brown
   for a miss, filled in like you read, so the misses end up at the bottom right. An LED ribbon runs along the wall, and a bedsheet
   banner hangs over it with the number. Room for the camera: along the rows, up to the lights, down onto the field. */
const ROWS = 10, TOP = 404, FRONT = 936, WALL = 1034;                 // ten rows from the back one to the front one, the wall under them
const LIGHT = [1010, 150];                                              // the floodlights, top right

/* One fan from behind the card: a dark figure with the floodlight on its right edge, arms up, a beanie, sometimes with dog ears. */
function fan(g, k, x, y, s, card, r) {
  const ink = k.blend('#0d0a0c', '#2a1a14', r()), rim = k.alpha('#ffc890', .55), hat = r() < .35 ? 'ears' : r() < .6 ? 'pom' : 'plain', lean = (r() - .5) * .16, sway = (r() - .5) * 6 * s, lift = (r() - .5) * 8 * s;
  y += lift;
  const body = (dx, dy, color) => {
    g.fillStyle = color; g.strokeStyle = color; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x - 40 * s + dx, y + dy + 30 * s); g.bezierCurveTo(x - 42 * s + dx, y + dy - 14 * s, x - 26 * s + dx, y + dy - 26 * s, x + dx, y + dy - 28 * s); g.bezierCurveTo(x + 26 * s + dx, y + dy - 26 * s, x + 42 * s + dx, y + dy - 14 * s, x + 40 * s + dx, y + dy + 30 * s); g.fill();
    g.beginPath(); g.arc(x + dx, y + dy - 44 * s, 15 * s, 0, 7); g.fill();
    g.beginPath(); g.arc(x + dx, y + dy - 50 * s, 15.5 * s, Math.PI, 0); g.fill();                                                 // the beanie
    if (hat === 'ears') for (const e of [-1, 1]) { g.beginPath(); g.ellipse(x + dx + e * 15 * s, y + dy - 44 * s, 5 * s, 13 * s, e * .35, 0, 7); g.fill(); }
    if (hat === 'pom') { g.beginPath(); g.arc(x + dx, y + dy - 67 * s, 6 * s, 0, 7); g.fill(); }
    g.lineWidth = 11 * s; for (const e of [-1, 1]) { g.beginPath(); g.moveTo(x + dx + e * 30 * s, y + dy - 18 * s); g.quadraticCurveTo(x + dx + e * 40 * s, y + dy - 60 * s, x + dx + e * 26 * s + sway, y + dy - 92 * s); g.stroke(); }
  };
  body(2.2 * s, -.6 * s, rim); body(0, 0, ink);
  // the card, held up, lit from the right, with its edge catching the light
  g.save(); g.translate(x + sway, y - 104 * s); g.rotate(lean); const w = 66 * s, h = 46 * s;
  g.fillStyle = k.alpha('#000000', .5); g.fillRect(-w / 2 - 4 * s, -h / 2 + 5 * s, w, h);
  g.fillStyle = k.ramp(g, -w / 2, -h / 2, w / 2, h / 2, card === 'orange' ? [[0, '#c83a06'], [.5, '#ff5a10'], [1, '#ffa060']] : [[0, '#2a1408'], [.5, '#4a2610'], [1, '#7a4a28']]); g.fillRect(-w / 2, -h / 2, w, h);
  g.fillStyle = k.alpha('#ffffff', card === 'orange' ? .35 : .18); g.fillRect(w / 2 - 2 * s, -h / 2, 2 * s, h); g.fillRect(-w / 2, -h / 2, w, 1.5 * s);
  for (const e of [-1, 1]) { g.fillStyle = ink; g.beginPath(); g.ellipse(e * (w / 2 - 6 * s), h / 2 - 4 * s, 6 * s, 7 * s, 0, 0, 7); g.fill(); }        // the hands on its edges
  g.restore();
}

/* The bleachers: concrete steps, aluminium benches, and the crowd, back row first. */
const crowd = (k, done, total) => k.canvas(1080, 1920, (g) => {
  const r = k.rng(21), cols = Math.round(total / ROWS);
  // the upper deck behind them: a dark ring with the lit concourse showing through
  g.fillStyle = '#0c0c12'; g.fillRect(0, 200, 1080, TOP - 150); g.fillStyle = '#16161e'; g.fillRect(0, 200, 1080, 18);
  for (let x = 10; x < 1080; x += 46) { g.fillStyle = k.alpha('#ffc88a', .18 + r() * .25); g.fillRect(x, 236, 30, 22); g.fillStyle = k.alpha('#ffc88a', .08); g.fillRect(x, 270, 30, 40); }
  for (let x = -20; x < 1100; x += 130) { g.fillStyle = '#060608'; g.fillRect(x, 200, 14, TOP - 150); }
  const rowY = (i) => k.mix(TOP, FRONT, (i / (ROWS - 1)) ** 1.12), scale = (i) => k.mix(.74, 1.08, i / (ROWS - 1)), xAt = (i, j) => 540 + (j - (cols - 1) / 2) * 92 * scale(i) * .98;
  for (let i = 0; i < ROWS; i++) {
    const y = rowY(i), s = scale(i);
    g.fillStyle = k.ramp(g, 0, y - 10 * s, 0, y + 40 * s, [[0, '#3a3a44'], [1, '#14141a']]); g.fillRect(0, y + 8 * s, 1080, 40 * s);
    g.fillStyle = k.ramp(g, 0, 0, 1080, 0, [[0, '#5a5e68'], [1, '#d8dce4']]); g.fillRect(0, y + 6 * s, 1080, 5 * s);                 // the bench, lit from the right
    for (let j = 0; j < cols; j++) { const n = i * cols + j; fan(g, k, xAt(i, j) + (r() - .5) * 8, y + 6 * s, s, n < done ? 'orange' : 'brown', r); }
  }
  // the wall in front of them
  g.fillStyle = k.ramp(g, 0, FRONT + 10, 0, 1920, [[0, '#2a2420'], [.6, '#120e0c'], [1, '#060506']]); g.fillRect(0, FRONT + 10, 1080, 1920 - FRONT);
  for (let x = 0; x < 1080; x += 180) { g.fillStyle = k.alpha('#000000', .4); g.fillRect(x, FRONT + 100, 3, 1920); }
  g.save(); g.filter = 'blur(3px)'; g.fillStyle = k.ramp(g, 0, 1650, 0, 1900, [[0, '#8a92a8'], [.3, '#3a4256'], [1, '#141822']]); g.beginPath(); g.moveTo(0, 1920); g.lineTo(0, 1700); for (let x = 0; x <= 1080; x += 12) g.lineTo(x, 1690 - 22 * Math.abs(Math.sin(x * .007 + 1)) - 6 * Math.sin(x * .03)); g.lineTo(1080, 1920); g.fill(); g.restore();   // snow banked at the foot of the wall
  g.fillStyle = '#0a0a0e'; g.beginPath(); g.roundRect(70, FRONT + 26, 940, 64, 8); g.fill();                                          // the LED ribbon's frame
  g.fillStyle = k.ramp(g, 0, FRONT + 8, 0, FRONT + 18, [[0, '#c8ccd4'], [1, '#4a4e58']]); g.fillRect(0, FRONT + 6, 1080, 10);          // the rail
}, 2);

/* The bedsheet banner, hung over the wall by its corners: folds, sag, shadow. */
const banner = (k) => k.canvas(1080, 420, (g) => {
  const x0 = 100, x1 = 980, y0 = 30, y1 = 330, sag = (x) => 12 * Math.sin((x - x0) / (x1 - x0) * Math.PI);
  g.save(); g.filter = 'blur(14px)'; g.fillStyle = k.alpha('#000000', .7); g.beginPath(); g.moveTo(x0 - 20, y0 + 20); g.lineTo(x1 - 30, y0 + 30); g.lineTo(x1 - 40, y1 + 40); g.lineTo(x0 - 30, y1 + 30); g.fill(); g.restore();
  const shape = () => { g.beginPath(); g.moveTo(x0, y0); for (let x = x0; x <= x1; x += 20) g.lineTo(x, y0 + sag(x)); g.lineTo(x1 - 8, y1 - 6); for (let x = x1 - 8; x >= x0 + 6; x -= 22) g.lineTo(x, y1 + 6 * Math.sin(x * .05) + sag(x) * .4); g.closePath(); };
  shape(); g.fillStyle = k.ramp(g, x0, 0, x1, 0, [[0, '#a8a4a0'], [.5, '#e8e4dc'], [1, '#fffaf0']]); g.fill();
  g.save(); shape(); g.clip();
  for (const [x, w, a] of [[240, 50, .16], [420, 34, .1], [610, 60, .14], [800, 40, .12]]) { g.fillStyle = k.ramp(g, x - w, 0, x + w, 0, [[0, k.alpha('#000000', 0)], [.5, k.alpha('#2a2018', a)], [.6, k.alpha('#ffffff', a)], [1, k.alpha('#ffffff', 0)]]); g.fillRect(x - w, y0, 2 * w, y1); }
  g.fillStyle = k.ramp(g, 0, y0, 0, y0 + 40, [[0, k.alpha('#000000', .3)], [1, k.alpha('#000000', 0)]]); g.fillRect(x0, y0, x1 - x0, 40);
  g.restore();
  for (const x of [x0 + 4, x1 - 4]) { g.strokeStyle = '#c8b898'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y0 + 4); g.lineTo(x + (x < 540 ? -14 : 14), y0 - 30); g.stroke(); g.fillStyle = '#8a7a5a'; g.beginPath(); g.arc(x, y0 + 4, 7, 0, 7); g.fill(); }
  k.stipple(g, k.rng(5), 50000, () => [.2, '#8a8478', .25]);
}, 2);

const NIGHT = `
vec4 pixel(vec2 p){
  vec3 c=mix(vec3(.01,.012,.03),vec3(.05,.05,.09),smoothstep(0.,500.,p.y));
  vec2 L=vec2(lx,ly); float dl=length(p-L);
  c+=vec3(1.,.94,.84)*exp(-dl/90.)*1.2+vec3(.9,.8,.7)*exp(-dl/420.)*.35;
  for(int i=0;i<4;i++) for(int j=0;j<6;j++){ vec2 q=L+vec2(-60.+float(j)*22.,-20.+float(i)*22.); c+=vec3(1.,.97,.9)*smoothstep(8.,3.,length(p-q)); }
  vec2 d=normalize(p-L); float beam=pow(max(0.,.5+.5*sin(atan(d.y,d.x)*26.)),6.)*smoothstep(1600.,200.,dl)*smoothstep(0.,300.,dl);
  c+=vec3(.9,.85,.75)*beam*.05;
  c=over(c,at(scene,p));
  c+=vec3(1.,.92,.8)*.06*smoothstep(1500.,0.,dl)*(.5+.5*fb(p*.004+vec2(t*.05,-t*.1)));
  for(int i=0;i<110;i++){ float f=float(i), z=h(vec2(f,9.)); vec2 q=vec2(mod(h(vec2(f,1.))*1200.+t*(8.+z*20.)+sin(t+f)*10.,1200.)-60.,mod(h(vec2(f,2.))*2000.+t*(40.+z*120.),2000.)-40.);
    float lit=smoothstep(1800.,300.,length(q-L)); c+=vec3(1.,.97,.92)*smoothstep(1.2+z*3.,0.,length(p-q))*(.25+.75*lit)*(.4+.6*z); }
  return vec4(c,1.); }`;

export function setup(k) {
  const done = k.stat('shedeur_last2_cmp_pct').value;
  return { crowd: crowd(k, done, 100), banner: banner(k) };
}

export function draw(k, t, s) {
  const pct = k.stat('shedeur_last2_cmp_pct'), starts = k.stat('shedeur_last2_starts');
  const scene = k.layer('scene'), led = k.layer('led'), type = k.layer('type');
  scene.drawImage(s.crowd, 0, 0, 1080, 1920);
  scene.drawImage(s.banner, 0, WALL + 2 + 3 * Math.sin(t * .9), 1080, 420);
  /* the LED ribbon along the wall: whose stat it is */
  const flick = .9 + .1 * Math.sin(t * 20);
  k.text(led, k.say('SHEDEUR SANDERS · {} STARTS IN', starts), 540, FRONT + 76, { font: 'number', size: 34, color: k.alpha('#ff7a20', flick), align: 'center', track: .06, fit: 880 });
  /* the banner: the number, sprayed on, and what it counts */
  k.text(type, k.say('{}%', pct), 540, WALL + 216, { font: 'number', size: 200, color: '#ff4a00', align: 'center', fit: 760, edge: '#1a0c06', edgeWidth: 4 });
  k.text(type, 'OF HIS PASSES COMPLETED', 540, WALL + 278, { font: 'label', size: 42, color: '#241a14', align: 'center', track: .08, fit: 760 });
  const view = k.pass(NIGHT, { scene, lx: LIGHT[0], ly: LIGHT[1] }, { to: 'night' });
  k.finish([view, led, type], { print: .25, paper: .1, grain: .05, vignette: .5, glow: .5, from: .7 });
}
