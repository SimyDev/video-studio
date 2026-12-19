/* What every place is drawn with: shapes, light, sprites and the big letters, and the last pass over every frame. v1 painted each frame over in oils
   here, and that's where the file has its name from. Since v2 there is no brush: clean shapes with sharp edges, smooth light and smooth gold. */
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
/** A mark on the ground that runs out thin at both ends: sand, snow, boards. `bow` bends it up. */
export const streak = (g, x, y, w, h, c, bow = 0) => fill(g, `M${x} ${y}Q${x + w * .5} ${y - bow * 2 - h} ${x + w} ${y}Q${x + w * .5} ${y - bow * 2 + h} ${x} ${y}Z`, c);
/** A blade of grass, with a point. */
export const blade = (g, x, y, lean, l, w, c) => fill(g, `M${x - w / 2} ${y}Q${x + lean * .1 - w * .4} ${y - l * .6} ${x + lean} ${y - l}Q${x + lean * .4 + w * .6} ${y - l * .5} ${x + w / 2} ${y}Z`, c);
/** Three thin blades out of one root. */
export const tuft = (g, x, y, lean, l, w, c) => { for (const [o, q] of [[-.42, .66], [.05, 1], [.46, .74]]) blade(g, x + o * w, y, lean + o * l, l * q, w, c); };
/** A facet of rock, with six corners that are never square. */
export const chip = (g, r, x, y, w, h, c) => { const d = []; for (let i = 0; i < 6; i++) { const a = (i + r() * .7) / 6 * Math.PI * 2, q = .55 + r() * .45; d.push(x + Math.cos(a) * w * q, y + Math.sin(a) * h * q); } fill(g, poly(...d), c); };
/** Smoke, steam or dust, soft at its edge. color is 'r,g,b'. */
export const puff = (g, x, y, w, h, color, a = 1) => { g.save(); g.translate(x, y); g.scale(w, h); fill(g, oval(0, 0, 1), round(g, 0, 0, 1, `rgba(${color},${a})`, [.5, `rgba(${color},${a * .8})`], [.8, `rgba(${color},${a * .28})`], [1, `rgba(${color},0)`])); g.restore(); };
/** A leafless tree, or anything that forks. */
export function fork(g, r, x, y, l, a, w, c, n = 6, bend = .5) { const X = x + Math.cos(a) * l, Y = y + Math.sin(a) * l; line(g, `M${x} ${y}Q${(x + X) / 2 + (r() - .5) * l * .3} ${(y + Y) / 2 + (r() - .5) * l * .2} ${X} ${Y}`, w, c); if (n > 0) for (const s of r() < .35 ? [-1, 0, 1] : [-1, 1]) fork(g, r, X, Y, l * (.62 + r() * .22), a + s * bend * (.55 + r() * .7), w * .66, c, n - 1, bend); }

/* ---------- the frame ---------- */
/** One place as one picture, its layers back to front and the letters on top. */
export function flat(k, to, layers, { words, notes }) {
  const none = k.layer('no letters'), names = Object.fromEntries(layers.map((l, i) => [`l${i}`, l]));
  return k.pass(`vec4 pixel(vec2 p){ vec3 c=vec3(0.); ${Object.keys(names).map((l) => `c=over(c,at(${l},p));`).join('')} c=over(over(c,at(words,p)),at(notes,p)); return vec4(c,1.); }`, { ...names, words: words ?? none, notes: notes ?? none }, { to });
}
/** The last pass over the picture, also while the camera moves: a little more contrast between what is next to each other, so every edge is crisp. */
export function clean(k, scene) {
  const wide = k.pass('vec4 pixel(vec2 p){ vec3 c=vec3(0.); float w=0.; for(int y=-3;y<=3;y++) for(int x=-3;x<=3;x++){ float g=exp(-float(x*x+y*y)/5.); c+=at(scene,p+vec2(x,y)*5.).rgb*g; w+=g; } return vec4(c/w,1.); }', { scene }, { to: 'clean wide', size: .25 });
  return k.pass('vec4 pixel(vec2 p){ vec3 c=at(scene,p).rgb; c+=clamp(c-at(wide,p).rgb,-.22,.22)*.20; return vec4(max(c,0.),1.); }', { scene, wide }, { to: 'clean' });
}
/** Letters like a film title: smooth gold with a thin bevel of light, and sides that run back to the point `to`. */
export function epic(k, ty, name, { to = [540, 1200], deep = .10, near = '#8a1f1c', far = '#2a0a1e', rim = '#fff6d8', cast = .55 } = {}) {
  const under = k.pass('vec4 pixel(vec2 p){ float a=0., w=0.; for(int y=-3;y<=3;y++) for(int x=-3;x<=3;x++){ float g=exp(-float(x*x+y*y)/5.); a+=at(ty,p-vec2(9.,15.)+vec2(x,y)*5.5).a*g; w+=g; } return vec4(0.,0.,0.,a/w); }', { ty }, { to: `${name} shadow`, size: .25 });
  return k.pass(`vec4 pixel(vec2 p){ vec4 f=at(ty,p), o=vec4(0.,0.,0.,at(under,p).a*cast_);
  for(int i=36;i>=1;i--){ float q=float(i)/36.*deep, a=at(ty,(p-aim*q)/(1.-q)).a; vec3 c=mix(near_,far_,float(i)/36.); o=mix(o,vec4(c,1.),smoothstep(.1,.9,a)); }
  vec3 c=f.rgb; float lit=clamp(f.a-at(ty,p-vec2(2.,3.)).a,0.,1.), low=clamp(f.a-at(ty,p+vec2(2.,3.)).a,0.,1.); c=mix(c,rim_*f.a,lit*.9); c=mix(c,c*.62,low*.7); return o*(1.-f.a)+vec4(c,f.a); }`, { ty, under, aim: to, deep, near_: near, far_: far, rim_: rim, cast_: cast }, { to: name });
}
