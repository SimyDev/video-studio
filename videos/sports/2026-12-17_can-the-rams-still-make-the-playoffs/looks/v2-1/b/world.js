/* Curtain call. A downtown LA movie palace from the stalls: a gilt frame, a royal blue valance with the name in gold, and velvet
   curtains that have nearly closed. The stage floor is turf with its yard lines. The gap still open between the two curtains is as
   wide as the playoff odds, out of the whole stage, and the only light in the house comes through it: a fan of gold across the
   turf, where the number is painted. Dark heads of the audience in front.
   One place, for a film: the camera can sit in the stalls, walk onto the turf, slip through the gap, or look up at the valance. */
const W = 1080, H = 1920;
const L = 64, R = 1016;            // the stage opening, between the gilt columns. The odds are a share of this
const VB = 486, FL = 1122, VY = 470;   // the valance's lowest point, the line where curtain meets turf, and the vanishing point's height
const Y = (z) => VY + (FL - VY) * 10 / z;    // the turf: z is 10 at the curtain, and smaller toward us

/* The gilt frame, the footlights, the apron, and the dark heads in the front rows. Painted once. */
function house(k) {
  return k.canvas(W, H, (g) => {
    const r = k.rng(9), gilt = (x0, x1) => k.ramp(g, x0, 0, x1, 0, [[0, '#2a1a08'], [.18, '#8a6224'], [.34, '#e8c070'], [.5, '#a5772c'], [.72, '#5a3c14'], [1, '#1a0f04']]);
    // the columns
    for (const [x0, x1] of [[0, L], [R, W]]) {
      g.fillStyle = gilt(x0, x1); g.fillRect(x0, 0, x1 - x0, H);
      for (let x = x0 + 10; x < x1 - 6; x += 12) { g.fillStyle = 'rgba(20,10,0,.45)'; g.fillRect(x, 140, 3, 1300); g.fillStyle = 'rgba(255,220,150,.25)'; g.fillRect(x + 3, 140, 2, 1300); }
      for (let y = 140; y < 1460; y += 260) { g.fillStyle = 'rgba(20,10,0,.5)'; g.fillRect(x0, y, x1 - x0, 6); g.fillStyle = 'rgba(255,225,160,.45)'; g.fillRect(x0, y + 6, x1 - x0, 2); }
    }
    // the arch over the opening: a gilt band with dentils
    g.fillStyle = k.ramp(g, 0, 0, 0, 120, [[0, '#1a0f04'], [.4, '#7a5520'], [.62, '#e0b868'], [.8, '#8a6224'], [1, '#2a1a08']]); g.fillRect(0, 0, W, 120);
    for (let x = 0; x < W; x += 22) { g.fillStyle = 'rgba(25,12,0,.55)'; g.fillRect(x, 84, 12, 20); g.fillStyle = 'rgba(255,226,160,.35)'; g.fillRect(x, 84, 12, 3); }
    for (let x = 36; x < W; x += 72) {                    // rosettes, lit from below by the stage
      for (let a = 0; a < 8; a++) { const q = a * Math.PI / 4; g.fillStyle = k.ball(g, x + Math.cos(q) * 13, 46 + Math.sin(q) * 13, 9, [[0, '#f6d48a'], [.6, '#8a6224'], [1, '#2a1a08']], x + Math.cos(q) * 13, 52 + Math.sin(q) * 13); g.beginPath(); g.ellipse(x + Math.cos(q) * 13, 46 + Math.sin(q) * 13, 9, 9, 0, 0, 7); g.fill(); }
      g.fillStyle = k.ball(g, x, 46, 11, [[0, '#fff0c0'], [.5, '#c89440'], [1, '#3a2408']], x, 52); g.beginPath(); g.arc(x, 46, 11, 0, 7); g.fill();
    }
    // the apron: the front edge of the stage, with its footlight hoods
    const ay = Y(5.7);
    g.fillStyle = k.ramp(g, 0, ay, 0, ay + 90, [[0, '#2a1a0c'], [.12, '#6a4a24'], [.2, '#1c1208'], [1, '#07040a']]); g.fillRect(0, ay, W, 96);
    for (let x = 40; x < W; x += 76) { g.fillStyle = k.ramp(g, x - 26, 0, x + 26, 0, [[0, '#120a04'], [.45, '#8a6630'], [1, '#100804']]); g.beginPath(); g.moveTo(x - 30, ay + 4); g.quadraticCurveTo(x, ay - 26, x + 30, ay + 4); g.fill(); }
    // the audience: rows of heads and shoulders, dark, with the stage light on their top edge
    for (const [y0, s, c] of [[ay + 70, .8, '#070814'], [ay + 150, 1, '#04050c'], [ay + 250, 1.25, '#020208']]) {
      for (let x = -40 + r() * 60; x < W + 60; x += (110 + r() * 50) * s) {
        const hx = x + (r() - .5) * 20, hy = y0 + (r() - .5) * 18, hr = (34 + r() * 8) * s;
        g.fillStyle = c; g.beginPath(); g.ellipse(hx, hy + hr * 2.6, hr * 2.1, hr * 1.5, 0, Math.PI, 0); g.lineTo(hx + hr * 2.1, H); g.lineTo(hx - hr * 2.1, H); g.fill();
        g.beginPath(); g.ellipse(hx, hy, hr * .82, hr, 0, 0, 7); g.fill();
        g.strokeStyle = 'rgba(255,190,90,.28)'; g.lineWidth = 2.5 * s; g.beginPath(); g.ellipse(hx, hy, hr * .82, hr, 0, Math.PI * 1.12, Math.PI * 1.88); g.stroke();
      }
    }
  }, 1);
}

/* The fringe under the valance, gold threads with their own shadows. Painted once. */
function fringe(k) {
  return k.canvas(W, 140, (g) => {
    const r = k.rng(4);
    for (let x = L - 8; x < R + 8; x += 3.2) {
      const y0 = 20 + swag(x) - VB, len = 34 + r() * 8;
      g.strokeStyle = k.ramp(g, 0, y0, 0, y0 + len, [[0, '#4a300c'], [.3, '#f2c66a'], [.75, '#c08a2a'], [1, 'rgba(90,60,10,0)']]); g.lineWidth = 2.2; g.beginPath(); g.moveTo(x, y0); g.lineTo(x + (r() - .5) * 2, y0 + len); g.stroke();
    }
    for (let x = L; x < R; x += 1) { const y0 = 20 + swag(x) - VB; g.fillStyle = '#7a5418'; g.fillRect(x, y0 - 8, 1.2, 9); }
    for (let x = L; x < R; x += 1) { const y0 = 20 + swag(x) - VB; g.fillStyle = 'rgba(255,226,150,.8)'; g.fillRect(x, y0 - 8, 1.2, 2); }
  }, 2);
}
/* The valance hangs in three swags: its lower edge, by x. */
const swag = (x) => { const u = 2 * (((x - L) / ((R - L) / 3)) % 1) - 1; return VB - 74 * u * u; };

const SCENE = `
vec3 velvet(vec2 p, float d, float w, float ph, float lit, float side){
  float s=d/w*6.2832+ph+1.3*sin(p.y*.0031+d*.011)+.5*n(vec2(d*.01,p.y*.002));
  float f=sin(s), nx=cos(s);
  vec3 deep=vec3(.003,.018,.11), mid=vec3(.02,.10,.42), sheen=vec3(.42,.55,1.);
  vec3 c=mix(deep,mid,smoothstep(-1.,1.,f));
  c*=.45+.75*max(0.,nx*side*.8+.35);
  c+=sheen*pow(abs(nx),6.)*.16;
  c*=.92+.16*n(p*vec2(.9,.06));
  return c*lit; }
vec4 pixel(vec2 p){
  float gc=(gl+gr)*.5, gw=gr-gl, flick=.94+.06*n(vec2(t*3.,1.));
  vec3 warm=vec3(1.,.70,.32)*flick, c=vec3(0.);
  float hem=fl+5.*sin(p.x*.05)+3.*n(vec2(p.x*.03,1.));
  float u=2.*fract((p.x-sl)/((sr-sl)/3.))-1., sb=vb-74.*u*u;
  if(p.y<sb){                                                /* the valance: three swags, draped in folds that follow their curve */
    float dd=sb-p.y, s=dd/23.*6.2832+.5*sin(p.x*.017)+.25*n(vec2(p.x*.02,dd*.02)), f=sin(s), nx=cos(s);
    c=mix(vec3(.003,.018,.11),vec3(.025,.11,.44),smoothstep(-1.,1.,f)); c*=.5+.6*max(0.,.4-nx*.7); c+=vec3(.42,.55,1.)*pow(abs(nx),6.)*.14;
    c*=.32+1.1*exp(-dd/80.)*(.5+.5*exp(-abs(p.x-gc)/340.))+.25*smoothstep(1.,.75,abs(u));
    c*=1.-.55*smoothstep(.82,1.,abs(u))*smoothstep(0.,120.,dd);       /* where two swags meet, a deep fold */
    c*=.92+.16*n(p*vec2(.06,.9));
  } else if(p.y<hem){
    if(p.x>gl && p.x<gr){                                   /* through the gap: the light on the other side */
      float e=1.-abs(p.x-gc)/(gw*.5), q=smoothstep(vb-60.,fl,p.y);
      c=mix(vec3(.16,.08,.03),warm*1.05,pow(q,1.4));                                           /* dark up in the flies, bright down on the stage */
      float shaft=exp(-pow((p.x-gc+(p.y-fl)*.16)/(gw*.24),2.));                                /* the spot's beam, slanting down through the haze */
      c+=vec3(1.,.82,.5)*shaft*(.25+.55*q);
      c+=vec3(1.,.9,.7)*exp(-pow((p.y-fl+40.)/70.,2.))*.6;                                     /* where it lands */
      c*=.86+.28*fb(vec2(p.x*.02,p.y*.004-t*.15));
      c*=.5+.5*smoothstep(0.,.4,e);                                                            /* the curtains' edges throw shadow on it */
    } else {                                                 /* the two curtains */
      float side=p.x<gl?1.:-1., d=p.x<gl?gl-p.x:p.x-gr, q=clamp((p.y-vb+80.)/(fl-vb+80.),0.,1.);
      float w=mix(34.,66.,q)*(1.+.25*sin(d*.004));
      float lit=.16+1.15*exp(-d/230.)*(.55+.45*q)+.22*smoothstep(fl-380.,fl,p.y);
      c=velvet(p,d,w,side*1.7,lit,side);
      c+=warm*(exp(-d/4.)*1.4+exp(-d/26.)*.35)*(.5+.5*q);         /* the leading edge, lit from behind */
      c+=warm*.14*exp(-d/120.)*smoothstep(fl-200.,fl,p.y);
    }
  } else {                                                    /* the turf */
    float z=10.*(fl-vy)/(p.y-vy), X=(p.x-540.)*z/10., dz=10.-z;
    float band=mod(floor(z*2.+.0),2.), gx=n(vec2(p.x*.7,p.y*.9))*.5+n(vec2(p.x*.12,p.y*.3))*.5;
    vec3 alb=mix(vec3(.05,.20,.08),vec3(.075,.27,.11),band)*(.8+.4*gx);
    float lines=0.; for(int i=0;i<7;i++){ float zk=10.-float(i), y=vy+(fl-vy)*10./zk, wd=2.2*10./zk; lines+=smoothstep(wd,wd*.4,abs(p.y-y)); }
    for(int i=3;i<16;i++){ float zk=10.-float(i)*.4, y=vy+(fl-vy)*10./zk, wd=1.6*10./zk; float hx=abs(abs(X)-170.); lines+=smoothstep(wd,wd*.3,abs(p.y-y))*step(hx,14.)*step(.5,fract(zk*1.25+.1)); }
    alb=mix(alb,vec3(.78,.80,.74),clamp(lines,0.,1.)*.9);
    vec4 pt=at(paint,p); alb=mix(alb,vec3(.95,.93,.86)*(.86+.2*n(p*.6)),pt.a);
    float hw=gw*.5+dz*250., pool=smoothstep(hw,hw*.45,abs(X-(gc-540.)))*exp(-dz*.34);
    float hot=exp(-length(vec2(X-(gc-540.),dz*90.))/110.);
    c=alb*(.10+pt.a*.32)+alb*warm*(pool*2.2+hot*2.);
    c+=warm*hot*.25;
  }
  /* the haze in the beam, and dust that drifts in it */
  float below=max(0.,p.y-(vb-40.)), spread=gw*.5+max(0.,p.y-fl)*.9+below*.05, b=exp(-pow(abs(p.x-gc)/spread,1.6))*smoothstep(vb-40.,fl,p.y);
  c+=warm*b*.10;
  vec2 m=p+vec2(t*6.,-t*14.); vec2 cell=floor(m/26.); float mote=step(.94,h(cell))*smoothstep(3.,.5,length(fract(m/26.)*26.-13.-6.*vec2(h(cell+1.),h(cell+2.))));
  c+=warm*mote*b*1.3;
  c=over(c,at(deco,p));
  return vec4(c,1.); }`;

export function setup(k) { return { odds: k.stat('rams_playoff_odds'), house: house(k), fringe: fringe(k) }; }

export function draw(k, t, s) {
  const { odds } = s, gap = (R - L) * odds.value / 100, gl = 540 - gap / 2, gr = 540 + gap / 2;
  const paint = k.layer('paint'), deco = k.layer('deco'), type = k.layer('type');
  deco.drawImage(s.fringe, 0, VB - 20, W, 140); deco.drawImage(s.house, 0, 0, W, H);

  /* the number, painted on the turf in the light: squashed as the floor is */
  const on = (y, sy, f) => { paint.save(); paint.translate(0, y); paint.scale(1, sy); f(); paint.restore(); };
  on(Y(7.33), .6, () => k.text(paint, k.say('{}%', odds), 528, 0, { font: 'number', size: 290, align: 'center', color: '#ffffff', track: .02 }));
  on(Y(9.04), .68, () => k.text(paint, 'CHANCE TO MAKE THE PLAYOFFS', 528, 0, { font: 'label', size: 50, align: 'center', color: '#ffffff', track: .1, fit: 780 }));

  /* the valance: the name in gold leaf, and the question under it */
  const gold = k.ramp(type, 0, -190, 0, 0, [[0, '#ffe9a0'], [.3, '#ffc23a'], [.62, '#e0920e'], [.8, '#ffd77a'], [1, '#9a5a08']]);     // in the letters' own units: from their top to the baseline
  k.text(type, 'RAMS', 528, 350, { font: 'number', size: 250, align: 'center', color: gold, fit: 780, edge: '#020a2e', edgeWidth: 5 });
  k.text(type, 'Last act for the playoffs?', 528, 424, { font: 'label', size: 50, align: 'center', color: '#ffe6b0', fit: 760 });

  const view = k.pass(SCENE, { paint, deco, gl, gr, fl: FL, vb: VB, vy: VY, sl: L, sr: R }, { to: 'scene' });
  k.finish([view, type], { print: .35, paper: .25, grain: .035, vignette: .4, glow: .3, from: .74 });
}
