/* Wolf moon: one night with the pack, under a basketball moon. Every game of the season is a light in the sky over the lake.
   The camera starts on the ridge and the lake of the still, and goes on through the night: a clearing with a pine per season,
   the moon, a hoop on a pine, a canyon, a cave, the snow from above, 27 moons, three ridges, the deep forest, beams of light,
   a mountain, the pack facing you, and first light. places.js has the places; this file has the sky, the moves and the print. */
import { PLACES, prepare } from './places.js';
import { io, p } from './brush.js';

export async function setup(k) { return await prepare(k); }

/* The sky, the lake and the games as lights: from the still. Beams with flat tops for the scorers, and dawn for the end. */
const SKY = `vec3 ramp(float k){ vec3 a=vec3(.014,.066,.170), b=vec3(.018,.165,.320), c=vec3(.050,.360,.470), d=vec3(.380,.640,.610), e=vec3(.930,.760,.560);
  return k<.42?mix(a,b,k/.42):k<.74?mix(b,c,(k-.42)/.32):k<.93?mix(c,d,(k-.74)/.19):mix(d,e,(k-.93)/.07); }
vec3 sky(vec2 p){
  float k = clamp(p.y/hy,0.,1.); vec3 c = ramp(mix(k, k*.86, lake));
  vec3 warm = mix(vec3(.10,.16,.36), mix(vec3(.85,.46,.42), vec3(1.,.78,.50), smoothstep(.86,1.,k)), smoothstep(.35,.95,k)); c = mix(c, warm, dawn*.92); c += dawn*vec3(1.,.62,.30)*exp(-length((p-vec2(760.,hy))*vec2(.6,1.4))/260.)*.7;
  vec2 g = floor((p+vec2(cx*.06,0.))/7.); float s = step(.9965,h(g)); vec2 q = fract((p+vec2(cx*.06,0.))/7.)-.5; c += (1.-dawn*.8)*s*(1.-k)*(1.-k)*smoothstep(.32,.1,length(q))*(.55+.45*sin(t*2.+h(g+3.)*40.))*vec3(1.,.95,.82);
  float m = length(p-mp); c += moonGlow*(vec3(1.,.50,.16)*.46*exp(-max(m-mr,0.)/(mr*.24)) + vec3(.55,.42,.22)*.12*exp(-max(m-mr,0.)/(mr*1.0)));
  for(int i=0;i<2;i++){ float fi=float(i), x=(p.x+cx*.12)/1080.; float y0 = 560.+fi*170.+150.*sin(x*3.1+fi*2.+t*.22)+60.*sin(x*7.3-t*.31+fi); float d=(y0-p.y)/ (330.+fi*90.);
    float b = d>0.?exp(-d*2.4)*smoothstep(0.,.07,d):0.; b *= .45+.75*n(vec2(x*46.+fi*9.+sin(p.y*.006)*.8, t*.7)); c += wild*b*mix(vec3(.36,.95,.42),vec3(.16,.62,.62),clamp(d*.9,0.,1.))*.85; }
  vec4 r;
  if (crisp > .5) {                       /* the scorers: a beam each, as high as its points, with a flat lit top */
    float u = (p.x + 3.*sin(p.y*.01+t))/1080.; r = texture(ray, vec2(clamp(u,0.,1.),.5)); float len = r.b*1000., d = clamp((rb-p.y)/max(len,1.), -2., 4.);
    float body = step(0.,d)*smoothstep(1.002,.985,d)*(.55+.45*exp(-d*1.2))*(.82+.3*n(vec2(u*60.,p.y*.006-t*.9))); float rim = exp(-abs(d-1.)*len/5.)*step(.001,len);
    vec3 win = mix(vec3(.50,.96,.36), vec3(.14,.66,.62), smoothstep(0.,1.,d)); c += r.r*(body*win*.95 + rim*vec3(.86,1.,.62)*.9); c += r.a*(body*vec3(.9,.8,.35)*.45 + rim*vec3(1.,.95,.7)*.6);
    c += r.r*vec3(.20,.62,.34)*exp(-abs(p.y-rb)/120.)*.25;
  } else {
    float sway = 13.*sin(p.y*.0052+t*.5)+5.*sin(p.y*.013-t*.8); float u=(p.x+sway*(1.-k)*1.25)/1080.; r=texture(ray,vec2(clamp(u,0.,1.),.5));
    float base = hy-318.-22.*sin(u*5.4+.6+t*.16)-12.*sin(u*12.-t*.3), len=max(r.b,.001)*760., d=clamp((base-p.y)/len,-1.,40.); float foot=smoothstep(-.012,.02,d);
    float body = foot*(exp(-d*1.9)*.95+.10)*smoothstep(1.08,.55,d)*(.80+.34*n(vec2(u*60.,p.y*.004-t*.9))); float rim = exp(-abs(d-.012)*42.);
    vec3 win = mix(vec3(.50,.96,.36),vec3(.12,.64,.60),smoothstep(.05,.75,d)); win=mix(win,vec3(.30,.36,.72),smoothstep(.6,1.05,d)*.7);
    c += r.r*(body*win*1.10+rim*vec3(.86,1.,.62)*.55*foot); c = mix(c, vec3(.50,.60,.68), min(1.,r.g*(body*.85+rim*.5*foot)));
    c += r.a*vec3(.20,.62,.34)*exp(-abs(p.y-base+60.)/300.)*.40;
  }
  return c; }
vec4 pixel(vec2 p){ vec3 c;
  if(lake>.5 && p.y>hy){ float d=p.y-hy; float w=(n(vec2(p.x*.012,d*.16+t*.9))-.5)*(6.+d*.16)+(n(vec2(p.x*.05,d*.5-t*1.4))-.5)*(2.+d*.05);
    vec2 q=vec2(p.x+w, hy-d*2.7-abs(w)*1.6); c=sky(vec2(q.x,max(q.y,0.)))*mix(vec3(.50,.62,.68), vec3(.78,.70,.66), dawn)+vec3(.004,.018,.034); float gl=smoothstep(.80,.93,n(vec2(p.x*.010+3.,d*.22-t*.6))); c+=gl*mix(vec3(.12,.22,.20), vec3(.40,.26,.16), dawn)*exp(-d/190.);
    vec2 m=vec2((p.x+w*1.5)/1080.,(hy-d*1.5-9.)/1920.); vec4 b=texture(back,m), f=texture(front,m); float keep=exp(-d/210.); c=mix(c,b.rgb*.92,b.a*keep); c=mix(c,f.rgb*mix(vec3(.16,.30,.38),vec3(.44,.60,.68),keep),f.a*.96); float way=exp(-abs(p.x-mp.x)/(34.+d*.42)); c+=vec3(1.,.56,.22)*way*smoothstep(.50,.74,n(vec2(p.x*.018+9.,d*.30-t*.9)))*.62*exp(-d/260.)*moonGlow; } else c=sky(p);
  vec4 b=texture(back,v), f=texture(front,v), a=texture(air,v);
  c=c*(1.-b.a)+b.rgb; c=c*(1.-f.a)+f.rgb; c=c*(1.-a.a)+a.rgb; c+=flash*vec3(.10,.22,.10);
  return vec4(c,1.); }`;

/* Two places at once while the camera moves from one to the other, then the print: a few inks, dots between them, paper. */
const FINAL = `vec3 A(vec2 q){ return at(a,q).rgb; } vec3 B(vec2 q){ return at(b,q).rgb; }
vec4 pixel(vec2 p){ vec3 c = vec3(0.);
  if (mode < .5) c = A(p);
  else if (mode < 2.5) {                  /* a pan: across (1) or up and down (2). The seam passes behind a pine or a bank of mist */
    bool across = mode < 1.5; float size = across ? 1080. : 1920., off = u*size; float acc = 0.;
    for (int i = 0; i < 12; i++) { float f = float(i)/11. - .5, o = off + vel*f; vec2 q = across ? vec2(p.x + dir*o, p.y) : vec2(p.x, p.y + dir*o); float s = across ? q.x : q.y;
      vec3 col = (dir > 0. ? s < size : s >= 0.) ? A(q) : B(across ? vec2(q.x - dir*size, q.y) : vec2(q.x, q.y - dir*size));
      float seam = (across ? p.x : p.y) - (dir > 0. ? size - o : o);
      if (across) { vec2 tq = vec2(seam*.62 + 320., (p.y + 120.)*.62); if (tq.x > 0. && tq.x < 640. && tq.y > 0.) { vec4 tr = texture(near, tq/vec2(640.,1500.)); col = mix(col, vec3(.02,.07,.13), tr.a*.96); } }
      else { float m = exp(-pow(seam/260., 2.)); col = mix(col, vec3(.05,.18,.26), m*.92); }
      c += col; acc += 1.; }
    c /= acc;
  } else {                                /* a push into the next place */
    vec2 ctr = vec2(540., 820.); float k = smoothstep(.25,.75,u); vec3 ca = vec3(0.), cb = vec3(0.);
    for (int i = 0; i < 8; i++) { float f = float(i)/7.; float sa = 1. + u*1.6 + f*.08*sin(u*3.14), sb = mix(1.7, 1., u) + f*.06*sin(u*3.14); ca += A((p-ctr)/sa+ctr); cb += B((p-ctr)/sb+ctr); }
    c = mix(ca/8., cb/8., k);
  }
  float g=h(floor(p)+floor(t*12.)*.37), s=h(floor(p*.62)+7.3); float N=15.; vec3 q=floor(c*N+mix(g,s,.72))/N; c=mix(c,q,.62);
  c*=.965+.07*fb(p*.011); c+= (g-.5)*.022; vec2 e=(v-.5)*vec2(1.,.9); c*=1.-.42*smoothstep(.34,.78,length(e));
  return vec4(pow(max(c,0.),vec3(.95)),1.); }`;

const LEN = { r: .8, l: .8, u: .9, d: .9, zoom: 1.0 };
export function draw(k, t, s) {
  const list = PLACES(k); let i = list.findLastIndex((q) => q.from <= t + 1e-6); if (i < 0) i = 0;
  let pair = [i], u = 0, move = null;
  const next = list[i + 1], cur = list[i];
  if (next && t > next.from - LEN[next.move] / 2) { pair = [i, i + 1]; move = next.move; u = (t - (next.from - LEN[move] / 2)) / LEN[move]; }
  else if (i > 0 && t < cur.from + LEN[cur.move] / 2) { pair = [i - 1, i]; move = cur.move; u = (t - (cur.from - LEN[move] / 2)) / LEN[move]; }
  const views = pair.map((j, slot) => {
    const place = list[j], end = list[j + 1]?.from ?? 1e9, c = { k, t, s, B: k.layer(`b${slot}`), F: k.layer(`f${slot}`), A: k.layer(`a${slot}`), ray: s.rays[slot].fill(0), mute: t < place.from - 1e-6 || t >= end - 1e-6 };
    const cfg = { cx: 0, hy: 1230, lake: 0, wild: 0, flash: 0, moonGlow: 0, mr: 1, mp: [-999, -999], crisp: 0, rb: 0, dawn: 0, ...place.draw(c) };
    for (const g of [c.B, c.F, c.A]) g.setTransform(1, 0, 0, 1, 0, 0);
    return k.pass(SKY, { ...cfg, back: c.B, front: c.F, air: c.A, ray: c.ray }, { to: `v${slot}` });
  });
  const e = io(Math.min(1, Math.max(0, u))), vel = move ? (io(Math.min(1, u + .03)) - io(Math.max(0, u - .03))) / .06 / (LEN[move] * 30) : 0;
  const mode = !move ? 0 : move === 'r' || move === 'l' ? 1 : move === 'u' || move === 'd' ? 2 : 3, dir = move === 'r' || move === 'd' ? 1 : -1;
  k.pass(FINAL, { a: views[0], b: views[1] ?? views[0], near: s.near[1], u: e, mode, dir, vel: vel * (mode === 1 ? 1080 : 1920) * 1.1 });
}
