/* Scarf in the snow. Fresh snow seen from straight above, the low December sun from the left, so every drift, dent and stitch
   has a lit side and a blue side. A green-and-gold scarf lies across it, still on its needles, knitted one stripe per game:
   gold for a win, green for a loss, with a cream rib between them so they can be counted. Its end panel has the record knitted in.
   The place is pressed into the snow above it, like a finger wrote it. Room for the camera: along the scarf, stripe by stripe,
   and on over the snow to the needles and the ball of yarn, where the games still to come would be knitted. */
const ANG = -24 * Math.PI / 180, D = [Math.cos(ANG), Math.sin(ANG)], N = [-D[1], D[0]];
const S = [30, 1215], HW = 112, PANEL = [30, 400], BAND = 50, RIB = 8;
const GOLD = '#ffb612', GREEN = '#1f4a3c', DEEP = '#173a2f', CREAM = '#efe4c6';
const at = (u, v) => [S[0] + u * D[0] + v * N[0], S[1] + u * D[1] + v * N[1]];

/* A ball of gold yarn, wound round and round, lit from the left. */
const yarnBall = (k) => {
  const R = 74, c = k.canvas(260, 220, (g) => {
    const x = 110, y = 104, r = k.rng(4);
    g.save(); g.filter = k.blur(9); g.fillStyle = k.alpha('#2a4060', .45); g.beginPath(); g.ellipse(x + 30, y + 22, R * 1.05, R * .9, 0, 0, 7); g.fill(); g.restore();
    g.fillStyle = k.ball(g, x, y, R, [[0, '#ffe08a'], [.45, '#f0a818'], [.85, '#9a6206'], [1, '#5a3a04']], x - 30, y - 30); g.beginPath(); g.arc(x, y, R, 0, 7); g.fill();
    g.save(); g.beginPath(); g.arc(x, y, R, 0, 7); g.clip();
    for (let i = 0; i < 70; i++) { const a = r() * Math.PI, rr = R * (.55 + r() * .5); g.save(); g.translate(x + (r() - .5) * 20, y + (r() - .5) * 20); g.rotate(a);
      g.strokeStyle = k.alpha('#6a4204', .45); g.lineWidth = 3; g.beginPath(); g.ellipse(0, 0, rr, rr * (.25 + r() * .3), 0, 0, 7); g.stroke();
      g.strokeStyle = k.alpha('#fff0b0', .35); g.lineWidth = 1.2; g.beginPath(); g.ellipse(0, -1.5, rr, rr * (.25 + r() * .3), 0, 0, 7); g.stroke(); g.restore(); }
    g.fillStyle = k.ball(g, x, y, R, [[0, k.alpha('#000000', 0)], [.7, k.alpha('#000000', 0)], [1, k.alpha('#2a1800', .5)]], x - 30, y - 30); g.fillRect(0, 0, 260, 220);
    g.restore();
  }, 2);
  k.stipple(c.getContext('2d'), k.rng(6), 30000, (px) => [.15 + .4 * k.sat((px - 80) / 120), '#4a2c02', .3]);
  c.R = R; return c;
};

/* A pine sprig hanging into the frame at the top right, close to the lens and out of focus. */
const sprig = (k) => k.canvas(520, 420, (g) => {
  const r = k.rng(9); g.filter = 'blur(5px)';
  g.strokeStyle = '#2a1e14'; g.lineWidth = 12; g.beginPath(); g.moveTo(540, 30); g.bezierCurveTo(420, 90, 300, 170, 170, 300); g.stroke();
  for (let i = 0; i < 260; i++) { const q = r(), x = 540 - q * 370 + (r() - .5) * 30, y = 30 + q * 270 + (r() - .5) * 30, a = r() * 6.3, l = 40 + r() * 50;
    g.strokeStyle = k.blend('#0e2a1c', '#3c6a40', r() * .6); g.lineWidth = 5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
});

export function setup(k) { return { ball: yarnBall(k), sprig: sprig(k) }; }

const SNOW = `
vec2 Nn(){ return vec2(-Dd.y,Dd.x); }
float dent(vec2 p){ return at(press,p).a; }
float H(vec2 p){ return fb(p*.0019)*58.+fb(p*.008+3.)*7.+n(p*.06)*.25; }
float edge(float u){ return hw+2.2*sin(u*.57); }
float soft(vec2 p){ vec2 q=p-S0; float u=dot(q,Dd), v=dot(q,Nn()); float fr=step(u,0.)*smoothstep(-70.,-40.,u)*.55; return max(smoothstep(edge(u)+8.,edge(u)-8.,abs(v))*smoothstep(-8.,8.,u)*smoothstep(U1+8.,U1-8.,u),fr*step(abs(v),hw)); }
float leg(vec2 f, float cx, float s){ vec2 q=f-vec2(cx,.5); float c=cos(s),si=sin(s); vec2 r=vec2(c*q.x-si*q.y,si*q.x+c*q.y); float d=(r.x/.2)*(r.x/.2)+(r.y/.56)*(r.y/.56); return sqrt(max(0.,1.-d)); }
float st(vec2 f){ return max(leg(f,.27,.48),leg(f,.73,-.48)); }
vec4 pixel(vec2 p){
  vec2 sun=normalize(vec2(-1.,-.42));
  float e=2.;
  float hx=(H(p+vec2(e,0.))-H(p-vec2(e,0.)))/(2.*e), hy=(H(p+vec2(0.,e))-H(p-vec2(0.,e)))/(2.*e);
  float d=dent(p), dx=(dent(p+vec2(2.,0.))-dent(p-vec2(2.,0.)))/4., dy=(dent(p+vec2(0.,2.))-dent(p-vec2(0.,2.)))/4.;
  hx-=dx*30.; hy-=dy*30.;
  float lit=clamp(.74-(hx*sun.x+hy*sun.y)*2.6,0.,1.3);
  float shadowed=clamp(d-dent(p+sun*16.),0.,1.);
  lit*=1.-.5*shadowed;
  vec3 c=mix(vec3(.50,.62,.82),vec3(1.,.985,.96),clamp(lit,0.,1.))+vec3(.06,.05,.02)*max(lit-1.,0.)*3.;
  c=mix(c,c*vec3(.70,.79,.94),d*.85);
  vec2 g=floor(p/2.); c+=step(.9968,h(g))*(.55+.45*sin(t*3.+h(g+5.)*30.))*clamp(lit,0.,1.)*(1.-d)*.9;
  float sh=(soft(p-vec2(14.,6.))+soft(p-vec2(22.,10.))+soft(p-vec2(30.,13.))+soft(p-vec2(38.,16.)))/4.;
  c=mix(c,c*vec3(.46,.57,.80),sh*(1.-soft(p)));
  vec2 q=p-S0; float u=dot(q,Dd), v=dot(q,Nn());
  vec2 ls=vec2(dot(sun,Nn()),dot(sun,Dd));
  if(u>0.&&u<U1&&abs(v)<edge(u)){
    vec2 cell=vec2(floor((v+hw)/sw),floor(u/sl)); vec2 f=vec2(fract((v+hw)/sw),fract(u/sl));
    vec2 ctr=S0+((cell.y+.5)*sl)*Dd+((cell.x+.5)*sw-hw)*Nn();
    vec4 y=at(yarn,ctr); vec3 col=y.rgb/max(y.a,.001);
    float k0=st(f), kx=st(f+vec2(.05,0.))-st(f-vec2(.05,0.)), ky=st(f+vec2(0.,.05))-st(f-vec2(0.,.05));
    float shade=.42+.62*k0-1.6*(kx*ls.x+ky*ls.y);
    shade*=.9+.2*n(p*.8); shade*=mix(.62,1.,smoothstep(0.,16.,edge(u)-abs(v)));
    float fold=sin(u*.016+1.3+v*.004)*.5+.5; shade*=.8+.3*fold;
    c=col*shade;
  } else if(u<0.&&u>-90.&&abs(v)<hw){
    float id=floor((v+hw)/15.), lx=fract((v+hw)/15.)-.5+.14*sin(u*.07+id*2.), L=55.+30.*h(vec2(id,1.));
    float s=smoothstep(.34,.16,abs(lx))*step(-L,u);
    vec3 col=mod(id,2.)<1.?gold:green; col*=.6+.5*smoothstep(.3,0.,abs(lx+.12))+.15*n(vec2(u*.3,id));
    c=mix(c,col,s);
  }
  return vec4(c,1.);
}`;

export function draw(k, t, s) {
  const rank = k.stat('gb_nfc_rank'), wins = k.stat('gb_wins'), losses = k.stat('gb_losses'), games = wins.value + losses.value;
  const U1 = PANEL[1] + games * BAND + RIB;
  const press = k.layer('press'), yarn = k.layer('yarn'), front = k.layer('front');

  // the scarf's pattern, flat, along the scarf: the end panel with the record, then a band per game with a rib between
  yarn.save(); yarn.translate(...S); yarn.rotate(ANG);
  yarn.fillStyle = DEEP; yarn.fillRect(-10, -HW - 10, PANEL[1] + 10, HW * 2 + 20);
  yarn.fillStyle = GOLD; yarn.fillRect(-10, -HW - 10, PANEL[1] + 10, 22); yarn.fillRect(-10, HW - 12, PANEL[1] + 10, 22);
  for (let i = 0; i < games; i++) { const u = PANEL[1] + i * BAND; yarn.fillStyle = CREAM; yarn.fillRect(u, -HW - 10, RIB, HW * 2 + 20); yarn.fillStyle = i < wins.value ? GOLD : GREEN; yarn.fillRect(u + RIB, -HW - 10, BAND - RIB, HW * 2 + 20); }
  yarn.fillStyle = CREAM; yarn.fillRect(U1 - RIB, -HW - 10, RIB + 20, HW * 2 + 20);
  k.text(yarn, k.say('{}-{}', wins, losses), (PANEL[0] + PANEL[1]) / 2 - 4, 54, { font: 'number', size: 138, align: 'center', color: GOLD });
  yarn.restore();

  // pressed into the snow
  const w = k.measure(k.say('{}TH', rank), { font: 'number', size: 100 }).width, size = 100 * 780 / w;
  press.save(); press.filter = k.blur(4.5);
  k.text(press, k.say('{}TH', rank), 92, 560, { font: 'number', size, color: '#ffffff' });
  press.filter = k.blur(3.5);
  k.text(press, 'IN THE NFC', 96, 716, { font: 'number', size: 108, color: '#ffffff' });
  press.filter = k.blur(2);
  const [lx, ly] = at(600, HW + 66);
  k.text(press, 'gold: a win  ·  green: a loss', lx, ly, { font: 'label', size: 50, color: '#ffffff', align: 'center', turn: ANG * 180 / Math.PI });
  press.restore();

  // the needles through the last row, and the yarn to the ball
  const E = at(U1 - 6, 0), B = [846, 1262 + 3 * Math.sin(t * .6)];
  front.save(); front.lineCap = 'round';
  front.strokeStyle = '#f2c04a'; front.lineWidth = 6; front.beginPath(); front.moveTo(...at(U1 - 10, HW * .6)); front.bezierCurveTo(E[0] - 10, E[1] + 260, B[0] + 170, B[1] - 60, B[0] + 40, B[1] - 50); front.stroke();
  for (const [turn, shift] of [[-.22, -40], [.3, 30]]) {
    const a = Math.atan2(N[1], N[0]) + turn, cx = E[0] + shift * D[0], cy = E[1] + shift * D[1], L = 250;
    front.save(); front.translate(cx, cy); front.rotate(a);
    front.save(); front.translate(16, 9); front.filter = k.blur(5); front.fillStyle = k.alpha('#24406a', .4); front.beginPath(); front.roundRect(-L, -8, L * 2, 16, 8); front.fill(); front.restore();
    front.fillStyle = k.ramp(front, 0, -8, 0, 8, [[0, '#f6e2be'], [.4, '#d8b07a'], [1, '#7a5228']]); front.beginPath(); front.moveTo(-L, -7); front.lineTo(L - 30, -7); front.lineTo(L, 0); front.lineTo(L - 30, 7); front.lineTo(-L, 7); front.closePath(); front.fill();
    front.fillStyle = k.ball(front, -L, 0, 16, [[0, '#fff2d8'], [.5, '#c89a5a'], [1, '#5a3a18']]); front.beginPath(); front.arc(-L, 0, 16, 0, 7); front.fill();
    front.restore();
  }
  front.drawImage(s.ball, B[0] - 110, B[1] - 104, s.ball.w, s.ball.h);
  front.drawImage(s.sprig, 600 + 6 * Math.sin(t * .5), -60, s.sprig.w, s.sprig.h);
  for (let i = 0; i < 16; i++) {          // big flakes drifting past the lens
    const r = k.rng(100 + i), x = (r() * 1200 + t * 18 * (r() - .3)) % 1180 - 50, y = (r() * 2000 + t * (60 + r() * 60)) % 2000 - 40, rr = 6 + r() * 16;
    front.fillStyle = k.ball(front, x, y, rr, [[0, k.alpha('#ffffff', .75)], [.6, k.alpha('#ffffff', .35)], [1, k.alpha('#ffffff', 0)]], x, y); front.beginPath(); front.arc(x, y, rr, 0, 7); front.fill();
  }
  front.restore();

  const view = k.pass(SNOW, { press, yarn, S0: S, Dd: D, U1, hw: HW, sw: 15, sl: 11.5, gold: GOLD, green: GREEN }, { to: 'snow' });
  k.finish([view, 'front'], { print: .08, paper: .15, grain: .025, vignette: .2, glow: .18 });
}
