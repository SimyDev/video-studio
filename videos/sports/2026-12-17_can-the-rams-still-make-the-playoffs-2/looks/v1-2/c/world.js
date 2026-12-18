/* Melted. Noon in Inglewood: a sun-bleached peach stucco wall of a corner store, with the name painted on it by a sign painter,
   the edge of the paletero's striped umbrella at the top, a palm's shadow. A hand holds up a Rams paleta, blue on top and gold
   below. It was whole in August; a dashed outline shows where it was. What the sun has left, the gold bottom, is as much of the
   whole as the playoff odds. The bare stick pokes out of it, gold runs down the fingers, and the blue rest is a puddle below.
   A place for a film: the camera can pull back to the street and the cart, follow a drip down, or slide along the wall. */
const W = 1080, H = 1920, BASE = 1516;                 // where the wall meets the sidewalk
const PX = 640, PW = 340, PTOP = 520, PBOT = 1140;      // the paleta as it was: its middle, width, top and bottom
const STICK = 860;                                     // how far up into it the stick went

/* The whole paleta's outline: a round top, straight sides, a square bottom with soft corners. */
const shape = (g, top = PTOP) => { const r = PW / 2, x0 = PX - r, x1 = PX + r; g.beginPath(); g.moveTo(x0, PBOT - 22); g.lineTo(x0, top + r); g.arc(PX, top + r, r, Math.PI, 0); g.lineTo(x1, PBOT - 22); g.quadraticCurveTo(x1, PBOT, x1 - 22, PBOT); g.lineTo(x0 + 22, PBOT); g.quadraticCurveTo(x0, PBOT, x0, PBOT - 22); g.closePath(); };

/* What is still on the stick: as much of the whole paleta's area as the odds, with a slumped, wet top and drips down its front. */
function nub(k, g, left, t) {
  const r = PW / 2, x0 = PX - r, x1 = PX + r, area = PW * (PBOT - PTOP - r) + Math.PI * r * r / 2, hn = left * area / PW, top = PBOT - hn;
  const edge = (x) => top + 9 * Math.sin((x - x0) * .045) + 6 * Math.sin((x - x0) * .11 + 1) + 16 * ((x - PX) / r) ** 4;
  // the bare stick above it, wet and stained blue where the top half was
  g.fillStyle = k.ramp(g, PX - 16, 0, PX + 16, 0, [[0, '#c89a5c'], [.5, '#f0d4a0'], [1, '#b8884a']]); g.beginPath(); g.roundRect(PX - 16, STICK, 32, PBOT - STICK, [14, 14, 0, 0]); g.fill();
  g.fillStyle = 'rgba(40,80,200,.45)'; g.beginPath(); g.roundRect(PX - 16, STICK, 32, 70, [14, 14, 0, 0]); g.fill();
  g.fillStyle = 'rgba(255,170,30,.55)'; g.fillRect(PX - 16, top - 60, 32, 60);
  // the gold that is left
  g.beginPath(); g.moveTo(x0 + 6, PBOT - 22); for (let x = x0 + 6; x <= x1 - 6; x += 4) g.lineTo(x, edge(x)); g.lineTo(x1 - 6, PBOT - 22); g.quadraticCurveTo(x1 - 6, PBOT, x1 - 28, PBOT); g.lineTo(x0 + 28, PBOT); g.quadraticCurveTo(x0 + 6, PBOT, x0 + 6, PBOT - 22); g.closePath();
  g.fillStyle = k.ramp(g, x0, 0, x1, 0, [[0, '#d27800'], [.35, '#f8a412'], [.75, '#ffc23a'], [1, '#ffe38a']]); g.fill();
  g.save(); g.clip();
  g.fillStyle = 'rgba(255,255,255,.12)'; for (let i = 0; i < 40; i++) { const x = x0 + (i * 37) % PW, y = top + 10 + (i * 53) % Math.max(10, hn - 10); g.beginPath(); g.arc(x, y, 2 + (i % 3), 0, 7); g.fill(); }      // ice crystals
  g.fillStyle = 'rgba(160,80,0,.22)'; g.fillRect(x0, PBOT - 18, PW, 18);
  g.restore();
  g.strokeStyle = 'rgba(255,250,220,.85)'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); for (let x = PX + 30; x <= x1 - 20; x += 4) g.lineTo(x, edge(x) + 8); g.stroke();      // the wet shine along its top
  g.fillStyle = 'rgba(255,255,240,.6)'; g.beginPath(); g.roundRect(x1 - 34, top + 30, 12, Math.max(20, hn - 60), 6); g.fill();
  // drips running off its bottom edge, one of them falling
  const drip = (x, L, w) => { g.fillStyle = k.ramp(g, x - w, 0, x + w, 0, [[0, '#d88400'], [.6, '#ffc02a'], [1, '#ffe08a']]); g.beginPath(); g.moveTo(x - w, PBOT - 4); g.lineTo(x - w * .7, PBOT + L); g.arc(x, PBOT + L, w * .7, Math.PI, 0, true); g.lineTo(x + w, PBOT - 4); g.fill(); };
  drip(x0 + 40, 30, 9); drip(x0 + 120, 58, 8); drip(PX + 60, 22, 7); drip(x1 - 50, 46, 10);
  return top;
}

/* A hand in a Rams-blue sleeve holding the stick: four fingers curled round it, the thumb over them, gold running down. */
function hand(k, g) {
  const skin = (y0, y1) => k.ramp(g, 0, y0, 0, y1, [[0, '#a8704a'], [.6, '#8a5634'], [1, '#6a3e22']]);
  // the forearm, coming toward us out of the lower right, the sun along its top edge, and a sweatband at the wrist
  g.fillStyle = k.ramp(g, 900, 1400, 820, 1560, [[0, '#b07a52'], [.35, '#8e5a38'], [1, '#5e3620']]); g.beginPath(); g.moveTo(800, 1336); g.quadraticCurveTo(960, 1400, 1100, 1520); g.lineTo(1100, 1960); g.lineTo(940, 1960); g.quadraticCurveTo(820, 1640, 730, 1470); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(255,214,170,.55)'; g.lineWidth = 4; g.beginPath(); g.moveTo(812, 1342); g.quadraticCurveTo(960, 1404, 1100, 1526); g.stroke();
  for (const [o, c] of [[0, '#1d3fa8'], [22, '#ffb81c'], [34, '#1d3fa8']]) { g.fillStyle = c; g.beginPath(); g.moveTo(812 + o * .9, 1338 + o * .5); g.lineTo(842 + o * .9, 1352 + o * .5); g.lineTo(780 + o * .9, 1500 + o * .4); g.lineTo(748 + o * .9, 1482 + o * .4); g.closePath(); g.fill(); }
  g.fillStyle = skin(1300, 1500); g.beginPath(); g.moveTo(640, 1300); g.quadraticCurveTo(760, 1270, 826, 1334); g.quadraticCurveTo(830, 1420, 778, 1492); g.quadraticCurveTo(700, 1500, 630, 1440); g.closePath(); g.fill();       // the back of the hand
  g.fillStyle = k.ramp(g, PX - 16, 0, PX + 16, 0, [[0, '#c89a5c'], [.5, '#f0d4a0'], [1, '#b8884a']]); g.fillRect(PX - 16, PBOT, 32, 160);    // the stick, down into the fist
  for (let i = 0; i < 4; i++) {                                                                                   // the fingers, round the front of the stick
    const y = 1304 + i * 36 + i * i * 1.5, x0 = 600 + i * 6, x1 = 770 - i * 14, hh = 34 - i * 1.5;
    g.fillStyle = 'rgba(50,24,10,.5)'; g.beginPath(); g.roundRect(x0 + 2, y + 3, x1 - x0, hh, hh / 2); g.fill();
    g.fillStyle = k.ramp(g, 0, y, 0, y + hh, [[0, '#b27a52'], [.45, '#94603c'], [1, '#6e4226']]); g.beginPath(); g.moveTo(x0 + hh * .55, y); g.lineTo(x1 - 10, y); g.quadraticCurveTo(x1 + 4, y + hh / 2, x1 - 10, y + hh); g.lineTo(x0 + hh * .55, y + hh); g.quadraticCurveTo(x0 - 4, y + hh * .5, x0 + hh * .55, y); g.fill();
    g.fillStyle = 'rgba(255,226,196,.32)'; g.beginPath(); g.ellipse(x0 + 70, y + 8, 46, 4.5, 0, 0, 7); g.fill();
    g.strokeStyle = 'rgba(70,36,16,.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x0 + 54, y + 9); g.quadraticCurveTo(x0 + 60, y + hh / 2, x0 + 54, y + hh - 8); g.stroke();      // the joint's crease
  }
  g.fillStyle = k.ramp(g, 0, 1262, 0, 1330, [[0, '#b88058'], [1, '#7a4a2c']]); g.beginPath(); g.moveTo(806, 1318); g.quadraticCurveTo(724, 1258, 640, 1270); g.quadraticCurveTo(604, 1282, 618, 1300); g.quadraticCurveTo(700, 1300, 786, 1350); g.closePath(); g.fill();   // the thumb
  g.fillStyle = '#d8a890'; g.beginPath(); g.ellipse(634, 1283, 17, 9, -.12, 0, 7); g.fill(); g.fillStyle = 'rgba(255,240,230,.6)'; g.beginPath(); g.ellipse(630, 1280, 8, 3, -.12, 0, 7); g.fill();   // its nail
  g.fillStyle = 'rgba(255,190,40,.9)'; g.beginPath(); g.moveTo(PX - 8, PBOT + 40); g.quadraticCurveTo(PX - 4, 1290, 636, 1300); g.lineTo(650, 1302); g.quadraticCurveTo(PX + 6, 1290, PX + 8, PBOT + 40); g.fill();   // gold down the stick
  g.beginPath(); g.moveTo(640, 1300); g.quadraticCurveTo(630, 1340, 626, 1380); g.arc(632, 1380, 6, Math.PI, 0, true); g.quadraticCurveTo(642, 1340, 652, 1304); g.fill();     // and over a knuckle
}

/* The edge of the paletero's umbrella at the top right, and the shadows that it and a palm out of the picture throw on the wall. */
function umbrella(k) {
  return k.canvas(W, H, (g) => {
    const cx = 1040, cy = -210, R = 470;
    for (let i = 0; i < 9; i++) { const a0 = Math.PI * (.48 + i * .07), a1 = a0 + Math.PI * .07; g.fillStyle = ['#1d3fa8', '#fff4e0', '#ffb81c'][i % 3]; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, R, a0, a1); g.fill(); }
    g.fillStyle = 'rgba(0,0,40,.18)'; g.beginPath(); g.arc(cx, cy, R, Math.PI * .48, Math.PI * 1.1); g.arc(cx, cy, R - 40, Math.PI * 1.1, Math.PI * .48, true); g.fill();
    for (let i = 0; i < 9; i++) { const a = Math.PI * (.48 + i * .07 + .035), x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R; g.fillStyle = ['#1d3fa8', '#fff4e0', '#ffb81c'][i % 3]; g.beginPath(); g.arc(x, y, 30, 0, Math.PI); g.fill(); }   // the scalloped hem
  });
}
function shade(k) {
  return k.canvas(W, H, (g) => {
    g.fillStyle = '#000'; g.filter = k.blur(3);
    g.beginPath(); g.arc(960, -90, 470, Math.PI * .5, Math.PI * 1.05); g.lineTo(960, -90); g.fill();               // the umbrella's
    g.lineCap = 'round'; g.strokeStyle = '#000';
    const cx = 60, cy = 760;                                                                                        // a palm's crown, out of the picture to the right, falling down and left
    for (let i = 0; i < 11; i++) {
      const a = i / 11 * Math.PI * 2 + .2, L = 220 + 50 * Math.sin(i * 1.7), ex = cx + Math.cos(a) * L, ey = cy + Math.sin(a) * L * .75;
      g.lineWidth = 5; g.beginPath(); g.moveTo(cx, cy); g.quadraticCurveTo(cx + Math.cos(a) * L * .5, cy + Math.sin(a) * L * .38 + 20, ex, ey); g.stroke();
      for (let u = .2; u < 1; u += .07) { const px = cx + Math.cos(a) * L * u, py = cy + Math.sin(a) * L * .75 * u + 20 * Math.sin(u * 3), ll = 46 * (1 - u * .6); g.lineWidth = 4; g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.cos(a + .9) * ll, py + Math.sin(a + .9) * ll + 10); g.moveTo(px, py); g.lineTo(px + Math.cos(a - .9) * ll, py + Math.sin(a - .9) * ll + 10); g.stroke(); }
    }
    g.lineWidth = 34; g.beginPath(); g.moveTo(cx, cy); g.lineTo(-60, cy + 90); g.stroke();
  });
}

/* The store's window at the right edge: deep in the wall, dark glass with the street and the sky in it, and wrought-iron bars. */
function shop(k) {
  return k.canvas(W, H, (g) => {
    const x0 = 868, x1 = 1110, y0 = 600, y1 = 1290;
    g.fillStyle = '#b89a86'; g.fillRect(x0 - 26, y0 - 26, x1 - x0 + 52, y1 - y0 + 60);                                   // the frame, painted
    g.fillStyle = '#d8b8a2'; g.fillRect(x0 - 26, y1 + 6, x1 - x0 + 52, 26);                                               // the sill, in the sun
    g.fillStyle = 'rgba(80,50,60,.45)'; g.fillRect(x0 - 26, y1 + 32, x1 - x0 + 52, 14);
    g.fillStyle = k.ramp(g, 0, y0, 0, y1, [[0, '#2a3a5c'], [.45, '#1a2440'], [.55, '#3a3040'], [1, '#141824']]); g.fillRect(x0, y0, x1 - x0, y1 - y0);   // the glass
    g.fillStyle = 'rgba(150,200,255,.22)'; g.beginPath(); g.moveTo(x0, y0 + 120); g.lineTo(x0 + 120, y0); g.lineTo(x0 + 190, y0); g.lineTo(x0, y0 + 190); g.fill();      // a sky streak in it
    g.fillStyle = 'rgba(255,200,120,.12)'; g.fillRect(x0 + 20, y0 + 380, 160, 120);                                       // a cooler's lit door inside
    g.fillStyle = 'rgba(40,20,30,.55)'; g.fillRect(x0, y0, 28, y1 - y0); g.fillRect(x0, y0, x1 - x0, 22);               // the reveal's shadow, sun from the upper right
    g.strokeStyle = '#1a1414'; g.lineWidth = 7; g.lineCap = 'round';
    for (let x = x0 + 40; x < x1; x += 52) { g.beginPath(); g.moveTo(x, y0 - 10); g.lineTo(x, y1 + 4); g.stroke(); }
    for (const y of [y0 + 60, y1 - 60]) { g.beginPath(); g.moveTo(x0 - 4, y); g.lineTo(x1, y); g.stroke(); }
    for (let x = x0 + 66; x < x1; x += 52) { g.lineWidth = 4; g.beginPath(); g.arc(x, y0 + 60, 26, Math.PI, 0); g.stroke(); g.beginPath(); g.arc(x, y1 - 60, 26, 0, Math.PI); g.stroke(); }
    g.save(); g.globalCompositeOperation = 'destination-over'; g.filter = k.blur(5); g.fillStyle = 'rgba(70,40,60,.35)'; g.fillRect(x0 - 56, y0 + 4, x1 - x0 + 52, y1 - y0 + 60); g.restore();
  });
}

export function setup(k) { return { odds: k.stat('rams_playoff_odds'), umbrella: umbrella(k), shade: shade(k), shop: shop(k) }; }

const WALL = `
vec4 pixel(vec2 p){
  vec3 c;
  if(p.y<base){
    float b=n(p*.5)*.55+n(p*1.4)*.3+n(p*3.)*.15, lx=n(p*.5+vec2(.7,-.7))-n(p*.5);
    c=wall*(.92+.08*fb(p*.008))+vec3(1.,.96,.9)*lx*.16-vec3(.06,.05,.05)*step(.993,h(floor(p/2.)));
    vec4 s=at(sign,p), d=at(sign,p-vec2(10.,10.));
    float pa=s.a*(.86+.14*n(p*.9)), da=d.a*(1.-s.a)*(.86+.14*n(p*.9+4.));
    c=mix(c,gold*(.9+.12*b),da);
    c=mix(c,s.rgb/max(s.a,.001)*(.9+.12*b),pa);
    vec4 sm=at(small,p); c=mix(c,sm.rgb/max(sm.a,.001)*(.9+.12*b),sm.a*(.88+.12*n(p*1.1)));
    vec4 wn=at(shop,p); c=over(c,wn);
    float sh=max(at(shade,p).a*.9,at(pop,p-vec2(-74.,86.)).a*.85);
    c=mix(c,c*vec3(.68,.62,.80),sh);
    c*=1.-.25*smoothstep(base-60.,base,p.y);
  } else {
    float y=p.y-base, b=n(p*vec2(.6,1.2))*.6+n(p*2.)*.4;
    c=mix(vec3(.80,.76,.70),vec3(.70,.66,.61),smoothstep(0.,400.,y))*(.92+.1*b);
    float jx=abs(fract((p.x-540.)/(260.+y*1.6)+.5)-.5)*(260.+y*1.6); c*=1.-.25*smoothstep(3.,0.,jx);
    c*=1.-.2*smoothstep(4.,0.,abs(y-210.));
    vec4 f=at(ground,p); c=over(c,f);
    c=mix(c,c*vec3(.7,.66,.8),at(pop,p-vec2(-150.,40.)).a*.5*smoothstep(0.,30.,y));
  }
  return vec4(c,1.); }`;

export function draw(k, t, s) {
  const { odds } = s, sign = k.layer('sign'), small = k.layer('small'), pop = k.layer('pop'), floor = k.layer('floor'), ghost = k.layer('ghost'), front = k.layer('front');

  /* painted on the wall by the sign painter */
  k.text(sign, 'RAMS', 92, 404, { font: 'number', size: k.fill('RAMS', 580), color: '#1d3fa8', turn: -4 });
  k.text(sign, 'Still a playoff path?', 104, 488, { font: 'number', size: 50, color: '#1d3fa8', turn: -4, fit: 580 });
  k.text(sign, k.say('{}%', odds), 236, 1086, { font: 'number', size: 150, align: 'center', color: '#1d3fa8', fit: 320 });
  k.text(small, 'CHANCE TO MAKE', 236, 1142, { font: 'label', size: 30, align: 'center', color: '#1d3fa8', track: .03, fit: 330 });
  k.text(small, 'THE PLAYOFFS', 236, 1182, { font: 'label', size: 30, align: 'center', color: '#1d3fa8', track: .03 });
  sign.strokeStyle = '#1d3fa8'; sign.lineWidth = 9; sign.lineCap = 'round'; sign.beginPath(); sign.moveTo(396, 1048); sign.quadraticCurveTo(430, 1030, 452, 1060); sign.stroke();
  sign.fillStyle = '#1d3fa8'; sign.beginPath(); sign.moveTo(466, 1082); sign.lineTo(436, 1070); sign.lineTo(458, 1048); sign.fill();     // a painted arrow to it

  /* the paleta: what is left of it, the stick, the hand, and the drips */
  const top = nub(k, pop, odds.value / 100, t);
  hand(k, pop);
  const fall = (t * .9) % 1, dy = 1480 + fall * fall * 140;
  pop.fillStyle = '#ffb81c'; pop.globalAlpha = 1 - fall * .3; pop.beginPath(); pop.ellipse(628, dy, 7, 10, 0, 0, 7); pop.fill(); pop.globalAlpha = 1;

  /* the rest of it, melted into a puddle on the sidewalk */
  floor.fillStyle = k.ball(floor, 520, 1690, 230, [[0, '#2a56d0'], [.7, '#1d3fa8'], [1, '#14307e']], 470, 1670); floor.beginPath();
  for (let a = 0; a <= Math.PI * 2 + .01; a += .1) floor.lineTo(520 + Math.cos(a) * 230 * (1 + .12 * Math.sin(a * 4 + 1)), 1690 + Math.sin(a) * 62 * (1 + .15 * Math.sin(a * 3)));
  floor.fill();
  floor.fillStyle = 'rgba(255,184,28,.85)'; floor.beginPath(); floor.ellipse(620, 1676, 60, 16, 0, 0, 7); floor.fill();
  floor.fillStyle = 'rgba(255,255,255,.45)'; floor.beginPath(); floor.ellipse(600, 1664, 70, 6, -.05, 0, 7); floor.fill();
  floor.strokeStyle = 'rgba(255,255,255,.35)'; floor.lineWidth = 2; const ring = (t * .7) % 1; floor.beginPath(); floor.ellipse(628, 1680, 10 + ring * 50, 3 + ring * 12, 0, 0, 7); floor.globalAlpha = 1 - ring; floor.stroke(); floor.globalAlpha = 1;

  /* where the whole paleta was, in August */
  ghost.save(); shape(ghost); ghost.fillStyle = 'rgba(40,80,200,.10)'; ghost.fill(); ghost.setLineDash([16, 12]); ghost.lineDashOffset = -t * 20; ghost.strokeStyle = 'rgba(255,255,255,.95)'; ghost.lineWidth = 5; ghost.stroke(); ghost.restore();

  front.drawImage(s.umbrella, 0, 0, W, H);
  const wall = k.pass(WALL, { base: BASE, wall: '#f2d3bd', gold: '#ffb81c', sign, small, shop: s.shop, shade: s.shade, pop, ground: floor }, { to: 'wall' });
  k.finish([wall, ghost, pop, front], { print: .3, paper: .3, grain: .03, vignette: .22, glow: .15, from: .85 });
}
