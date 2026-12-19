/* The oil paint, as in the frames that were picked. A place is drawn as soft shapes with light on them, and oil() paints that picture over
   again with a brush: wide strokes first, then smaller ones along every edge, each in the one colour it picked up. The ridges of the paint
   catch the light at the end. While the camera moves, the two places are joined first and painted after, so the move itself is paint. */
export const grad = (g, x0, y0, x1, y1, ...stops) => { const q = g.createLinearGradient(x0, y0, x1, y1); stops.forEach((c, i) => (Array.isArray(c) ? q.addColorStop(c[0], c[1]) : q.addColorStop(i / (stops.length - 1), c))); return q; };
export const round = (g, x, y, r, ...stops) => { const q = g.createRadialGradient(x, y, 0, x, y, r); stops.forEach((c, i) => (Array.isArray(c) ? q.addColorStop(c[0], c[1]) : q.addColorStop(i / (stops.length - 1), c))); return q; };
export const oval = (x, y, w, h = w, q = 0) => { const p = new Path2D(); p.ellipse(x, y, w, h, q, 0, Math.PI * 2); return p; };
export const poly = (...xy) => { const p = new Path2D(); for (let i = 0; i < xy.length; i += 2) p[i ? 'lineTo' : 'moveTo'](xy[i], xy[i + 1]); p.closePath(); return p; };
export const box = (x, y, w, h, r = 0) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
const as = (d) => (typeof d === 'string' ? new Path2D(d) : d);
export const fill = (g, d, c) => { g.fillStyle = c; g.fill(as(d)); };
export const line = (g, d, w, c, cap = 'round') => { g.lineCap = cap; g.lineJoin = 'round'; g.lineWidth = w; g.strokeStyle = c; g.stroke(as(d)); };
/** Light that is added to what is there. color is 'r,g,b'. */
export const glow = (g, x, y, r, color, a = 1, flat = 1) => { g.save(); g.globalCompositeOperation = 'lighter'; g.translate(x, y); g.scale(1, flat); const q = g.createRadialGradient(0, 0, 0, 0, 0, r); for (const [s, v] of [[0, 1], [.12, .62], [.3, .30], [.6, .08], [1, 0]]) q.addColorStop(s, `rgba(${color},${v * a})`); g.fillStyle = q; g.fillRect(-r, -r, r * 2, r * 2); g.restore(); };
/** A beam of light: from (x, y), `w` wide, to (X, Y), `W` wide. */
export const beam = (g, x, y, w, X, Y, W, color, a = .5, b = 0) => { const q = Math.atan2(Y - y, X - x), s = Math.sin(q), c = Math.cos(q); g.save(); g.globalCompositeOperation = 'lighter'; fill(g, poly(x - s * w, y + c * w, X - s * W, Y + c * W, X + s * W, Y - c * W, x + s * w, y - c * w), grad(g, x, y, X, Y, `rgba(${color},${a})`, `rgba(${color},${b})`)); g.restore(); };
/** Only inside a shape. */
export const inside = (g, d, paint) => { g.save(); g.clip(as(d)); paint(); g.restore(); };
/** A picture painted once, with light on its edges. rims: [how far the light comes from x, y, colour, how strong, softness]. 0, 0 is at ox, oy. */
export function sprite(k, w, h, paint, { size = 2, ox = w / 2, oy = h, rims = [] } = {}) {
  const c = k.canvas(w, h, (g) => { g.translate(ox, oy); paint(g); }, size), g = c.getContext('2d'), raw = k.canvas(w, h, (q) => q.drawImage(c, 0, 0, w, h), size);
  for (const [dx, dy, color, a = 1, soft = 0] of rims) { const e = k.canvas(w, h, (q) => { q.drawImage(raw, 0, 0, w, h); q.globalCompositeOperation = 'source-in'; q.fillStyle = color; q.fillRect(0, 0, w, h); q.globalCompositeOperation = 'destination-out'; if (soft) q.filter = k.blur(soft * size); q.drawImage(raw, -dx, -dy, w, h); }, size); g.save(); g.resetTransform(); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = a; g.drawImage(e, 0, 0, w, h); g.restore(); }
  c.ox = ox; c.oy = oy; return c;
}
export const put = (g, c, x, y, z = 1, flip = false, turn = 0) => { g.save(); g.translate(x, y); if (turn) g.rotate(turn); g.scale(flip ? -z : z, z); g.drawImage(c, -(c.ox ?? 0), -(c.oy ?? 0), c.w, c.h); g.restore(); };
/** A soft shadow on the ground. */
export const shade = (g, x, y, w, h, c = '#0a0618', a = .55) => { g.save(); g.globalAlpha = a; fill(g, oval(x, y, w, h), c); g.restore(); };
/** A leafless tree, or anything that forks. */
export function fork(g, r, x, y, l, a, w, c, n = 6, bend = .5) { const X = x + Math.cos(a) * l, Y = y + Math.sin(a) * l; line(g, `M${x} ${y}Q${(x + X) / 2 + (r() - .5) * l * .3} ${(y + Y) / 2 + (r() - .5) * l * .2} ${X} ${Y}`, w, c); if (n > 0) for (const s of r() < .35 ? [-1, 0, 1] : [-1, 1]) fork(g, r, X, Y, l * (.62 + r() * .22), a + s * bend * (.55 + r() * .7), w * .66, c, n - 1, bend); }

/* ---------- the brush ---------- */
const DOT = `float d1(vec2 p){ uvec2 q=uvec2(ivec2(floor(p))+8192); uint m=(q.x*1597334677u)^(q.y*3812015801u); m=(m^(m>>15))*2654435769u; m^=m>>13; m*=3266489917u; m^=m>>16; return float(m>>8)/16777215.; } vec3 d3(vec2 p){ return vec3(d1(p),d1(p+vec2(311.,97.)),d1(p+vec2(53.,701.))); }\n`;
/* Which way the paint runs at c (along the edges, or along a slow swirl), and how much there is to see there. */
const RUN = `vec3 run(vec2 c){ vec4 q=at(flow,c); vec2 e=-vec2(q.x-q.y,2.*q.z); float s=sqrt(q.x+q.y), a=2.*(lean+(n(c*.0032+3.)-.5)*2.6); e=e*60.+vec2(cos(a),sin(a))*.16; float b=.5*atan(e.y,e.x); return vec3(cos(b),sin(b),s); }\n`;
/* One coat: strokes of this size, where there is more to see than `from`. The one on top wins. A wide stroke never crosses the edge of a letter. */
const COAT = `void coat(inout vec3 c, inout float ridge, vec2 p, float size, float span, float from, float seed, float soft){ vec2 g=floor(p/size); vec3 sum=vec3(0.); float all=0., tall=0., cover=0., mine=at(wide,p).a;
  for(int y=-2;y<=2;y++) for(int x=-2;x<=2;x++){ vec2 id=g+vec2(x,y); vec3 r=d3(id+seed*37.); vec2 m=(id+.5+(r.xy-.5)*.95)*size, d=p-m; if(dot(d,d)>size*size*span*span*.42) continue; if(size>16.&&abs(at(wide,m).a-mine)>.45) continue;
    vec3 w=run(m); if(w.z<from*(.55+.9*r.z)) continue; float u=dot(d,w.xy), v=dot(d,vec2(-w.y,w.x)); v+=u*u/size*(r.x-.5)*.35; float L=size*span*.5*(.75+.5*r.y), W=size*(.40+.22*r.x); if(abs(u)>L||abs(v)>W) continue;
    float hair=n(vec2(v*(9./size+.35),u*.035)+id*5.3), m1=(1.-smoothstep(.72,1.,abs(v)/W+(hair-.5)*.30))*(1.-smoothstep(.62,1.,abs(u)/L+(hair-.5)*.55)); if(m1<=.01) continue;
    vec3 k=pick(m,soft); k*=1.+(r.z-.5)*.17+(hair-.5)*.16; k+=(d3(id+seed*91.)-.5)*.055*(.35+k); float top=m1*exp(r.z*22.); sum+=k*top; tall+=top*(hair*.75+.25*(1.-abs(v)/W)); all+=top; cover=max(cover,m1); }
  if(all>0.){ c=mix(c,sum/all,cover); ridge=mix(ridge,tall/all,cover); } }\n`;
const UNDER = `${DOT}${RUN}vec3 pick(vec2 m, float s){ return at(wide,m).rgb; }\n${COAT}vec4 pixel(vec2 p){ vec3 c=at(wide,p).rgb; float r=.5; coat(c,r,p,62.,2.7,0.,1.,1.); coat(c,r,p,32.,2.8,0.,2.,1.); return vec4(c,r); }`;
const OVER = `${DOT}${RUN}vec3 pick(vec2 m, float s){ return s>.5?at(wide,m).rgb:at(scene,m).rgb; }\n${COAT}vec4 pixel(vec2 p){ vec4 u=at(under,p); vec3 c=u.rgb; float r=u.a; coat(c,r,p,17.,2.7,.030,3.,0.); coat(c,r,p,9.,2.5,.062,4.,0.); coat(c,r,p,5.,2.3,.105,5.,0.); vec4 s=at(scene,p); c=mix(c,s.rgb,min(s.a*.72,1.)); vec4 w=at(notes,p); c=c*(1.-w.a)+w.rgb*(.92+.20*r); return vec4(c,r); }`;
const VARNISH = `${DOT}vec4 pixel(vec2 p){ vec4 a=at(over_,p); vec2 e=vec2(1.3,0.); float dx=at(over_,p-e).a-at(over_,p+e).a, dy=at(over_,p-e.yx).a-at(over_,p+e.yx).a, l=(dx*.6+dy*.8); vec3 c=a.rgb*(1.+clamp(l,-.5,.5)*.85)+max(l-.12,0.)*.30*(.25+a.rgb);
  vec2 w=p/3.1; float weave=sin(w.x*6.2832+sin(w.y*3.1416)*1.2)*sin(w.y*6.2832); c*=1.+weave*.022; return vec4(c,1.); }`;

/** One place as a flat picture, its layers back to front and the big letters on top. Its alpha says where the small things have to stay sharp:
 *  where `fine` is opaque, and where there are letters. fold: the small letters go into the picture too, for while the camera moves. */
export function flat(k, to, layers, { fine, words, notes, fold = false }) {
  const none = k.layer('no letters'), names = Object.fromEntries(layers.map((l, i) => [`l${i}`, l]));
  return k.pass(`vec4 pixel(vec2 p){ vec3 c=vec3(0.); ${Object.keys(names).map((l) => `c=over(c,at(${l},p));`).join('')} vec4 b=at(words,p), w=at(notes,p)*fold; c=over(over(c,b),w); return vec4(c,max(max(at(fine,p).a,smoothstep(.5,1.,b.a)*1.18),w.a*1.39)); }`, { ...names, fine: fine ?? none, words: words ?? none, notes: notes ?? none, fold: fold ? 1 : 0 }, { to });
}
/** Paints a flat picture in oils. lean: the way the brush runs where there is nothing to follow. notes: the small letters, which go on top of the strokes so they stay easy to read. */
export function oil(k, scene, { lean = .5, notes } = {}) {
  const wide = k.pass('vec4 pixel(vec2 p){ vec4 c=vec4(0.); for(int y=-2;y<=2;y++) for(int x=-2;x<=2;x++) c+=min(at(scene,p+vec2(x,y)*3.4),vec4(9.,9.,9.,1.)); return c/25.; }', { scene }, { to: 'oil wide', size: .25 });
  const edge = k.pass('float l(vec2 p){ return dot(sqrt(max(at(scene,p).rgb,0.)),vec3(.35,.45,.20)); } vec4 pixel(vec2 p){ vec2 e=vec2(4.,0.); float x=l(p+e)-l(p-e), y=l(p+e.yx)-l(p-e.yx); return vec4(x*x,y*y,x*y,1.); }', { scene }, { to: 'oil edge', size: .25 });
  const blur = (d) => `vec4 pixel(vec2 p){ vec4 c=vec4(0.); float w=0.; for(int i=-4;i<=4;i++){ float f=float(i), g=exp(-f*f/7.); c+=at(a,p+${d}*f*4.)*g; w+=g; } return c/w; }`;
  const flow = k.pass(blur('vec2(0,1)'), { a: k.pass(blur('vec2(1,0)'), { a: edge }, { to: 'oil across', size: .25 }) }, { to: 'oil flow', size: .25 });
  const under = k.pass(UNDER, { wide, flow, lean }, { to: 'oil under', size: .5 });
  const over_ = k.pass(OVER, { scene, wide, flow, under, lean, notes: notes ?? k.layer('no letters') }, { to: 'oil over' });
  return k.pass(VARNISH, { over_ }, { to: 'oil' });
}
/** Letters like a film title: a painted face with light on its top edge, and sides that run back to the point `to`. */
export function epic(k, ty, name, { to = [540, 1200], deep = .10, near = '#8a1f1c', far = '#2a0a1e', rim = '#fff6d8', cast = .55 } = {}) {
  return k.pass(`${DOT}vec4 pixel(vec2 p){ vec4 f=at(ty,p), o=vec4(0.); float sh=0.; for(int i=0;i<8;i++) sh+=at(ty,p-vec2(10.,16.)-vec2(cos(float(i)*.785),sin(float(i)*.785))*13.).a; o.a=clamp(sh/8.,0.,1.)*cast_;
  for(int i=36;i>=1;i--){ float q=float(i)/36.*deep, a=at(ty,(p-aim*q)/(1.-q)).a; vec3 c=mix(near_,far_,float(i)/36.); c*=.86+.28*n(vec2(p.x*.05,p.y*.4)); o=mix(o,vec4(c,1.),smoothstep(.3,.7,a)); }
  float hair=n(vec2(p.x*.010,p.y*.11))*.65+n(vec2(p.x*.03,p.y*.26))*.35; vec3 c=f.rgb*(.84+.30*hair); float lit=clamp(f.a-at(ty,p-vec2(3.,4.)).a,0.,1.), low=clamp(f.a-at(ty,p+vec2(3.,4.)).a,0.,1.); c=mix(c,rim_*f.a,lit*.85); c=mix(c,c*.55,low*.7); return o*(1.-f.a)+vec4(c,f.a); }`, { ty, aim: to, deep, near_: near, far_: far, rim_: rim, cast_: cast }, { to: name });
}
