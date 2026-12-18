/* A sliver of moon. Griffith Observatory on its ridge on a clear December night, seen from the trail above it, with the lights of
   the LA basin spread out beyond it to the haze, downtown on the left. Over it stands a crescent moon in Aries, the Ram, drawn as on
   a planetarium chart: the lit part of the moon is as much of its face as the playoff odds. The sun has just set in the west, on
   the right, so the moon's lit edge and the domes' rims face that way; the building glows in its floodlights.
   A place for a film: the camera can rise from the city to the observatory and on up to the moon, or slide along the ridge. */
const W = 1080, H = 1920, HZ = 1010;                   // the horizon, where the city ends in haze
const MOON = [400, 420], MR = 180;                     // the moon, and its radius
const SUN = [.8, .6];                                  // the way to the sun, set in the west: down and to the right
const ARIES = [[110, 610, .55], [690, 205, 1], [790, 245, .8], [832, 300, .55]];      // Botein, Hamal, Sheratan, Mesarthim: where, and how bright

/* The basin at night: a dark plain to the horizon, a grid of streets in sodium light that thins out toward us, the boulevards and a
   freeway brighter, downtown standing up out of the haze on the left. Seen from a little above, like everything here. */
function city(k) {
  return k.canvas(W, H, (g) => {
    const r = k.rng(21), F = 600, at = (X, Z) => [540 + F * X / Z, HZ + F / Z];
    g.fillStyle = k.ramp(g, 0, HZ, 0, H, [[0, '#3a2232'], [.06, '#1a1226'], [.4, '#0b0a16'], [1, '#05060c']]); g.fillRect(0, HZ, W, H - HZ);
    k.land(g, (x) => HZ - 6 - Math.max(0, x - 700) * .05 + k.hill(x * 3, 5, 5), 640, W, HZ + 2, '#2a1c30');            // the hills of Palos Verdes, far off
    const glow = (x, y, rad, c, a) => { g.fillStyle = k.ball(g, x, y, rad, [[0, k.alpha(c, a)], [1, k.alpha(c, 0)]], x, y); g.fillRect(x - rad, y - rad, rad * 2, rad * 2); };
    g.globalCompositeOperation = 'lighter';
    const inks = ['#ffb35a', '#ffb35a', '#ffa848', '#ffc070', '#ffe6b8', '#ffe6b8', '#bcd4ff', '#ff6a4a', '#9affc0', '#ffb35a'];
    for (let i = 0; i < 30000; i++) {
      const Z = 1.3 * Math.pow(80 / 1.3, r()), across = r() < .55, X = across ? (r() - .5) * 2.2 * Z : Math.round((r() - .5) * 2.2 * Z / .32) * .32, ZZ = across ? Math.round(Z / .22) * .22 : Z;
      const [x, y] = at(X, ZZ); if (x < -4 || x > W + 4 || ZZ < 1.3) continue;
      const rad = Math.max(.6, 7 / ZZ), c = inks[Math.floor(r() * 10)];
      g.globalAlpha = (.35 + .65 * r()) * Math.min(1, 1.4 - ZZ / 90); g.fillStyle = c; g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill();
      if (ZZ < 5 && r() < .3) { g.globalAlpha = .5; glow(x, y, rad * 5, c, .25); }
    }
    g.globalAlpha = 1;
    for (const X of [-7, -2.6, 3.4, 9.8]) for (let Z = 1.4; Z < 80; Z *= 1.012) { const [x, y] = at(X, Z); g.fillStyle = 'rgba(255,190,110,.55)'; g.beginPath(); g.arc(x, y, Math.max(.7, 6 / Z), 0, 7); g.fill(); }
    for (const Z of [2.6, 4.1, 6.6, 11, 19, 33]) { const [x0, y] = at(-3 * Z, Z), [x1] = at(3 * Z, Z); g.strokeStyle = 'rgba(255,180,100,.35)'; g.lineWidth = Math.max(.8, 5 / Z); g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke(); }
    // a freeway winding off toward downtown: white headlights one way, red tail lights the other
    const fwy = []; for (let s = 0; s <= 1; s += .004) { const Z = 1.6 + s * 55, X = -1.2 - 6 * s + 3.2 * Math.sin(s * 5.2); fwy.push(at(X, Z)); }
    for (const [dx, c, wd] of [[-1.2, 'rgba(255,240,220,.7)', 3], [1.2, 'rgba(255,70,50,.7)', 3]]) { g.strokeStyle = c; g.lineWidth = wd; g.beginPath(); fwy.forEach(([x, y], i) => { const o = dx * Math.max(.2, 1 - i / fwy.length); i ? g.lineTo(x + o, y) : g.moveTo(x + o, y); }); g.stroke(); }
    g.globalCompositeOperation = 'source-over';
    // downtown, out of the haze on the horizon at the left
    const towers = [[88, 26, 92], [118, 22, 128], [142, 30, 176], [176, 20, 112], [198, 34, 150], [236, 24, 104], [262, 18, 132], [284, 28, 86], [316, 20, 64]];
    for (const [x, w, h] of towers) {
      g.fillStyle = k.ramp(g, x, 0, x + w, 0, [[0, '#120e22'], [.7, '#1c1630'], [1, '#2e2238']]); g.fillRect(x, HZ - h, w, h + 4);
      for (let yy = HZ - h + 6; yy < HZ - 6; yy += 5) for (let xx = x + 3; xx < x + w - 2; xx += 4) if (r() < .42) { g.fillStyle = r() < .8 ? 'rgba(255,214,150,.75)' : 'rgba(200,220,255,.7)'; g.fillRect(xx, yy, 1.6, 2); }
      g.fillStyle = '#ff3a2a'; g.beginPath(); g.arc(x + w / 2, HZ - h - 2, 1.8, 0, 7); g.fill();
    }
    g.fillStyle = k.ramp(g, 0, HZ - 90, 0, HZ + 40, [[0, 'rgba(255,150,110,0)'], [.65, 'rgba(255,150,110,.22)'], [1, 'rgba(255,160,120,.05)']]); g.fillRect(0, HZ - 90, W, 130);
  }, 2);
}

/* The ridge and the observatory on it: the long cream building lit from below, the big planetarium dome and the two telescope
   domes in dark copper with the afterglow on their right edges, the lit doors and windows, the lawn and the monument in front. */
function ridge(k) {
  return k.canvas(W, H, (g) => {
    const r = k.rng(8);
    const crest = (x) => 1268 + Math.max(0, 250 - x) * .9 + Math.max(0, x - 950) * 1.3 + k.hill(x * 2.5, 3, 10) * (Math.abs(x - 600) > 340 ? 1 : 0);
    k.land(g, crest, -10, W + 10, H, '#0a0d1a');                                                          // the ridge
    k.land(g, (x) => crest(x) + 70 + k.hill(x * 3, 9, 26), -10, W + 10, H, '#080b16');                    // a fold below it
    // the road that winds up the left flank to the observatory, with its lamps
    const road = []; for (let s = 0; s <= 1; s += .01) road.push([250 - 150 * s - 70 * Math.sin(s * 8), 1292 + s * 120]);
    g.strokeStyle = 'rgba(120,110,100,.3)'; g.lineWidth = 6; g.beginPath(); road.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
    g.globalCompositeOperation = 'lighter';
    road.forEach(([x, y], i) => { if (i % 9 === 4) { g.fillStyle = k.ball(g, x, y, 14, [[0, 'rgba(255,200,130,.8)'], [1, 'rgba(255,190,120,0)']], x, y); g.fillRect(x - 14, y - 14, 28, 28); } });
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = k.ramp(g, 0, 1262, 0, 1420, [[0, '#2a3a2c'], [1, '#0c1210']]); g.beginPath(); g.ellipse(600, 1300, 380, 52, 0, 0, 7); g.fill();     // the lawn
    g.strokeStyle = 'rgba(230,210,170,.35)'; g.lineWidth = 6; g.beginPath(); g.moveTo(600, 1262); g.lineTo(600, 1352); g.stroke();
    const wall = (x0, x1, y0, y1) => { g.fillStyle = k.ramp(g, 0, y0, 0, y1, [[0, '#6e6252'], [.45, '#a8987c'], [1, '#e2cfa6']]); g.fillRect(x0, y0, x1 - x0, y1 - y0); };
    const dome = (cx, cy, R) => {
      g.fillStyle = k.ramp(g, cx - R, 0, cx + R, 0, [[0, '#121a22'], [.55, '#26343c'], [.85, '#4a5a5e'], [1, '#c8a070']]); g.beginPath(); g.arc(cx, cy, R, Math.PI, 0); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1.5; for (let i = 1; i < 8; i++) { const a = Math.PI * i / 8; g.beginPath(); g.ellipse(cx, cy, R * Math.abs(Math.cos(a)), R, 0, Math.PI, 0); g.stroke(); }
      g.strokeStyle = 'rgba(255,200,140,.55)'; g.lineWidth = 2.5; g.beginPath(); g.arc(cx, cy, R - 1, -Math.PI * .42, -.02); g.stroke();
      g.fillStyle = '#b8a888'; g.fillRect(cx - R - 4, cy - 2, R * 2 + 8, 8);
    };
    // the wings and their towers, the long front, the drum, then the domes on top
    wall(250, 352, 1168, 1262); wall(848, 950, 1168, 1262); wall(330, 870, 1150, 1262); wall(492, 708, 1084, 1150);
    g.fillStyle = 'rgba(60,40,20,.18)'; for (let x = 500; x < 708; x += 16) g.fillRect(x, 1090, 5, 54);                 // the drum's pilasters
    for (const x of [262, 284, 306, 328, 862, 884, 906, 928]) { g.fillStyle = 'rgba(40,28,16,.22)'; g.fillRect(x, 1176, 4, 80); }
    for (let x = 352; x < 848; x += 30) if (Math.abs(x - 600) > 60) {                                                    // the tall lit windows
      g.fillStyle = k.ramp(g, 0, 1176, 0, 1246, [[0, '#ffd890'], [1, '#ff9a40']]); g.beginPath(); g.roundRect(x + 8, 1178, 12, 64, [6, 6, 0, 0]); g.fill();
    }
    g.fillStyle = '#e8dcc0'; g.fillRect(548, 1160, 104, 102); g.fillStyle = k.ramp(g, 0, 1180, 0, 1262, [[0, '#ffe2a0'], [1, '#ffa040']]); g.beginPath(); g.roundRect(574, 1182, 52, 80, [26, 26, 0, 0]); g.fill();
    g.fillStyle = '#efe2c4'; g.fillRect(326, 1144, 548, 8); g.fillRect(246, 1162, 110, 7); g.fillRect(844, 1162, 110, 7);
    dome(600, 1084, 118); dome(301, 1168, 50); dome(899, 1168, 50);
    // the monument on the lawn: a slim column with a small sphere, lit from below
    g.fillStyle = k.ramp(g, 590, 0, 612, 0, [[0, '#6a5a48'], [.5, '#f0e2c0'], [1, '#8a7a62']]); g.fillRect(591, 1196, 18, 150); g.fillRect(584, 1340, 32, 12);
    g.fillStyle = '#f4e8c8'; g.beginPath(); g.arc(600, 1190, 9, 0, 7); g.fill();
    // floodlights and lamps along the terrace, and their pools of light
    // the floodlights' beams washing up the front from the terrace, and the lamps along it
    g.globalCompositeOperation = 'lighter';
    for (const x of [276, 330, 400, 470, 730, 800, 870, 924]) { g.fillStyle = k.ramp(g, 0, 1262, 0, 1150, [[0, 'rgba(255,196,120,.30)'], [1, 'rgba(255,196,120,0)']]); g.beginPath(); g.moveTo(x - 6, 1262); g.lineTo(x + 6, 1262); g.lineTo(x + 30, 1150); g.lineTo(x - 30, 1150); g.fill(); }
    for (const x of [262, 300, 360, 430, 500, 700, 770, 840, 900, 938]) { g.fillStyle = k.ball(g, x, 1268, 18, [[0, 'rgba(255,214,150,.8)'], [1, 'rgba(255,200,120,0)']], x, 1268); g.fillRect(x - 18, 1250, 36, 36); }
    g.globalCompositeOperation = 'source-over';
    // oaks and pines down the slopes on both sides: dark clumps, one behind the other, with the city's glow on their crowns
    const clump = (x, y, R, c) => { g.fillStyle = c; g.beginPath(); for (let a = 0; a <= Math.PI * 2 + .01; a += .26) { const w = R * (.78 + .3 * Math.sin(a * 5 + x) * Math.sin(a * 3 + y)); g.lineTo(x + Math.cos(a) * w, y + Math.sin(a) * w * .72); } g.fill(); };
    for (let i = 0; i < 90; i++) {
      const side = i % 2 ? 1 : -1, x = side < 0 ? r() * 300 : 800 + r() * 300, edge = side < 0 ? 1268 + (250 - Math.min(250, x)) * .9 : 1268 + Math.max(0, x - 950) * 1.3, y = edge + 30 + r() * 160, R = 18 + r() * 26;
      clump(x, y, R, k.blend('#0a0d1a', '#2a2030', .25 * r())); g.save(); g.globalCompositeOperation = 'source-atop'; clump(x - R * .2, y + R * .25, R * .9, 'rgba(3,4,10,.6)'); g.restore();
    }
    k.stipple(g, r, 40000, (x, y) => [y > 1060 ? .4 : 0, '#000000', .3]);
  }, 2);
}

/* The trail at the bottom, under us: chaparral and a yucca, near and black, with the moon's cold light on their tops. */
const brush = (k) => k.canvas(W, H, (g) => {
  const r = k.rng(3), bushes = [];
  for (let x = -40; x < W + 60; x += 34 + r() * 40) bushes.push([x, 1640 + 50 * Math.sin(x * .008 + 1) + r() * 40, 46 + r() * 60]);
  g.fillStyle = '#020308'; g.fillRect(0, 1700, W, H);
  for (const [x, y, R] of bushes) {                                                       // sage and buckwheat: ragged domes of small leaves
    g.fillStyle = '#020308'; g.beginPath(); g.moveTo(x - R, y + R);
    for (let a = Math.PI; a <= Math.PI * 2 + .01; a += .09) { const w = R * (.86 + .14 * r()); g.lineTo(x + Math.cos(a) * w + (r() - .5) * 6, y + Math.sin(a) * w * .75 + (r() - .5) * 6); }
    g.lineTo(x + R, y + R); g.fill();
    g.strokeStyle = 'rgba(160,180,235,.16)'; g.lineWidth = 1.6; g.beginPath(); for (let a = Math.PI * 1.05; a < Math.PI * 1.5; a += .09) { const w = R * .97; g.lineTo(x + Math.cos(a) * w, y + Math.sin(a) * w * .75); } g.stroke();
    for (let i = 0; i < 9; i++) { const a = Math.PI * (1.1 + r() * .8), L = R * (.3 + r() * .5), bx = x + Math.cos(a) * R * .8, by = y + Math.sin(a) * R * .6; g.strokeStyle = '#020308'; g.lineWidth = 2; g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + Math.cos(a) * L, by + Math.sin(a) * L); g.stroke(); }
  }
});

export function setup(k) { return { odds: k.stat('rams_playoff_odds'), city: city(k), ridge: ridge(k), brush: brush(k) }; }

const SKY = `
vec4 pixel(vec2 p){
  float q=p.y/hz;
  vec3 c=mix(vec3(.010,.020,.075),vec3(.030,.060,.170),smoothstep(0.,.62,q));
  c=mix(c,vec3(.15,.12,.26),smoothstep(.58,.93,q));
  c=mix(c,vec3(.66,.34,.27),smoothstep(.86,1.,q)*.85);
  c+=vec3(.20,.32,.55)*smoothstep(.7,1.,q)*smoothstep(380.,1080.,p.x)*.22;
  vec2 g=floor(p/3.); float s=h(g), tw=.55+.45*sin(t*2.6+s*50.);
  c+=vec3(.92,.94,1.)*step(.9962,s)*tw*pow(1.-q,1.6)*.9;
  c+=vec3(.9,.9,1.)*step(.99935,h(floor(p/5.)+3.1))*pow(1.-q,1.2)*.9;
  float cl=fb(vec2(p.x*.0021+t*.008,p.y*.010));
  c=mix(c,vec3(.44,.25,.27),smoothstep(.55,.85,cl)*smoothstep(.72,.96,q)*.45);
  vec2 d=(p-moon)/mr; float r=length(d), u=dot(d,sun), v=dot(d,vec2(-sun.y,sun.x));
  float alb=.80+.20*fb(d*3.4+3.)-.22*smoothstep(.45,.72,fb(d*1.7+vec2(7.,2.)))-.08*smoothstep(.6,.8,fb(d*6.+1.));
  float term=kk*sqrt(max(0.,1.-v*v)), lit=smoothstep(-.025,.025,u-term), limb=sqrt(max(0.,1.-r*r));
  vec3 m=mix(vec3(.15,.18,.27)*alb*(.6+.4*limb),vec3(1.,.97,.88)*alb*(.5+.5*limb)*1.22,lit);
  m+=vec3(.25,.3,.45)*smoothstep(.9,1.,r)*(1.-lit)*.35;
  c+=vec3(1.,.93,.78)*exp(-max(r-1.,0.)*3.)*.11*smoothstep(-.2,1.,u)*step(1.,r);
  c+=vec3(.75,.82,1.)*exp(-max(r-1.,0.)*10.)*.07*step(1.,r);
  c=mix(c,m,smoothstep(1.,.99,r));
  c+=vec3(.55,.62,.85)*smoothstep(.012,0.,abs(r-1.))*.22;
  return vec4(c,1.); }`;

export function draw(k, t, s) {
  const { odds } = s, chart = k.layer('chart'), city = k.layer('city'), ridge = k.layer('ridge'), near = k.layer('near');
  city.drawImage(s.city, 0, 0, W, H); ridge.drawImage(s.ridge, 0, 0, W, H); near.drawImage(s.brush, 0, 0, W, H);

  /* the planetarium's chart: faint deco arcs across the sky, the Ram's stars and the lines between them, behind the moon */
  chart.strokeStyle = 'rgba(246,201,106,.07)'; chart.lineWidth = 1.5;
  for (let R = 900; R < 2400; R += 150) { chart.beginPath(); chart.arc(540, 2500, R, Math.PI * 1.15, Math.PI * 1.85); chart.stroke(); }
  for (let a = -.5; a <= .5; a += .1) { chart.beginPath(); chart.moveTo(540, 2500); chart.lineTo(540 + Math.sin(a) * 2500, 2500 - Math.cos(a) * 2500); chart.stroke(); }
  chart.save(); chart.beginPath(); chart.rect(0, 0, W, H); chart.arc(MOON[0], MOON[1], MR + 6, 0, Math.PI * 2, true); chart.clip('evenodd');      // the lines go behind the moon
  chart.strokeStyle = 'rgba(246,201,106,.5)'; chart.lineWidth = 2; chart.setLineDash([2, 7]); chart.beginPath(); ARIES.forEach(([x, y], i) => (i ? chart.lineTo(x, y) : chart.moveTo(x, y))); chart.stroke(); chart.setLineDash([]);
  chart.restore();
  chart.globalCompositeOperation = 'lighter';
  ARIES.forEach(([x, y, b], i) => {
    const tw = .85 + .15 * Math.sin(t * 3 + i * 2), R = 26 * b * tw;
    chart.fillStyle = k.ball(chart, x, y, R, [[0, 'rgba(255,248,230,.95)'], [.18, 'rgba(255,230,180,.45)'], [1, 'rgba(255,220,160,0)']], x, y); chart.fillRect(x - R, y - R, R * 2, R * 2);
    chart.strokeStyle = `rgba(255,240,210,${.5 * b})`; chart.lineWidth = 1.2; chart.beginPath(); chart.moveTo(x - R * 1.4, y); chart.lineTo(x + R * 1.4, y); chart.moveTo(x, y - R * 1.4); chart.lineTo(x, y + R * 1.4); chart.stroke();
  });
  chart.globalCompositeOperation = 'source-over';

  /* the note on the chart: a leader from the lit edge of the moon to the odds */
  const [ex, ey] = [MOON[0] + MR * SUN[0] * 1.03, MOON[1] + MR * SUN[1] * 1.03];
  chart.strokeStyle = 'rgba(246,201,106,.8)'; chart.lineWidth = 2; chart.beginPath(); chart.moveTo(ex, ey); chart.lineTo(ex + 60, ey - 58); chart.lineTo(668, ey - 58); chart.stroke();
  chart.fillStyle = '#f6c96a'; chart.beginPath(); chart.arc(ex, ey, 4.5, 0, 7); chart.fill();
  k.text(chart, k.say('{}%', odds), 812, 478, { font: 'number', size: 150, align: 'center', color: '#fff3d6', fit: 280 });
  k.text(chart, 'CHANCE TO MAKE', 812, 522, { font: 'label', size: 27, align: 'center', color: '#e6c98a', track: .08 });
  k.text(chart, 'THE PLAYOFFS', 812, 558, { font: 'label', size: 27, align: 'center', color: '#e6c98a', track: .08 });

  /* the name in the stars, and the question */
  k.text(chart, 'RAMS', 540, 838, { font: 'number', size: k.fill('RAMS', 850), align: 'center', color: k.ramp(chart, 0, 640, 0, 840, [[0, '#fff1c8'], [1, '#e8b04a']]) });
  k.text(chart, 'Still a playoff path?', 540, 900, { font: 'label', size: 44, align: 'center', color: '#dfe4f6' });

  const sky = k.pass(SKY, { hz: HZ, moon: MOON, mr: MR, sun: SUN, kk: 1 - 2 * odds.value / 100 }, { to: 'sky' });
  k.finish([sky, chart, city, ridge, near], { print: .2, paper: .12, grain: .035, vignette: .38, glow: .45, from: .7 });
}
