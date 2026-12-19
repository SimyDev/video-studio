/* Prime time in oils. One small hero gets zapped from film to film, and every film is a poster that somebody painted by hand.
   Every place has a file of its own with prepare(k), which paints once what stays, and draw(c, s), which gives its layers back to front. This
   file has the camera: while it moves from one film to the next, both are drawn, MOVE joins them, and then the whole thing is painted. */
import { epic, fill, flat, grad, oil, poly } from './oil.js';
import * as carpet from './carpet.js';
import * as umbrellas from './umbrellas.js';
import * as tower from './tower.js';
import * as mansion from './mansion.js';
import * as tomb from './tomb.js';
import * as redcoats from './redcoats.js';
import * as fleet from './fleet.js';
import * as prison from './prison.js';
import * as hill from './hill.js';
import * as ring from './ring.js';
import * as bamboo from './bamboo.js';
import * as road from './road.js';
import * as moon from './moon.js';
import * as safari from './safari.js';
import * as arena from './arena.js';
import * as lab from './lab.js';
import * as cliff from './cliff.js';
import * as western from './western.js';
import * as volcano from './volcano.js';
import * as village from './village.js';

/* Where every shot is, and how the camera gets there. Past something near (r, l, u, d), or through an opening in the last place
   (in, with [x, y, w, h] of the opening). `out` is for the end: the last film turns out to be on a TV. */
const ROUTE = {
  hook: [carpet], now: [umbrellas, 'in', [486, 606, 108, 108]], slide: [tower, 'u', 'umbrella'], rough: [mansion, 'd', 'dust'], before: [tomb, 'in', mansion.DOOR], brady: [redcoats, 'r', 'column'],
  fleet: [fleet, 'l', 'sail'], purdy: [prison, 'd', 'wave'], five: [hill, 'in', prison.LAST], ring: [ring, 'l', 'tram'], wins: [bamboo, 'r', 'stalk'], peach: [road, 'd', 'leaves'],
  nowhere: [moon, 'u', 'cloud'], biggest: [safari, 'in', moon.EARTH], doubted: [arena, 'l', 'trunk'], tiny: [lab, 'in', arena.GATE], cliff: [cliff, 'r', 'snow'], real: [western, 'd', 'rock'],
  ask: [volcano, 'l', 'post'], tell: [village, 'out', village.TV],
};
const LENGTH = { r: .72, l: .72, u: .8, d: .8, in: .88, out: 1.1 };

/* What the camera brushes past, in the middle of a sheet of 1080 x 1920 (or on its side, for up and down). */
const ragged = (k, g, seed, y0, y1, rough = 40) => { const r = k.rng(seed); let a = `M0 ${y0}`, b = ''; for (let x = 0; x <= 1080; x += 45) a += `L${x} ${y0 + (r() - .5) * rough * 2}`; for (let x = 1080; x >= 0; x -= 45) b += `L${x} ${y1 + (r() - .5) * rough * 2}`; return `${a}${b}Z`; };
const NEAR = {
  umbrella(k, g) { fill(g, 'M-60 1120C40 640 1040 640 1140 1120C1060 1060 960 1060 900 1140C820 1060 720 1060 640 1150C600 1080 480 1080 440 1150C360 1060 260 1060 180 1140C120 1060 20 1060 -60 1120Z', grad(g, 0, 740, 0, 1150, '#3a4a70', '#131a34', '#070a18')); for (const x of [180, 440, 640, 900]) fill(g, `M540 752L${x - 5} 1142L${x + 5} 1142Z`, '#54709c'); },
  dust(k, g) { fill(g, ragged(k, g, 3, 660, 1260, 70), grad(g, 0, 600, 0, 1300, '#8a5a3e', '#3a2230', '#170e1c')); const r = k.rng(5); for (let i = 0; i < 90; i++) { const x = r() * 1080, y = 600 + r() * 720, q = 14 + r() * 60; fill(g, poly(x, y, x + q, y - q * .4, x + q * 1.3, y + q * .5, x + q * .3, y + q * .8), ['#c98a5a', '#54384a', '#241626', '#e8b47a'][i % 4]); } },
  column(k, g) { fill(g, poly(300, 0, 780, 0, 780, 1920, 300, 1920), grad(g, 300, 0, 780, 0, '#1a0c08', '#6a3c1c', '#c98a44', '#3a1c0e', '#120806')); for (let y = 60; y < 1920; y += 150) { fill(g, poly(300, y, 780, y, 780, y + 10, 300, y + 10), '#1a0c08'); for (let x = 340; x < 760; x += 70) fill(g, poly(x, y + 40, x + 34, y + 40, x + 17, y + 100), x % 140 ? '#8a2c1c' : '#1f4a5a'); } },
  sail(k, g) { fill(g, 'M260 -20C420 400 440 1400 280 1940L820 1940C700 1400 700 500 840 -20Z', grad(g, 260, 0, 840, 0, '#8a6a50', '#f2dcb0', '#fff2d0', '#c99a6a', '#54382e')); for (const x of [420, 560, 690]) fill(g, poly(x, -20, x + 8, -20, x + 4, 1940, x - 4, 1940), 'rgba(90,50,30,.4)'); },
  wave(k, g) { const r = k.rng(8); for (let i = 0; i < 6; i++) { let d = `M0 1400L0 ${640 + i * 90}`; for (let x = 0; x <= 1080; x += 30) d += `L${x} ${640 + i * 96 + Math.sin(x * .011 + i * 2.1) * 44 + r() * 10}`; fill(g, `${d}L1080 1400Z`, ['#bfe0d8', '#4f9aa0', '#1f5a6c', '#123a52', '#0a2238', '#061626'][i]); } fill(g, poly(0, 1200, 1080, 1200, 1080, 1300, 0, 1300), '#061626'); },
  tram(k, g) { fill(g, poly(250, 0, 830, 0, 830, 1920, 250, 1920), grad(g, 250, 0, 830, 0, '#3a0e12', '#a82c24', '#7a1c1c', '#2a0a10')); for (let y = 120; y < 1920; y += 420) { fill(g, poly(300, y, 780, y, 780, y + 250, 300, y + 250), grad(g, 300, y, 780, y + 250, '#ffe6a0', '#f0a040', '#6a2c14')); fill(g, poly(530, y, 550, y, 550, y + 250, 530, y + 250), '#3a0e12'); } for (let y = 60; y < 1920; y += 420) fill(g, poly(250, y, 830, y, 830, y + 16, 250, y + 16), '#f2c470'); },
  stalk(k, g) { for (const [x, w] of [[300, 120], [470, 190], [700, 110]]) { fill(g, poly(x, 0, x + w, 0, x + w, 1920, x, 1920), grad(g, x, 0, x + w, 0, '#e8e070', '#5a9a3a', '#123c30')); for (let y = 90 + x % 170; y < 1920; y += 330) { fill(g, poly(x - 8, y, x + w + 8, y, x + w + 8, y + 16, x - 8, y + 16), '#0c2c24'); fill(g, poly(x - 4, y - 14, x + w * .5, y - 14, x + w * .5, y - 4, x - 4, y - 4), '#f2ee9c'); } } },
  leaves(k, g) { const r = k.rng(21); for (let i = 0; i < 190; i++) { const x = r() * 1080, y = 960 + (r() - .5) * 620 * (.6 + r() * .4), l = 130 + r() * 190, a = r() * 6.28; g.save(); g.translate(x, y); g.rotate(a); fill(g, `M${-l / 2} 0Q0 ${-l * .16} ${l / 2} 0Q0 ${l * .14} ${-l / 2} 0Z`, ['#0b2c2c', '#174a3a', '#4f8f3a', '#0e3832', '#b9d45a'][i % 5]); g.restore(); } },
  cloud(k, g) { const r = k.rng(31); for (let i = 0; i < 130; i++) { const q = i / 130, x = r() * 1160 - 40, y = 1230 - q * 520 + (r() - .5) * 90, w = 90 + r() * 120; g.save(); g.filter = k.blur(6); fill(g, `M${x - w} ${y}C${x - w} ${y - w * .8} ${x + w} ${y - w * .8} ${x + w} ${y}C${x + w} ${y + w * .5} ${x - w} ${y + w * .5} ${x - w} ${y}Z`, k.blend(k.blend('#6a8ac0', '#ffffff', q), '#ffe2b8', r() * .4)); g.restore(); } },
  trunk(k, g) { let a = 'M330 0', b = ''; for (let y = 0; y <= 1920; y += 60) a += `L${350 + k.hill(y * 3, 2, 24)} ${y}`; for (let y = 1920; y >= 0; y -= 60) b += `L${720 + k.hill(y * 3, 5, 24)} ${y}`; fill(g, `${a}${b}Z`, grad(g, 330, 0, 750, 0, '#1a0c08', '#4a2812', '#8a5220', '#f0b050')); const r = k.rng(4); for (let i = 0; i < 60; i++) { const x = 370 + r() * 330, y = r() * 1920; fill(g, poly(x, y, x + 10, y + 10, x + 8, y + 170, x - 4, y + 150), 'rgba(18,8,6,.6)'); } },
  snow(k, g) { const r = k.rng(6); fill(g, poly(360, 0, 720, 0, 720, 1920, 360, 1920), '#0c1434'); for (let y = -60; y < 1960; y += 150) for (const m of [-1, 1]) { const w = 270 + r() * 60; fill(g, `M540 ${y}L${540 + m * w} ${y + 150}L${540 + m * w * .6} ${y + 190}L540 ${y + 170}Z`, '#14224e'); fill(g, `M540 ${y - 20}L${540 + m * w} ${y + 130}L${540 + m * w * .55} ${y + 120}L540 ${y + 80}Z`, m > 0 ? '#e6ecf8' : '#7c96d0'); } },
  rock(k, g) { fill(g, ragged(k, g, 13, 700, 1250, 50), grad(g, 0, 660, 0, 1290, '#e8ecf8', [.12, '#3a4478'], [.5, '#7a4a3a'], [.9, '#c9824a'], '#f2c07a')); const r = k.rng(15); for (let i = 0; i < 80; i++) { const x = r() * 1080, y = 740 + r() * 480, w = 30 + r() * 70; fill(g, poly(x, y, x + w, y + 10, x + w * .8, y + 70 + r() * 60, x - 10, y + 60), i % 3 ? 'rgba(20,16,40,.5)' : 'rgba(255,196,130,.45)'); } },
  post(k, g) { fill(g, poly(350, 0, 730, 0, 730, 1920, 350, 1920), grad(g, 350, 0, 730, 0, '#140806', '#4a2614', '#8a4c22', '#2a120a', '#e05a1c')); const r = k.rng(9); for (let i = 0; i < 46; i++) { const x = 370 + r() * 330, y = r() * 1920; fill(g, poly(x, y, x + 7, y, x + 5, y + 260, x + 1, y + 260), 'rgba(12,4,4,.65)'); } },
};

/* Two films, and the camera between them. mode 1: across, 2: up or down, 3: through the opening. The alpha is how sharp it has to stay. */
const MOVE = `
vec4 A(vec2 q){ return at(a,q); } vec4 B(vec2 q){ vec2 o=max(abs(q-vec2(540.,960.))-vec2(540.,960.),0.); return at(b,clamp(q,vec2(1.),vec2(1079.,1919.)))*vec4(vec3(exp(-length(o)/90.)),1.); }
vec4 pixel(vec2 p){ vec4 c=vec4(0.);
  if(mode<2.5){ bool across=mode<1.5; float size=across?1080.:1920.;
    for(int i=0;i<14;i++){ float f=(float(i)+h(p+float(i)))/14.-.5, o=clamp(u+vel*f,0.,1.)*size; vec2 q=across?vec2(p.x+dir*o,p.y):vec2(p.x,p.y+dir*o); float s=across?q.x:q.y;
      vec4 col=(dir>0.?s<size:s>=0.)?A(q):B(across?vec2(q.x-dir*size,q.y):vec2(q.x,q.y-dir*size));
      float seam=(across?p.x:p.y)-(dir>0.?size-o:o); vec2 m=across?vec2(seam*.8+540.,p.y):vec2(p.x,seam*.8+960.); if(m.x>0.&&m.x<1080.&&m.y>0.&&m.y<1920.){ vec4 w=at(near,m); col=vec4(over(col.rgb,w),col.a*(1.-w.a)); } c+=col; }
    c/=14.; }
  else { vec2 mid=vec2(540.,960.), hc=hole.xy+hole.zw*.5; float far=max(1080./hole.z,1920./hole.w)*1.12;
    for(int i=0;i<10;i++){ float f=(float(i)+h(p+float(i)))/10.-.5, e=clamp(u+vel*f*.8,0.,1.), z=exp(log(far)*e); vec2 at0=mix(hc,mid,e), q=(p-at0)/z+hc, d=abs(q-hc)-hole.zw*.5;
      float inside=smoothstep(4.,-4.,max(d.x,d.y)*z)*smoothstep(.02,.42,e); vec4 under=A(clamp(q,vec2(0.),vec2(1080.,1920.)))*vec4(vec3(1.-.5*e),1.); c+=mix(under,B((p-at0)/(z/far)+mid),inside); }
    c/=10.; }
  return c; }`;
const io = (u) => { const x = Math.min(1, Math.max(0, u)); return x < .5 ? 8 * x ** 4 : 1 - (-2 * x + 2) ** 4 / 2; };

export function setup(k) {
  return { made: new Map(), near: Object.fromEntries(Object.entries(NEAR).map(([name, paint]) => [name, k.canvas(1080, 1920, (g) => paint(k, g), .5)])) };
}

/** What a place gets to draw with. */
function tools(k, t, slot, j, mute) {
  const shot = k.shots[j], cam = { z: 1, x: 0, y: 0, cx: 540, cy: 860 }, used = {};
  const L = (name) => k.layer(`${slot}${name}`);
  const gold = (g, h) => grad(g, 0, -h, 0, 0, '#fff6cc', [.45, '#ffd264'], [.64, '#f09a2c'], [1, '#ffd37a']), silver = (g, h) => grad(g, 0, -h, 0, 0, '#ffffff', [.45, '#e6e2d8'], [.64, '#a8a6a6'], [1, '#e8e4da']);
  /* every letter is painted in the same way: from left to right, in .36 s, with one ragged stroke */
  const write = (name, words, x, y, { at = null, sy = 1, size = 100, fit = 0, font = 'number', align = 'center', color, face = 'gold', hit = null, turn = 0, until = null } = {}) => {
    const q = (at === null ? 1 : k.out(t, at, .36)) * (until === null ? 1 : 1 - k.leave(t, until, .3)); if (mute || q <= 0) return; if (fit) size = Math.min(size, k.fill(words, fit, font)); used[name] = true;
    const g = L(name), w = k.measure(words, { font, size }).width, x0 = align === 'center' ? -w / 2 : align === 'right' ? -w : 0, h = size * .72; g.save(); g.translate(x, y); if (turn) g.rotate(turn); const z = 1 + .07 * (hit === null ? 0 : k.hit(t, hit, 7)); g.scale(z, z * sy);
    if (q < 1) { const X = x0 - 50 + (w + 130) * q, p = new Path2D(); p.moveTo(x0 - 60, 40); p.lineTo(x0 - 60, -h - 40); for (let i = 0; i <= 8; i++) p.lineTo(X - i * 6 + Math.sin(i * 2.4 + size) * 26, -h - 40 + (h + 80) * i / 8); p.closePath(); g.clip(p); }
    k.text(g, words, 0, 0, { font, size, align, color: color ?? (face === 'silver' ? silver(g, h) : face === 'cream' ? '#fff1cf' : gold(g, h)) }); g.restore();
  };
  return { k, t, u: t - shot.start, start: shot.start, end: k.shots[j + 1]?.start ?? k.duration, cue: k.cue, cam, used, L, say: k.say.bind(k), write,
    P: (name, code, values = {}, size = .5) => k.pass(code, values, { to: `${slot}${name}@${size}`, size }),
    title: (words, x, y, o = {}) => write('type', words, x, y, { sy: 1.06, ...o }), note: (words, x, y, o = {}) => write('small', words, x, y, { font: 'label', face: 'cream', ...o }),
    /* a layer at its depth: 0 is the sky, 1 is where the story is, and more is nearer */
    view(g, depth, paint) { g.save(); const z = 1 + (cam.z - 1) * depth; g.translate(cam.cx, cam.cy); g.scale(z, z); g.translate(-cam.cx - cam.x * depth, -cam.cy - cam.y * depth); paint(g); g.restore(); } };
}

export function draw(k, t, s) {
  const shots = k.shots, i = k.at(t).i; let pair = [i], u = 0, way = null, what = null;
  for (const j of [i, i + 1]) if (j > 0 && j < shots.length) { const [, kind, more] = ROUTE[shots[j].name], half = LENGTH[kind] / 2, from = shots[j].start - half; if (t > from && t < from + 2 * half) { pair = [j - 1, j]; u = (t - from) / (2 * half); way = kind; what = more; } }
  const seen = pair.map((j, slot) => {
    const place = ROUTE[shots[j].name][0];
    /* a film is painted when the camera gets there, and put away when it has left: the same every time, and it keeps the memory small */
    if (!s.made.has(place)) { for (const old of s.made.keys()) if (s.made.size > 3 && !pair.some((n) => ROUTE[shots[n].name][0] === old)) s.made.delete(old); s.made.set(place, place.prepare(k)); }
    const c = tools(k, t, slot, j, j !== i), shown = place.draw(c, s.made.get(place));
    const words = c.used.type ? epic(k, c.L('type'), `${slot}words`, shown.epic ?? {}) : null, notes = c.used.small ? epic(k, c.L('small'), `${slot}notes`, { deep: .024, near: '#5a1a1c', far: '#1c1020', cast: .7, ...(shown.epic ? { to: shown.epic.to } : {}), ...(shown.small ?? {}) }) : null;
    const scene = flat(k, `${slot}scene`, shown.layers.map((l) => (typeof l === 'string' ? c.L(l) : l)), { fine: shown.fine ? c.L(shown.fine) : null, words, notes, fold: !!way });
    return { scene, notes, lean: shown.lean ?? .5, finish: { glow: .24, from: .80, vignette: .24, ...(shown.finish ?? {}) } };
  });
  const a = seen[0], b = seen.at(-1), f = a.finish, h = b.finish, print = { print: 0, paper: .35, grain: .02, vignette: k.mix(f.vignette, h.vignette, u), glow: k.mix(f.glow, h.glow, u), from: k.mix(f.from, h.from, u) };
  if (!way) return k.finish([oil(k, a.scene, { lean: a.lean, notes: a.notes })], print);
  const out = way === 'out', e = out ? 1 - io(u) : io(u), vel = (io(u + .05) - io(u - .05)) / .1 / (LENGTH[way] * 30) * 1.3, mode = way === 'r' || way === 'l' ? 1 : way === 'u' || way === 'd' ? 2 : 3;
  const joined = k.pass(MOVE, { a: (out ? b : a).scene, b: (out ? a : b).scene, near: s.near[mode < 3 ? what : 'post'], u: e, vel, mode, dir: way === 'r' || way === 'd' ? 1 : -1, hole: mode === 3 ? what : [0, 0, 1, 1] }, { to: 'joined' });
  k.finish([oil(k, joined, { lean: k.mix(a.lean, b.lean, u) })], print);
}
