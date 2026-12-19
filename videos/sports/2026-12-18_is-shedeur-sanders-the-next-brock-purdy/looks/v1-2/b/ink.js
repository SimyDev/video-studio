/* Pen and ink. Everything is a flat colour with one line around it, and shade is drawn as lines too. The last pass makes the lines shake a
   little, like a hand does, and lets the colour soak into the paper. */
export const INK = '#241a3c';
export const C = { paper: '#fbf0d8', cream: '#fff6e0', sand: '#f0d9b0', orange: '#ff7426', coral: '#ef4a4a', red: '#d8323f', mustard: '#ffc233', teal: '#1fa7a4', aqua: '#7fd6d2', sky: '#a8e2e0', lilac: '#b9a4e2', violet: '#6b4fa3', plum: '#3a2a63', brown: '#8a4a26', dark: '#57301c', leaf: '#5fb04a', lime: '#b9dc56', pine: '#1f6e5a', skin: '#9a5f3c', ice: '#dff2f6', white: '#ffffff' };
const as = (d) => (typeof d === 'string' ? new Path2D(d) : d);
export const oval = (x, y, w, h = w, q = 0) => { const p = new Path2D(); p.ellipse(x, y, w, h, q, 0, Math.PI * 2); return p; };
export const box = (x, y, w, h, r = 0) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
export const poly = (...xy) => { const p = new Path2D(); for (let i = 0; i < xy.length; i += 2) p[i ? 'lineTo' : 'moveTo'](xy[i], xy[i + 1]); p.closePath(); return p; };
export const way = (pts) => { const p = new Path2D(); pts.forEach(([x, y], i) => p[i ? 'lineTo' : 'moveTo'](x, y)); return p; };
export const grad = (g, x0, y0, x1, y1, ...stops) => { const q = g.createLinearGradient(x0, y0, x1, y1); stops.forEach((c, i) => (Array.isArray(c) ? q.addColorStop(c[0], c[1]) : q.addColorStop(i / (stops.length - 1), c))); return q; };
export const fill = (g, d, c) => { g.fillStyle = c; g.fill(as(d)); };
export const line = (g, d, w = 3, c = INK, cap = 'round') => { g.lineCap = cap; g.lineJoin = 'round'; g.lineWidth = w; g.strokeStyle = c; g.stroke(as(d)); };
export const inside = (g, d, paint) => { g.save(); g.clip(as(d)); paint(); g.restore(); };
/** Lines of shade inside a shape. at: [x, y, w, h] that they cover, a: which way they run, fade: [x0, y0, x1, y1], where they thin out to nothing. */
export function hatch(g, d, [x, y, w, h], { a = -.8, gap = 10, w: wide = 2, c = INK, fade = null, r = null } = {}) {
  inside(g, d, () => { g.strokeStyle = fade ? grad(g, ...fade, c, `${c}00`) : c; g.lineWidth = wide; g.lineCap = 'round'; const cx = x + w / 2, cy = y + h / 2, L = Math.hypot(w, h) / 2, q = Math.cos(a), s = Math.sin(a); g.beginPath(); for (let i = -L; i <= L; i += gap) { const j = r ? (r() - .5) * gap * .5 : 0, e = r ? L * (.8 + r() * .2) : L; g.moveTo(cx - s * (i + j) - q * e, cy + q * (i + j) - s * e); g.lineTo(cx - s * (i + j) + q * e, cy + q * (i + j) + s * e); } g.stroke(); });
}
/** A flat shape with its line. dark: [a shape, a colour] for the side in shadow. lines: [box, options] for hatch(). */
export function shape(g, d, c, { w = 4, ink = INK, dark = null, lines = null } = {}) { const p = as(d); if (c) fill(g, p, c); if (dark) inside(g, p, () => fill(g, dark[0], dark[1])); if (lines) hatch(g, p, ...lines); if (w) line(g, p, w, ink); return p; }
/** Parts that belong together: one line around all of them. */
export function group(g, parts, w = 3, ink = INK) { for (const [d] of parts) line(g, d, w * 2, ink); for (const [d, c] of parts) fill(g, d, c); }
/** A limb that gets thinner. */
export function limb(x0, y0, x1, y1, w0, w1) { const a = Math.atan2(y1 - y0, x1 - x0), s = Math.sin(a), q = Math.cos(a), p = new Path2D(); p.moveTo(x0 - s * w0, y0 + q * w0); p.lineTo(x1 - s * w1, y1 + q * w1); p.arc(x1, y1, w1, a + Math.PI / 2, a - Math.PI / 2, true); p.lineTo(x0 + s * w0, y0 - q * w0); p.arc(x0, y0, w0, a - Math.PI / 2, a + Math.PI / 2, true); p.closePath(); return p; }
export const sprite = (k, w, h, paint, { size = 2, ox = w / 2, oy = h } = {}) => { const c = k.canvas(w, h, (g) => { g.translate(ox, oy); paint(g); }, size); c.ox = ox; c.oy = oy; return c; };
export const put = (g, c, x, y, z = 1, flip = false, turn = 0) => { g.save(); g.translate(x, y); if (turn) g.rotate(turn); g.scale(flip ? -z : z, z); g.drawImage(c, -(c.ox ?? 0), -(c.oy ?? 0), c.w, c.h); g.restore(); };
/** A flash, or a hit: a star with sharp points. */
export function burst(g, r, x, y, R, c = C.white, w = 4, n = 11) { const p = []; for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2 + .2, l = i % 2 ? R * .42 : R * (.78 + r() * .4); p.push(x + Math.cos(a) * l, y + Math.sin(a) * l); } shape(g, poly(...p), c, { w }); }
/** He was zapped here from another channel: bits of the picture that are still on their way. */
export function zap(g, r, x, y, w, h, n = 26, t = 0) { const K = [C.orange, C.teal, C.mustard, C.coral, C.white, C.lilac]; for (let i = 0; i < n; i++) { const q = r(), s = 7 + (1 - q) * 20 * (.5 + r() * .5), X = x - q * w + (r() - .5) * 20, Y = y - r() * h + Math.sin(t * 3 + i) * 3; shape(g, box(X - s / 2, Y - s / 2, s * (1 + r() * 1.6), s), K[i % 6], { w: 2.6 }); } }

const WET = `vec4 pixel(vec2 p){ vec2 j=vec2(n(p*.021+floor(t*8.)*3.7)-.5,n(p*.021+41.+floor(t*8.)*3.7)-.5)*2.6+vec2(n(p*.11+7.)-.5,n(p*.11+19.)-.5)*1.3; vec3 c=base; LAYERS
  float wash=fb(p*.0042), tooth=n(p*.55)*.6+n(p*1.3+9.)*.4, dark=dot(c,vec3(.3,.5,.2)); c=mix(c,c*c*.35+c*.65,(wash-.42)*.55+.10); c*=1.+(tooth-.5)*.060*smoothstep(.15,.6,dark); c=mix(c,vec3(1.,.955,.86),.045*smoothstep(.2,.7,dark)); return vec4(c,1.); }`;
/** The layers, back to front, as one page. */
export function page(k, layers, base = C.paper) { const names = Object.fromEntries(layers.map((l, i) => [`l${i}`, typeof l === 'string' ? k.layer(l) : l])); return k.pass(WET.replace('LAYERS', Object.keys(names).map((l) => `c=over(c,at(${l},p+j));`).join(' ')), { ...names, base }, { to: 'ink page' }); }

/** Letters cut as blocks: the face as it was written on layer `name`, sides that run off along `run` with lines on them, and ink around it all. */
export function block(k, name, { run = [26, -20], side = C.plum, stripe = C.violet, w = 5, gap = 13, ink = INK } = {}) {
  const solid = k.pass('vec4 pixel(vec2 p){ float a=0.; for(int i=0;i<=30;i++) a=max(a,at(ty,p-run*float(i)/30.).a); return vec4(a,at(ty,p).a,0.,1.); }', { ty: k.layer(name), run }, { to: `${name} solid` });
  return k.pass(`vec4 pixel(vec2 p){ vec4 f=at(ty,p); vec2 m=at(solid,p).rg; float a=0., b=0.; for(int i=0;i<16;i++){ float q=float(i)*.3927; vec2 e=vec2(cos(q),sin(q)); a=max(a,at(solid,p+e*wide*1.25).r); b=max(b,at(solid,p+e*wide*.8).g); }
    vec2 d=normalize(run); float u=dot(p,vec2(-d.y,d.x))/gap, s=abs(fract(u)-.5)*2.; vec3 c=mix(side,stripe,smoothstep(.55,.75,s+(n(p*.05)-.5)*.5)); c=mix(ink,c,smoothstep(.4,.6,m.r)); c=mix(c,ink,smoothstep(.4,.6,b)); float all=smoothstep(.35,.65,a); return vec4(c*all*(1.-f.a)+f.rgb,max(all,f.a)); }`, { ty: k.layer(name), solid, run, side, stripe, wide: w, gap, ink }, { to: `${name} block` });
}
