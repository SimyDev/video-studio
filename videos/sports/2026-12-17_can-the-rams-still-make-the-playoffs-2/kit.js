/* What a film is drawn with. world.js has the film:

     export async function setup(k) { … return s }       once: paint what stays the same (land, texture, figures) on k.canvas()
     export function draw(k, t, s) { … k.finish([…]) }   every frame: the whole picture at t seconds, and nothing else

   Frames are drawn out of order, on several pages at once. So draw() may only use t and what setup() made: a frame that
   depends on the one before it comes out different every time, and check.py stops it.

   Everything is in units of 1080 x 1920 from the top left. README.md has every call with an example; in short:
     k.cue.name  k.start(shot)  k.end(shot)  k.in(shot)     times, from film.py. Never type one
     k.stat(id)  k.say('{} of {}', a, b)  k.rank(n)  k.tick(v)   numbers, from data/stats.json. Never type one either
     k.layer(name)      a full-frame sheet to draw on, empty at the start of every frame
     k.text(g, words, x, y, {…})  k.wrap(…)     the only way to write. It's how check.py knows what is on screen
     k.pass(glsl, {…})  k.finish([layers], {…})     the graphics side: sky, water, light, print, grain, glow
   paint.js has the easing, the seeded random numbers and the painting tools, which are on k too. */
import * as paint from './paint.js';

export const W = 1080, H = 1920;

/** A text with numbers in it that knows which stats they are. `final` is false while one is still counting. */
class Say {
  constructor(text, stats = [], final = true, kind = 'stat') { Object.assign(this, { text, stats, final, kind }); Object.freeze(this); }
  upper() { return new Say(this.text.toUpperCase(), this.stats, this.final, this.kind); }
  toString() { return this.text; }
}
const decimals = (v) => (String(Number(v.toPrecision(10))).split('.')[1] ?? '').length;
class Stat {
  constructor(id, entry, value = entry.value, x = null) { Object.assign(this, { id, entry, value, x, source: entry.source, as_of: entry.as_of }); }
  get label() { return new Say(this.entry.label, [this.id]); }
  get when() { return new Say(String(this.x), [this.id]); }
  format(v) { if (typeof v === 'string') return v; const n = decimals(this.value), s = this.entry.plain ? v.toFixed(n) : v.toLocaleString('en-US', { minimumFractionDigits: n, maximumFractionDigits: n }); return (this.entry.prefix ?? '') + s + (this.entry.suffix ?? ''); }
  /** The number as text. q below 1 is on its way there. */
  show(q = 1) { return q >= 1 || typeof this.value === 'string' || this.entry.plain ? new Say(this.format(this.value), [this.id]) : this.at(this.value * Math.max(0, q)); }
  /** On its way from another number, such as the one before it in a series. */
  at(v) { const s = this.format(v); return new Say(s, [this.id], s === this.format(this.value)); }
}

const COMMON = `#version 300 es
precision highp float; precision highp sampler2D; in vec2 v; out vec4 o; uniform float t; uniform vec2 res;
#define PI 3.14159265
float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }                     /* random, 0 to 1 */
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }   /* soft noise */
float fb(vec2 p){ return n(p)*.55+n(p*2.03)*.28+n(p*4.1)*.17; }                                                  /* clouds */
vec4 at(sampler2D s, vec2 p){ return texture(s,p/vec2(1080.,1920.)); }                                           /* a layer at p */
vec3 over(vec3 under, vec4 top){ return under*(1.-top.a)+top.rgb; }                                              /* a layer on top of a colour */
vec3 inks(vec3 c, vec2 p, float steps, float k){ float g=h(floor(p)+floor(t*12.)*.37), s=h(floor(p*.62)+7.3); return mix(c,floor(c*steps+mix(g,s,.72))/steps,k); }   /* a few inks, dithered */
`;
const VERTEX = `#version 300 es
in vec2 a; out vec2 v; uniform float flip; void main(){ v=a*.5+.5; gl_Position=vec4(a.x,a.y*flip,0,1); }`;
const FINISH = `vec4 pixel(vec2 p){ vec3 c=base; LAYERS
  c+=texture(bloom,v).rgb*glow; c=inks(c,p,15.,print);
  c*=1.-.07*paper+.14*paper*fb(p*.011); c+=(h(floor(p)+floor(t*12.)*.37)-.5)*grain;
  vec2 e=(v-.5)*vec2(1.,.9); c*=1.-vignette*smoothstep(.34,.78,length(e)); return vec4(c,1.); }`;

export class Kit {
  #d; #over; #view; #gl; #layers = new Map(); #programs = new Map(); #targets = new Map(); #still = new WeakMap(); #stats = new Map();
  #drawn = []; #quick = false; #mute = false; #shown = false; #sources = []; #world; #s;

  constructor(data, scale, view, over) {
    Object.assign(this, paint); this.#d = data; this.W = W; this.H = H; this.scale = scale; this.SAFE = data.safe;
    this.color = data.colors; this.cue = this.#strict(data.cues, 'cue', 'CUES in film.py'); this.duration = data.duration; this.shots = data.shots;
    this.#view = view; this.#over = this.#sheet(over, W, H, scale); this.#over.isLayer = true;
    view.width = Math.round(W * scale); view.height = Math.round(H * scale);
    const gl = this.#gl = view.getContext('webgl2', { preserveDrawingBuffer: true, antialias: false, alpha: false });
    if (!gl) throw new Error('this browser has no WebGL 2');
    gl.getExtension('EXT_color_buffer_float'); gl.getExtension('EXT_color_buffer_half_float');
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  }
  #strict(values, what, where) { return new Proxy(values, { get: (o, key) => { if (typeof key === 'string' && !(key in o)) throw new Error(`there is no ${what} called ${key}. Add it to ${where}. There are: ${Object.keys(o).join(', ')}`); return o[key]; } }); }

  /* ---------- time ---------- */
  #shot(name) { const s = this.shots.find((s) => s.name === name); if (!s) throw new Error(`there is no shot called ${name}. There are: ${this.shots.map((s) => s.name).join(', ')}`); return s; }
  start(name) { return this.#shot(name).start; }
  end(name) { return this.#shot(name).end; }
  /** Whether t is in this shot, or in any of them. */
  in(t, ...names) { return names.some((name) => { const s = this.#shot(name); return t >= s.start - 1e-6 && t < s.end - 1e-6; }); }
  /** The shot at t: {name, start, end, i}, with how far along it is as `q`. */
  at(t) { let i = this.shots.findLastIndex((s) => s.start <= t + 1e-6); if (i < 0) i = 0; const s = this.shots[i]; return { ...s, i, q: paint.sat((t - s.start) / (s.end - s.start)) }; }

  /* ---------- numbers ---------- */
  stat(id) {
    if (this.#stats.has(id)) return this.#stats.get(id);
    const e = this.#d.stats[id];
    if (!e) throw new Error(`${id} is not in data/stats.json. Never fill in a number yourself. There are: ${Object.keys(this.#d.stats).join(', ')}`);
    const made = Array.isArray(e.value) ? e.value.map((v, i) => new Stat(`${id}[${e.x[i]}]`, e, v, e.x[i])) : new Stat(id, e);
    this.#stats.set(id, made); return made;
  }
  say(text, ...parts) {
    let i = 0; const shown = parts.map((p) => (p instanceof Stat ? p.show() : p));
    for (const p of shown) if (!(p instanceof Say) && typeof p !== 'string') throw new Error(`${p} is a bare number. Use a stat from data/stats.json`);
    return new Say(text.replace(/\{\}/g, () => String(shown[i++])), shown.flatMap((p) => p.stats ?? []), shown.every((p) => p.final ?? true));
  }
  /** A place in a list, which is counted and not a stat. */
  rank(n) { return new Say(String(n), [], true, 'rank'); }
  /** A round number on an axis. */
  tick(v) { return new Say(v.toLocaleString('en-US', { maximumFractionDigits: 6 }), [], true, 'axis'); }

  /* ---------- sheets to draw on ---------- */
  #sheet(c, w, h, k) {
    c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k)); const g = c.getContext('2d'), P = CanvasRenderingContext2D.prototype;
    // Units stay 1080 wide at every size, also after setTransform and in getTransform.
    g.setTransform = (...a) => { const m = a.length > 1 ? new DOMMatrix(a) : new DOMMatrix(a[0]); P.setTransform.call(g, new DOMMatrix([k, 0, 0, k, 0, 0]).multiply(m)); };
    g.resetTransform = () => P.setTransform.call(g, k, 0, 0, k, 0, 0);
    g.getTransform = () => new DOMMatrix([1 / k, 0, 0, 1 / k, 0, 0]).multiply(P.getTransform.call(g));
    g.resetTransform(); return g;
  }
  /** A full-frame sheet, empty at the start of every frame. The same name gives the same sheet. */
  layer(name) {
    let l = this.#layers.get(name);
    if (!l) { const c = document.createElement('canvas'); l = { g: this.#sheet(c, W, H, this.scale), used: false }; l.g.isLayer = true; this.#layers.set(name, l); }
    if (!l.used) { l.used = true; const g = l.g; g.reset(); g.resetTransform(); }
    return l.g;
  }
  /** A picture of its own, painted once in setup() by paint(g, w, h), and drawn with g.drawImage(c, x, y, c.w, c.h). `size` makes it finer, for what the camera gets close to. */
  canvas(w, h, painter, size = 1) {
    const c = document.createElement('canvas'), g = this.#sheet(c, w, h, size); c.w = w; c.h = h; c.still = true;
    painter?.(g, w, h); return c;
  }
  /** g.filter = k.blur(6): in the film's units, so a draft looks like the final. */
  blur(px) { return px * this.scale < .15 ? 'none' : `blur(${px * this.scale}px)`; }

  /* ---------- words ---------- */
  #font(g, font, size, track = 0) { if (!(font in this.#d.fonts)) throw new Error(`there is no font called ${font}. Add it to FONTS in look.py. There are: ${Object.keys(this.#d.fonts).join(', ')}`); g.font = `${size}px ${font}`; g.letterSpacing = `${track * size}px`; }
  /** How wide and high words are: {width, up, down}. */
  measure(words, { font = 'label', size = 40, track = 0 } = {}) { const g = this.#over; g.save(); g.textAlign = 'left'; this.#font(g, font, 200, track); const m = g.measureText(String(words)), k = size / 200; g.restore(); return { width: m.width * k, up: m.actualBoundingBoxAscent * k, down: m.actualBoundingBoxDescent * k }; }
  /** The size at which words are exactly this wide. */
  fill(words, width, font = 'number', track = 0) { return 100 * width / this.measure(words, { font, size: 100, track }).width; }
  /** Writes words with their baseline at y. Options: font (a role from look.py), size, color (also a gradient), align, fit (the
   *  widest it may be), opacity, track (letter spacing, in letters), edge and edgeWidth (an outline), turn (degrees). Returns the width. */
  text(g, words, x, y, { font = 'label', size = 40, color = this.color.ink, align = 'left', fit = 0, opacity = 1, track = 0, edge = null, edgeWidth = 6, turn = 0 } = {}) {
    if (!g.isLayer) throw new Error(`"${words}" is written on a k.canvas(). Write on a k.layer(), every frame, so it can be checked`);
    if (!(words instanceof Say) && typeof words !== 'string') throw new Error(`${words} is a bare number. Use k.stat('…').show()`);
    const s = String(words); if (!s.trim()) return 0;
    if (fit) { const wide = this.measure(s, { font, size, track }).width; if (wide > fit) size *= fit / wide; }
    g.save(); this.#font(g, font, size, track); g.textAlign = align; g.textBaseline = 'alphabetic'; g.globalAlpha *= paint.sat(opacity); g.translate(x, y); if (turn) g.rotate(turn * Math.PI / 180);
    const m = g.measureText(s), seen = g.globalAlpha;
    if (!this.#mute && seen > .02) {
      if (edge) { g.lineJoin = 'round'; g.lineWidth = edgeWidth * 2; g.strokeStyle = edge; g.strokeText(s, 0, 0); }
      g.fillStyle = color; g.fillText(s, 0, 0);
      const at = g.getTransform(), p = [[-m.actualBoundingBoxLeft, -m.actualBoundingBoxAscent], [m.actualBoundingBoxRight, -m.actualBoundingBoxAscent], [m.actualBoundingBoxRight, m.actualBoundingBoxDescent], [-m.actualBoundingBoxLeft, m.actualBoundingBoxDescent]].map(([a, b]) => [at.a * a + at.c * b + at.e, at.b * a + at.d * b + at.f]);
      const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]), box = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)].map((v) => Math.round(v * 10) / 10);
      if (box[2] > 0 && box[0] < W && box[3] > 0 && box[1] < H) this.#drawn.push({ text: s, kind: words.kind ?? 'plain', stats: words.stats ?? [], final: words.final ?? true, box, size: size * Math.hypot(at.a, at.b), font, seen: Math.round(seen * 100) / 100 });
    }
    g.restore(); return m.width;
  }
  /** Words on as many lines as they need, down from y. Returns the last baseline. Also takes width, lines and leading. */
  wrap(g, words, x, y, { width = 900, lines = 3, leading = 1.1, size = 40, ...o } = {}) {
    const parts = String(words).split(' '), wide = (s) => this.measure(s, { font: o.font, size, track: o.track }).width; let rows;
    for (;; size *= .94) { rows = [[]]; for (const w of parts) { if (rows.at(-1).length && wide([...rows.at(-1), w].join(' ')) > width) rows.push([]); rows.at(-1).push(w); } if (size < 14 || (rows.length <= lines && rows.every((r) => wide(r.join(' ')) <= width))) break; }
    rows.forEach((r, i) => this.text(g, words instanceof Say ? new Say(r.join(' '), words.stats, words.final, words.kind) : r.join(' '), x, y + i * size * leading, { ...o, size }));
    return y + (rows.length - 1) * size * leading;
  }

  /* ---------- the graphics side ---------- */
  #texture(image, i) {
    const gl = this.#gl; gl.activeTexture(gl.TEXTURE0 + i);
    if (image.target) return gl.bindTexture(gl.TEXTURE_2D, image.target);
    const still = image.still, c = image.canvas ?? image; let tex = this.#still.get(c);
    if (tex && still) return gl.bindTexture(gl.TEXTURE_2D, tex);
    if (!tex) { tex = gl.createTexture(); this.#still.set(c, tex); gl.bindTexture(gl.TEXTURE_2D, tex); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); }
    gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !(c instanceof Float32Array));
    if (c instanceof Float32Array) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, c.length / 4, 1, 0, gl.RGBA, gl.FLOAT, c); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
  }
  #type(v, name) {
    if (typeof v === 'number') return 'float'; if (typeof v === 'boolean') return 'bool'; if (typeof v === 'string') return 'vec3';
    if (Array.isArray(v)) return v.length <= 4 ? `vec${v.length}` : `float[${v.length}]`;
    if (v?.target || v?.canvas || v instanceof HTMLCanvasElement || v instanceof Float32Array) return 'sampler2D';
    throw new Error(`pass(): ${name} is ${v}. It takes numbers, colours like '#0a2036', lists, layers, canvases and Float32Arrays of RGBA`);
  }
  /** Fills the frame with a picture from GLSL: `vec4 pixel(vec2 p)`, p in the film's units. `values` are its uniforms, declared for
   *  you: numbers, '#rrggbb' as vec3, lists, layers and canvases as sampler2D. {to: 'name', size: .5} draws on a sheet of its own, at
   *  half the size, and returns it for the next pass. Blurry things such as sky and glow cost a quarter that way. */
  pass(code, values = {}, { to = null, size = 1 } = {}) {
    const gl = this.#gl, out = to ? (this.#targets.get(to) ?? this.#target(to, size)) : null;
    if (!to) this.#shown = true;
    if (this.#quick) return out;
    const names = Object.entries(values).map(([name, v]) => [name, this.#type(v, name), v]), key = names.map(([a, b]) => `uniform ${b.startsWith('float[') ? `float ${a}${b.slice(5)}` : `${b} ${a}`};`).join('') + '\n' + code;
    let p = this.#programs.get(key);
    if (!p) {
      p = { id: gl.createProgram(), at: {} }; const source = COMMON + key + '\nvoid main(){ o=pixel(v*vec2(1080.,1920.)); }';
      for (const [kind, text] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, source]]) {
        const s = gl.createShader(kind); gl.shaderSource(s, text); gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { const said = gl.getShaderInfoLog(s), line = Number(/:(\d+):/.exec(said)?.[1]); throw new Error(`the GLSL does not compile: ${said}${line ? `in: ${text.split('\n')[line - 1]?.trim().slice(0, 200)}` : ''}`); }
        gl.attachShader(p.id, s);
      }
      gl.bindAttribLocation(p.id, 0, 'a'); gl.linkProgram(p.id); if (!gl.getProgramParameter(p.id, gl.LINK_STATUS)) throw new Error(`the GLSL does not link: ${gl.getProgramInfoLog(p.id)}`);
      this.#programs.set(key, p);
    }
    const at = (name) => (p.at[name] ??= { u: gl.getUniformLocation(p.id, name) }).u;
    gl.useProgram(p.id); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); let unit = 0;
    for (const [name, type, v] of names) {
      const u = at(name);
      if (type === 'sampler2D') { if (v.target && v === out) throw new Error(`pass(): ${name} cannot be read while it is drawn on`); this.#texture(v, unit); gl.uniform1i(u, unit++); }
      else if (type === 'float') gl.uniform1f(u, v); else if (type === 'bool') gl.uniform1i(u, v ? 1 : 0); else if (typeof v === 'string') gl.uniform3fv(u, paint.rgb(v).map((x) => x / 255)); else if (v.length > 4) gl.uniform1fv(u, v); else gl[`uniform${v.length}fv`](u, v);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, out?.frame ?? null); const w = out?.w ?? this.#view.width, hh = out?.h ?? this.#view.height; gl.viewport(0, 0, w, hh);
    gl.uniform1f(at('t'), this.t); gl.uniform2f(at('res'), w, hh); gl.uniform1f(at('flip'), out ? 1 : -1);
    gl.drawArrays(gl.TRIANGLES, 0, 3); return out;
  }
  #target(name, size) {
    const gl = this.#gl, w = Math.max(2, Math.round(W * this.scale * size)), hh = Math.max(2, Math.round(H * this.scale * size)), target = gl.createTexture(), frame = gl.createFramebuffer();
    gl.activeTexture(gl.TEXTURE0 + 15); gl.bindTexture(gl.TEXTURE_2D, target); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, hh, 0, gl.RGBA, gl.HALF_FLOAT, null);
    for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, target, 0);
    const made = { target, frame, w, h: hh }; this.#targets.set(name, made); return made;
  }
  /** Puts layers on top of each other, the first at the back, and prints them. A layer can also be the result of pass(…, {to}).
   *  All from 0 to 1: print (a few inks, with dots between them), paper, grain, vignette, glow (light around what is bright). */
  finish(layers, { base = this.color.background, print = 0, paper = 0, grain = .022, vignette = .25, glow = 0, from = .62 } = {}) {
    const names = Object.fromEntries(layers.map((l, i) => [`l${i}`, typeof l === 'string' ? this.layer(l) : l])), stack = Object.keys(names).map((l) => `c=over(c,texture(${l},v));`).join('');
    let bloom = this.#layers.get(' none')?.g;
    if (glow > 0) {
      const a = this.pass(`vec4 pixel(vec2 p){ vec3 c=vec3(0.); ${stack} float m=max(c.r,max(c.g,c.b)); return vec4(c*smoothstep(from,from+.3,m),1.); }`, { ...names, from }, { to: ' bright', size: .25 });
      const blur = (d) => `vec4 pixel(vec2 p){ vec3 c=vec3(0.); float w=0.; for(int i=-8;i<=8;i++){ float f=float(i), g=exp(-f*f/26.); c+=at(a,p+${d}*f*7.).rgb*g; w+=g; } return vec4(c/w,1.); }`;
      bloom = this.pass(blur('vec2(0,1)'), { a: this.pass(blur('vec2(1,0)'), { a }, { to: ' across', size: .25 }) }, { to: ' down', size: .25 });
    } else if (!bloom) { bloom = this.layer(' none'); bloom.canvas.still = true; }
    this.pass(FINISH.replace('LAYERS', stack), { ...names, base, bloom: bloom.canvas ?? bloom, print, paper, grain, vignette, glow });
  }

  /* ---------- what the kit draws itself: captions, sources and the sponsor ---------- */
  #captions(t) {
    const row = this.#d.rows.find(([a, b]) => a <= t && t < b); if (!row) return;
    const g = this.#over, words = row[2], text = words.map((w) => w[0]).join(' '), now = Math.max(0, words.findLastIndex((w) => w[1] <= t + .02)), c = this.#d.caption; let size = 62;
    while (size > 30 && this.measure(text, { font: 'caption', size }).width > 860) size -= 2;
    g.save(); this.#font(g, 'caption', size); g.textAlign = 'left'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 14; g.strokeStyle = c.edge;
    const x0 = 510 - g.measureText(text).width / 2; let before = ''; const spots = words.map((w) => { const x = x0 + g.measureText(before).width; before += w[0] + ' '; return x; });
    words.forEach((w, i) => g.strokeText(w[0], spots[i], 1490)); words.forEach((w, i) => { g.fillStyle = i === now ? c.lit : c.ink; g.fillText(w[0], spots[i], 1490); }); g.restore();
  }
  #source(i) {
    if (!this.#sources[i]) {                      // every stat that this shot shows at any moment
      const s = this.shots[i], seen = new Map(), keep = this.#drawn; this.#sources[i] = [];
      for (let k = 0; k < 9; k++) for (const d of this.#words(s.start + (s.end - 1 / 30 - s.start) * k / 8)) if (d.kind === 'stat') for (const id of d.stats) seen.set(id, this.#d.stats[id.split('[')[0]]);
      this.#sources[i] = [...seen]; this.#drawn = keep;
    }
    const list = this.#sources[i]; if (!list.length) return;
    const dates = new Map(), day = (d) => new Date(`${d}T12:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); for (const [, e] of list) dates.set(e.source, [dates.get(e.source) ?? e.as_of, e.as_of].sort()[0]);
    const rows = dates.size < 3 ? [...dates].map(([s, d]) => `Source: ${s} · as of ${day(d)}`) : [`Sources: ${[...dates.keys()].join(', ')} · as of ${day([...dates.values()].sort()[0])}`];
    rows.forEach((s, j) => this.text(this.#over, new Say(s, list.map(([id]) => id), true, 'source'), 60, 1412 + (j - (rows.length === 2 ? 1 : 0)) * 32, { font: 'plain', size: 26, color: this.#d.caption.ink, edge: this.#d.caption.edge, edgeWidth: 4, fit: 900, opacity: .92 }));
  }
  #card(shot, t) {
    const g = this.#over, c = this.color, s = this.#d.sponsor, set = (text) => new Say(text, [], true, 'settings'), q = paint.out(t, shot.start, .5);
    const box = (x, y, w, h, r, fill) => { g.fillStyle = fill; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
    if (shot.name === 'end_card') { let y = 760; for (const line of this.#d.end_card.lines) y = this.wrap(g, set(line).upper(), 60, y, { font: 'number', size: 150, width: 900, lines: 2, leading: .95 }) + 160; return box(60, 560, 900 * q, 14, 0, c.accent); }
    box(60, 420, 900, 760, 28, c.panel); g.save(); g.beginPath(); g.roundRect(60, 420, 900, 760, 28); g.clip(); box(60, 420, 900 * paint.ease(t, shot.start, shot.end), 12, 0, c.accent); g.restore();
    this.text(g, shot.name === 'sponsor_card' ? 'Thanks to our sponsor' : s.line ? set(s.line) : 'Sponsored by', 510, 560, { size: 40, color: c.muted, align: 'center', fit: 780 });
    this.wrap(g, set(s.name).upper(), 510, 790 + 40 * (1 - q), { font: 'number', size: 150, width: 780, lines: 2, leading: .95, align: 'center' }); box(120, 1040, 780, 2, 0, c.line);
    this.wrap(g, set(s.disclosure), 510, 1096, { size: 34, width: 780, lines: 2, leading: 1.3, align: 'center' });
  }

  /* ---------- one frame ---------- */
  #scene(t) {
    this.t = t; this.#drawn = []; this.#shown = false; for (const l of this.#layers.values()) l.used = false;
    const { clearRect } = this.#over; clearRect.call(this.#over, 0, 0, W, H);
    const shot = this.at(t), ours = ['sponsor', 'sponsor_card', 'end_card'].includes(shot.name);
    this.#mute = ours; this.#world.draw(this, t, this.#s); this.#mute = false;
    if (!this.#shown) throw new Error(`nothing was shown at ${t.toFixed(2)}s. End draw() with k.finish([…]), or with a k.pass(…) that has no {to}`);
    return [shot, ours];
  }
  #words(t) { const quick = this.#quick; this.#quick = true; try { this.#scene(t); return this.#drawn; } finally { this.#quick = quick; } }
  #draw(t, captions) {
    const i = this.at(t).i; if (!this.#sources[i]) this.#source(i);
    const [shot, ours] = this.#scene(t); if (ours) this.#card(shot, t); this.#source(shot.i); if (captions) this.#captions(t); return this.#drawn;
  }
  async begin(world) { this.#world = world; this.t = 0; this.#s = await world.setup?.(this) ?? {}; }
  /** For the recorder. */
  remote() {
    const gl = this.#gl, ext = gl.getExtension('WEBGL_debug_renderer_info'); let tiny = null;
    return {
      renderer: gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
      draw: (t, captions) => this.#draw(t, captions),
      log: (t) => { this.#quick = true; try { return this.#draw(t, false); } finally { this.#quick = false; } },
      small: (t) => { this.#draw(t, false); const { width: w, height: h } = this.#view; tiny ??= Object.assign(document.createElement('canvas'), { width: w, height: h }).getContext('2d', { willReadFrequently: true }); tiny.drawImage(this.#view, 0, 0); tiny.drawImage(this.#over.canvas, 0, 0); const d = tiny.getImageData(0, 0, w, h).data, o = new Uint8Array(w * h * 3); for (let i = 0, j = 0; i < d.length; i += 4) { o[j++] = d[i]; o[j++] = d[i + 1]; o[j++] = d[i + 2]; } let s = ''; for (let i = 0; i < o.length; i += 8192) s += String.fromCharCode(...o.subarray(i, i + 8192)); return btoa(s); },
    };
  }
}
