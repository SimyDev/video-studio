/* The airbrush of Waiting for the call. Everything is drawn three times at once: its flat colour, its shade, and the light on it. AIR
   in GLSL sprays the shade and the light over the colour as fine dots. The stripes of the telephone line run through every place. */
export const C = { dark: '#2a120d', brown: '#56260f', rust: '#b53c14', orange: '#f26718', mustard: '#f7ac22', cream: '#fdebc8', peach: '#f9a878', pink: '#e8735a', teal: '#23787a', deep: '#0f4249', night: '#0b2a33', ice: '#c9e6dc' };
export const LINE = [C.brown, C.rust, C.orange, C.mustard, C.cream];
const as = (d) => (typeof d === 'string' ? new Path2D(d) : d);
export const oval = (x, y, w, h = w, q = 0) => { const p = new Path2D(); p.ellipse(x, y, w, h, q, 0, Math.PI * 2); return p; };
export const box = (x, y, w, h, r = 0) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
export const poly = (...xy) => { const p = new Path2D(); for (let i = 0; i < xy.length; i += 2) p[i ? 'lineTo' : 'moveTo'](xy[i], xy[i + 1]); p.closePath(); return p; };

/** A brush on three sheets: F colour, S shade, H light. */
function brush(F, S, H) {
  const all = [F, S, H], spray = (g, d, [x0, y0, x1, y1, ...stops]) => { const q = g.createLinearGradient(x0, y0, x1, y1); stops.forEach((a, i) => q.addColorStop(i / (stops.length - 1), `rgba(0,0,0,${a})`)); g.fillStyle = q; g.fill(d); }, puff = (g, d, [x, y, r, from, to = 0, r0 = 0]) => { const q = g.createRadialGradient(x, y, r0, x, y, r); q.addColorStop(0, `rgba(0,0,0,${from})`); q.addColorStop(1, `rgba(0,0,0,${to})`); g.fillStyle = q; g.fill(d); };
  const p = {
    F, S, H,
    /** moved, scaled and turned */
    at(x, y, z, paint, turn = 0, flip = false) { for (const g of all) { g.save(); g.translate(x, y); if (turn) g.rotate(turn); g.scale(flip ? -z : z, z); } paint(p); for (const g of all) g.restore(); return p; },
    inside(d, paint) { for (const g of all) { g.save(); g.clip(as(d)); } paint(p); for (const g of all) g.restore(); return p; },
    /** A shape. shade and light: [x0, y0, x1, y1, how much at the start, …, at the end]. ball: [x, y, radius, in the middle, at the edge], as shade. glow: the same, as light. */
    fill(d, color, { shade = null, light = null, ball = null, glow = null } = {}) { d = as(d); F.fillStyle = color; F.fill(d); for (const g of [S, H]) { g.save(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; g.fill(d); g.restore(); } if (shade) spray(S, d, shade); if (ball) puff(S, d, ball); if (light) spray(H, d, light); if (glow) puff(H, d, glow); return p; },
    shade(d, ...a) { spray(S, as(d), a); return p; },
    dim(d, ...a) { puff(S, as(d), a); return p; },
    light(d, ...a) { spray(H, as(d), a); return p; },
    shine(d, ...a) { puff(H, as(d), a); return p; },
    line(d, w, color, cap = 'round') { d = as(d); F.lineCap = cap; F.lineJoin = 'round'; F.lineWidth = w; F.strokeStyle = color; F.stroke(d); for (const g of [S, H]) { g.save(); g.globalCompositeOperation = 'destination-out'; g.lineCap = cap; g.lineJoin = 'round'; g.lineWidth = w; g.strokeStyle = '#000'; g.stroke(d); g.restore(); } return p; },
    /** Light along a line, such as the edge that faces the sun. */
    rim(d, w, a = .8) { H.lineCap = H.lineJoin = 'round'; H.lineWidth = w; H.strokeStyle = `rgba(0,0,0,${a})`; H.stroke(as(d)); return p; },
    /** The telephone line as a band of stripes, all in one stroke. */
    band(d, w, list = LINE) { list.forEach((c, i) => p.line(d, w * (1 - i / list.length), c)); return p; },
    lay(s, x = 0, y = 0, z = 1) { F.drawImage(s.f, x, y, s.w * z, s.h * z); for (const [g, c] of [[S, s.s], [H, s.l]]) { g.save(); g.globalCompositeOperation = 'destination-out'; g.drawImage(s.f, x, y, s.w * z, s.h * z); g.restore(); g.drawImage(c, x, y, s.w * z, s.h * z); } return p; },
  };
  return p;
}
/** Three pictures that are painted once, from ox, oy. */
export function sheet(k, w, h, paint, { size = 1.2, ox = 0, oy = 0 } = {}) { const [f, s, l] = [0, 1, 2].map(() => k.canvas(w, h, null, size)), g = [f, s, l].map((c) => c.getContext('2d')); for (const c of g) c.translate(ox, oy); paint(brush(...g)); return { w, h, f, s, l }; }
/** One plane of the frame. print() sprays it, and gives the layer. haze: [colour, how much] over all of it. */
export function plane(k, name) { const g = ['f', 's', 'l'].map((c) => k.layer(`${name}-${c}`)), p = brush(...g); p.print = ({ haze = ['#000000', 0], warm = '#ffe0a0', dark = [.40, .24, .34] } = {}) => k.pass(AIR, { col: g[0], shd: g[1], hil: g[2], warm, dark, fog: haze[0], much: haze[1] }, { to: name }); return p; }

/* The dots of the spray. h() of the kit shows a weave when it covers a large area, and this does not. */
const DOTS = `float dot1(vec2 p){ uvec2 q=uvec2(ivec2(p)+4096); uint m=(q.x*1597334677u)^(q.y*3812015801u); m=(m^(m>>15))*2654435769u; m^=m>>13; m*=3266489917u; m^=m>>16; return float(m>>8)/16777215.; } float dots(vec2 p){ return mix(dot1(floor(p/1.35)+.5),dot1(floor(p/2.3)+91.),.36); }\n`;
const AIR = `${DOTS}vec4 pixel(vec2 p){ vec4 f=at(col,p); vec3 c=f.rgb; float s=at(shd,p).a, l=at(hil,p).a, g=dots(p);
  c=mix(c,c*dark,smoothstep(g-.10,g+.10,s*1.16-.10)*.86); c=mix(c,warm*f.a,smoothstep(g-.10,g+.10,l*1.16-.10)*.80); c=mix(c,fog*f.a,much); return vec4(c,f.a); }`;

const vec = (k, c) => `vec3(${k.rgb(c).map((v) => (v / 255).toFixed(4)).join(',')})`;
/** A sky of bands around the sun, with sprayed edges. stops: [[0, colour], …] from the sun outward. */
export function sky(k, name, stops, { x, y, far, flat = 1, count = 11, disc = 0, color = '#fff0c4', extra = '' }) {
  const ramp = `vec3 ramp(float q){ vec3 c=${vec(k, stops[0][1])}; ${stops.slice(1).map(([a, c], i) => `c=mix(c,${vec(k, c)},smoothstep(${stops[i][0].toFixed(3)},${a.toFixed(3)},q));`).join(' ')} return c; }`;
  return k.pass(`${DOTS}${ramp}
vec4 pixel(vec2 p){ vec2 q=(p-sun)*vec2(1.,flat_); float d=length(q), g=dots(p+300.)-.5, b=(d/far+g*.028)*count, i=floor(b), f=fract(b); vec3 c=mix(ramp(i/count),ramp((i+1.)/count),smoothstep(.25,1.,f+g*.35)*.62);
  if(disc>0.) c=mix(c,disk,smoothstep(disc+1.5,disc-1.5,length(p-sun))); ${extra} return vec4(c,1.); }`, { sun: [x, y], far, flat_: flat, count, disc, disk: color }, { to: name });
}
/** Letters with the stripes of the line behind them. `name` is the layer they are written on. */
export function striped(k, name, { deep = 34, dir = [.60, .80], list = [C.mustard, C.orange, C.rust, C.dark] } = {}) {
  return k.pass(`${DOTS}vec4 pixel(vec2 p){ vec4 f=at(ty,p), o=vec4(0.); for(int i=40;i>=1;i--){ float q=float(i)/40.; float a=smoothstep(.35,.65,at(ty,p-dir*q*deep).a); vec3 c=q<.26?${vec(k, list[0])}:q<.51?${vec(k, list[1])}:q<.76?${vec(k, list[2])}:${vec(k, list[3])}; o=mix(o,vec4(c,1.),a); }
  f.rgb*=1.-.10*step(dots(p),.22); return o*(1.-f.a)+f; }`, { ty: k.layer(name), dir, deep }, { to: `${name} striped` });
}

/** The telephone of the story: a desk phone with a dial, in orange. 0, 0 is under the middle of it, and it is 560 wide and 440 high. */
export function phone(p, { hook = true } = {}) {
  p.fill('M-286 -26C-300 4 -270 14 -230 14L230 14C270 14 300 4 286 -26Z', C.brown);
  p.fill('M-284 -20C-290 -60 -232 -210 -176 -284C-166 -298 -150 -304 -132 -304L132 -304C150 -304 166 -298 176 -284C232 -210 290 -60 284 -20C284 0 264 4 240 4L-240 4C-264 4 -284 0 -284 -20Z', C.orange, { shade: [-120, -300, 250, 40, 0, .12, .78], light: [-280, 0, -90, 0, .42, 0] });
  p.rim('M-276 -30C-278 -70 -222 -206 -168 -276C-158 -290 -146 -296 -130 -296L120 -296', 5, .75); p.shade('M-284 -40L284 -40L284 4L-284 4Z', 0, -40, 0, 6, 0, .75);
  /* the dial */
  p.fill(oval(0, -134, 150, 136), C.rust, { shade: [0, -270, 0, 0, .6, .1] }); p.fill(oval(0, -138, 140, 127), C.cream, { shade: [-100, -240, 110, -30, 0, .1, .6] });
  const spots = Array.from({ length: 10 }, (_, i) => { const a = -1.15 - i * .515; return [Math.cos(a) * 101, -138 + Math.sin(a) * 92]; });
  p.fill(oval(0, -138, 132, 120), '#d9551a', { shade: [-90, -230, 100, -40, 0, .08, .62], light: [-130, -220, 10, -120, .5, 0] });
  for (const [x, y] of spots) { p.fill(oval(x, y, 22, 20), C.cream, { shade: [x - 14, y - 20, x + 10, y + 16, .9, .2, 0] }); p.rim(oval(x, y, 22.5, 20.5), 2.4, .35); }
  p.fill(oval(0, -138, 63, 57), C.brown); p.fill(oval(0, -139, 57, 52), C.cream, { shade: [-30, -190, 40, -90, 0, 0, .4] }); p.line('M112 -62L92 -84', 9, C.cream);
  /* the cradle and the handset */
  for (const m of [-1, 1]) p.fill(`M${m * 92} -296L${m * 84} -342L${m * 112} -346L${m * 126} -330L${m * 140} -346L${m * 164} -340L${m * 156} -296Z`, '#cf4f17', { shade: [m * 92, 0, m * 160, 0, .1, .6] });
  if (!hook) return;
  p.fill('M-300 -322C-326 -392 -262 -444 -180 -432C-120 -424 -60 -420 0 -420C60 -420 120 -424 180 -432C262 -444 326 -392 300 -322C290 -296 214 -292 196 -318C186 -346 160 -362 120 -362L-120 -362C-160 -362 -186 -346 -196 -318C-214 -292 -290 -296 -300 -322Z', C.orange, { shade: [0, -430, 0, -300, 0, .10, .85], light: [0, -440, 0, -396, .7, 0] });
  p.rim('M-292 -346C-298 -396 -246 -428 -180 -420C-120 -412 -60 -409 0 -409C60 -409 120 -412 170 -419', 6, .9); for (const m of [-1, 1]) p.shade(oval(m * 246, -330, 62, 46), 0, -350, 0, -296, 0, .7);
}
/** A balloon with a knot, r wide to each side. */
export function balloon(p, x, y, r, color, string = 0, sway = 0) {
  if (string) p.line(`M${x} ${y + r * 1.22}C${x + sway} ${y + r * 1.22 + string * .35} ${x - sway} ${y + r * 1.22 + string * .7} ${x + sway * .3} ${y + r * 1.22 + string}`, Math.max(1, r * .03), C.cream);
  p.fill(`M${x} ${y + r * 1.18}C${x - r * .62} ${y + r * .94} ${x - r} ${y + r * .40} ${x - r} ${y - r * .10}C${x - r} ${y - r * .72} ${x - r * .56} ${y - r * 1.12} ${x} ${y - r * 1.12}C${x + r * .56} ${y - r * 1.12} ${x + r} ${y - r * .72} ${x + r} ${y - r * .10}C${x + r} ${y + r * .40} ${x + r * .62} ${y + r * .94} ${x} ${y + r * 1.18}Z`, color, { ball: [x - r * .35, y - r * .35, r * 1.75, 0, 1], glow: [x - r * .42, y - r * .55, r * .62, .85, 0] });
  p.fill(poly(x, y + r * 1.12, x - r * .12, y + r * 1.30, x + r * .12, y + r * 1.30), color);
}
/** The call itself: a spark on the line, for a layer that is added to the picture. */
export const SPARK = `vec3 spark(vec2 p, vec2 a, float r){ vec2 q=p-a; float d=length(q), n1=0.; for(int i=0;i<7;i++){ float u=float(i)*.8976+h(vec2(float(i),floor(t*9.)))*.7; vec2 e=vec2(cos(u),sin(u)); float l=dot(q,e), w=abs(dot(q,vec2(-e.y,e.x))+sin(l*.13+u*5.)*r*.05); n1+=smoothstep(r*.05,0.,w)*smoothstep(r*(.65+.5*h(vec2(float(i),2.))),0.,l)*step(0.,l); } return vec3(1.,.93,.70)*(exp(-d*d/(r*r*.03))*1.6+n1*.9)+vec3(1.,.62,.20)*exp(-d/(r*.55))*.7; }`;
