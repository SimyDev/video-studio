/* Curtain call. One old downtown LA movie palace whose stage is football turf, and a camera that walks through it. The blue
   velvet curtains have nearly closed: the gap of gold light still left is the playoff odds, out of the whole stage.
     hook, odds    the stage from the stalls: wide open for the favorites, then closing to the odds (the still)
     record        outside on Broadway: the marquee, and the record in its bulbs
     streak        the blade sign up the corner: five bulbs that lit, two that blew
     sf            the stage from the fly loft: two followspots as big as the two scores
     race          the lobby: the doors to the house, a velvet rope for the last playoff spot, and who waits behind it
     tiebreak      the box office: two stacks of tickets, as high as the two scores
     nacua         the star's dressing room: one mirror bulb per game he played, until they blow
     sweeney       the same room, close on the sign
     seattle       the lobby's poster cases: Dallas first, then a double feature with Seattle
     sweep         back on the stage: the curtains fly open, or close for good with only the ghost light left
     close         from the balcony: the whole house, and the gap of gold still open
   palace.js paints the rooms once; this file places them, lights them and writes on them. */
import {
  W, H, gold, view, bar, frame, glow, bulb, L, R, VB, FL, VY, Y, house, fringe, auditorium, AUD, street, streetNear, crowd, MQ,
  blade, BL, turf, TOP, lobby, DOOR, carpet, ticket, TK, booth, BOX, stub, dressing, MIR, posters, CASES, CW, CH,
} from './palace.js';

const FIN = { print: .35, paper: .25, grain: .035, vignette: .4, glow: .3, from: .74 };
const sheet = (k, name, cx, cy, z, turn = 0) => { const g = k.layer(name); view(g, cx, cy, z, turn); return g; };
const toScreen = (cx, cy, z, turn, x, y) => { const c = Math.cos(turn), s = Math.sin(turn); return [540 + z * (c * (x - cx) - s * (y - cy)), 960 + z * (s * (x - cx) + c * (y - cy))]; };
const flicker = (t, seed = 0) => (Math.sin(t * 37 + seed) * Math.sin(t * 23.3 + seed * 2) > -.2 ? 1 : .15);

/* ---------- the stage: the still's light, seen through a camera ---------- */
const STAGE = `
vec3 velvet(vec2 p, float d, float w, float ph, float lit, float side){
  float s=d/w*6.2832+ph+1.3*sin(p.y*.0031+d*.011)+.5*n(vec2(d*.01,p.y*.002));
  float f=sin(s), nx=cos(s);
  vec3 deep=vec3(.003,.018,.11), mid=vec3(.02,.10,.42), sheen=vec3(.42,.55,1.);
  vec3 c=mix(deep,mid,smoothstep(-1.,1.,f));
  c*=.45+.75*max(0.,nx*side*.8+.35);
  c+=sheen*pow(abs(nx),6.)*.16;
  c*=.92+.16*n(p*vec2(.9,.06));
  return c*lit; }
vec4 pixel(vec2 sp){
  vec2 p=(sp-vec2(540.,960.))/cam.z+cam.xy;
  if(p.x<0.||p.x>1080.||p.y<0.||p.y>1920.) return vec4(0.);
  float gc=(gl+gr)*.5, gw=max(gr-gl,.5), flick=.94+.06*n(vec2(t*3.,1.));
  vec3 warm=vec3(1.,.70,.32)*flick*lamp, c=vec3(0.);
  float gL=ghost.z*(.88+.12*n(vec2(t*6.,3.)))*exp(-length((p-ghost.xy)*vec2(1.,1.4))/250.);
  float hem=fl+5.*sin(p.x*.05)+3.*n(vec2(p.x*.03,1.));
  float u=2.*fract((p.x-sl)/((sr-sl)/3.))-1., sb=vb-74.*u*u;
  if(p.y<sb){                                                /* the valance: three swags, draped in folds that follow their curve */
    float dd=sb-p.y, s=dd/23.*6.2832+.5*sin(p.x*.017)+.25*n(vec2(p.x*.02,dd*.02)), f=sin(s), nx=cos(s);
    c=mix(vec3(.003,.018,.11),vec3(.025,.11,.44),smoothstep(-1.,1.,f)); c*=.5+.6*max(0.,.4-nx*.7); c+=vec3(.42,.55,1.)*pow(abs(nx),6.)*.14;
    c*=.32+(1.1*exp(-dd/80.)*(.5+.5*exp(-abs(p.x-gc)/340.)))*(.25+.75*lamp)+.25*smoothstep(1.,.75,abs(u))+gL*.8;
    c*=1.-.55*smoothstep(.82,1.,abs(u))*smoothstep(0.,120.,dd);
    c*=.92+.16*n(p*vec2(.06,.9));
  } else if(p.y<hem){
    if(p.x>gl && p.x<gr){                                   /* through the gap: the light on the other side */
      float e=1.-abs(p.x-gc)/(gw*.5), q=smoothstep(vb-60.,fl,p.y), wd=smoothstep(260.,620.,gw);
      c=mix(vec3(.16,.08,.03)*lamp,warm*mix(1.05,.58,wd),pow(q,mix(1.4,.9,wd)));
      float sw=min(gw*.24,64.), shaft=0.;
      for(int i=-2;i<=2;i++){ float fi=float(i); shaft+=exp(-pow((p.x-gc-fi*gw*.22+(p.y-fl)*(.16-fi*.05))/sw,2.))*(i==0?1.:.45*wd); }
      c+=vec3(1.,.82,.5)*lamp*shaft*(.25+.55*q)*mix(1.,.55,wd);
      c+=vec3(1.,.9,.7)*lamp*exp(-pow((p.y-fl+40.)/70.,2.))*mix(.6,.35,wd);
      c*=mix(.86+.28*fb(vec2(p.x*.02,p.y*.004-t*.15)),1.,wd*.8);
      /* with the curtains wide open: the painted drop at the back, LA's skyline against the glow */
      float col=floor(p.x/34.), roof=fl-70.-150.*floor(h(vec2(col,7.))*4.)/4.-120.*step(.86,h(vec2(col,3.)));
      float bld=smoothstep(roof-1.,roof+1.,p.y), win=step(.7,h(floor(p/vec2(9.,13.))))*step(2.,mod(p.x,34.))*step(roof+10.,p.y);
      c=mix(c,mix(vec3(.03,.02,.06),vec3(1.,.75,.4)*lamp*.55,win*.6)*mix(1.,.5,q),bld*wd);
      c*=.5+.5*smoothstep(0.,.4,e);
    } else {                                                 /* the two curtains */
      float side=p.x<gl?1.:-1., d=p.x<gl?gl-p.x:p.x-gr, q=clamp((p.y-vb+80.)/(fl-vb+80.),0.,1.);
      float w=mix(34.,66.,q)*(1.+.25*sin(d*.004));
      float lit=.16+(1.15*exp(-d/230.)*(.55+.45*q)+.22*smoothstep(fl-380.,fl,p.y))*(.2+.8*lamp)+gL*1.7;
      c=velvet(p,d,w,side*1.7,lit,side);
      c+=warm*(exp(-d/4.)*1.4+exp(-d/26.)*.35)*(.5+.5*q)*smoothstep(0.,6.,gw);
      c+=warm*.14*exp(-d/120.)*smoothstep(fl-200.,fl,p.y);
    }
  } else {                                                    /* the turf */
    float z=10.*(fl-vy)/(p.y-vy), X=(p.x-540.)*z/10., dz=10.-z;
    float band=mod(floor(z*2.),2.), gx=n(vec2(p.x*.7,p.y*.9))*.5+n(vec2(p.x*.12,p.y*.3))*.5;
    vec3 alb=mix(vec3(.05,.20,.08),vec3(.075,.27,.11),band)*(.8+.4*gx);
    float lines=0.; for(int i=0;i<7;i++){ float zk=10.-float(i), y=vy+(fl-vy)*10./zk, wd=2.2*10./zk; lines+=smoothstep(wd,wd*.4,abs(p.y-y)); }
    for(int i=3;i<16;i++){ float zk=10.-float(i)*.4, y=vy+(fl-vy)*10./zk, wd=1.6*10./zk; float hx=abs(abs(X)-170.); lines+=smoothstep(wd,wd*.3,abs(p.y-y))*step(hx,14.)*step(.5,fract(zk*1.25+.1)); }
    alb=mix(alb,vec3(.78,.80,.74),clamp(lines,0.,1.)*.9);
    vec4 pt=at(paint,sp); alb=mix(alb,vec3(.95,.93,.86)*(.86+.2*n(p*.6)),pt.a);
    float hw=gw*.5+dz*250., pool=smoothstep(hw,hw*.45,abs(X-(gc-540.)))*exp(-dz*.34);
    float hot=exp(-length(vec2(X-(gc-540.),dz*90.))/110.)*smoothstep(0.,8.,gw);
    c=alb*(.10+pt.a*.32)+alb*warm*(pool*2.2+hot*2.)+alb*vec3(1.,.84,.58)*gL*3.4;
    c+=warm*hot*.25;
  }
  float below=max(0.,p.y-(vb-40.)), spread=gw*.5+max(0.,p.y-fl)*.9+below*.05, b=exp(-pow(abs(p.x-gc)/spread,1.6))*smoothstep(vb-40.,fl,p.y)*smoothstep(0.,6.,gw);
  c+=warm*b*.10+vec3(1.,.8,.5)*gL*.14;
  vec2 m=p+vec2(t*6.,-t*14.); vec2 cell=floor(m/26.); float mote=step(.94,h(cell))*smoothstep(3.,.5,length(fract(m/26.)*26.-13.-6.*vec2(h(cell+1.),h(cell+2.))));
  c+=warm*mote*b*1.3+vec3(1.,.8,.5)*mote*gL*.8;
  vec4 dc=at(deco,sp); c=over(c,vec4(dc.rgb*(.4+.6*max(lamp,ghost.z*.7)),dc.a));
  return vec4(c,1.); }`;

/* ---------- every other room: its painting, its lights added, haze and dust in the air, and what is near ---------- */
const ROOM = `
vec4 pixel(vec2 p){
  vec3 c=at(back,p).rgb;
  vec3 warm=vec3(1.,.72,.38)*(.94+.06*n(vec2(t*3.,2.)));
  float d=length((p-lamp.xy)*vec2(1.,.75)), b=exp(-d/lamp.w);
  c+=warm*lamp.z*.15*b*(.8+.4*fb(vec2(p.x*.004+t*.03,p.y*.003)));
  vec2 m=p+vec2(t*7.,-t*13.); vec2 cell=floor(m/28.); float mote=step(.95,h(cell))*smoothstep(3.,.5,length(fract(m/28.)*28.-14.-6.*vec2(h(cell+1.),h(cell+2.))));
  c+=warm*mote*lamp.z*.9*b;
  c+=at(light,p).rgb;
  c=over(c,at(near,p));
  return vec4(c,1.); }`;

/* ---------- the turf from the fly loft: two followspots, and later one thin beam ---------- */
const LOFT = `
vec4 pixel(vec2 p){
  vec3 alb=at(back,p).rgb; vec4 pt=at(paint,p); alb=mix(alb,vec3(.97,.95,.9),pt.a);
  float da=length(p-sa.xy), db=length(p-sb.xy);
  float pa=smoothstep(sa.z,sa.z*.8,da)*sa.w*(.88+.12*n(p*.01+t*.3)), pb=smoothstep(sb.z,sb.z*.8,db)*sb.w*(.88+.12*n(p*.01-t*.3));
  float ra=exp(-pow((da-sa.z*.9)/12.,2.))*sa.w, rb=exp(-pow((db-sb.z*.9)/12.,2.))*sb.w;
  vec2 q=p-beam.xy; float along=q.x*cos(beam.w)+q.y*sin(beam.w), across=-q.x*sin(beam.w)+q.y*cos(beam.w);
  float ln=exp(-pow(abs(across)/max(beam.z,1.),3.))*smoothstep(560.,420.,abs(along))*bs;
  vec3 c=alb*.2*(1.-.6*bs);
  c+=alb*(ca*pa*2.7+cb*pb*2.7+vec3(1.,.84,.58)*ln*3.);
  c+=(ca*ra+cb*rb)*.10;
  vec2 m=p+vec2(t*5.,-t*9.); vec2 cell=floor(m/30.); float mote=step(.95,h(cell))*smoothstep(3.,.5,length(fract(m/30.)*30.-15.-6.*vec2(h(cell+1.),h(cell+2.))));
  c+=(ca*pa+cb*pb+vec3(1.,.8,.5)*ln)*mote*.7;
  c+=at(light,p).rgb;
  return vec4(c,1.); }`;

export function setup(k) {
  const st = (id) => k.stat(id), odds = st('rams_playoff_odds');
  return {
    odds, wins: st('rams_wins'), losses: st('rams_losses'), won: st('rams_win_streak_nov'), lost: st('rams_losing_streak'),
    sf: st('sf_score_wk14'), la: st('rams_score_wk14'), seaW: st('seahawks_wins'), seaL: st('seahawks_losses'), gbW: st('packers_wins'), gbL: st('packers_losses'),
    back: st('rams_games_back'), larGB: st('rams_score_vs_gb'), gbLar: st('gb_score_vs_rams'),
    games: st('nacua_games'), rec: st('nacua_rec'), yds: st('nacua_yds'), td: st('nacua_td'), two: st('rams_games_left_vs_sea'),
    house: house(k), fringe: fringe(k), aud: auditorium(k), street: street(k), near: streetNear(k), crowd: crowd(k), blade: blade(k), turf: turf(k),
    lobby: lobby(k, odds.value), booth: booth(k), dressing: dressing(k), posters: posters(k),
    tickets: { sea: ticket(k, '#0b1f4a', '#4fa83a', '#e8f0e0'), lar: ticket(k, '#0a2a8a', '#ffc23a', '#fff3d8'), gb: ticket(k, '#163a26', '#f2b21c', '#fff3d8') },
    stubs: { lar: stub(k, '#1a3aa0', '#ffc23a'), gb: stub(k, '#1e4a2e', '#f2b21c') },
  };
}

export function draw(k, t, s) {
  const shots = { hook: opening, odds: opening, record: marquee, streak: bladeSign, sf: loft, race: queue, tiebreak: boxOffice, nacua: dressingRoom, sweeney: dressingRoom, seattle: lobbyPosters, sweep: sweep, close: balcony };
  shots[k.at(t).name](k, t, s);
}

/* ---------- the stage ---------- */
/** The stage seen from (cx, cy) at z, with the gap `share` of the stage wide. Returns the pass, and the layers to write on. */
function stage(k, t, s, { cx, cy, z, share, lamp = 1, ghost = 0 }) {
  const gap = (R - L) * share, gl = 540 - gap / 2, gr = 540 + gap / 2;
  const paint = sheet(k, 'paint', cx, cy, z), deco = sheet(k, 'deco', cx, cy, z), type = sheet(k, 'type', cx, cy, z), front = sheet(k, 'front', cx, cy, z);
  deco.drawImage(s.fringe, 0, VB - 20, W, 140); deco.drawImage(s.house, 0, 0, W, H);
  const pass = () => k.pass(STAGE, { paint, deco, gl, gr, fl: FL, vb: VB, vy: VY, sl: L, sr: R, cam: [cx, cy, z], lamp, ghost: [540, 1150, ghost] }, { to: 'scene' });
  return { paint, type, front, pass };
}
/** Words painted on the turf, squashed as the floor is. */
const onTurf = (paint, y, sy, f) => { paint.save(); paint.translate(0, y); paint.scale(1, sy); f(); paint.restore(); };
function valance(k, type, a = 1) {
  if (a <= 0) return;
  k.text(type, 'RAMS', 528, 350, { font: 'number', size: 250, align: 'center', color: gold(k, type, 250), fit: 780, edge: '#020a2e', edgeWidth: 5, opacity: a });
  k.text(type, 'Last act for the playoffs?', 528, 424, { font: 'label', size: 50, align: 'center', color: '#ffe6b0', fit: 760, opacity: a });
}

function opening(k, t, s) {
  const { cue } = k, settle = k.ease(t, 0, cue.odds), z = k.mix(1.07, 1, settle) + .025 * k.ease(t, cue.reaching, k.end('odds') + 1), cy = k.mix(925, 960, settle);
  const share = k.mix(.92, s.odds.value / 100, k.move(t, cue.now - .08, .95));
  const { paint, type, pass } = stage(k, t, s, { cx: 540, cy, z, share });
  valance(k, type);
  /* the season's start: the whole stage in light, and what they were */
  const pre = k.out(t, .1, .5) * (1 - k.leave(t, cue.now - .1, .3)), fav = k.out(t, cue.super - .12, .4) * (1 - k.leave(t, cue.now - .1, .3));
  if (pre > 0) onTurf(paint, Y(9.04), .68, () => k.text(paint, 'PRESEASON', 528, 0, { font: 'label', size: 50, align: 'center', color: '#ffffff', track: .1, fit: 780, opacity: pre }));
  if (fav > 0) {
    onTurf(paint, Y(8.05), .6, () => k.text(paint, 'SUPER BOWL', 528, 0, { font: 'number', size: 150, align: 'center', color: '#ffffff', fit: 800, opacity: fav }));
    onTurf(paint, Y(7.1), .62, () => k.text(paint, 'FAVORITES', 528, 0, { font: 'number', size: 150, align: 'center', color: '#ffffff', fit: 800, opacity: fav }));
  }
  /* the odds: the number painted in the light that is left (the still) */
  const odd = k.out(t, cue.odds - .15, .45);
  if (odd > 0) {
    onTurf(paint, Y(7.33), .6, () => k.text(paint, k.say('{}%', s.odds.show(k.out(t, cue.odds - .1, .65))), 528, 0, { font: 'number', size: 290, align: 'center', color: '#ffffff', track: .02, opacity: odd }));
    onTurf(paint, Y(9.04), .68, () => k.text(paint, 'CHANCE TO MAKE THE PLAYOFFS', 528, 0, { font: 'label', size: 50, align: 'center', color: '#ffffff', track: .1, fit: 780, opacity: k.out(t, cue.odds, .5) }));
  }
  k.finish([pass(), 'type'], FIN);
}

function sweep(k, t, s) {
  const { cue } = k, a = k.start('sweep'), e = k.end('sweep'), open = k.move(t, cue.both - .1, .9), shut = k.move(t, cue.lose - .12, .45);
  const share = k.mix(k.mix(s.odds.value / 100, .92, open), 0, shut), lamp = 1 - .88 * k.ease(t, cue.lose - .1, cue.lose + .6);
  const ghost = k.out(t, cue.lose + .55, .5) * (t < cue.lose + 1.05 ? flicker(t, 2) : 1);
  const z = 1.28 + .12 * k.ease(t, a, e) - .07 * open * (1 - shut), cy = 790 + 30 * k.ease(t, a, e);
  const { type, front, pass } = stage(k, t, s, { cx: 540, cy, z, share, lamp, ghost });
  /* the ghost light: one bare bulb in a cage on a stand, the light a dark theatre keeps on */
  const gq = k.out(t, cue.lose + .3, .4);
  if (gq > 0) {
    front.save(); front.globalAlpha = gq; front.translate(0, 60 * (1 - gq));
    front.strokeStyle = '#1a1208'; front.lineWidth = 9; front.beginPath(); front.moveTo(540, 1180); front.lineTo(540, 900); front.stroke();
    front.strokeStyle = 'rgba(255,200,120,.5)'; front.lineWidth = 2; front.beginPath(); front.moveTo(536, 1180); front.lineTo(536, 905); front.stroke();
    front.strokeStyle = '#1a1208'; front.lineWidth = 7; for (const dx of [-70, 0, 70]) { front.beginPath(); front.moveTo(540, 1150); front.lineTo(540 + dx, 1196); front.stroke(); }
    bulb(k, front, front, 540, 868, 22, ghost);
    front.strokeStyle = 'rgba(30,20,8,.9)'; front.lineWidth = 3; for (const rx of [30, 20, 8]) { front.beginPath(); front.ellipse(540, 868, rx, 36, 0, 0, 7); front.stroke(); }
    front.restore();
  }
  const say = (big, small, x0, x1, sub) => {
    const q = k.out(t, x0 - .12, .35) * (1 - k.leave(t, x1 - .2, .2)); if (q <= 0) return;
    const x = 540 - 30 / z;                    // the middle of the safe area, at this zoom
    k.text(type, big, x, 372 - 20 * (1 - q), { font: 'number', size: 150, align: 'center', color: gold(k, type, 150), fit: 570, edge: '#020a2e', edgeWidth: 5, opacity: q });
    if (small) k.text(type, small, x, 448, { font: 'label', size: 56, align: 'center', color: '#ffe6b0', fit: 560, opacity: q * k.out(t, sub - .1, .35) });
  };
  say('THE WHOLE SEASON', '', cue.whole, cue.both, 0);
  say('WIN BOTH', 'JUMP SEATTLE', cue.both, cue.lose, cue.jump);
  say('LOSE EITHER', 'NEED LUCK', cue.lose, e + 1, cue.luck - .5);
  k.finish([pass(), 'front', 'type'], FIN);
}

function balcony(k, t, s) {
  const { cue } = k, a = k.start('close'), e = k.end('close'), back = k.move(t, a + .05, 2.1);
  const z = k.mix(1, .56, back) * (1 - .035 * k.ease(t, a + 2, e)), cy = k.mix(960, 1268, back);
  const share = s.odds.value / 100 * k.out(t, a, .9), lamp = 1 - .25 * k.ease(t, cue.over, e);
  const aud = sheet(k, 'aud', 540, cy, z); aud.drawImage(s.aud, AUD.x, AUD.y, AUD.w, AUD.h);
  aud.fillStyle = `rgba(2,3,10,${.35 * k.ease(t, cue.over, e)})`; aud.fillRect(AUD.x, AUD.y, AUD.w, AUD.h);
  const { type, pass } = stage(k, t, s, { cx: 540, cy, z, share, lamp });
  valance(k, type);
  /* the balcony's rail rises in front of us, and the odds are on it */
  const rail = k.layer('rail'), words = k.layer('words'), top = k.mix(2000, 1075, back) + 6 * Math.sin(t * .8);
  rail.fillStyle = k.ramp(rail, 0, top + 40, 0, H, [[0, '#0c1a5a'], [.4, '#071040'], [1, '#02041a']]); rail.fillRect(0, top + 40, W, H - top);
  bar(k, rail, 0, top, W, 46); bar(k, rail, 0, top + 46, W, 10); frame(k, rail, 40, top + 76, W - 80, 340, 8);
  for (let x = 90; x < W; x += 180) glow(k, rail, x, top + 22, 26, '#fff0c8', .5);
  rail.fillStyle = '#010208'; for (const [x, r0] of [[-30, 120], [1120, 140]]) { rail.beginPath(); rail.ellipse(x, top + 40, r0 * .8, r0, 0, 0, 7); rail.fill(); rail.beginPath(); rail.ellipse(x, top + 40 + r0 * 2.4, r0 * 2, r0 * 1.5, 0, Math.PI, 0); rail.lineTo(x + r0 * 2, H); rail.lineTo(x - r0 * 2, H); rail.fill(); }
  const n = k.out(t, cue.again17 - .25, .4);
  if (n > 0) k.text(words, k.say('{}%', s.odds.show(k.out(t, cue.again17 - .15, .6))), 510, top + 210, { font: 'number', size: 220, align: 'center', color: gold(k, words, 220), edge: '#020a2e', edgeWidth: 5, opacity: n });
  const ask = k.out(t, cue.sweeping - .2, .4);
  k.text(words, 'CHANCE AT THE PLAYOFFS', 510, top + 278, { font: 'label', size: 46, align: 'center', color: '#ffe6b0', track: .08, fit: 820, opacity: n * (1 - ask) });
  if (ask > 0) k.text(words, 'SWEEP OR DONE?', 510, top + 284 - 12 * (1 - ask), { font: 'number', size: 66, align: 'center', color: gold(k, words, 66), fit: 820, edge: '#020a2e', edgeWidth: 4, opacity: ask });
  k.finish(['aud', pass(), 'type', 'rail', 'words'], FIN);
}

/* ---------- the rooms ---------- */
/** lamp is [x, y, strength, reach] in the room's units; back/light/type carry the camera, as `cam` = [cx, cy, z]. */
function room(k, back, light, near, [x, y, strong, reach], [cx, cy, z], layers = ['type']) {
  const view = k.pass(ROOM, { back, light, near, lamp: [...toScreen(cx, cy, z, 0, x, y), strong, reach * z] }, { to: 'scene' });
  k.finish([view, ...layers], FIN);
}

function marquee(k, t, s) {
  const { cue } = k, a = k.start('record'), e = k.end('record'), q = k.ease(t, a - .4, e + .4);
  const z = k.mix(1, 1.07, q), cy = k.mix(1010, 950, q);
  const back = sheet(k, 'back', 540, cy, z), light = sheet(k, 'light', 540, cy, z), type = sheet(k, 'type', 540, cy, z), near = sheet(k, 'near', 540 - 30 * q, cy + 70 * (1 - q), z * 1.06);
  back.drawImage(s.street, 0, 0, W, H);
  // the chasers around the board, running
  const run = Math.floor(t * 10);
  for (let x = 60, i = 0; x < 1030; x += 40, i++) bulb(k, back, light, x, MQ.top + 13, 7, (i + run) % 3 === 0 ? 1 : .25);
  for (let y = 790, i = 0; y < 1080; y += 40, i++) for (const x of [45, 1035]) bulb(k, back, light, x, y, 7, (i + run) % 3 === 0 ? 1 : .25);
  // the record in the band: one bulb per game, the wins lit
  const wins = s.wins.value, games = wins + s.losses.value, x0 = 130, step = (950 - x0) / (games - 1), by = (MQ.band + MQ.soffit) / 2;
  for (let i = 0; i < games; i++) bulb(k, back, light, x0 + i * step, by, 21, i < wins ? k.out(t, cue.la - .05 + i * .06, .18) : 0, i >= wins);
  const lab = k.out(t, cue.record, .4);
  k.text(type, 'WINS', x0 + (wins - 1) * step / 2, MQ.soffit + 56, { font: 'label', size: 42, align: 'center', color: '#ffc23a', track: .2, edge: '#140a04', edgeWidth: 5, opacity: lab });
  k.text(type, 'LOSSES', x0 + (wins + (games - wins - 1) / 2) * step, MQ.soffit + 56, { font: 'label', size: 42, align: 'center', color: '#b9c1e0', track: .2, edge: '#140a04', edgeWidth: 5, opacity: lab });
  // the letters on the board
  const ink = '#16100a';
  k.text(type, 'NOW PLAYING', 530, 838, { font: 'label', size: 44, align: 'center', color: '#5a3c18', track: .3, fit: 700 });
  const name = k.out(t, cue.look - .15, .4);
  k.text(type, 'LOS ANGELES RAMS', 530, 926 - 14 * (1 - name), { font: 'number', size: 70, align: 'center', color: ink, fit: 740, opacity: name });
  const rec = k.pop(t, cue.record - .12, .45);
  if (rec > 0) { type.save(); type.translate(530, 1064); type.scale(Math.max(1, rec), Math.min(1, rec)); k.text(type, k.say('{}-{}', s.wins, s.losses), 0, 0, { font: 'number', size: 136, align: 'center', color: ink, opacity: Math.min(1, rec * 2) }); type.restore(); }
  near.drawImage(s.near, -150, 0, W + 300, H);
  room(k, back, light, near, [540, 1100, 1, 700], [540, cy, z]);
}

function bladeSign(k, t, s) {
  const { cue } = k, a = k.start('streak'), e = k.end('streak'), q = k.ease(t, a - .3, e + .3), cy = k.mix(850, 1060, q), z = 1.04;
  const back = sheet(k, 'back', 540, cy, z), light = sheet(k, 'light', 540, cy, z), type = sheet(k, 'type', 540, cy, z), near = sheet(k, 'near', 540, cy * 1.5 - 480, z * 1.1);
  back.drawImage(s.blade, 0, 0, W, H);
  const run = Math.floor(t * 9);
  for (let y = 24, i = 0; y < H; y += 48, i++) for (const x of [BL.x + 12, BL.x + BL.w - 12]) bulb(k, back, light, x, y, 7, (i + run) % 4 === 0 ? .9 : .2);
  // the last games: five that lit up, one after the other, then two that blew
  const won = s.won.value, all = won + s.lost.value;
  for (let i = 0; i < all; i++) {
    const y = BL.y0 + i * BL.step;
    if (i < won) { bulb(k, back, light, BL.bulb, y, BL.r, k.out(t, cue.five + i * .11, .16)); continue; }
    const at = i === won ? cue.lost : cue.two, on = t < at ? 0 : k.hit(t, at, 9) * 1.4;
    bulb(k, back, light, BL.bulb, y, BL.r, on, t > at + .1);
    sparks(k, light, BL.bulb, y, at, t);
  }
  const w = k.out(t, cue.straight - .3, .35), l = k.out(t, cue.lost + .05, .35);
  k.text(type, k.say('{} WINS', s.won), 100, BL.y0 + 2 * BL.step + 34, { font: 'number', size: 104, color: gold(k, type, 104), fit: 420, edge: '#020a2e', edgeWidth: 5, opacity: w });
  k.text(type, 'IN A ROW', 104, BL.y0 + 2 * BL.step + 100, { font: 'label', size: 48, color: '#fff3d8', track: .15, opacity: w });
  k.text(type, k.say('{} LOSSES', s.lost), 100, BL.y0 + 5.5 * BL.step + 30, { font: 'number', size: 84, color: '#b9c1e0', fit: 420, edge: '#020a2e', edgeWidth: 5, opacity: l });
  k.text(type, 'IN A ROW', 104, BL.y0 + 5.5 * BL.step + 92, { font: 'label', size: 48, color: '#b9c1e0', track: .15, opacity: l });
  near.drawImage(s.near, -260, -120, W + 300, H);
  room(k, back, light, near, [BL.bulb, BL.y0 + 2 * BL.step, .8, 520], [540, cy, z]);
}
function sparks(k, g, x, y, at, t) {
  const u = t - at; if (u < 0 || u > .55) return; const r = k.rng(Math.round(y));
  g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(255,220,150,${1 - u / .55})`; g.lineWidth = 3;
  for (let i = 0; i < 12; i++) { const a = r() * 6.283, v = 160 + r() * 260, d0 = v * u + 40, d1 = d0 + 26; g.beginPath(); g.moveTo(x + Math.cos(a) * d0, y + Math.sin(a) * d0 + 420 * u * u); g.lineTo(x + Math.cos(a) * d1, y + Math.sin(a) * d1 + 420 * u * u); g.stroke(); }
  g.restore();
}

function loft(k, t, s) {
  const { cue } = k, a = k.start('sf'), e = k.end('sf'), turn = k.mix(-.07, .045, k.ease(t, a - .5, e + .5)), z = k.mix(1, 1.08, k.ease(t, a, e)), cx = 540, cy = 960;
  const back = sheet(k, 'back', cx, cy, z, turn), paint = sheet(k, 'paint', cx, cy, z, turn), light = sheet(k, 'light', cx, cy, z, turn), type = sheet(k, 'type', cx, cy, z, turn);
  back.drawImage(s.turf, TOP.x, TOP.y, TOP.w, TOP.h);
  /* two followspots, each as big as its score: the area of light is the points */
  const per = 56, dark = 1 - k.leave(t, cue.losing, .7), loom = k.ease(t, cue.mama, cue.house);
  const A = [560 + 16 * Math.sin(t * .9), 600 + 70 * loom + 10 * Math.cos(t * .7), per * Math.sqrt(s.sf.value)], B = [520 + 12 * Math.sin(t * 1.3 + 1), 1150 + 8 * Math.cos(t * 1.1), per * Math.sqrt(s.la.value) * (1 - .1 * loom)];
  const sa = k.out(t, cue.francisco - .1, .3) * (1 + .5 * k.hit(t, cue.whooped, 3)) * dark, sb = k.out(t, cue.whooped - .05, .3) * (loom > 0 ? .75 + .25 * flicker(t, 4) : 1) * dark;
  const score = (who, team, x, y, big, small, q, at) => {
    if (q <= 0) return;
    k.text(paint, team, x, y, { font: 'number', size: small, align: 'center', color: '#ffffff', opacity: q });
    k.text(paint, who.show(k.out(t, at, .55)), x, y + big * .98, { font: 'number', size: big, align: 'center', color: '#ffffff', opacity: q });
  };
  const fade = 1 - k.leave(t, cue.losing, .5);
  score(s.sf, 'SF', A[0], A[1] - 54, 220, 96, k.out(t, cue.francisco - .1, .3) * fade, cue.francisco);
  score(s.la, 'LAR', B[0], B[1] - 36, 150, 64, k.out(t, cue.whooped - .05, .3) * fade, cue.whooped);
  k.text(type, 'SUNDAY', 540, 330, { font: 'label', size: 54, align: 'center', color: '#fff3d8', track: .3, opacity: k.out(t, cue.sunday - .1, .4) * fade });
  k.text(type, 'FINAL', 540, 395, { font: 'label', size: 40, align: 'center', color: '#ffc23a', track: .4, opacity: k.out(t, cue.francisco, .4) * fade });
  /* then one thin beam across the turf, narrowing: no room for error */
  const bs = k.out(t, cue.room - .2, .4), wide = k.mix(80, 9, k.ease(t, cue.gone - .1, e));
  if (bs > 0) k.text(paint, 'NO ROOM FOR ERROR', 540, 1000 + 30, { font: 'number', size: 84, align: 'center', color: '#ffffff', fit: 780, opacity: bs });
  const [ax, ay] = toScreen(cx, cy, z, turn, A[0], A[1]), [bx, by] = toScreen(cx, cy, z, turn, B[0], B[1]), [lx, ly] = toScreen(cx, cy, z, turn, 540, 1000);
  const view = k.pass(LOFT, { back, paint, light, sa: [ax, ay, A[2] * z, sa], sb: [bx, by, B[2] * z, sb], ca: '#ff8f62', cb: '#a6c0ff', beam: [lx, ly, wide * z, turn], bs }, { to: 'scene' });
  k.finish([view, 'type'], FIN);
}

function queue(k, t, s) {
  const { cue } = k, a = k.start('race'), e = k.end('race'), pull = k.move(t, cue.race - .4, 2.6);
  const z = k.mix(1.3, 1, pull) + .03 * k.ease(t, cue.rams, e), cy = k.mix(560, 900, pull) + 24 * k.ease(t, cue.green, e);
  const back = sheet(k, 'back', 540, cy, z), light = sheet(k, 'light', 540, cy, z), type = sheet(k, 'type', 540, cy, z), near = sheet(k, 'near', 540, 960, 1);
  back.drawImage(s.lobby, 0, 0, W, H);
  /* an usher's torch finds the last seat: Seattle holds it */
  const sea = k.out(t, cue.seattle - .1, .4), rams = k.out(t, cue.rams - .15, .4), gb = k.out(t, cue.green - .15, .5);
  if (sea > 0) { light.save(); light.globalCompositeOperation = 'lighter'; light.fillStyle = k.ramp(light, 0, 380, 0, 700, [[0, `rgba(255,220,160,${.05 * sea})`], [1, `rgba(255,220,160,${.22 * sea})`]]); light.beginPath(); light.moveTo(150, 0); light.lineTo(220, 0); light.lineTo(820, 680); light.lineTo(300, 700); light.fill(); light.restore(); }
  /* the velvet rope: the cut line, between the last spot and the rest */
  const sway = Math.sin(t * 1.4) * 5, [p0, p1] = carpet(880), post = (x) => {
    back.fillStyle = 'rgba(0,0,0,.45)'; back.beginPath(); back.ellipse(x, 884, 46, 12, 0, 0, 7); back.fill();
    bar(k, back, x - 9, 700, 18, 180, true); back.fillStyle = k.ramp(back, x - 30, 0, x + 30, 0, [[0, '#3a2408'], [.4, '#f0cc80'], [1, '#4a3010']]); back.beginPath(); back.ellipse(x, 878, 32, 10, 0, 0, 7); back.fill();
    back.fillStyle = k.ball(back, x, 692, 20, [[0, '#fff0c0'], [.5, '#c89440'], [1, '#3a2408']]); back.beginPath(); back.arc(x, 692, 20, 0, 7); back.fill();
  };
  post(p0 + 30); post(p1 - 30);
  const rope = (w, c) => { back.strokeStyle = c; back.lineWidth = w; back.beginPath(); back.moveTo(p0 + 30, 712); back.quadraticCurveTo(540, 800 + sway, p1 - 30, 712); back.stroke(); };
  rope(24, '#0a1446'); rope(14, '#1c3aa8'); rope(4, 'rgba(255,214,140,.6)');
  const tag = k.out(t, cue.wild - .1, .4), swing = Math.sin(t * 1.4) * .04;
  if (tag > 0) {
    back.save(); back.translate(540, 756 + sway / 2); back.rotate(swing); back.globalAlpha = tag; frame(k, back, -150, 6, 300, 66, 6); back.fillStyle = '#e8c070'; back.fillRect(-144, 12, 288, 54); back.restore();
    type.save(); type.translate(540, 756 + sway / 2); type.rotate(swing); k.text(type, 'WILD CARD LINE', 0, 50, { font: 'label', size: 30, align: 'center', color: '#2a1806', track: .15, fit: 270, opacity: tag }); type.restore();
  }
  /* the tickets in line: who holds the spot, who is one game back, and who is chasing */
  const bob = (i) => 5 * Math.sin(t * 1.6 + i * 2);
  const lunge = k.pop(t, cue.fat - .1, .5), bump = k.hit(t, cue.cake, 6);
  const hold = (key, x, y, sc, turn, a0, lines) => {
    if (a0 <= 0) return; const c = s.tickets[key];
    for (const g of [back, type]) { g.save(); g.translate(x, y); g.rotate(turn); g.scale(sc, sc); }
    back.globalAlpha = Math.min(1, a0 * 1.5); back.drawImage(c, -TK.w / 2 - 20, -TK.h / 2 - 20, c.w, c.h);
    for (const [words, lx, ly, { a1 = 1, ...o }] of lines) k.text(type, words, lx, ly, { ...o, opacity: a0 * a1 });
    back.restore(); type.restore();
  };
  const stubX = -TK.w / 2 + TK.stub / 2, mainX = -TK.w / 2 + TK.stub + (TK.w - TK.stub) / 2;
  const lines = (team, record, rank, ink, a1 = 1) => [
    ['No.', stubX, -46, { font: 'label', size: 34, align: 'center', color: '#08122e' }], [k.rank(rank), stubX, 70, { font: 'number', size: 110, align: 'center', color: '#08122e' }],
    [team, mainX, -6, { font: 'number', size: 72, align: 'center', color: ink, fit: 410 }], ...(a1 > 0 ? [[record, mainX, 82, { font: 'number', size: 58, align: 'center', color: '#ffc23a', fit: 400, a1 }]] : []),
  ];
  if (rams > 0) { light.save(); light.globalCompositeOperation = 'lighter'; glow(k, light, 540, 1010, 420, '#ffb24a', .3 * rams); light.restore(); }
  hold('sea', 540, 560 + bob(0) - 30 * (1 - sea), .7, -.03, sea, lines('SEAHAWKS', k.say('{}-{}', s.seaW, s.seaL), 7, '#e8f0e0', k.out(t, cue.eightfive - .1, .3)));
  /* the Rams' ticket says how far back they are. Their 7-6 is on the marquee: three sources in one shot don't fit the source line */
  hold('lar', 540 + 10 * bump, 1010 + bob(1) - 14 * bump + 40 * (1 - rams), .88, .02 - .05 * bump, rams, lines('RAMS', k.say('{} GAME BACK', s.back), 8, '#fff3d8', k.out(t, cue.back - .1, .35)));
  hold('gb', 548, k.mix(1700, 1270, gb) - 40 * lunge + bob(2), .96, -.035 + .03 * lunge, gb, lines('PACKERS', k.say('{}-{}', s.gbW, s.gbL), 9, '#fff3d8'));
  near.drawImage(s.crowd, -300 + 40 * Math.sin(t * .3) - 30 * k.ease(t, a, e), H - 360, W + 600, 420);
  room(k, back, light, near, [540, 380, 1, 820], [540, cy, z]);
}

function boxOffice(k, t, s) {
  const { cue } = k, a = k.start('tiebreak'), e = k.end('tiebreak'), q = k.ease(t, a - .3, e + .3), z = k.mix(.97, 1.06, q), cy = k.mix(980, 940, q);
  const back = sheet(k, 'back', 540, cy, z), light = sheet(k, 'light', 540, cy, z), type = sheet(k, 'type', 540, cy, z), near = sheet(k, 'near', 540, 960, 1);
  back.drawImage(s.booth, 0, 0, W, H);
  const [sx, sy, sx1, sy1] = BOX.sign, run = Math.floor(t * 8), lit = k.out(t, cue.own - .15, .3);
  for (let x = sx + 20, i = 0; x < sx1; x += 36, i++) for (const y of [sy + 10, sy1 - 10]) bulb(k, back, light, x, y, 5, (i + run) % 3 === 0 ? .9 : .2 + .5 * lit);
  /* the sign over the window */
  k.text(type, 'RAMS OWN THE', 540, 292, { font: 'label', size: 42, align: 'center', color: '#fff3d8', track: .2, fit: 560, opacity: lit * flicker(t - cue.own, 1) ** (t < cue.own + .4 ? 1 : 0) });
  const tb = k.out(t, cue.tiebreaker - .12, .3);
  k.text(type, 'TIEBREAKER', 540, 356, { font: 'number', size: 66, align: 'center', color: gold(k, type, 66), fit: 580, opacity: tb });
  if (tb > 0) { light.save(); light.globalCompositeOperation = 'lighter'; glow(k, light, 540, 310, 360, '#ffb24a', .22 * tb); light.restore(); }
  /* the two stacks on the counter: one ticket per point, as they come in */
  const stack = (key, x, total, at, win) => {
    let n = 0; for (let i = 0; i < total.value; i++) { if (t < at + i * .035) break; n++; const r = k.rng(i * 7 + x); back.drawImage(s.stubs[key], x - 100 + (r() - .5) * 12, BOX.counter - 28 - i * 14, 200, 34); }
    if (win && n === total.value) { light.save(); light.globalCompositeOperation = 'lighter'; glow(k, light, x, BOX.counter - n * 7, 260, '#ffc23a', .3 * k.out(t, cue.win - .1, .5)); light.restore(); }
    return n;
  };
  const nl = stack('lar', 360, s.larGB, cue.score, true), ng = stack('gb', 720, s.gbLar, cue.score, false);
  const team = (name, x, at) => k.text(type, name, x, 1118, { font: 'label', size: 46, align: 'center', color: '#fff3d8', track: .2, opacity: k.out(t, at - .1, .35) });
  team('LAR', 360, cue.own); team('GB', 720, cue.packers);
  if (t >= cue.score - .05) {
    k.text(type, s.larGB.at(nl), 360, 1244, { font: 'number', size: 130, align: 'center', color: gold(k, type, 130), edge: '#020a2e', edgeWidth: 4 });
    k.text(type, s.gbLar.at(ng), 720, 1244, { font: 'number', size: 130, align: 'center', color: '#b9c1e0', edge: '#020a2e', edgeWidth: 4 });
  }
  const plate = k.out(t, cue.win - .1, .35);
  if (plate > 0) { back.fillStyle = `rgba(3,5,22,${.92 * plate})`; back.fillRect(250, 1270, 580, 50); bar(k, back, 250, 1268, 580, 3); bar(k, back, 250, 1320, 580, 3); }
  k.text(type, 'FINAL', 540, 1304, { font: 'label', size: 36, align: 'center', color: '#ffc23a', track: .3, opacity: k.out(t, cue.win - .1, .35) * (1 - k.out(t, cue.thanksgiving - .1, .3)) });
  k.text(type, 'FINAL · THANKSGIVING WEEK', 540, 1304, { font: 'label', size: 36, align: 'center', color: '#ffc23a', track: .2, fit: 700, opacity: k.out(t, cue.thanksgiving - .1, .3) });
  near.drawImage(s.crowd, -100 - 50 * k.ease(t, a, e), H - 300, W + 600, 420);
  room(k, back, light, near, [540, 760, 1, 640], [540, cy, z]);
}

function dressingRoom(k, t, s) {
  const { cue } = k, a = k.start('nacua'), sw = k.start('sweeney'), e = k.end('sweeney'), inS = t >= sw;
  const push = k.move(t, sw - .1, 2.6), z = inS ? k.mix(1.06, 1.36, push) : k.mix(1, 1.06, k.ease(t, a, sw)), cy = inS ? k.mix(900, 790, push) : k.mix(860, 900, k.ease(t, a, sw));
  const back = sheet(k, 'back', 540, cy, z), light = sheet(k, 'light', 540, cy, z), type = sheet(k, 'type', 540, cy, z), near = sheet(k, 'near', 540, 960, 1);
  back.drawImage(s.dressing, 0, 0, W, H);
  /* one bulb over the mirror for every game he played: they chase when the games are said, and blow when the knee goes */
  const n = s.games.value, [mx, my, mx1] = MIR; let level = 0;
  for (let i = 0; i < n; i++) {
    const x = mx + (i + .5) * (mx1 - mx) / n, y = my - 17, pop = cue.hurts + i * .09;
    let on = t < pop ? .85 + .5 * k.hit(t, cue.games + i * .07, 6) : k.hit(t, pop, 10);
    if (i === 3 && t > cue.worse - .3) on = t < cue.tweeted ? .8 * flicker(t, 7) : k.hit(t, cue.tweeted, 9) * 1.4;
    bulb(k, back, light, x, y, 24, on, t > pop + .08 && !(i === 3 && t > cue.worse - .3 && t < cue.tweeted));
    if (t >= pop && t < pop + .5) sparks(k, light, x, y, pop, t);
    if (i === 3 && t >= cue.tweeted) sparks(k, light, x, y, cue.tweeted, t);
    level += Math.min(1, on) / n;
    if (on > .02) { light.save(); light.globalCompositeOperation = 'lighter'; glow(k, light, x, my + 60, 90, '#ffb04a', .18 * Math.min(1, on)); light.restore(); }
  }
  back.fillStyle = `rgba(2,3,12,${.62 * (1 - k.sat(level / .85))})`; back.fillRect(0, 0, W, H);
  /* what the mirror says, in greasepaint */
  const gone = 1 - k.ease(t, cue.out - .45, cue.out);
  if (!inS) {
    const head = k.out(t, cue.receiver - .2, .4) * gone, name = k.out(t, cue.puka - .1, .4) * gone;
    k.text(type, 'BEST RECEIVER', 540, 420, { font: 'label', size: 40, align: 'center', color: '#e8dcc0', track: .3, opacity: head });
    k.text(type, 'PUKA NACUA', 540, 512, { font: 'number', size: 96, align: 'center', color: gold(k, type, 96), fit: 720, edge: '#04071a', edgeWidth: 4, opacity: name });
    k.text(type, 'WR · LA RAMS', 540, 566, { font: 'label', size: 34, align: 'center', color: '#b9c1e0', track: .25, opacity: name });
    const row = (label, stat, y, at, dur) => {
      const q = k.out(t, at - .15, .35) * gone; if (q <= 0) return;
      type.fillStyle = `rgba(232,192,112,${.35 * q})`; type.fillRect(190, y + 26, 700, 2);
      k.text(type, label, 190, y, { font: 'label', size: 46, color: '#e8dcc0', track: .12, opacity: q });
      k.text(type, stat.show(k.out(t, at - .1, dur)), 890, y + 8, { font: 'number', size: 92, align: 'right', color: gold(k, type, 92), edge: '#04071a', edgeWidth: 4, opacity: q });
    };
    row('CATCHES', s.rec, 700, cue.catches, .7); row('GAMES', s.games, 830, cue.games, .4); row('YARDS', s.yds, 960, cue.yards, .75); row('TOUCHDOWNS', s.td, 1090, cue.yards + .9, .4);
  }
  /* the sign that drops in front of the mirror, and swings */
  const t0 = cue.out - .12, drop = k.pop(t, t0, .6);
  if (drop > 0) {
    const y = k.mix(-260, 770, drop), turn = t > t0 + .45 ? .16 * Math.exp(-(t - t0 - .45) * .9) * Math.sin((t - t0 - .45) * 4.2) + .012 * Math.sin(t * 1.3) : 0;
    back.save(); back.translate(540, y); back.rotate(turn);
    back.strokeStyle = '#1a1208'; back.lineWidth = 5; for (const x of [-250, 250]) { back.beginPath(); back.moveTo(x, -130); back.lineTo(x * .4, -1400); back.stroke(); }
    back.save(); back.shadowColor = 'rgba(0,0,0,.6)'; back.shadowBlur = 30; back.shadowOffsetY = 20; back.fillStyle = '#0a1446'; back.fillRect(-330, -130, 660, 260); back.restore();
    frame(k, back, -330, -130, 660, 260, 16); back.restore();
    light.save(); light.globalCompositeOperation = 'lighter'; glow(k, light, 540, y - 40, 520, '#6a86ff', .16); light.restore();
    type.save(); type.translate(540, y); type.rotate(turn);
    k.text(type, 'OUT', 0, 6, { font: 'number', size: 132, align: 'center', color: gold(k, type, 132), edge: '#020a2e', edgeWidth: 5 });
    k.text(type, 'FOR THE SEASON', 0, 100, { font: 'label', size: 46, align: 'center', color: '#fff3d8', track: .2, fit: 560 });
    type.restore();
  }
  near.fillStyle = k.ramp(near, 0, 0, 160, 0, [[0, 'rgba(1,1,6,.95)'], [1, 'rgba(1,1,6,0)']]); near.fillRect(0, 0, 160, H);
  near.fillStyle = '#020208'; near.fillRect(-40 + 30 * Math.sin(t * .25), 0, 70, H);
  room(k, back, light, near, [540, 300, .4 + .6 * level, 700], [540, cy, z]);
}

function lobbyPosters(k, t, s) {
  const { cue } = k, a = k.start('seattle'), e = k.end('seattle'), pan = k.move(t, cue.twice - .75, 1.35);
  const z = k.mix(1, .84, pan) + .05 * k.ease(t, cue.twogames, e), cx = k.mix(540, 1375, pan) - 40 * (1 - pan) * k.ease(t, a, cue.twice), cy = 920 - 20 * k.ease(t, a, e);
  const back = sheet(k, 'back', cx, cy, z), light = sheet(k, 'light', cx, cy, z), type = sheet(k, 'type', cx, cy, z), near = sheet(k, 'near', 540, 960, 1);
  back.drawImage(s.posters, 0, 0, 2100, H);
  const lit = [k.out(t, cue.dallas - .12, .4), k.out(t, cue.christmas - .12, .4), k.out(t, cue.final - .12, .4)];
  const speed = t > cue.script ? 22 : 8, pulse = k.hit(t, cue.twogames, 2.5), run = Math.floor(t * speed);
  CASES.forEach(([x, y], i) => {
    back.fillStyle = `rgba(2,3,12,${.72 * (1 - lit[i])})`; back.fillRect(x + 34, y + 34, CW - 68, CH - 68);
    const pts = []; for (let u = 17; u < CW - 17; u += 46) pts.push([x + u, y + 17], [x + CW - u, y + CH - 17]); for (let v = 63; v < CH - 40; v += 46) pts.push([x + 17, y + CH - v], [x + CW - 17, y + v]);
    pts.forEach(([bx, by], j) => bulb(k, back, light, bx, by, 7, lit[i] * (((j >> 1) + run) % 3 === 0 ? 1 : .3 + (i ? .5 * pulse : 0))));
    if (lit[i] > 0) { light.save(); light.globalCompositeOperation = 'lighter'; glow(k, light, x + CW / 2, y + CH / 2, 520, '#ffb24a', .1 * lit[i] * (1 + pulse)); light.restore(); }
  });
  const words = [['VS DALLAS', 'THIS SUNDAY'], ['@ SEATTLE', 'CHRISTMAS NIGHT'], ['VS SEATTLE', 'FINAL WEEK · HOME']];
  CASES.forEach(([x, y], i) => {
    if (lit[i] <= 0) return; const mid = x + CW / 2;
    k.text(type, words[i][0], mid, y + 150, { font: 'number', size: 66, align: 'center', color: '#fff3d8', fit: 370, edge: '#04071a', edgeWidth: 5, opacity: lit[i] });
    k.text(type, words[i][1], mid, y + CH - 92, { font: 'label', size: 42, align: 'center', color: '#ffc23a', track: .1, fit: 370, edge: '#04071a', edgeWidth: 5, opacity: lit[i] });
  });
  const dbl = k.out(t, cue.twice - .1, .4);
  k.text(type, 'DOUBLE FEATURE', 1360, 248, { font: 'number', size: 76, align: 'center', color: gold(k, type, 76), fit: 900, edge: '#020a2e', edgeWidth: 4, opacity: dbl });
  if (dbl > 0) { light.save(); light.globalCompositeOperation = 'lighter'; glow(k, light, 1360, 220, 520, '#ffb24a', .16 * dbl); light.restore(); }
  const two = k.out(t, cue.twice + .2, .4);
  if (two > 0) { type.save(); type.translate(1360, 1336); type.scale(1 + .08 * pulse, 1 + .08 * pulse); k.text(type, k.say('{} GAMES LEFT VS SEATTLE', s.two), 0, 0, { font: 'number', size: 60, align: 'center', color: gold(k, type, 60), fit: 980, edge: '#020a2e', edgeWidth: 4, opacity: two }); type.restore(); }
  near.drawImage(s.crowd, 200 - (t - a) * 70, H - 330, W + 600, 420);
  room(k, back, light, near, [k.mix(400, 1360, pan), 760, .8 + .4 * pulse, 700], [cx, cy, z]);
}
