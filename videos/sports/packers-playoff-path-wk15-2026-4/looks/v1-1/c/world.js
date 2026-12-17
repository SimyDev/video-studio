/* Frozen thermometer. A December morning in Wisconsin: an old enamel thermometer is screwed to the red boards of a barn, the low
   sun comes from the right, icicles hang from the eave and the snow is banked against the wall. The thermometer's scale is the NFC,
   one mark per place, down to Green Bay's. The red line has sunk to the bottom mark, under the band painted where the playoffs end.
   The record is painted on the enamel, the place is painted next to where the red line stopped. Room for the camera: along the
   barn wall, where more thermometers, signs and windows can hang, and down into the snow. */
const X0 = 130, X1 = 710, TOP = 190, R = (X1 - X0) / 2, CX = (X0 + X1) / 2, FLAT = TOP + R, BOT = 1360;
const TX = 262, TUBE0 = 470, BULB = 1240;
const Y = (i) => 530 + (i - 1) * 76;                   // the mark of the i-th place
const RED = '#cf2a1c', GREEN = '#1f4a36', ENAMEL = '#f1e8d4';
const SHAPE = (g) => { g.beginPath(); g.moveTo(X0, FLAT); g.arc(CX, FLAT, R, Math.PI, 0); g.lineTo(X1, BOT - 30); g.quadraticCurveTo(X1, BOT, X1 - 30, BOT); g.lineTo(X0 + 30, BOT); g.quadraticCurveTo(X0, BOT, X0, BOT - 30); g.closePath(); };

/* The barn: vertical boards of red paint gone to grey wood in places, the eave with its cap of snow and icicles. */
const barn = (k) => k.canvas(1080, 1920, (g) => {
  const r = k.rng(21);
  for (let x = -30, i = 0; x < 1100; x += 118, i++) {
    const w = 114, base = k.blend('#8e2a1f', i % 2 ? '#7a2218' : '#9a3424', r());
    g.fillStyle = '#1a0806'; g.fillRect(x - 4, 0, 4, 1920);
    g.fillStyle = k.ramp(g, x, 0, x + w, 0, [[0, k.blend(base, '#2a0a06', .3)], [.15, base], [.92, k.blend(base, '#e07050', .12)], [1, k.blend(base, '#ffb080', .3)]]); g.fillRect(x, 0, w, 1920);
    for (let j = 0; j < 4; j++) {         // paint worn away along the grain, grey wood under it: ragged, long and thin
      const py = r() * 1900, ph = 120 + r() * 420, px = x + 10 + r() * (w - 20), pw = 8 + r() * 34, pts = [];
      for (let q = 0; q < 28; q++) { const a = q / 28 * Math.PI * 2, jag = .55 + r() * .6; pts.push([px + Math.cos(a) * pw / 2 * jag, py + Math.sin(a) * ph / 2 * (.8 + r() * .3)]); }
      const path = () => { g.beginPath(); pts.forEach(([a, b], q) => (q ? g.lineTo(a, b) : g.moveTo(a, b))); g.closePath(); };
      g.save(); g.beginPath(); g.rect(x, 0, w, 1920); g.clip();
      g.save(); g.translate(1.5, 2.5); path(); g.fillStyle = k.alpha('#2a0a06', .5); g.fill(); g.restore();
      path(); g.fillStyle = k.ramp(g, px - pw / 2, 0, px + pw / 2, 0, [[0, '#6a6358'], [1, '#a8a090']]); g.fill();
      g.save(); path(); g.clip(); for (let l = 0; l < 5; l++) { g.strokeStyle = k.alpha('#3e382e', .55); g.lineWidth = 1; g.beginPath(); const lx = px - pw / 2 + r() * pw; g.moveTo(lx, py - ph / 2); g.bezierCurveTo(lx + 3, py - ph / 6, lx - 3, py + ph / 6, lx + 1, py + ph / 2); g.stroke(); } g.restore();
      g.restore();
    }
    for (let l = 0; l < 14; l++) { const lx = x + r() * w; g.strokeStyle = k.alpha(r() < .5 ? '#3a0c08' : '#c05a40', .25); g.lineWidth = 1 + r(); g.beginPath(); g.moveTo(lx, 0); g.bezierCurveTo(lx + 6, 600, lx - 6, 1300, lx + 3, 1920); g.stroke(); }
    for (const ny of [420, 1020, 1620]) for (const nx of [x + 22, x + w - 22]) { g.fillStyle = '#2a1410'; g.beginPath(); g.arc(nx, ny, 5, 0, 7); g.fill(); g.fillStyle = k.alpha('#6a3018', .4); g.fillRect(nx - 2, ny + 4, 4, 40 + r() * 60); }
  }
  g.fillStyle = k.ramp(g, 0, 0, 1080, 0, [[0, k.alpha('#14204a', .38)], [.55, k.alpha('#14204a', .05)], [1, k.alpha('#ffc080', .14)]]); g.fillRect(0, 0, 1080, 1920);
  // the eave: a fascia board, a cap of snow on it, icicles under it
  g.fillStyle = k.alpha('#000000', .45); g.fillRect(0, 96, 1080, 26);
  g.fillStyle = k.ramp(g, 0, 40, 0, 100, [[0, '#5a4a3e'], [1, '#2a1e18']]); g.fillRect(0, 40, 1080, 60);
  g.fillStyle = k.ramp(g, 0, -10, 0, 60, [[0, '#ffffff'], [.7, '#dfe8f4'], [1, '#9fb2cc']]); g.beginPath(); g.moveTo(0, -10); for (let x = 0; x <= 1080; x += 20) g.lineTo(x, 44 + 8 * Math.sin(x * .02) + 5 * Math.sin(x * .07)); g.lineTo(1080, -10); g.fill();
  for (let x = 6; x < 1080;) {
    const over = x > X0 - 20 && x < X1 + 20, big = r() < .22, len = over ? 10 + r() * 60 : big ? 160 + r() * 200 : 14 + r() * 70, w = big ? 9 + r() * 8 : 3 + r() * 7; x += w * 2 + r() * 40;
    g.fillStyle = k.ramp(g, x - w, 0, x + w, 0, [[0, k.alpha('#8aa8c8', .75)], [.55, k.alpha('#e8f2fc', .9)], [.8, k.alpha('#ffffff', .95)], [1, k.alpha('#a8c0dc', .8)]]);
    g.beginPath(); g.moveTo(x - w, 96); g.quadraticCurveTo(x - w * .3, 96 + len * .6, x + (r() - .5) * 3, 96 + len); g.quadraticCurveTo(x + w * .3, 96 + len * .6, x + w, 96); g.fill();
  }
}, 1);

/* The thermometer: cream enamel with a green border, chips and rust where it's old, a glass tube in a slot, marks for the places. */
const thermometer = (k, places) => k.canvas(1080, 1920, (g) => {
  const r = k.rng(33);
  g.save(); g.filter = k.blur(14); g.fillStyle = k.alpha('#120404', .6); g.translate(-40, 30); SHAPE(g); g.fill(); g.restore();          // its shadow, to the left
  g.save(); SHAPE(g); g.clip();
  g.fillStyle = k.ramp(g, X0, 0, X1, 0, [[0, '#d9ccb4'], [.5, ENAMEL], [1, '#fff8ea']]); g.fillRect(0, 0, 1080, 1920);
  g.fillStyle = k.ramp(g, 0, TOP, 0, BOT, [[0, k.alpha('#ffffff', .1)], [1, k.alpha('#7a6a50', .18)]]); g.fillRect(0, 0, 1080, 1920);
  g.restore();
  g.save(); g.lineJoin = 'round';
  const inset = (d, color, w) => { g.save(); g.translate(CX, (TOP + BOT) / 2); const sx = (R - d) / R, sy = ((BOT - TOP) / 2 - d) / ((BOT - TOP) / 2); g.scale(sx, sy); g.translate(-CX, -(TOP + BOT) / 2); SHAPE(g); g.restore(); g.strokeStyle = color; g.lineWidth = w; g.stroke(); };
  inset(16, GREEN, 22); inset(34, '#c9962e', 4); g.restore();
  // the slot and the glass tube, the bulb at the bottom
  g.fillStyle = '#4a4038'; g.beginPath(); g.roundRect(TX - 20, TUBE0 - 16, 40, BULB - TUBE0 + 20, 20); g.fill();
  g.fillStyle = k.ramp(g, TX - 13, 0, TX + 13, 0, [[0, '#9fb0b8'], [.4, '#e8f0f2'], [.75, '#c8d6dc'], [1, '#7a8c94']]); g.beginPath(); g.roundRect(TX - 12, TUBE0 - 8, 24, BULB - TUBE0, 12); g.fill();
  g.fillStyle = k.ramp(g, TX - 6, 0, TX + 6, 0, [[0, '#d8d2c8'], [1, '#fff']]); g.fillRect(TX - 5, TUBE0, 10, BULB - TUBE0 - 20);
  // the marks: one per place, and smaller ones between
  for (let i = 1; i <= places; i++) { g.fillStyle = GREEN; g.fillRect(TX + 24, Y(i) - 3, 34, 6); if (i < places) g.fillRect(TX + 24, Y(i) + 36, 18, 3); g.fillRect(TX - 54, Y(i) - 3, 30, 6); }
  // screws, chips and rust
  const screw = (x, y) => { g.fillStyle = k.alpha('#6a2a10', .5); for (let j = 0; j < 3; j++) { g.beginPath(); g.moveTo(x - 3 + j * 3, y + 8); g.quadraticCurveTo(x - 4 + j * 3, y + 60 + r() * 50, x - 1 + j * 3, y + 90 + r() * 80); g.lineWidth = 3; g.strokeStyle = k.alpha('#7a3a14', .35); g.stroke(); }
    g.fillStyle = k.ball(g, x, y, 11, [[0, '#d8d0c0'], [.6, '#7a7468'], [1, '#2a2620']], x + 4, y - 4); g.beginPath(); g.arc(x, y, 11, 0, 7); g.fill(); g.strokeStyle = '#2a2620'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x - 7, y + 3); g.lineTo(x + 7, y - 3); g.stroke(); };
  screw(CX, TOP + 58); screw(X0 + 62, BOT - 100); screw(X1 - 62, BOT - 100);
  g.save(); SHAPE(g); g.clip();
  for (let i = 0; i < 26; i++) {
    const a = r() * 6.3, edge = r() < 2, x = edge ? CX + Math.cos(a) * (R + 10) * (.9 + r() * .1) : X0 + r() * (X1 - X0), y = edge ? (r() < .5 ? TOP + 40 + r() * 1100 : BOT - 20 - r() * 40) : TOP + 300 + r() * 900, s = 4 + r() * (edge ? 22 : 8);
    const px = edge && r() < .6 ? (r() < .5 ? X0 + 8 + r() * 20 : X1 - 8 - r() * 20) : x;
    g.fillStyle = k.alpha('#8a4a1e', .45); g.beginPath(); g.ellipse(px, y, s * 1.5, s * 1.2, r(), 0, 7); g.fill();
    g.fillStyle = '#20140e'; g.beginPath(); for (let j = 0; j < 7; j++) { const b = j / 7 * 6.28, q = s * (.6 + r() * .5); j ? g.lineTo(px + Math.cos(b) * q, y + Math.sin(b) * q) : g.moveTo(px + Math.cos(b) * q, y + Math.sin(b) * q); } g.fill();
  }
  g.fillStyle = k.ramp(g, X1, TOP, X0, TOP + 700, [[0, k.alpha('#ffffff', .3)], [.3, k.alpha('#ffffff', .05)], [.45, k.alpha('#ffffff', .16)], [.6, k.alpha('#ffffff', 0)]]); g.fillRect(0, 0, 1080, 1920);          // the gloss of the enamel, the sun on it
  g.restore();
  k.stipple(g, r, 160000, (x, y) => [.12, '#5a4a36', .18]);
}, 1.5);

/* Icicles close to the lens at the top right: big, soft, catching the sun. */
const near = (k) => k.canvas(560, 560, (g) => {
  const r = k.rng(5); g.filter = 'blur(8px)';
  g.fillStyle = k.ramp(g, 0, 0, 0, 120, [[0, '#f4f8fc'], [1, '#b8c8dc']]); g.beginPath(); g.moveTo(0, 0); g.lineTo(560, 0); g.lineTo(560, 90); g.bezierCurveTo(400, 110, 200, 70, 0, 100); g.fill();
  for (let i = 0; i < 9; i++) { const x = 60 + i * 58 + r() * 20, len = 140 + r() * 360, w = 14 + r() * 16;
    g.fillStyle = k.ramp(g, x - w, 0, x + w, 0, [[0, k.alpha('#7a98c0', .7)], [.6, k.alpha('#eef6ff', .85)], [.85, k.alpha('#ffffff', .95)], [1, k.alpha('#ffe2b0', .8)]]);
    g.beginPath(); g.moveTo(x - w, 80); g.quadraticCurveTo(x - w * .3, 80 + len * .6, x, 80 + len); g.quadraticCurveTo(x + w * .3, 80 + len * .6, x + w, 80); g.fill(); }
});

export function setup(k) {
  const places = k.stat('gb_nfc_rank').value;
  return { barn: barn(k), therm: thermometer(k, places), near: near(k) };
}

const COLD = `
float bank(float x){ return 1296.+22.*sin(x*.006+1.)+10.*sin(x*.019+2.)+38.*(1.-x/1080.)-30.*exp(-pow((x-260.)/90.,2.)); }
vec4 pixel(vec2 p){
  vec3 c=at(back,p).rgb;
  vec4 ty=at(type,p); float wear=smoothstep(.72,.76,fb(p*.06))*.4+step(.988,h(floor(p/2.)))*.6; c=over(c,ty*(1.-wear));
  float inSign=at(back,p).a;
  float fr=smoothstep(.5,.82,fb(p*.011+vec2(3.,7.)))*smoothstep(900.,1340.,p.y)*(.55+.45*n(p*.35));
  fr+=smoothstep(.62,.9,fb(p*.02))*.35*smoothstep(200.,0.,min(abs(p.x-130.),abs(p.x-710.)));
  c=mix(c,vec3(.90,.95,1.),clamp(fr,0.,1.)*.62); c+=step(.993,h(floor(p/2.)))*fr*.8;
  float y0=bank(p.x);
  c*=1.-.35*smoothstep(y0-70.,y0,p.y)*step(p.y,y0);
  if(p.y>y0){
    float d=p.y-y0;
    vec2 a=vec2(.0016,.0042)/(.35+d/900.);
    float H0=n(p*a)*80., Hx=n((p+vec2(5.,0.))*a)*80., Hy=n((p+vec2(0.,5.))*a)*80.;
    float gx=(Hx-H0)/5., gy=(Hy-H0)/5.;
    float lit=clamp(.8-(gx-.3*gy)*1.5+.22*exp(-d/26.)+.04*(n(p*.03)-.5),0.,1.25);
    float post=0.; for(int i=0;i<3;i++){ float f=(p.x+(p.y-y0)*1.25-180.-float(i)*390.); post=max(post,smoothstep(26.,10.,abs(f))*smoothstep(y0+10.,y0+60.,p.y)); }
    lit*=1.-.42*post;
    vec3 s=mix(vec3(.52,.62,.84),vec3(1.,.97,.93),clamp(lit,0.,1.))+vec3(.08,.05,.0)*max(lit-1.,0.)*3.;
    s=mix(s,s*vec3(.84,.9,1.),smoothstep(600.,0.,p.x)*.35); s*=mix(1.,.88,smoothstep(1500.,1920.,p.y));
    vec2 g=floor(p/2.); s+=step(.996,h(g))*(.5+.5*sin(t*3.+h(g+1.)*40.))*lit;
    c=mix(c,s,smoothstep(0.,2.,d));
  }
  c+=vec3(1.,.72,.42)*exp(-length((p-vec2(1180.,240.))*vec2(1.,.8))/520.)*.3;
  return vec4(c,1.);
}`;

export function draw(k, t, s) {
  const rank = k.stat('gb_nfc_rank'), wins = k.stat('gb_wins'), losses = k.stat('gb_losses'), n = rank.value, cut = n - 2;   // Seattle (NFC No. 7) is the last place in, two above Green Bay
  const back = k.layer('back'), type = k.layer('type'), front = k.layer('front');
  const sway = 3 * Math.sin(t * .4);
  back.drawImage(s.barn, 0, 0, 1080, 1920); back.drawImage(s.therm, 0, 0, 1080, 1920);
  // the red line, sunk to Green Bay's place
  const top = k.mix(Y(1), Y(n), k.ease(t, 0, 1.4)) + 2 * Math.sin(t * 1.3);
  back.fillStyle = k.ramp(back, TX - 7, 0, TX + 7, 0, [[0, '#8a1008'], [.4, '#e8402a'], [1, '#7a0c06']]); back.beginPath(); back.roundRect(TX - 7, top, 14, BULB - top, 7); back.fill();
  back.fillStyle = k.ball(back, TX, BULB, 40, [[0, '#ff7a5a'], [.4, '#d82a1a'], [1, '#5a0804']], TX - 12, BULB - 14); back.beginPath(); back.arc(TX, BULB, 40, 0, 7); back.fill();
  back.fillStyle = k.alpha('#ffffff', .75); back.fillRect(TX + 4, TUBE0, 3, BULB - TUBE0 - 40); back.beginPath(); back.ellipse(TX + 14, BULB - 14, 7, 12, .4, 0, 7); back.fill();
  // the playoff band, painted across the scale under the last place in
  const ly = (Y(cut) + Y(cut + 1)) / 2;
  back.fillStyle = RED; back.fillRect(TX - 56, ly - 5, X1 - 40 - TX + 56, 10);
  k.text(type, 'PLAYOFF LINE', X1 - 44, ly - 16, { font: 'label', size: 28, color: RED, align: 'right', track: .08 });

  // the scale: one mark per place
  for (let i = 1; i <= n; i++) k.text(type, k.rank(i), TX + 66, Y(i) + 14, { font: 'label', size: i === n ? 46 : 38, color: i === n ? RED : GREEN });
  // the lettering on the enamel
  k.text(type, 'GREEN BAY, WIS.', CX, TOP + 118, { font: 'label', size: 28, color: GREEN, align: 'center', track: .12 });
  k.text(type, 'PACKERS', CX, TOP + 214, { font: 'number', size: 76, color: GREEN, align: 'center', fit: 470 });
  k.text(type, 'RECORD', 560, 592, { font: 'label', size: 32, color: GREEN, align: 'center', track: .14 });
  k.text(type, k.say('{}-{}', wins, losses), 560, 720, { font: 'number', size: 118, color: GREEN, align: 'center' });
  k.text(type, k.say('{}TH', rank), 392, Y(n) + 44, { font: 'number', size: 150, color: RED, fit: 300 });
  k.text(type, 'in the NFC', 396, Y(n) + 98, { font: 'label', size: 44, color: GREEN });

  front.drawImage(s.near, 560 + sway, -40, s.near.w, s.near.h);
  for (let i = 0; i < 40; i++) { const r = k.rng(300 + i), x = (r() * 1100 + t * 20 * (r() - .5)) % 1100, y = (r() * 1920 + t * (40 + r() * 50)) % 1920, rr = 1.5 + r() * 3.5; front.fillStyle = k.alpha('#ffffff', .5 + r() * .4); front.beginPath(); front.arc(x, y, rr, 0, 7); front.fill(); }
  const view = k.pass(COLD, { back, type }, { to: 'cold' });
  k.finish([view, 'front'], { print: .1, paper: .3, grain: .03, vignette: .32, glow: .25 });
}
