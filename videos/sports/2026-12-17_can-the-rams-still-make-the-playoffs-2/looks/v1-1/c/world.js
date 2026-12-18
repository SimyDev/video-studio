/* Catch the wave. Malibu, straight down from above on a bright winter afternoon, the sun low in the south-west. The beach is at
   the top, with the name written in the sand with a finger. Below it the water turns from glass-green shallows to deep blue. A
   set wave is breaking from the left: out of a hundred surfers, only as many as the playoff odds, on gold boards, ride its face
   toward the beach. The rest, on Rams-blue boards, sit in the lineup behind it and watch it go.
   A place for a film: the camera can drop down to one surfer, drift out past the lineup, or follow the wave in. */
const W = 1080, H = 1920, ALL = 100;
const SH = 492, SK = .17;                          // the shoreline: where it meets the left edge, and how it falls to the right
const shore = (x) => SH + SK * x + 18 * Math.sin(x * .009 + 1.3);
const WV = 210, XB = 300;                          // the wave's crest, so far out from the shore, has broken left of XB
const crest = (x) => shore(x) + WV;

/* A surfboard seen from above, its nose toward a. */
function board(g, x, y, a, len, wid, fill, rim) {
  g.save(); g.translate(x, y); g.rotate(a);
  g.fillStyle = fill; g.beginPath(); g.moveTo(len * .5, 0); g.bezierCurveTo(len * .32, -wid * .62, -len * .32, -wid * .6, -len * .5, -wid * .22); g.lineTo(-len * .5, wid * .22); g.bezierCurveTo(-len * .32, wid * .6, len * .32, wid * .62, len * .5, 0); g.fill();
  g.strokeStyle = rim; g.lineWidth = 1.4; g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1; g.beginPath(); g.moveTo(len * .44, 0); g.lineTo(-len * .44, 0); g.stroke();
  g.restore();
}
/* A surfer in a black wetsuit, from above: sitting on the board with the legs in the water, or standing and riding. */
function sitter(k, g, x, y, a, fill) {
  g.strokeStyle = 'rgba(255,255,255,.08)'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(x, y, 30, 20, a, 0, 7); g.stroke();
  g.fillStyle = 'rgba(0,12,40,.28)'; g.beginPath(); g.ellipse(x + 4, y + 5, 22, 8, a, 0, 7); g.fill();       // its shadow in the water, to the lower right
  board(g, x, y, a, 40, 12, fill, '#0a1a4a');
  const c = Math.cos(a), s = Math.sin(a), bx = x - c * 3, by = y - s * 3;
  g.strokeStyle = 'rgba(10,20,30,.55)'; g.lineWidth = 3.4; g.lineCap = 'round';
  for (const side of [-1, 1]) { g.beginPath(); g.moveTo(bx - c * 2 - s * side * 4, by - s * 2 + c * side * 4); g.lineTo(bx - c * 2 - s * side * 13, by - s * 2 + c * side * 13); g.stroke(); }
  g.fillStyle = '#10141c'; g.beginPath(); g.ellipse(bx, by, 6.5, 8, a, 0, 7); g.fill();
  g.fillStyle = '#2a1a10'; g.beginPath(); g.arc(bx + c * 6, by + s * 6, 4.4, 0, 7); g.fill();
}
function rider(k, g, x, y, a) {
  const c = Math.cos(a), s = Math.sin(a);
  g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.moveTo(x - c * 16 - s * 5, y - s * 16 + c * 5); g.quadraticCurveTo(x - c * 40, y - s * 40 + 8, x - c * 66, y - s * 66 + 16); g.quadraticCurveTo(x - c * 40, y - s * 40 + 1, x - c * 16 + s * 5, y - s * 16 - c * 5); g.fill();   // the wake
  for (let i = 0; i < 6; i++) { g.fillStyle = `rgba(255,255,255,${.5 - i * .07})`; g.beginPath(); g.arc(x - c * (18 + i * 6) + Math.sin(i * 3) * 4, y - s * (18 + i * 6) + 5 + Math.cos(i * 2) * 3, 4 - i * .4, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(0,30,40,.25)'; g.beginPath(); g.ellipse(x + 5, y + 8, 22, 7, a, 0, 7); g.fill();                    // its shadow on the face
  board(g, x, y, a, 40, 12, '#ffc21a', '#7a4a00');
  g.strokeStyle = '#10141c'; g.lineWidth = 3; g.lineCap = 'round';
  g.beginPath(); g.moveTo(x - c * 8 + s * 12, y - s * 8 - c * 12); g.lineTo(x + c * 2 - s * 12, y + s * 2 + c * 12); g.stroke();      // arms out
  g.fillStyle = '#10141c'; g.beginPath(); g.ellipse(x - c * 3, y - s * 3, 5.5, 8.5, a + 1.2, 0, 7); g.fill();
  g.fillStyle = '#2a1a10'; g.beginPath(); g.arc(x - c * 2, y - s * 2, 4, 0, 7); g.fill();
}

/* What lies on the beach, with its shadows to the lower right: an umbrella, a towel, and the gold board the writer left. */
function beach(k) {
  return k.canvas(W, 700, (g) => {
    const shade = (f) => { g.save(); g.translate(14, 18); g.fillStyle = 'rgba(70,50,30,.28)'; g.filter = k.blur(4); f(); g.restore(); };
    const [ux, uy] = [1004, 112];
    shade(() => { g.save(); g.translate(990, 196); g.rotate(.35); g.fillRect(-66, -40, 128, 200); g.restore(); });
    g.save(); g.translate(990, 196); g.rotate(.35); g.fillStyle = '#f4f0e6'; g.fillRect(-66, -40, 128, 214); g.fillStyle = '#1d48b4'; for (let y = -30; y < 170; y += 36) g.fillRect(-66, y, 128, 14); g.restore();
    shade(() => { g.beginPath(); g.arc(ux, uy, 118, 0, 7); g.fill(); });
    for (let i = 0; i < 10; i++) { const a0 = i / 10 * Math.PI * 2 + .2, a1 = a0 + Math.PI / 5; g.fillStyle = i % 2 ? '#ffc21a' : '#1d48b4'; g.beginPath(); g.moveTo(ux, uy); g.arc(ux, uy, 116, a0, a1); g.fill(); g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.moveTo(ux, uy); g.arc(ux, uy, 116, a0, a0 + .12); g.fill(); }
    g.fillStyle = k.ball(g, ux, uy, 120, [[0, 'rgba(255,255,255,.25)'], [.6, 'rgba(255,255,255,0)'], [1, 'rgba(0,0,30,.25)']], ux - 40, uy - 40); g.beginPath(); g.arc(ux, uy, 118, 0, 7); g.fill();
    g.fillStyle = '#f4f0e6'; g.beginPath(); g.arc(ux, uy, 9, 0, 7); g.fill();
    shade(() => { g.save(); g.translate(676, 250); g.rotate(.42); g.beginPath(); g.ellipse(0, 0, 112, 24, 0, 0, 7); g.fill(); g.restore(); });
    g.save(); g.translate(676, 250); g.rotate(.42); g.fillStyle = k.ramp(g, 0, -24, 0, 24, [[0, '#ffe07a'], [.5, '#ffc21a'], [1, '#d08a00']]); g.beginPath(); g.moveTo(112, 0); g.bezierCurveTo(70, -30, -70, -28, -112, -8); g.lineTo(-112, 8); g.bezierCurveTo(-70, 28, 70, 30, 112, 0); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 2; g.beginPath(); g.moveTo(104, 0); g.lineTo(-104, 0); g.stroke(); g.fillStyle = '#1d48b4'; g.fillRect(-96, -3, 10, 6); g.restore();
    // the shadow of a palm that stands out of the picture, at the top left
    g.save(); g.filter = k.blur(3); g.fillStyle = 'rgba(60,40,30,.32)'; g.strokeStyle = 'rgba(60,40,30,.32)'; g.lineCap = 'round';
    g.lineWidth = 16; g.beginPath(); g.moveTo(-40, 40); g.lineTo(96, 96); g.stroke();
    for (let i = 0; i < 13; i++) { const a = i / 13 * Math.PI * 2 + .3, L = 150 + 36 * Math.sin(i * 2.1), ex = 96 + Math.cos(a) * L, ey = 96 + Math.sin(a) * L * .8;
      g.lineWidth = 3; g.beginPath(); g.moveTo(96, 96); g.quadraticCurveTo(96 + Math.cos(a) * L * .5, 96 + Math.sin(a) * L * .4 - 10, ex, ey); g.stroke();
      for (let u = .25; u < 1; u += .08) { const px = 96 + Math.cos(a) * L * u, py = 96 + Math.sin(a) * L * .8 * u; g.lineWidth = 2.4; g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.cos(a + 1.2) * 22 * (1 - u * .5), py + Math.sin(a + 1.2) * 22 * (1 - u * .5)); g.moveTo(px, py); g.lineTo(px + Math.cos(a - 1.2) * 22 * (1 - u * .5), py + Math.sin(a - 1.2) * 22 * (1 - u * .5)); g.stroke(); } }
    g.restore();
  });
}

export function setup(k) {
  const odds = k.stat('rams_playoff_odds'), ride = Math.round(ALL * odds.value / 100), r = k.rng(31), wait = [];
  /* the lineup: scattered the way surfers wait, in loose knots, nobody closer than an arm's length to the next */
  const knots = [[180, 1010], [470, 1080], [790, 1030], [300, 1250], [640, 1270], [940, 1220]];
  for (let tries = 0; wait.length < ALL - ride && tries < 20000; tries++) {
    const [kx, ky] = knots[Math.floor(r() * knots.length)], x = kx + (r() + r() + r() - 1.5) * 260, y = ky + (r() + r() + r() - 1.5) * 150;
    if (x < 34 || x > 1046 || y < Math.max(crest(x) + 170, 940) || y > 1345) continue;
    if (wait.some(([wx, wy]) => (wx - x) ** 2 + ((wy - y) * 1.3) ** 2 < 44 * 44)) continue;
    wait.push([x, y, -Math.PI / 2 + .3 + (r() - .5) * 1.1, r() < .5 ? '#2a5ad0' : '#1d44a8']);
  }
  return { odds, ride, wait, beach: beach(k) };
}

const SEA = `
float shore(float x){ return sh+sk*x+18.*sin(x*.009+1.3); }
vec4 pixel(vec2 p){
  float u=p.y-shore(p.x);
  vec3 s=vec3(.95,.86,.68)*(.9+.12*n(p*.8)+.07*n(p*.11)); s*=.975+.025*sin(p.y*.21+p.x*.06+4.*n(p*.012)); s+=(h(floor(p))-.5)*.07;
  /* the writing and the footprints: grooves in the sand, lit from the upper left */
  vec2 o=vec2(2.6,3.2); float m=at(marks,p).a, e=at(marks,p-o).a-at(marks,p+o).a;
  s=mix(s,s*vec3(.66,.64,.68),m*.9); s+=vec3(1.,.96,.88)*max(e,0.)*.32; s-=vec3(.46,.40,.34)*max(-e,0.)*.6;
  float wet=smoothstep(-110.,-4.,u+6.*sin(p.x*.03+t));
  vec3 c=mix(s,s*vec3(.70,.70,.72)+vec3(.02,.05,.08),wet); c+=vec3(.6,.75,.85)*wet*.1*smoothstep(-50.,0.,u);
  if(u>0.){
    vec3 w=mix(vec3(.50,.88,.84),vec3(.18,.70,.74),smoothstep(0.,150.,u));
    w=mix(w,vec3(.07,.42,.62),smoothstep(wv,wv+260.,u)); w=mix(w,vec3(.04,.30,.56),smoothstep(wv+260.,wv+620.,u)); w=mix(w,vec3(.03,.18,.44),smoothstep(wv+620.,1500.,u));
    w=mix(c*vec3(.86,1.02,1.02),w,.25+.75*smoothstep(0.,120.,u));
    float ca=pow(abs(sin(fb(p*.022+vec2(t*.15,t*.05))*14.)),10.); w+=vec3(.85,1.,.95)*ca*.22*(1.-smoothstep(20.,130.,u));
    float sw=sin((u-wv)*.024-t*1.1); w*=.95+.05*sw; w+=vec3(.9,1.,1.)*pow(max(sw,0.),30.)*.08*smoothstep(260.,500.,u);
    /* the wave: the smooth back toward the sea, the white lip, and the face toward the beach, darkest where it is steepest */
    float r=u-wv+6.*sin(p.x*.02), brk=smoothstep(xb+70.,xb-70.,p.x+60.*n(vec2(p.y*.02,1.))), curl=exp(-pow((p.x-xb-90.)/120.,2.));
    float back=smoothstep(90.,0.,r)*step(0.,r); w=mix(w,vec3(.20,.66,.72),back*.6);
    float face=smoothstep(-140.,-90.,r)*step(r,0.);
    vec3 fc=mix(vec3(.12,.56,.60),vec3(.03,.30,.38),smoothstep(-130.,-48.,r)); fc=mix(fc,vec3(.24,.74,.74),smoothstep(-34.,-10.,r)); fc*=1.-.22*curl*smoothstep(-90.,-30.,r);
    w=mix(w,fc,face*(1.-brk));
    w+=vec3(.55,.85,.85)*pow(fb(vec2(p.x*.025,r*.06)),2.5)*face*(1.-brk)*.32;        /* streaks of foam drawn down the face */
    float lipn=fb(vec2(p.x*.05+t*.4,r*.2)), lip=smoothstep(-16.,-6.,r)*smoothstep(12.,2.,r);
    w=mix(w,vec3(.97,1.,1.),lip*(.7+.3*lipn)*(1.-brk));
    float spray=fb(p*.07+vec2(t*.6,0.))*smoothstep(-8.,2.,r)*smoothstep(44.,2.,r); w=mix(w,vec3(1.),smoothstep(.48,.76,spray)*(1.-brk)*.85);
    float white=fb(p*vec2(.045,.065)+vec2(0.,t*.4)), zone=smoothstep(-220.,-120.,r)*smoothstep(22.,0.,r);
    w=mix(w,vec3(.80,.95,.96),zone*brk*.5); w=mix(w,vec3(.98,1.,1.),smoothstep(.36,.6,white)*zone*brk);
    float trail=smoothstep(-330.,-200.,r)*smoothstep(-120.,-200.,r)*brk; w=mix(w,vec3(.92,1.,1.),smoothstep(.55,.7,fb(p*.06))*trail*.7);
    float lace=fb(p*vec2(.06,.10)+vec2(t*.2,t*.3)), band=smoothstep(0.,6.,u)*smoothstep(70.,10.,u);
    w=mix(w,vec3(1.),smoothstep(.5,.7,lace)*band*.85); w=mix(w,vec3(1.),smoothstep(7.,0.,u)*.85);
    w+=vec3(1.,.98,.9)*step(.987,n(p*.33+vec2(t*.9,-t*.5)))*smoothstep(300.,900.,u)*.5;
    c=w;
  }
  return vec4(c,1.); }`;

export function draw(k, t, s) {
  const { odds, ride, wait } = s, marks = k.layer('marks'), props = k.layer('props'), surf = k.layer('surf'), ink = k.layer('ink');

  /* written in the sand: the name, the question and the number, and the writer's footprints down to the water */
  marks.filter = k.blur(1.6);
  k.text(marks, 'RAMS', 330, 326, { font: 'number', size: 250, align: 'center', color: '#ffffff', turn: -3 });
  k.text(marks, 'catch the playoff wave?', 84, 418, { font: 'number', size: 60, color: '#ffffff', turn: -2, fit: 500 });
  k.text(marks, k.say('{}%', odds), 800, 560, { font: 'number', size: 200, align: 'center', color: '#ffffff', turn: -3 });
  marks.fillStyle = '#ffffff';
  for (let i = 0; i < 6; i++) { const x = 576 + i * 6 + (i % 2) * 16, y = 470 + i * 26; marks.beginPath(); marks.ellipse(x, y, 5.5, 10, -.2, 0, 7); marks.fill(); marks.beginPath(); marks.ellipse(x + 2, y - 12, 4.5, 3.6, -.2, 0, 7); marks.fill(); }
  marks.filter = 'none';
  props.drawImage(s.beach, 0, 0, W, 700);
  k.text(ink, 'CHANCE TO MAKE THE PLAYOFFS', 796, 408, { font: 'label', size: 26, align: 'center', color: '#0a2a6a', track: .06, fit: 320, turn: -3 });

  /* the lineup, bobbing, and the few who caught it, riding along the face */
  for (const [x, y, a, c] of wait) sitter(k, surf, x, y + 2 * Math.sin(t * 1.4 + x), a + .05 * Math.sin(t + y), c);
  for (let i = 0; i < ride; i++) {
    const x = XB + 70 + i * (1040 - XB - 70) / Math.max(1, ride - 1) + 14 * t, y = crest(x) - 40 - (i % 2) * 34 - 6 * Math.sin(i * 2.3);
    rider(k, surf, x, y, -.12 - .25 * ((i * 7) % 3) / 3);
  }

  const sea = k.pass(SEA, { marks, sh: SH, sk: SK, wv: WV, xb: XB }, { to: 'sea' });
  k.finish([sea, props, surf, ink], { print: .2, paper: .25, grain: .03, vignette: .22, glow: .2, from: .86 });
}
