/* Sled run. A snowy hill on the shore of Lake Erie on a clear December afternoon, the sun low on the right and the city small across
   the ice. A sled track comes down the hill toward us, past one small orange flag for every pick of the draft, spaced evenly along
   the run, so the first ones are far up the hill and the last ones close. His brown sled has stopped at the last flag, next to a
   painted wooden sign. Room for the camera: up the run to where it started, across the lake to the city, along the fence. */
const HY = 560, K = 750, CXS = 540;                                   // the ground: a point at sideways X and distance Z is at (CXS + K X / Z, HY + K / Z)
const crest = (x) => 556 + 190 * (x / 1080) ** 1.4 + 14 * Math.sin(x * .011) + 8 * Math.sin(x * .031 + 1);
const see = ([X, Z]) => [CXS + K * X / Z, HY + K / Z];
const WAY = [[-3.0, 10.6], [-1.9, 7.4], [-.2, 5.0], [.1, 3.4], [-.55, 2.2], [-.72, 1.45], [-.52, 1.06], [-.2, .98], [-.1, .975]];   // the run, from the top of the hill to the sled
const WIDE = .2;                                                      // how wide the run is

/* The run as a smooth line on the ground, with how far along it each point is. */
function path() {
  const out = [], P = (i) => WAY[Math.max(0, Math.min(WAY.length - 1, i))];
  for (let i = 0; i < WAY.length - 1; i++) for (let j = 0; j < 60; j++) {
    const u = j / 60, [a, b, c, d] = [P(i - 1), P(i), P(i + 1), P(i + 2)], cr = (q) => .5 * (2 * b[q] + (-a[q] + c[q]) * u + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u * u + (-a[q] + 3 * b[q] - 3 * c[q] + d[q]) * u * u * u);
    out.push([cr(0), cr(1)]);
  }
  out.push(WAY.at(-1)); let len = 0; return out.map((p, i) => { if (i) len += Math.hypot(p[0] - out[i - 1][0], p[1] - out[i - 1][1]); const q = out[Math.min(out.length - 1, i + 1)], o = out[Math.max(0, i - 1)], dx = q[0] - o[0], dz = q[1] - o[1], l = Math.hypot(dx, dz) || 1; return { p, len, n: [-dz / l, dx / l] }; });
}
/* Where the run is after a share q of its length. */
function at(pts, q) { const L = pts.at(-1).len * q; let i = pts.findIndex((p) => p.len >= L); if (i < 1) i = Math.max(i, 0); return pts[i]; }
const side = (pt, d) => [pt.p[0] + pt.n[0] * d, pt.p[1] + pt.n[1] * d];

/* The run: packed snow, and the two grooves of the runners with the light on their right side. */
const run = (k, pts) => k.canvas(1080, 1920, (g) => {
  g.fillStyle = k.alpha('#9fb4d4', .4); g.beginPath(); pts.forEach((pt, i) => { const [x, y] = see(side(pt, -WIDE / 2)); i ? g.lineTo(x, y) : g.moveTo(x, y); }); pts.slice().reverse().forEach((pt) => { const [x, y] = see(side(pt, WIDE / 2)); g.lineTo(x, y); }); g.fill();
  for (const off of [-.05, .05]) for (const [dd, color, lw] of [[0, '#6a82b0', 1], [.01, '#ffffff', .6]]) {
    g.strokeStyle = color; g.lineCap = 'round';
    for (let i = 1; i < pts.length; i++) { const [x0, y0] = see(side(pts[i - 1], off + dd)), [x, y] = see(side(pts[i], off + dd)); g.lineWidth = Math.max(.5, 7 * lw / pts[i].p[1]); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x, y); g.stroke(); }
  }
  const y0 = see(pts[0].p)[1]; g.globalCompositeOperation = 'destination-out'; g.fillStyle = k.ramp(g, 0, y0 - 4, 0, y0 + 50, [[0, '#000'], [1, 'rgba(0,0,0,0)']]); g.fillRect(0, y0 - 10, 1080, 60);
});

/* Pines on the crest and on the slope, with snow on their branches and the sun on their right. */
function pine(g, k, x, y, h, dark = '#1e3a34') {
  for (let i = 0; i < 5; i++) {
    const top = y - h + i * h * .17, w = h * (.16 + i * .07), bottom = top + h * .32;
    g.fillStyle = k.ramp(g, x - w, 0, x + w, 0, [[0, k.blend(dark, '#000000', .3)], [.6, dark], [1, k.blend(dark, '#7aa08a', .4)]]); g.beginPath(); g.moveTo(x, top); g.lineTo(x + w, bottom); g.lineTo(x - w, bottom); g.fill();
    g.fillStyle = '#f4f8ff'; g.beginPath(); g.moveTo(x, top + 2); g.lineTo(x + w * .7, bottom - h * .07); g.quadraticCurveTo(x, bottom - h * .1, x - w * .5, bottom - h * .1); g.fill();
  }
  g.fillStyle = '#3a2418'; g.fillRect(x - h * .03, y - h * .06, h * .06, h * .08);
}
const trees = (k) => k.canvas(1080, 1920, (g) => {
  const r = k.rng(31);
  for (let i = 0; i < 22; i++) { const x = r() * 330 - 20, h = 50 + r() * 60; pine(g, k, x, crest(x) + 8 + r() * 10, h, '#28463e'); }
  for (let i = 0; i < 9; i++) { const x = 640 + r() * 400, h = 30 + r() * 30; pine(g, k, x, crest(x) + 4, h, '#3a5a54'); }
  for (const [x, y, h] of [[760, 930, 150], [850, 990, 200], [930, 900, 130], [40, 900, 180]]) pine(g, k, x, y, h);
  k.mist(g, 560, 760, '#c8d6ea', .45);
});

/* The city across the ice, small and blue in the haze. */
const city = (k) => k.canvas(1080, 200, (g) => {
  const r = k.rng(2), ground = 140;
  for (let x = 560; x < 1100;) { const w = 8 + r() * 22, h = 10 + r() * (x > 760 && x < 900 ? 70 : 34); g.fillStyle = k.blend('#8aa0c4', '#a8b8d4', r()); g.fillRect(x, ground - h, w, h); x += w + r() * 3; }
  g.fillStyle = '#8496bc'; g.fillRect(826, ground - 112, 20, 112); g.fillRect(830, ground - 124, 12, 14); g.beginPath(); g.moveTo(830, ground - 124); g.lineTo(836, ground - 146); g.lineTo(842, ground - 124); g.fill();
  g.fillStyle = k.alpha('#ffe6c8', .5); for (let x = 560; x < 1080; x += 4) if (r() < .3) g.fillRect(x, ground - 10 - r() * 40, 2, 70);
  k.mist(g, 20, 140, '#dfe6f2', .45);
});

/* His sled: brown slats on a frame, orange runners with a curl at the front, a rope. Seen from the front left, lit from the right. */
const sled = (k) => k.canvas(460, 300, (g) => {
  g.save(); g.filter = 'blur(10px)'; g.fillStyle = k.alpha('#5a6e9a', .55); g.beginPath(); g.ellipse(200, 236, 170, 24, -.06, 0, 7); g.fill(); g.restore();      // its shadow, to the left
  const runner = (dy, light) => { g.strokeStyle = light; g.lineWidth = 11; g.lineCap = 'round'; g.beginPath(); g.moveTo(40, 214 + dy); g.lineTo(330, 196 + dy); g.bezierCurveTo(400, 192 + dy, 420, 140 + dy, 380, 120 + dy); g.bezierCurveTo(360, 110 + dy, 346, 130 + dy, 362, 140 + dy); g.stroke(); };
  runner(-26, '#a8340c'); runner(0, '#e84e14');
  g.strokeStyle = '#ff9a5a'; g.lineWidth = 3; g.beginPath(); g.moveTo(44, 209); g.lineTo(330, 191); g.stroke();
  for (const x of [80, 170, 260, 320]) { g.fillStyle = '#5a2a10'; g.fillRect(x, 160, 9, 50); }
  for (let i = 0; i < 5; i++) {               // the slats
    const y = 128 + i * 14, x0 = 34 + i * 4, x1 = 344 - i * 2;
    g.fillStyle = k.ramp(g, x0, 0, x1, 0, [[0, '#5a2e14'], [.6, '#8a4a22'], [1, '#c87a40']]); g.beginPath(); g.roundRect(x0, y, x1 - x0, 11, 4); g.fill();
    g.fillStyle = k.alpha('#2a1206', .35); g.fillRect(x0 + 4, y + 8, x1 - x0 - 8, 3);
  }
  g.fillStyle = '#3a1a0a'; g.fillRect(30, 124, 320, 6); g.fillStyle = k.alpha('#ffffff', .85); g.beginPath(); g.ellipse(200, 128, 120, 5, -.02, 0, 7); g.fill();     // a little snow on it
  g.strokeStyle = '#d8c8a0'; g.lineWidth = 4; g.beginPath(); g.moveTo(360, 136); g.bezierCurveTo(420, 180, 380, 250, 300, 246); g.bezierCurveTo(240, 244, 250, 270, 290, 280); g.stroke();
}, 2);

/* The sign at the bottom of the run: a painted board on two posts, with snow on top. */
const sign = (k) => k.canvas(500, 500, (g) => {
  const x0 = 30, x1 = 450, y0 = 40, y1 = 320;
  g.save(); g.filter = 'blur(12px)'; g.fillStyle = k.alpha('#5a6e9a', .5); g.beginPath(); g.ellipse(170, 440, 150, 18, 0, 0, 7); g.fill(); g.restore();
  for (const x of [110, 370]) { g.fillStyle = k.ramp(g, x - 14, 0, x + 14, 0, [[0, '#3a2010'], [.7, '#6a3c1c'], [1, '#a8683a']]); g.fillRect(x - 14, y1 - 10, 28, 130); }
  g.fillStyle = k.ramp(g, x0, 0, x1, 0, [[0, '#d8c8a8'], [.6, '#f4e8d0'], [1, '#fff6e4']]); g.beginPath(); g.roundRect(x0, y0, x1 - x0, y1 - y0, 10); g.fill();
  for (let y = y0 + 72; y < y1; y += 72) { g.fillStyle = k.alpha('#8a6a4a', .35); g.fillRect(x0, y, x1 - x0, 3); }
  g.strokeStyle = '#5a2e14'; g.lineWidth = 12; g.beginPath(); g.roundRect(x0 + 6, y0 + 6, x1 - x0 - 12, y1 - y0 - 12, 8); g.stroke();
  g.strokeStyle = '#e84e14'; g.lineWidth = 4; g.beginPath(); g.roundRect(x0 + 20, y0 + 20, x1 - x0 - 40, y1 - y0 - 40, 4); g.stroke();
  k.stipple(g, k.rng(6), 50000, (x, y) => [.25, '#8a6a4a', .25]);
  g.fillStyle = k.ramp(g, 0, y0 - 26, 0, y0 + 8, [[0, '#ffffff'], [1, '#c8d4ec']]); g.beginPath(); g.moveTo(x0 - 6, y0 + 8); for (let x = x0; x <= x1; x += 14) g.lineTo(x, y0 - 10 - 12 * Math.abs(Math.sin(x * .021)) - 4 * Math.sin(x * .09)); g.lineTo(x1 + 6, y0 + 8); g.fill();
  g.fillStyle = k.ramp(g, 0, y1 + 80, 0, y1 + 150, [[0, '#ffffff'], [1, k.alpha('#e8eef8', 0)]]); g.beginPath(); g.ellipse(240, y1 + 140, 220, 46, 0, Math.PI, 0); g.fill();     // snow drifted against the posts
}, 2);

/* A wooden snow fence close to the lens, along the bottom. */
const fence = (k) => k.canvas(1080, 500, (g) => {
  const r = k.rng(14); g.filter = 'blur(5px)';
  g.strokeStyle = '#4a3428'; g.lineWidth = 6; for (const y of [120, 300]) { g.beginPath(); g.moveTo(-20, y + 60); g.bezierCurveTo(300, y, 700, y + 30, 1100, y - 40); g.stroke(); }
  for (let x = -10; x < 1100; x += 46) { const top = 150 + 36 * Math.sin(x * .004) - x * .05 + r() * 14; g.fillStyle = k.ramp(g, x, 0, x + 30, 0, [[0, '#2a1a12'], [.7, '#5a3e2c'], [1, '#8a6448']]); g.beginPath(); g.moveTo(x, top + 8); g.lineTo(x + 15, top); g.lineTo(x + 30, top + 8); g.lineTo(x + 30, 500); g.lineTo(x, 500); g.fill(); g.fillStyle = '#f4f8ff'; g.beginPath(); g.ellipse(x + 15, top + 2, 17, 7, 0, 0, 7); g.fill(); }
  g.fillStyle = k.ramp(g, 0, 300, 0, 500, [[0, '#e8eef8'], [1, '#c4d0e6']]); g.beginPath(); g.moveTo(0, 500); g.lineTo(0, 400); g.bezierCurveTo(300, 330, 700, 420, 1080, 360); g.lineTo(1080, 500); g.fill();
});

const WORLD = `
float crest(float x){ return 556.+190.*pow(x/1080.,1.4)+14.*sin(x*.011)+8.*sin(x*.031+1.); }
vec3 sky(vec2 p){ float q=clamp(p.y/700.,0.,1.); vec3 c=mix(vec3(.50,.68,.88),vec3(.80,.87,.95),smoothstep(0.,.7,q)); c=mix(c,vec3(.99,.90,.80),smoothstep(.6,1.,q));
  c+=vec3(1.,.78,.5)*exp(-length((p-vec2(1010.,600.))*vec2(1.,1.4))/260.)*.5;
  float cl=fb(vec2(p.x*.003+t*.004,p.y*.012)); c=mix(c,vec3(1.,.97,.94),smoothstep(.58,.8,cl)*smoothstep(150.,400.,p.y)*smoothstep(640.,420.,p.y)*.7); return c; }
vec3 snow(vec2 p, float y0){
  float d=p.y-y0; vec2 a=vec2(.0022,.006)/(.25+(p.y-560.)/700.);
  float H0=fb(p*a)*60., Hx=fb((p+vec2(4.,0.))*a)*60., Hy=fb((p+vec2(0.,4.))*a)*60.;
  float lit=clamp(.82+((Hx-H0)/4.)*1.1-((Hy-H0)/4.)*.3,0.,1.2);
  vec3 c=mix(vec3(.68,.76,.92),vec3(1.,.98,.95),lit); c=mix(c,vec3(.80,.86,.96),exp(-d/30.)*.5);
  vec2 g=floor(p/2.); c+=step(.995,h(g))*(.5+.5*sin(t*3.+h(g+1.)*40.))*smoothstep(.8,1.1,lit)*.9; return c; }
vec4 pixel(vec2 p){
  vec3 c=sky(p);
  if(p.y>640.){ float d=p.y-640.; vec3 ice=mix(vec3(.78,.85,.94),vec3(.90,.93,.98),n(vec2(p.x*.01,d*.2))); ice+=vec3(1.,.8,.55)*exp(-abs(p.x-1000.)/120.)*.25*exp(-d/40.); c=ice; }
  c=over(c,at(cityl,p));
  float y0=crest(p.x); if(p.y>y0) c=snow(p,y0);
  c=over(c,at(world,p)); return vec4(c,1.); }`;

export function setup(k) { const pts = path(); return { pts, run: run(k, pts), trees: trees(k), city: city(k), sled: sled(k), sign: sign(k), fence: fence(k) }; }

export function draw(k, t, s) {
  const pick = k.stat('shedeur_draft_pick'), n = pick.value;
  const cityl = k.layer('cityl'), world = k.layer('world'), type = k.layer('type'), front = k.layer('front');
  cityl.drawImage(s.city, 0, 500, 1080, 200);
  world.drawImage(s.trees, 0, 0, 1080, 1920); world.drawImage(s.run, 0, 0, 1080, 1920);
  /* the flags: one per pick, evenly spaced along the run, so they crowd together far up the hill */
  const flags = []; for (let i = 0; i < n; i++) { const pt = at(s.pts, i / (n - 1)), [X, Z] = side(pt, WIDE / 2 + .07); flags.push([X, Z, i]); }
  flags.sort((a, b) => b[1] - a[1]);                                  // far ones first
  for (const [X, Z, i] of flags) {
    const [x, y] = see([X, Z]), mine = i === n - 1, h = (mine ? 150 : 100) / Z, f = (mine ? 62 : 30) / Z, wave = Math.sin(t * 4 + i * .7) * .25;
    if (Z < 3) { world.fillStyle = k.alpha('#5a6e9a', .35); world.beginPath(); world.ellipse(x - 22 / Z, y, 24 / Z, 4 / Z, 0, 0, 7); world.fill(); }
    world.fillStyle = mine ? '#3a2418' : '#4a3a34'; world.fillRect(x - Math.max(.5, 1.6 / Z), y - h, Math.max(1, (mine ? 5 : 3.2) / Z), h);
    world.fillStyle = mine ? '#e03e0a' : i % 2 ? '#f2551c' : '#ff7a3a'; world.beginPath(); world.moveTo(x, y - h); world.quadraticCurveTo(x + f * .6, y - h + f * (.2 + wave * .3), x + f * 1.2, y - h + f * .35); world.lineTo(x, y - h + f * .62); world.fill();
  }
  /* his sled, stopped at the end of the run */
  const [ex, ey] = see(WAY.at(-1)); world.drawImage(s.sled, ex - 400, ey - 216, 460, 300);
  world.drawImage(s.sign, 540, 900, 500, 500);

  /* the words: his name in the sky, the question under it, and the pick painted on the sign */
  k.text(type, 'SHEDEUR', 510, 352, { font: 'number', size: 200, color: '#22304a', align: 'center', fit: 860 });
  k.text(type, 'THE NEXT PURDY?', 510, 438, { font: 'label', size: 58, color: '#e84e14', align: 'center', track: .06, fit: 800 });
  k.text(type, k.say('{}TH', pick), 780, 1120, { font: 'number', size: 150, color: '#3a1e0e', align: 'center', fit: 340 });
  k.text(type, pick.label.upper(), 780, 1170, { font: 'label', size: 22, color: '#5a3a24', align: 'center', track: .04, fit: 340 });

  front.drawImage(s.fence, 0, 1610, 1080, 420);
  for (let i = 0; i < 70; i++) { const r = k.rng(500 + i), z = r(), x = (r() * 1140 - 30 + t * (8 + 20 * z)) % 1140 - 30, y = (r() * 1960 + t * (30 + 90 * z)) % 1960 - 20, rr = .8 + z * z * 3.5; front.fillStyle = k.alpha('#ffffff', .5 + .4 * z); front.beginPath(); front.arc(x, y, rr, 0, 7); front.fill(); }
  const view = k.pass(WORLD, { cityl, world }, { to: 'view' });
  k.finish([view, type, front], { print: .35, paper: .45, grain: .03, vignette: .22, glow: .2, from: .9 });
}
