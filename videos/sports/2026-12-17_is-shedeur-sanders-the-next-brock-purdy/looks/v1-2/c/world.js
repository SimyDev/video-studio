/* Plowed field. A lakefront stadium after a night of lake-effect snow, seen straight down from high above, the low sun from the
   left. The field runs up the frame, 100 yards from the near goal line. A plow has cleared it from there, and stopped: the green is
   his completion rate, the snow still lying beyond is the rest. The number is stamped into the snow, his name painted at midfield.
   Room for the camera: down to the plow, along the cleared yard lines, out over the stands and the lake. */
const SX0 = 190, SX1 = 830, GL = 1362, YD = 10;                  // the sidelines, the near goal line, how many pixels a yard is
const yardAt = (y) => GL - y * YD;

/* The plow from above: orange body, a white cab roof, black tyres, an angled steel blade, snow flying off its end. */
const plow = (k) => k.canvas(300, 300, (g) => {
  g.save(); g.translate(150, 160);
  g.save(); g.filter = 'blur(6px)'; g.fillStyle = k.alpha('#1a2a40', .4); g.beginPath(); g.roundRect(-40 + 30, -60 + 16, 90, 150, 16); g.fill(); g.beginPath(); g.moveTo(-110 + 30, -78 + 16); g.lineTo(110 + 30, -98 + 16); g.lineTo(110 + 30, -82 + 16); g.lineTo(-110 + 30, -62 + 16); g.fill(); g.restore();   // its shadow, to the right
  for (const [x, y] of [[-50, -34], [32, -34], [-54, 52], [36, 52]]) { g.fillStyle = '#141414'; g.beginPath(); g.roundRect(x, y, 20, 46, 5); g.fill(); g.fillStyle = '#3a3a3a'; for (let i = 0; i < 5; i++) g.fillRect(x + 2, y + 4 + i * 9, 16, 3); }
  g.fillStyle = k.ramp(g, -40, 0, 40, 0, [[0, '#ffb070'], [.4, '#ff5a10'], [1, '#a83004']]); g.beginPath(); g.roundRect(-38, -50, 76, 140, 10); g.fill();
  g.fillStyle = k.ramp(g, -30, 0, 30, 0, [[0, '#ffffff'], [1, '#b8c0cc']]); g.beginPath(); g.roundRect(-30, 10, 60, 60, 6); g.fill();
  g.fillStyle = '#2a2a2a'; g.fillRect(-26, -40, 52, 6); g.fillRect(-4, -76, 8, 30);
  g.fillStyle = '#ffd060'; g.beginPath(); g.arc(0, 40, 6, 0, 7); g.fill();
  g.fillStyle = k.ramp(g, -110, 0, 110, 0, [[0, '#e8eef4'], [.5, '#8a96a4'], [1, '#4a5260']]); g.beginPath(); g.moveTo(-112, -80); g.lineTo(112, -100); g.lineTo(112, -86); g.lineTo(-112, -66); g.fill();
  g.restore();
}, 2);

/* The stands along both sides: rows of seats stepping away from the field, orange and brown, with snow on them. */
const stands = (k) => k.canvas(1080, 1920, (g) => {
  const r = k.rng(4);
  for (const [x0, dir] of [[104, -1], [916, 1]]) {
    const seats = k.canvas(1080, 1920, (q) => {
      const left = dir < 0 ? x0 - 200 : x0;
      q.fillStyle = '#6a6e78'; q.fillRect(left, 0, 200, 1920);                                                // concrete
      for (let row = 0; row < 7; row++) {
        const x = x0 + dir * (10 + row * 15);
        for (let y = 0, sec = 0; y < 1920; y += 300, sec++) {
          q.fillStyle = sec % 2 ? '#4a2a14' : '#e8500e'; q.fillRect(x - 5, y + 14, 10, 272);
          for (let yy = y + 14; yy < y + 286; yy += 12) { q.fillStyle = k.alpha('#000000', .35); q.fillRect(x - 5, yy, 10, 2); }
          q.fillStyle = k.alpha('#1a1a20', .5); q.fillRect(x + dir * 6, y + 14, 3, 272);                       // the step behind each row
        }
      }
      q.fillStyle = '#d0d6e0'; for (let y = 0; y < 1920; y += 300) q.fillRect(left, y - 7, 200, 14);         // the aisles
      // snow lying on the rows in long soft drifts, thicker away from the field
      q.save(); q.filter = 'blur(5px)';
      for (let i = 0; i < 150; i++) { const d = 10 + r() * 110; q.fillStyle = k.alpha('#f4f8fe', .55 + .4 * d / 120); q.beginPath(); q.ellipse(x0 + dir * d, r() * 1920, 9 + r() * 12, 30 + r() * 110, 0, 0, 7); q.fill(); }
      q.restore();
    });
    g.drawImage(seats, 0, 0, 1080, 1920);
    g.fillStyle = k.ramp(g, x0, 0, x0 + dir * 200, 0, [[0, k.alpha('#2a3a60', 0)], [1, k.alpha('#1a2440', .35)]]); g.fillRect(Math.min(x0, x0 + dir * 200), 0, 200, 1920);
    g.fillStyle = '#3a4050'; g.fillRect(x0 - (dir < 0 ? 8 : 0), 0, 8, 1920);                                        // the wall at the front of the stands
  }
}, 1);

/* A goalpost seen from above: a thin yellow bar, and its long shadow over the snow to the right. */
function goalpost(g, k, y) {
  const x = (SX0 + SX1) / 2;
  g.fillStyle = k.alpha('#3a4a70', .3); g.fillRect(x - 90 + 60, y + 8, 186, 7); g.fillRect(x - 4 + 60, y + 8, 8, 30);
  g.fillStyle = '#ffd21f'; g.fillRect(x - 92, y - 4, 184, 8); g.fillStyle = '#c89a10'; g.fillRect(x - 92, y + 2, 184, 2);
  g.fillStyle = '#ffd21f'; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill();
}

const FIELD = `
float snowy(vec2 p){ float d=fb(p*vec2(.004,.006)); return d; }
vec4 pixel(vec2 p){
  float yard=(gl-p.y)/yd, inside=step(sx0,p.x)*step(p.x,sx1);
  float lump=10.*fb(vec2(p.x*.03,3.)), lumpx=10.*fb(vec2(7.,p.y*.03)), top=cut+lump, lx=sx0-56.+lumpx, rx=sx1+56.-lumpx;
  float clear=step(p.y,gl+90.)*step(top,p.y)*step(lx,p.x)*step(p.x,rx);
  float edge=clear*smoothstep(0.,3.,p.y-top)*smoothstep(0.,3.,p.x-lx)*smoothstep(0.,3.,rx-p.x);
  /* turf: bands of 5 yards, lines every 5, sidelines, hash marks, the near goal line */
  vec3 turf=mix(vec3(.22,.45,.20),vec3(.27,.53,.24),step(.5,fract(yard/10.)));
  turf*=.9+.16*n(p*vec2(.02,.3)); float beside=1.-inside; turf=mix(turf,vec3(.20,.36,.20),beside*.6);
  float l=abs(fract(yard/5.+.5)-.5)*5.*yd; turf=mix(turf,vec3(.95,.96,.93),inside*smoothstep(2.6,1.2,l)*step(-.01,yard));
  float sl=min(abs(p.x-sx0),abs(p.x-sx1)); turf=mix(turf,vec3(.95,.96,.93),smoothstep(5.,3.,sl)*step(-1.,yard));
  float hm=min(abs(p.x-(sx0+(sx1-sx0)*.443)),abs(p.x-(sx0+(sx1-sx0)*.557))); float tick=abs(fract(yard+.5)-.5)*yd;
  turf=mix(turf,vec3(.95,.96,.93),inside*smoothstep(1.6,.6,tick)*step(hm,5.)*step(0.,yard));
  turf=mix(turf,vec3(.95,.96,.93),smoothstep(3.,1.5,abs(p.y-gl))*inside);
  turf=mix(turf,vec3(.62,.34,.16),step(gl+3.,p.y)*inside*.0);
  turf*=1.-.35*exp(-max(p.x-(sx0-56.),0.)/40.)*(1.-step(sx1,p.x));                          /* the shadow of the bank on the left */
  turf=mix(turf,vec3(.86,.90,.97),smoothstep(.7,.95,fb(p*vec2(.03,.008)))*.18);              /* a dusting left behind */
  turf=over(turf,at(paint,p)*.92);
  turf*=1.-.45*exp(-max(p.y-cut-lump,0.)/12.)-.4*exp(-max(p.x-lx,0.)/18.);                     /* the walls of snow throw shade on the turf */
  /* snow: soft drifts, lit from the left, with a sparkle; the bank the plow pushed up at the edge of the green */
  vec2 a=vec2(.005,.004); float H0=fb(p*a)*40., Hx=fb((p+vec2(3.,0.))*a)*40.; float lit=clamp(.86-(Hx-H0)/3.*1.2,0.,1.1);
  vec3 snow=mix(vec3(.70,.78,.92),vec3(1.,.99,.97),lit);
  float bank=0.; float dc=p.y-cut; bank=max(bank,exp(-pow((dc+10.)/14.,2.))*step(sx0-80.,p.x)*step(p.x,sx1+80.));
  float dl=p.x-(sx0-70.), dr=p.x-(sx1+70.); bank=max(bank,exp(-pow(dl/16.,2.))*step(cut-20.,p.y)); bank=max(bank,exp(-pow(dr/16.,2.))*step(cut-20.,p.y));
  snow*=1.-.12*smoothstep(-6.,6.,-dl)*step(cut,p.y)*step(dl,0.)*0.;
  snow=mix(snow,vec3(1.,1.,1.),bank*.5); snow=mix(snow,vec3(.66,.74,.90),smoothstep(0.,22.,dr)*smoothstep(40.,22.,dr)*step(cut,p.y)*.35);
  /* the number, stamped into the snow: the side away from the sun lit, the side toward it in shadow */
  float s0=at(stamp,p).a, s1=at(stamp,p+vec2(-5.,-4.)).a, s2=at(stamp,p+vec2(5.,4.)).a;
  snow=mix(snow,vec3(.44,.54,.78),s0*.7); snow=mix(snow,vec3(.22,.30,.54),clamp(s0-s1,0.,1.)*.95); snow=mix(snow,vec3(1.),clamp(s0-s2,0.,1.)*.6);
  vec2 g=floor(p/2.); snow+=step(.995,h(g))*(.5+.5*sin(t*3.+h(g+1.)*40.))*.7;
  vec3 c=mix(snow,turf,edge);
  c=over(c,at(things,p));
  return vec4(c,1.); }`;

export function setup(k) { return { plow: plow(k), stands: stands(k) }; }

export function draw(k, t, s) {
  const pct = k.stat('shedeur_last2_cmp_pct'), starts = k.stat('shedeur_last2_starts'), cut = yardAt(pct.value);
  const paint = k.layer('paint'), stamp = k.layer('stamp'), things = k.layer('things'), type = k.layer('type');
  /* painted on the cleared turf: the yard numbers, and his name at midfield */
  for (let v = 10; v < 100; v += 10) {
    const y = yardAt(v); if (y < cut + 24) continue; const n = v > 50 ? 100 - v : v;
    k.text(paint, k.tick(n), SX0 + 64, y, { font: 'label', size: 58, color: '#f4f6f0', align: 'center', turn: 90 });
    k.text(paint, k.tick(n), SX1 - 64, y, { font: 'label', size: 58, color: '#f4f6f0', align: 'center', turn: -90 });
  }
  const mid = yardAt(50);
  k.text(paint, 'SHEDEUR', (SX0 + SX1) / 2, mid - 4, { font: 'number', size: 92, color: '#ff4f00', align: 'center', fit: 380, edge: '#f4f6f0', edgeWidth: 4 });
  k.text(paint, k.say('{} STARTS IN', starts), (SX0 + SX1) / 2, mid + 64, { font: 'label', size: 38, color: '#f4f6f0', align: 'center', track: .12, fit: 380 });
  /* stamped into the snow beyond the cut */
  k.text(stamp, k.say('{}%', pct), (SX0 + SX1) / 2, cut - 104, { font: 'number', size: 230, color: '#ffffff', align: 'center', fit: 640 });
  k.text(stamp, 'OF HIS PASSES COMPLETED', (SX0 + SX1) / 2, cut - 46, { font: 'label', size: 40, color: '#ffffff', align: 'center', track: .1, fit: 600 });
  /* the stands, the goalposts, the plow at the edge of the green with snow flying off its blade */
  things.drawImage(s.stands, 0, 0, 1080, 1920);
  goalpost(things, k, GL + 100);
  const px = 420 + 6 * Math.sin(t * 2), py = cut + 104; things.drawImage(s.plow, px - 150, py - 160, 300, 300);
  for (let i = 0; i < 40; i++) { const r = k.rng(70 + i), q = (t * .9 + r()) % 1, x = px + 112 + q * (60 + r() * 60), y = py - 92 + (r() - .5) * 40 * q + q * q * 30; things.fillStyle = k.alpha('#ffffff', .8 * (1 - q)); things.beginPath(); things.arc(x, y, 2 + r() * 4, 0, 7); things.fill(); }
  const view = k.pass(FIELD, { paint, stamp, things, cut, gl: GL, yd: YD, sx0: SX0, sx1: SX1 }, { to: 'view' });
  k.finish([view, type], { print: .3, paper: .35, grain: .03, vignette: .18, glow: .1, from: .95 });
}
