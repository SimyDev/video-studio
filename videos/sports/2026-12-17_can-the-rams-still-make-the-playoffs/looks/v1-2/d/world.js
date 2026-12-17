/* The big donut. A little donut stand on an LA boulevard at midday, the sky that hard California blue, the sun high on the left.
   On its roof stands a giant donut, and gold glaze covers exactly as much of the ring as the playoff odds; the rest is bare
   dough. The donut is shaded in GLSL as a real torus. Power lines behind it, a telephone pole, a letter board out front.
   Room for the camera: up from the sidewalk to the roof, round the donut, through the shop window to the racks inside. */
const W = 1080, H = 1920, DC = [540, 690], RO = 285, RI = 122, ROOF = 1000, SIDEWALK = 1440;

function shop(k) {
  return k.canvas(W, H, (g) => {
    const r = k.rng(3);
    // the sidewalk, with its joints running away from us, and the curb
    g.fillStyle = k.ramp(g, 0, SIDEWALK, 0, H, [[0, '#cfc8ba'], [1, '#e6e0d4']]); g.fillRect(0, SIDEWALK, W, H - SIDEWALK);
    g.strokeStyle = k.alpha('#8a8274', .28); g.lineWidth = 2; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(540 + i * 160, SIDEWALK); g.lineTo(540 + i * 480, H); g.stroke(); } for (const y of [1530, 1690]) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    for (let i = 0; i < 26; i++) { g.save(); g.filter = 'blur(10px)'; g.fillStyle = k.alpha('#8a8070', .08 + r() * .08); g.beginPath(); g.ellipse(r() * W, SIDEWALK + 40 + r() * 440, 40 + r() * 90, 10 + r() * 20, 0, 0, 7); g.fill(); g.restore(); }
    g.fillStyle = '#b8b0a0'; g.fillRect(0, 1840, W, 14); g.fillStyle = '#3a3a40'; g.fillRect(0, 1854, W, H - 1854);   // the curb, and the boulevard
    // the stucco front, the sun on it from the left
    g.fillStyle = k.ramp(g, 0, 0, W, 0, [[0, '#fff4de'], [1, '#e2d2b4']]); g.fillRect(30, ROOF, W - 60, SIDEWALK - ROOF);
    k.stipple(g, k.rng(4), 40000, (x, y) => [y > ROOF && y < SIDEWALK ? .5 : 0, '#a89470', .18]);
    // the parapet and the fascia band, royal blue with gold lines
    g.fillStyle = '#fff8ea'; g.fillRect(20, ROOF - 12, W - 40, 22); g.fillStyle = '#ffa300'; g.fillRect(20, ROOF + 6, W - 40, 6);
    g.fillStyle = k.ramp(g, 0, ROOF + 12, 0, ROOF + 196, [[0, '#0a3aa8'], [.5, '#003594'], [1, '#002266']]); g.fillRect(30, ROOF + 12, W - 60, 184);
    g.fillStyle = k.alpha('#000a30', .35); g.fillRect(30, ROOF + 12, W - 60, 12);
    g.strokeStyle = '#ffc21a'; g.lineWidth = 4; g.strokeRect(48, ROOF + 28, W - 96, 152);
    // three windows between stucco piers: sky in the glass, racks of donuts behind it
    for (let i = 0; i < 3; i++) {
      const x0 = 70 + i * 320, x1 = x0 + 290, y0 = ROOF + 216, y1 = SIDEWALK - 22;
      g.fillStyle = k.ramp(g, 0, y0, 0, y1, [[0, '#5a86c8'], [.5, '#1e3a6e'], [1, '#0e1e40']]); g.fillRect(x0, y0, x1 - x0, y1 - y0);
      g.save(); g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); g.clip();
      for (let row = 0; row < 3; row++) { g.fillStyle = k.alpha('#c8b48a', .35); g.fillRect(x0, y0 + 50 + row * 56, x1 - x0, 4); for (let x = x0 + 14; x < x1 - 10; x += 30) { g.fillStyle = r() < .3 ? k.alpha('#ffb21a', .7) : k.alpha('#d99a52', .65); g.beginPath(); g.arc(x, y0 + 40 + row * 56, 11, 0, 7); g.fill(); g.fillStyle = k.alpha('#1e3a6e', .8); g.beginPath(); g.arc(x, y0 + 40 + row * 56, 4, 0, 7); g.fill(); } }
      g.fillStyle = k.alpha('#d8c8a8', .55); g.fillRect(x0, y1 - 46, x1 - x0, 46);                                     // the counter
      g.fillStyle = k.alpha('#ffffff', .22); g.beginPath(); g.moveTo(x0 + 40, y0); g.lineTo(x0 + 120, y0); g.lineTo(x0 + 10, y1); g.lineTo(x0 - 70, y1); g.fill();   // the sky's reflection
      g.restore();
      g.strokeStyle = '#c8c0b0'; g.lineWidth = 6; g.strokeRect(x0, y0, x1 - x0, y1 - y0);
    }
    g.fillStyle = k.alpha('#5a4a30', .25); g.fillRect(30, SIDEWALK - 8, W - 60, 8);
    // the donut's cradle on the roof
    g.fillStyle = '#5a6070'; for (const x of [DC[0] - 120, DC[0] + 110]) { g.fillRect(x, DC[1] + RO - 50, 14, ROOF - (DC[1] + RO - 50)); } g.fillRect(DC[0] - 150, ROOF - 18, 300, 10);
  }, 1);
}
/* What is nearest: the telephone pole on the right, and the letter board on its post on the left, with their shadows. */
function near(k) {
  return k.canvas(W, H, (g) => {
    // the big donut's shadow, thrown down and to the right across the sidewalk: a ring with its hole, and its gap of sun
    g.save(); g.filter = 'blur(5px)'; g.fillStyle = 'rgba(70,55,30,.24)'; g.beginPath(); g.ellipse(700, 1640, 300, 74, 0, 0, 7); g.ellipse(700, 1640, 128, 30, 0, 0, 7, true); g.fill('evenodd');
    // the pole and the post, their shadows in the same direction, hard-edged in the midday sun
    g.fillStyle = 'rgba(70,55,30,.3)'; g.beginPath(); g.moveTo(262, 1800); g.lineTo(272, 1800); g.lineTo(560, 1560); g.lineTo(550, 1560); g.fill(); g.restore();
    g.fillStyle = k.ramp(g, 975, 0, 1035, 0, [[0, '#a8835a'], [.3, '#6a4a2a'], [1, '#2a1a0a']]); g.fillRect(975, 700, 60, H - 700);
    g.fillStyle = '#4a3420'; g.fillRect(880, 850, 200, 18); g.fillStyle = '#c8a878'; g.fillRect(880, 850, 200, 4);
    for (const x of [900, 945, 1060]) { g.fillStyle = '#8ab0a0'; g.beginPath(); g.roundRect(x - 6, 826, 12, 26, 4); g.fill(); g.fillStyle = '#d8f0e8'; g.fillRect(x - 5, 828, 3, 20); }
    g.fillStyle = '#2a2a30'; g.fillRect(250, 1350, 18, 1804 - 1350); g.fillStyle = '#4a4a52'; g.beginPath(); g.ellipse(259, 1804, 26, 7, 0, 0, 7); g.fill();
    g.save(); g.filter = 'blur(10px)'; g.fillStyle = 'rgba(0,10,30,.35)'; g.fillRect(70, 1200, 420, 170); g.restore();
    g.fillStyle = '#20242c'; g.beginPath(); g.roundRect(56, 1186, 420, 170, 8); g.fill();
    g.fillStyle = k.ramp(g, 0, 1196, 0, 1346, [[0, '#ffffff'], [1, '#e8eef4']]); g.fillRect(68, 1198, 396, 146);
    g.strokeStyle = k.alpha('#b8c0c8', .6); g.lineWidth = 1.5; for (const y of [1218, 1270, 1322]) { g.beginPath(); g.moveTo(70, y); g.lineTo(462, y); g.stroke(); }   // the tracks for the letters
  }, 1);
}

export function setup(k) { return { odds: k.stat('rams_playoff_odds'), shop: shop(k), near: near(k) }; }

const SCENE = `
vec3 sky(vec2 p){ float q=clamp(p.y/roof,0.,1.); vec3 c=mix(vec3(.01,.16,.55),vec3(.28,.55,.90),smoothstep(0.,.95,q)); c=mix(c,vec3(.80,.89,.96),smoothstep(.8,1.,q));
  c+=vec3(1.,.96,.85)*exp(-length(p-vec2(40.,90.))/300.)*.45;
  float w=fb(vec2(p.x*.004+t*.01,p.y*.02)); c=mix(c,vec3(.96,.97,1.),smoothstep(.62,.8,w)*smoothstep(.62,.95,q)*.8); return c; }
vec4 donut(vec2 p){
  vec2 d=p-dc; float rho=length(d), rm=(ro+ri)*.5, rt=(ro-ri)*.5, u=(rho-rm)/rt; if(abs(u)>1.) return vec4(0.);
  vec2 dir=d/max(rho,1.); vec3 nr=normalize(vec3(dir*u,sqrt(max(0.,1.-u*u)))), L=normalize(vec3(-.55,-.7,.55));
  float dif=max(0.,dot(nr,L)), th=atan(d.x,-d.y);
  float wave=.045*sin(u*5.+1.3)+.03*pow(max(0.,sin(u*11.+.4)),3.), hw=frac*3.14159;
  float gl=smoothstep(.012,-.012,abs(th)-hw-wave);                                              /* the glaze: frac of the ring, centred on top */
  vec3 dough=mix(vec3(.62,.33,.12),vec3(.95,.70,.38),.5+.5*fb(p*.05)); dough=mix(dough,vec3(.98,.88,.66),smoothstep(.86,.97,abs(u))*.6);
  vec3 c=dough*(.30+.85*dif);
  vec3 glaze=vec3(1.,.66,.06); float spec=pow(max(0.,dot(reflect(-L,nr),vec3(0.,0.,1.))),26.);
  vec2 q=vec2(th*rm/15.,rho/15.), cell=floor(q), f=fract(q)-.5; float a=h(cell)*6.28; vec2 rr=mat2(cos(a),-sin(a),sin(a),cos(a))*f;
  float spr=step(abs(rr.x),.3)*step(abs(rr.y),.085)*step(.4,h(cell+3.)); vec3 sc=h(cell+7.)>.5?vec3(1.):vec3(.0,.21,.58);
  float sheen=pow(max(0.,dot(reflect(-L,nr),vec3(0.,0.,1.))),6.);
  vec3 gc=mix(glaze*(.5+.7*dif)+vec3(1.,.85,.5)*sheen*.25,sc*(.5+.6*dif),spr)+spec*1.1;
  float lip=smoothstep(.05,.0,abs(abs(th)-hw-wave))*.25; c=mix(c,gc,gl); c-=lip*vec3(.3,.2,.0);
  return vec4(c,smoothstep(1.,.97,abs(u))); }
vec4 pixel(vec2 p){
  vec3 c=sky(p); c=over(c,at(back,p)); vec4 dn=donut(p); c=mix(c,dn.rgb,dn.a);
  c=over(c,at(front,p)); c=over(c,at(type,p)); return vec4(c,1.); }`;

export function draw(k, t, s) {
  const { odds } = s, back = k.layer('back'), front = k.layer('front'), type = k.layer('type');
  // the wires, behind the donut, sagging from the pole off to the left, swaying a little
  back.strokeStyle = '#1a2030'; back.lineWidth = 2.4;
  for (const [x, y, dip] of [[900, 840, 70], [945, 836, 84], [1060, 838, 96]]) { back.beginPath(); back.moveTo(x, y); back.quadraticCurveTo(x * .45, y + dip + 3 * Math.sin(t * .8 + x), -40, y - 30); back.stroke(); }
  front.drawImage(s.shop, 0, 0, W, H); front.drawImage(s.near, 0, 0, W, H);

  k.text(type, k.say('{}%', odds), 540, 300, { font: 'number', size: 170, align: 'center', color: '#ffffff', edge: '#0b2560', edgeWidth: 7 });
  k.text(type, 'chance to make the playoffs', 540, 362, { font: 'label', size: 42, align: 'center', color: '#ffffff', edge: '#0b2560', edgeWidth: 4 });
  k.text(type, 'RAMS', 540, ROOF + 168, { font: 'number', size: k.fill('RAMS', 620, 'number'), align: 'center', color: '#ffc21a', edge: '#001a50', edgeWidth: 7 });
  k.text(type, 'STILL A PLAYOFF', 266, 1264, { font: 'board', size: 52, align: 'center', color: '#15181e', track: .06, fit: 380 });
  k.text(type, 'SHOT?', 266, 1318, { font: 'board', size: 52, align: 'center', color: '#15181e', track: .06 });
  const view = k.pass(SCENE, { back, front, type, roof: ROOF, dc: DC, ro: RO, ri: RI, frac: odds.value / 100 }, { to: 'scene' });
  k.finish([view], { print: .3, paper: .2, grain: .025, vignette: .22, glow: .1, from: .92 });
}
