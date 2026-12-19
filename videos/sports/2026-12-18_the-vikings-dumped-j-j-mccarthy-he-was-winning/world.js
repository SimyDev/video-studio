/* The barefoot case. A detective follows bare footprints through one night, from a diner in the snow to a courthouse at first light.
   Every place is a thing with prepare(k), which paints it once, and draw(c, s), which gives its layers back to front. This file has the
   camera: while it moves from one place to the next, both are drawn, and MOVE joins them. Then everything is printed the same way. */
import { io } from './brush.js';
import { archive, diner, pawnshop, stage } from './night1.js';
import { driveway, lineup, presses, xray } from './night2.js';
import { booth, dome, lanes, meeting } from './night3.js';
import { alley, cardroom, rooftops, train, washing } from './night4.js';
import { courthouse, courtroom, morning, palms, park } from './dawn.js';

/* Where every shot is, and how the camera gets there. Two kinds of moves: past something dark and near (r, l, u, d), or through an
   opening in the last place (in, with [x, y, w, h] of the opening, or out, when the last place turns out to be behind one). */
const ROUTE = {
  hook: [diner], blt: [pawnshop, 'in', [592, 652, 160, 416]], now: [stage, 'r', 'curtain'], pick: [archive, 'd', 'floor'], third: [lineup, 'l', 'post'],
  espn: [presses, 'r', 'post'], story: [xray, 'u', 'paper'], barefoot: [driveway, 'in', [716, 396, 230, 440]], indoor: [dome, 'd', 'snow'], late: [meeting, 'r', 'post'],
  told: [booth, 'l', 'post'], record: [lanes, 'd', 'floor'], picks: [cardroom, 'in', [454, 722, 172, 306]], winston: [alley, 'r', 'post'],
  york: [train, 'in', [596, 420, 190, 620]], tally: [washing, 'r', 'brick'], rating: [rooftops, 'u', 'floor'], hump: [park, 'r', 'tree'],
  top: [courthouse, 'r', 'tree'], jury: [courtroom, 'in', [484, 690, 112, 202]], garden: [palms, 'l', 'column'], ask: [morning, 'out', [592, 652, 160, 416]],
};
const LENGTH = { r: .72, l: .72, u: .78, d: .78, in: .9, out: 1 };

/* What the camera brushes past, in the middle of a sheet of 1080 x 1920 (or on its side, for up and down). */
const NEAR = {
  post(k, g) { g.fillStyle = k.ramp(g, 330, 0, 750, 0, [[0, '#1a1028'], [.2, '#07040d'], [.85, '#07040d'], [1, '#c98a3c']]); g.fillRect(340, 0, 400, 1920); },
  curtain(k, g) { for (let i = 0; i < 9; i++) { const x = 250 + i * 64; g.fillStyle = k.ramp(g, x, 0, x + 66, 0, [[0, '#12060f'], [.45, '#5a1426'], [.7, '#8f2434'], [1, '#1a0812']]); g.fillRect(x, 0, 66, 1920); } },
  brick(k, g) { const r = k.rng(3); g.fillStyle = '#0c0714'; g.fillRect(280, 0, 520, 1920); for (let y = 0, i = 0; y < 1920; y += 60, i++) for (let x = 280 - (i % 2) * 70; x < 800; x += 140) { g.fillStyle = ['#2a1526', '#341a28', '#22122a'][r() * 3 | 0]; g.fillRect(Math.max(280, x + 4), y + 4, Math.min(132, 796 - x), 52); } },
  tree(k, g) { g.fillStyle = k.ramp(g, 320, 0, 760, 0, [[0, '#100a1a'], [.8, '#1a1026'], [1, '#d08a58']]); g.beginPath(); g.moveTo(380, 0); for (let y = 0; y <= 1920; y += 60) g.lineTo(380 + k.hill(y * 3, 2, 26), y); for (let y = 1920; y >= 0; y -= 60) g.lineTo(730 + k.hill(y * 3, 5, 26), y); g.fill(); },
  column(k, g) { g.fillStyle = k.ramp(g, 320, 0, 760, 0, [[0, '#2a1c44'], [.4, '#8a74ab'], [.75, '#f2cf94'], [1, '#5a3a5c']]); g.fillRect(320, 0, 440, 1920); for (let i = 1; i < 7; i++) { g.fillStyle = 'rgba(40,22,70,.5)'; g.fillRect(320 + i * 62, 0, 10, 1920); } },
  floor(k, g) { g.fillStyle = k.ramp(g, 0, 780, 0, 1150, [[0, '#2a1a30'], [.08, '#0a0611'], [.9, '#0a0611'], [1, '#6a3a24']]); g.fillRect(0, 780, 1080, 370); g.fillStyle = '#1c1226'; for (let x = 20; x < 1080; x += 190) g.fillRect(x, 800, 60, 330); g.fillStyle = '#23152c'; g.fillRect(0, 900, 1080, 40); g.fillRect(0, 1010, 1080, 22); },
  paper(k, g) { g.fillStyle = k.ramp(g, 0, 620, 0, 1300, [[0, '#8a6a50'], [.3, '#f2e4c6'], [.7, '#e6d2ab'], [1, '#5a3a30']]); g.fillRect(0, 620, 1080, 680); g.fillStyle = 'rgba(40,24,50,.55)'; for (let y = 670; y < 1260; y += 26) for (const x of [60, 320, 580, 840]) g.fillRect(x, y, 200, 9); },
  snow(k, g) { g.fillStyle = k.ramp(g, 0, 700, 0, 1220, [[0, '#cfc2e4'], [.5, '#7d69a3'], [.56, '#0c0816'], [1, '#150d22']]); g.beginPath(); g.moveTo(0, 1220); g.lineTo(0, 740); for (let x = 0; x <= 1080; x += 20) g.lineTo(x, 730 + k.hill(x * 2, 4, 22)); g.lineTo(1080, 1220); g.fill(); g.fillStyle = '#3b2b63'; for (let x = 0; x < 1080; x += 150) g.fillRect(x, 1020, 14, 200); },
};

/* One place, flat. */
const flat = (n) => `vec4 pixel(vec2 p){ vec3 c=base; ${Array.from({ length: n }, (_, i) => `c=over(c,texture(l${i},v));`).join('')} return vec4(c,1.); }`;
/* Two places, and the camera between them. mode 1: across, 2: up or down, 3: through the opening. */
const MOVE = `
vec3 A(vec2 q){ return at(a,q).rgb; } vec3 B(vec2 q){ vec2 o=max(abs(q-vec2(540.,960.))-vec2(540.,960.),0.); return at(b,clamp(q,vec2(1.),vec2(1079.,1919.))).rgb*exp(-length(o)/90.); }
vec4 pixel(vec2 p){ vec3 c=vec3(0.);
  if(mode<2.5){ bool across=mode<1.5; float size=across?1080.:1920.;
    for(int i=0;i<14;i++){ float f=(float(i)+h(p+float(i)))/14.-.5, o=clamp(u+vel*f,0.,1.)*size; vec2 q=across?vec2(p.x+dir*o,p.y):vec2(p.x,p.y+dir*o); float s=across?q.x:q.y;
      vec3 col=(dir>0.?s<size:s>=0.)?A(q):B(across?vec2(q.x-dir*size,q.y):vec2(q.x,q.y-dir*size));
      float seam=(across?p.x:p.y)-(dir>0.?size-o:o); vec2 m=across?vec2(seam*.8+540.,p.y):vec2(p.x,seam*.8+960.); if(m.x>0.&&m.x<1080.&&m.y>0.&&m.y<1920.) col=over(col,at(near,m)); c+=col; }
    c/=14.; }
  else { vec2 mid=vec2(540.,960.), hc=hole.xy+hole.zw*.5; float far=max(1080./hole.z,1920./hole.w)*1.12;
    for(int i=0;i<10;i++){ float f=(float(i)+h(p+float(i)))/10.-.5, e=clamp(u+vel*f*.8,0.,1.), z=exp(log(far)*e); vec2 at0=mix(hc,mid,e), q=(p-at0)/z+hc, d=abs(q-hc)-hole.zw*.5;
      float inside=smoothstep(4.,-4.,max(d.x,d.y)*z)*smoothstep(.02,.42,e); vec3 under=A(clamp(q,vec2(0.),vec2(1080.,1920.)))*(1.-.5*e); c+=mix(under,B((p-at0)/(z/far)+mid),inside); }
    c/=10.; }
  return vec4(c,1.); }`;

export function setup(k) {
  return { made: new Map(), near: Object.fromEntries(Object.entries(NEAR).map(([name, paint]) => [name, k.canvas(1080, 1920, (g) => paint(k, g), .5)])) };
}

export function draw(k, t, s) {
  const shots = k.shots, i = k.at(t).i; let pair = [i], u = 0, way = null, what = null;
  for (const j of [i, i + 1]) if (j > 0 && j < shots.length) { const [, kind, more] = ROUTE[shots[j].name], half = LENGTH[kind] / 2, from = shots[j].start - half; if (t > from && t < from + 2 * half) { pair = [j - 1, j]; u = (t - from) / (2 * half); way = kind; what = more; } }

  const seen = pair.map((j, slot) => {
    const shot = shots[j], place = ROUTE[shot.name][0], mute = j !== i;
    /* a place is painted when the camera gets there, and put away when it has left: the same every time, and it keeps the memory small */
    if (!s.made.has(place)) { for (const old of s.made.keys()) if (s.made.size > 3 && !pair.some((n) => ROUTE[shots[n].name][0] === old)) s.made.delete(old); s.made.set(place, place.prepare(k)); }
    const cam = { z: 1, x: 0, y: 0, cx: 540, cy: 860 };
    const c = { k, t, u: t - shot.start, start: shot.start, end: shots[j + 1]?.start ?? k.duration, cue: k.cue, cam, L: (name) => k.layer(`${slot}${name}`), P: (name, code, values = {}, size = 1) => k.pass(code, values, { to: `${slot}${name}`, size }),
      /* a layer of the world, at its depth: 0 is the sky, 1 is where the story is, and more is nearer */
      view(g, depth, paint) { g.save(); const z = 1 + (cam.z - 1) * depth; g.translate(cam.cx, cam.cy); g.scale(z, z); g.translate(-cam.cx - cam.x * depth, -cam.cy - cam.y * depth); paint(g); g.restore(); },
      text(g, words, x, y, o = {}) { if (!mute && (o.opacity ?? 1) > .01) k.text(g, words, x, y, { font: 'number', align: 'center', ...o }); },
      /* words that are lit from inside, and words that are painted on something */
      sign(g, words, x, y, o = {}) { g.save(); g.shadowColor = k.alpha(o.tint ?? '#ff962a', .8 * (o.opacity ?? 1)); g.shadowBlur = (o.halo ?? 30) * k.scale; c.text(g, words, x, y, { edge: '#1b0d16', edgeWidth: 6, color: k.ramp(g, 0, -(o.size ?? 100) * .75, 0, 10, [[0, '#fff6da'], [.5, '#ffd27a'], [1, '#f39a2c']]), ...o }); g.restore(); },
      ink(g, words, x, y, o = {}) { g.save(); g.shadowColor = `rgba(6,3,14,${.8 * (o.opacity ?? 1)})`; g.shadowBlur = 12 * k.scale; g.shadowOffsetY = 4 * k.scale; c.text(g, words, x, y, { color: '#f6ead2', ...o }); g.restore(); } };
    const shown = place.draw(c, s.made.get(place)); return { ...shown, slot, layers: shown.layers.map((l) => (typeof l === 'string' ? c.L(l) : l)) };
  });
  const look = (name, usual) => k.mix(seen[0][name] ?? usual, seen.at(-1)[name] ?? usual, u), print = { print: .34, paper: .45, grain: .07, from: .66 };
  if (!way) return k.finish(seen[0].layers, { ...print, vignette: look('vignette', .42), glow: look('glow', .36) });
  const views = seen.map(({ layers, slot }) => { const l = Object.fromEntries(layers.map((one, n) => [`l${n}`, one])); return k.pass(flat(layers.length), { base: k.color.background, ...l }, { to: `view${slot}` }); });
  const back = way === 'out', e = back ? 1 - io(u) : io(u), vel = (io(u + .05) - io(u - .05)) / .1 / (LENGTH[way] * 30) * 1.3, mode = way === 'r' || way === 'l' ? 1 : way === 'u' || way === 'd' ? 2 : 3;
  const joined = k.pass(MOVE, { a: views[back ? 1 : 0], b: views[back ? 0 : 1], near: s.near[mode < 3 ? what : 'post'], u: e, vel, mode, dir: way === 'r' || way === 'd' ? 1 : -1, hole: mode === 3 ? what : [0, 0, 1, 1] }, { to: 'joined' });
  k.finish([joined], { ...print, vignette: look('vignette', .42), glow: look('glow', .36) });
}
