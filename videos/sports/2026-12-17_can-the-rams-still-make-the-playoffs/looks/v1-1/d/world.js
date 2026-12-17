/* Draining the pool. An LA backyard pool seen from straight above at noon, the sun high in the upper left, palm shadows moving
   over the deck. The pool has been drained: the water left in the deep end fills as much of its length as the playoff odds.
   The team's name is laid in tile on the dry floor, and the number in gold tile under the water, bent by it.
   Room for the camera: down into the dry pool, along the floor to the water's edge, under it, or up and away over the yard. */
const W = 1080, H = 1920;
const OUT = [140, 286, 940, 1276], IN = [178, 324, 902, 1238];          // the coping's outer edge, and the pool inside it
const TILE = 10;

/* A frond's shadow: an arching stem with leaflets, all one soft shape. */
function frond(g, x, y, ang, len, r) {
  const dx = Math.cos(ang), dy = Math.sin(ang), at = (s) => [x + dx * len * s - dy * len * .12 * s * s, y + dy * len * s + dx * len * .12 * s * s];
  g.beginPath(); g.lineWidth = 7; g.moveTo(x, y); for (let s = .05; s <= 1; s += .05) g.lineTo(...at(s)); g.stroke();
  for (let s = .1; s < 1; s += .045) { const [ax, ay] = at(s), L = len * .3 * Math.sin(Math.PI * s) * (.8 + r() * .4); for (const side of [-1, 1]) { const a = ang + side * (.9 + r() * .3); g.beginPath(); g.moveTo(ax, ay); g.quadraticCurveTo(ax + Math.cos(a) * L * .5, ay + Math.sin(a) * L * .5, ax + Math.cos(a + side * .35) * L, ay + Math.sin(a + side * .35) * L); g.lineWidth = 9 * (1 - s * .5); g.stroke(); } }
}

function yard(k) {
  return k.canvas(W, H, (g) => {
    const r = k.rng(3);
    // the deck: big travertine pavers, each a little different, in rows that are offset
    g.fillStyle = '#d6c8ae'; g.fillRect(0, 0, W, H);
    for (let row = 0, y = -40; y < H; y += 124, row++) for (let x = (row % 2 ? -62 : 0) - 20; x < W; x += 124) {
      g.fillStyle = k.blend('#efe5d2', r() < .5 ? '#e6d8bc' : '#f7f0e2', r() * .8); g.fillRect(x + 2, y + 2, 120, 120);
      g.fillStyle = k.alpha('#ffffff', .35); g.fillRect(x + 2, y + 2, 120, 2); g.fillRect(x + 2, y + 2, 2, 120);
      for (let i = 0; i < 6; i++) { g.fillStyle = k.alpha('#c8b490', .12 + r() * .12); g.beginPath(); g.ellipse(x + r() * 120, y + r() * 120, 3 + r() * 10, 1 + r() * 3, r() * 3, 0, 7); g.fill(); }   // the holes in travertine
    }
    k.stipple(g, k.rng(4), 70000, () => [.5, '#a89070', .12]);
    // the coping stones' shadow on the deck, to the lower right
    g.save(); g.filter = 'blur(10px)'; g.fillStyle = 'rgba(70,50,30,.32)'; g.beginPath(); g.roundRect(OUT[0] + 10, OUT[1] + 12, OUT[2] - OUT[0], OUT[3] - OUT[1], 34); g.fill(); g.restore();
    // the coping: a bullnose of pale stone, in lengths
    const cope = new Path2D(); cope.roundRect(OUT[0], OUT[1], OUT[2] - OUT[0], OUT[3] - OUT[1], 34); const hole = new Path2D(); hole.roundRect(IN[0], IN[1], IN[2] - IN[0], IN[3] - IN[1], 18);
    g.save(); g.clip(cope); g.fillStyle = '#f7f2e8'; g.fill(cope);
    g.strokeStyle = k.alpha('#ffffff', .9); g.lineWidth = 6; g.beginPath(); g.roundRect(OUT[0] + 8, OUT[1] + 8, OUT[2] - OUT[0] - 16, OUT[3] - OUT[1] - 16, 28); g.stroke();
    g.strokeStyle = k.alpha('#b8a888', .55); g.lineWidth = 2; for (let x = OUT[0] + 90; x < OUT[2]; x += 92) { g.beginPath(); g.moveTo(x, OUT[1]); g.lineTo(x, IN[1]); g.moveTo(x, IN[3]); g.lineTo(x, OUT[3]); g.stroke(); } for (let y = OUT[1] + 92; y < OUT[3]; y += 92) { g.beginPath(); g.moveTo(OUT[0], y); g.lineTo(IN[0], y); g.moveTo(IN[2], y); g.lineTo(OUT[2], y); g.stroke(); }
    g.restore();
    // inside: the dry floor, pale blue plaster with stains, cracks and a few leaves
    g.save(); g.clip(hole);
    g.fillStyle = k.ramp(g, 0, IN[1], 0, IN[3], [[0, '#b9e0ea'], [1, '#93cadb']]); g.fillRect(IN[0], IN[1], IN[2] - IN[0], IN[3] - IN[1]);
    for (let i = 0; i < 40; i++) { g.save(); g.filter = 'blur(18px)'; g.fillStyle = k.alpha(r() < .7 ? '#7fb2c2' : '#c9b48a', .12 + r() * .14); g.beginPath(); g.ellipse(IN[0] + r() * 730, IN[1] + r() * 920, 30 + r() * 90, 20 + r() * 60, r() * 3, 0, 7); g.fill(); g.restore(); }
    g.strokeStyle = k.alpha('#4a7888', .6); g.lineWidth = 1.4; for (let i = 0; i < 9; i++) { let x = IN[0] + r() * 720, y = IN[1] + r() * 900; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 14; j++) { x += (r() - .5) * 40; y += (r() - .3) * 26; g.lineTo(x, y); } g.stroke(); }
    // the tile band along the waterline, where the water used to be: small blue squares
    for (let x = IN[0]; x < IN[2]; x += 12) for (const y of [IN[1], IN[3] - 12]) { g.fillStyle = k.blend('#1d5a96', '#3a86c0', r()); g.fillRect(x + 1, y + 1, 10, 10); }
    for (let y = IN[1]; y < IN[3]; y += 12) for (const x of [IN[0], IN[2] - 12]) { g.fillStyle = k.blend('#1d5a96', '#3a86c0', r()); g.fillRect(x + 1, y + 1, 10, 10); }
    // the walls throw their shadow onto the floor: the sun is high, up and to the left
    g.fillStyle = k.ramp(g, IN[0], 0, IN[0] + 70, 0, [[0, 'rgba(10,50,70,.42)'], [.6, 'rgba(10,50,70,.18)'], [1, 'rgba(10,50,70,0)']]); g.fillRect(IN[0], IN[1], 70, IN[3] - IN[1]);
    g.fillStyle = k.ramp(g, 0, IN[1], 0, IN[1] + 80, [[0, 'rgba(10,50,70,.42)'], [.6, 'rgba(10,50,70,.18)'], [1, 'rgba(10,50,70,0)']]); g.fillRect(IN[0], IN[1], IN[2] - IN[0], 80);
    g.restore();
  }, 1);
}
/* What lies on the dry floor: palm leaflets and a few leaves, with small shadows. */
function litter(k) {
  return k.canvas(W, H, (g) => {
    const r = k.rng(21);
    for (let i = 0; i < 60; i++) {                                         // dry palm leaflets, thin and curled
      const x = IN[0] + 30 + r() * 660, y = IN[1] + 60 + r() * 900, a = r() * 6.28, L = 9 + r() * 16, c = k.blend('#9a6a30', '#d0a862', r()), bend = (r() - .5) * L * .6;
      if (y > 620 && y < 860 && x > 230 && x < 860) continue;
      g.save(); g.translate(x, y); g.rotate(a);
      const leaf = new Path2D(); leaf.moveTo(-L, 0); leaf.quadraticCurveTo(0, bend - L * .14, L, 0); leaf.quadraticCurveTo(0, bend + L * .14, -L, 0);
      g.save(); g.translate(2.5, 3); g.fillStyle = 'rgba(20,60,80,.22)'; g.fill(leaf); g.restore(); g.fillStyle = c; g.fill(leaf); g.restore();
    }
  }, 1);
}
/* A ring float in the team's colours, and a lounge chair on the deck. */
function things(k) {
  return k.canvas(W, H, (g) => {
    // the lounge chair, half out of the frame on the right
    g.save(); g.translate(962, 560); g.rotate(.06);
    g.save(); g.filter = 'blur(8px)'; g.fillStyle = 'rgba(60,40,20,.35)'; g.fillRect(16, 18, 190, 560); g.restore();
    g.fillStyle = '#f4f4f0'; g.beginPath(); g.roundRect(0, 0, 190, 560, 16); g.fill();
    for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#f6f2e8' : '#1e4fa0'; g.fillRect(14 + i * 21, 14, 21, 532); }
    g.strokeStyle = k.alpha('#ffffff', .7); g.lineWidth = 3; g.strokeRect(14, 14, 168, 532); g.fillStyle = k.alpha('#0a1a30', .12); g.fillRect(14, 170, 168, 6);
    g.restore();
    // a towel, folded over the chair's foot, in gold
    g.save(); g.translate(948, 990); g.rotate(.1); g.save(); g.filter = 'blur(6px)'; g.fillStyle = 'rgba(60,40,20,.3)'; g.fillRect(10, 10, 160, 84); g.restore(); g.fillStyle = '#f2b51c'; g.fillRect(0, 0, 160, 84); g.fillStyle = '#e0a010'; for (let x = 8; x < 160; x += 14) g.fillRect(x, 0, 4, 84); g.fillStyle = k.alpha('#ffffff', .25); g.fillRect(0, 0, 160, 6); g.restore();  }, 1);
}
function ring(k) {
  return k.canvas(220, 220, (g) => {
    g.translate(110, 110);
    for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#f6f2e8' : '#1e4fa0'; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 84, i * Math.PI / 4, (i + 1) * Math.PI / 4); g.closePath(); g.fill(); }
    g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(0, 0, 40, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over';
    g.fillStyle = k.ball(g, -10, -14, 100, [[0, 'rgba(255,255,255,.55)'], [.35, 'rgba(255,255,255,0)'], [.8, 'rgba(0,10,40,0)'], [1, 'rgba(0,10,40,.35)']], -40, -50); g.beginPath(); g.arc(0, 0, 84, 0, 7); g.arc(0, 0, 40, 0, 7, true); g.fill();
    g.strokeStyle = k.alpha('#ffffff', .8); g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 66, Math.PI * 1.05, Math.PI * 1.45); g.stroke();
  }, 2);
}

export function setup(k) { return { odds: k.stat('rams_playoff_odds'), yard: yard(k), litter: litter(k), things: things(k), ring: ring(k) }; }

const POOL = `
float wv(float x){ return 3.*sin(x*.03+t*1.6)+2.*sin(x*.071-t*1.1); }
bool inside(vec2 p){ return p.x>box.x&&p.x<box.z&&p.y>box.y&&p.y<box.w; }
vec3 tiled(vec2 p, vec3 c){                                                /* the tile mosaic laid into the floor: finer at the deep end */
  float s=p.y>wy-20.?size*.6:size; vec2 g=floor(p/s), f=fract(p/s); vec4 m=at(tiles,(g+.5)*s); if(m.a<.5||!inside(p)) return c;
  vec3 tc=m.rgb/m.a*(.86+.24*h(g)); float grout=max(step(f.x,.11),step(f.y,.11)); tc+=(1.-max(f.x,f.y))*.06;
  return mix(tc,vec3(.86,.90,.90),grout); }
float caust(vec2 p){ vec2 q=p*.016; float a=n(q+vec2(t*.35,t*.2)), b=n(q*1.35-vec2(t*.3,-t*.25)+7.); float c=1.-abs(a-b); return pow(c,14.)+pow(1.-abs(n(q*2.1+t*.4)-n(q*2.4-t*.3+3.)),18.)*.6; }
vec4 pixel(vec2 p){
  float edge=wy+wv(p.x); vec3 c;
  if(inside(p)&&p.y>edge){
    vec2 d=vec2(n(p*.018+vec2(t*.6,0.))-.5,n(p*.018+vec2(5.,-t*.5))-.5)*7.;
    vec2 q=p+d; c=tiled(q,over(at(dry,q).rgb,at(junk,q)));
    float deep=clamp((p.y-edge)/(box.w-edge),0.,1.);
    c=mix(c,c*vec3(.42,.84,.92)+vec3(.0,.10,.14),.42+.2*deep);
    c+=caust(p)*vec3(.75,1.,1.)*.3;
    c+=smoothstep(5.,0.,p.y-edge)*.55;                                     /* the bright line where water meets the dry floor */
  } else {
    c=tiled(p,over(at(dry,p).rgb,at(junk,p)));
    if(inside(p)) c*=1.-.22*smoothstep(-40.,-2.,p.y-edge);                  /* still damp just above the water */
  }
  c*=1.-at(shade,p).a*.38;                                                   /* palm shadows, on deck and water alike */
  c=over(c,at(top,p)); c=over(c,at(type,p)); return vec4(c,1.); }`;

export function draw(k, t, s) {
  const { odds } = s, dry = k.layer('dry'), junk = k.layer('junk'), tiles = k.layer('tiles'), shade = k.layer('shade'), top = k.layer('top'), type = k.layer('type');
  const wy = IN[3] - (IN[3] - IN[1]) * odds.value / 100;                   // the water: as much of the pool's length as the odds
  dry.drawImage(s.yard, 0, 0, W, H); junk.drawImage(s.litter, 0, 0, W, H);
  // the palms are out of the frame, up and to the left: only their shadows, moving a little in the breeze
  shade.fillStyle = shade.strokeStyle = '#000000'; shade.lineCap = 'round'; shade.filter = k.blur(5);
  for (const [x, y, n, seed] of [[-60, 120, 9, 1], [1010, 1500, 8, 2]]) { const r = k.rng(seed); for (let i = 0; i < n; i++) frond(shade, x, y, (i / n) * Math.PI * 2 + Math.sin(t * .8 + i) * .03, 300 + r() * 120, r); shade.beginPath(); shade.arc(x, y, 30, 0, 7); shade.fill(); }
  shade.filter = 'none';
  // the name in navy tile on the dry floor, the number in gold tile under the water
  k.text(tiles, 'RAMS', 540, 820, { font: 'number', size: k.fill('RAMS', 600), align: 'center', color: '#13305e' });
  k.text(tiles, k.say('{}%', odds), 490, IN[3] - 24, { font: 'number', size: 142, align: 'center', color: '#ffae14', edge: '#0f2a5a', edgeWidth: 6 });
  tiles.fillStyle = '#13305e'; tiles.fillRect(530, IN[1] + 70, 20, 230); tiles.fillRect(490, IN[1] + 70, 100, 20);         // the lane line, from the shallow end down
  tiles.fillRect(530, 860, 20, wy - 60 - 860); tiles.fillRect(490, wy - 60, 100, 20);                                       // to where the water starts
  // the ring float, bobbing on what is left
  const bob = Math.sin(t * 1.3) * 4, fx = 790 + Math.sin(t * .4) * 10, fy = wy + 76 + bob;
  top.save(); top.filter = k.blur(6); top.globalAlpha = .3; top.drawImage(s.ring, fx - 110 + 18, fy - 110 + 22, 220, 220); top.restore();
  top.drawImage(s.ring, fx - 110, fy - 110, 220, 220);
  top.drawImage(s.things, 0, 0, W, H);
  // the ladder down into the water, on the left wall: two chrome rails
  for (const x of [IN[0] + 14, IN[0] + 38]) { junk.fillStyle = '#c8d4d8'; junk.fillRect(x, wy + 30, 10, 66); junk.fillStyle = 'rgba(20,60,80,.3)'; junk.fillRect(x + 10, wy + 34, 4, 66); }   // its steps, under water
  for (const y of [wy + 26, wy + 96]) { top.fillStyle = '#8a98a0'; top.beginPath(); top.arc(IN[0] - 40, y + 2, 9, 0, 7); top.fill(); top.strokeStyle = '#5a6a72'; top.lineWidth = 9; top.beginPath(); top.moveTo(IN[0] - 40, y + 4); top.quadraticCurveTo(IN[0] + 30, y + 4, IN[0] + 40, y + 34); top.stroke(); top.strokeStyle = '#eef4f8'; top.lineWidth = 5; top.beginPath(); top.moveTo(IN[0] - 40, y); top.quadraticCurveTo(IN[0] + 30, y, IN[0] + 38, y + 30); top.stroke(); }
  // stencilled on the deck
  k.text(type, 'STILL A PLAYOFF SHOT?', 540, 250, { font: 'label', size: 54, align: 'center', color: '#13305e', fit: 820, opacity: .9 });
  k.text(type, 'CHANCE TO MAKE THE PLAYOFFS', 540, 1344, { font: 'label', size: 42, align: 'center', color: '#13305e', fit: 760, opacity: .9 });
  type.strokeStyle = '#13305e'; type.lineWidth = 5; type.beginPath(); type.moveTo(540, 1300); type.lineTo(540, IN[3] + 10); type.moveTo(522, IN[3] + 30); type.lineTo(540, IN[3] + 10); type.lineTo(558, IN[3] + 30); type.stroke();

  const view = k.pass(POOL, { dry, junk, tiles, shade, top, type, wy, box: IN, size: TILE }, { to: 'scene' });
  k.finish([view], { print: .2, paper: .3, grain: .025, vignette: .22, glow: .12, from: .9 });
}
