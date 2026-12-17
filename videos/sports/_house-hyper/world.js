/* A city at dusk in which every player is a tower, as high as the points they have. One place, and a camera that moves through it:
   far away for the question, along the street while the towers grow, up close for the two that count, and the gap between
   them for the lead. Copy how it is done, and not the city. */
const NAMES = ['vance', 'banks', 'holt', 'marlow', 'okada', 'reyes', 'whitlock'];
const GROUND = 1160, GAP = 168, WIDE = 128, TALL = 900;           // the city's own measures. The highest tower is TALL high

/* A front of 2 faces: the lit one and the side in shadow, with windows, floors and a roof. Painted once, at its full height. */
function tower(k, seed, main, warm) {
  const r = k.rng(seed), roof = 90, side = 30;
  const c = k.canvas(WIDE + side, TALL + roof, (g) => {
    g.fillStyle = k.ramp(g, 0, roof, 0, TALL + roof, [[0, k.blend(main, '#ffd9a0', .16)], [.5, main], [1, k.blend(main, '#050a1c', .45)]]); g.fillRect(0, roof, WIDE, TALL);
    g.fillStyle = k.ramp(g, 0, roof, 0, TALL + roof, [[0, k.blend(main, '#050a1c', .45)], [1, '#070d22']]); g.beginPath(); g.moveTo(WIDE, roof); g.lineTo(WIDE + side, roof + 16); g.lineTo(WIDE + side, TALL + roof); g.lineTo(WIDE, TALL + roof); g.fill();
    g.fillStyle = k.alpha('#ffe9c4', .75); g.fillRect(0, roof, 3, TALL); g.fillRect(0, roof, WIDE, 3);                  // the low sun, from the left
    for (let y = roof + 22, f = 0; y < TALL + roof - 20; y += 26, f++) {
      if (f % 6 === 5) { g.fillStyle = k.alpha('#050a1c', .35); g.fillRect(0, y + 2, WIDE + side, 5); continue; }
      for (let i = 0; i < 5; i++) { const on = r(), x = 11 + i * 22.4; g.fillStyle = on < .58 ? k.blend(warm, '#fff6dd', r() * .55) : k.alpha('#060c20', .55); g.fillRect(x, y, 14, 15); if (on < .58) { g.fillStyle = k.alpha('#3a1c10', .35); g.fillRect(x, y + 15 - r() * 9, 14, 3); } }
      if (r() < .5) { g.fillStyle = k.alpha(warm, .5); g.fillRect(WIDE + 9, y + 6, 7, 12); }
    }
    g.fillStyle = k.blend(main, '#050a1c', .3); g.fillRect(-2, roof - 8, WIDE + 6, 10);
    if (r() < .55) { g.fillRect(34, roof - 46, 44, 30); g.beginPath(); g.moveTo(30, roof - 46); g.lineTo(56, roof - 66); g.lineTo(82, roof - 46); g.fill(); for (const x of [38, 54, 71]) g.fillRect(x, roof - 18, 4, 12); }     // a water tank
    else { g.fillRect(58, roof - 84, 4, 78); g.fillRect(46, roof - 52, 28, 3); g.fillRect(50, roof - 34, 20, 3); }                                                                                                     // an antenna
  }, 2);
  k.stipple(c.getContext('2d'), r, 60000, (x, y) => [.35 * k.sat((y - roof) / TALL) + .1, '#050a1c', .28]);
  return c;
}
/* The rest of the city, in one colour with the haze in front of it. */
const block = (k, seed, low, high, color, haze, lights) => k.canvas(2600, 700, (g) => {
  const r = k.rng(seed); for (let x = -20; x < 2600;) { const w = 34 + r() * 70, h = low + (high - low) * r() * (.6 + .4 * Math.sin(x * .004 + seed)); g.fillStyle = color; g.fillRect(x, 700 - h, w, h); if (r() < .3) g.fillRect(x + w * .45, 700 - h - 26, 4, 26); for (let n = 0; n < lights * h / 40; n++) { g.fillStyle = k.alpha('#ffc67a', .25 + r() * .5); g.fillRect(x + 4 + r() * (w - 10), 700 - h + 8 + r() * (h - 14), 3, 4); } x += w + (r() < .25 ? r() * 26 : 1); }
  k.mist(g, 260, 700, haze, .9);
});

export function setup(k) {
  const most = k.stat('marlow_total').value, towers = NAMES.map((name, i) => {
    const color = name === 'marlow' ? '#b4542a' : name === 'holt' || name === 'okada' ? '#2c6c86' : '#34457c';
    return { name, x: (i - 3) * GAP, total: k.stat(`${name}_total`), career: k.stat(`${name}_career`), art: tower(k, 20 + i, color, name === 'marlow' ? '#ffc05a' : '#ffd58f') };
  });
  return { most, towers, far: block(k, 3, 120, 380, '#3d4f86', '#c98a72', 1), near: block(k, 8, 60, 250, '#1e2c5c', '#6a5a7c', 2), clouds: 0 };
}

/* The sky, the towers, and the river that shows both again. */
const SCENE = `
vec3 sky(vec2 p){ float q=clamp(p.y/min(hy,1650.),0.,1.); vec3 c=mix(vec3(.035,.060,.170),vec3(.120,.150,.360),smoothstep(0.,.5,q)); c=mix(c,vec3(.640,.330,.340),smoothstep(.45,.86,q)); c=mix(c,vec3(1.,.640,.330),smoothstep(.80,1.02,q));
  vec2 g=floor(p/6.); c+=step(.9972,h(g))*(1.-q)*(1.-q)*(.5+.5*sin(t*2.+h(g+3.)*40.))*smoothstep(.5,.1,length(fract(p/6.)-.5));
  float w=fb(vec2(p.x*.0016+t*.012+cam*.0002,p.y*.0075))*smoothstep(.1,.5,q)*smoothstep(1.05,.6,q); c=mix(c,mix(vec3(.30,.20,.38),vec3(1.,.60,.44),smoothstep(.4,.95,q)),smoothstep(.50,.74,w+.12)*.62);
  c+=vec3(1.,.55,.22)*exp(-length((p-vec2(sun,hy-40.))*vec2(.8,1.5))/240.)*.55; return c; }
vec3 city(vec2 p){ vec3 c=sky(p); c=over(c,at(back,p)); return over(c,at(front,p)); }
vec4 pixel(vec2 p){
  if(p.y<hy) return vec4(city(p),1.);
  float d=p.y-hy, w=(n(vec2(p.x*.014,d*.15+t*.8))-.5)*(5.+d*.15)+(n(vec2(p.x*.06,d*.5-t*1.3))-.5)*(2.+d*.04); vec2 q=vec2(p.x+w,hy-d*1.55-abs(w)*1.4);
  vec3 c=city(vec2(q.x,max(q.y,0.)))*mix(vec3(.62,.60,.74),vec3(.20,.22,.38),smoothstep(0.,520.,d)); c+=smoothstep(.80,.95,n(vec2(p.x*.009+3.,d*.2-t*.6)))*vec3(.30,.17,.10)*exp(-d/170.); return vec4(c,1.); }`;

export function draw(k, t, s) {
  const { cue } = k, { most, towers } = s, dt = k.start('table') - .25, close = k.move(t, dt, 1.2), apart = k.move(t, cue.leads - .35, .9);
  /* the camera: what it looks at, and how close */
  const z = k.mix(k.mix(k.mix(.66, .70, k.ease(t, 0, k.start('race'))), .80, k.ease(t, k.start('race') - .6, k.start('race') + 1.2)), 1.95, close) * k.mix(1, .72, apart), cx = k.mix(-10, GAP * .5 + 14, close);
  const roof = k.mix(480, k.mix(430, 640, apart), close), X = (x) => 540 + (x - cx) * z, hy = roof + TALL * z + k.mix(120, 0, k.ease(t, k.start('race') - .6, k.start('race') + 1.2)) + 5 * Math.sin(t * .7) * close;      // the highest roof stays where the frame needs it
  const high = (w, at) => TALL * at / most;

  /* how many points each of them has by now: from season to season */
  const from = k.start('race') + .2, years = towers[0].career.length, u = k.clamp((t - from) / (cue.takes - from), 0, 1) * (years - 1), i = Math.min(years - 2, Math.floor(u)), f = k.ease(u - i, .12, .88);
  const now = (w) => (t < from ? w.total.value * (1 - k.leave(t, from - .55, .55)) + w.career[0].value * k.leave(t, from - .55, .55) : k.mix(w.career[i].value, w.career[i + 1].value, f));

  const back = k.layer('back'), front = k.layer('front'), type = k.layer('type');
  const far = (c, par, scale, y) => { const q = 1 + (z - 1) * par; back.drawImage(c, 540 - (c.w * scale / 2 + cx * par) * q, hy - c.h * scale * q + y, c.w * scale * q, c.h * scale * q); };
  far(s.far, .25, .8, 6); far(s.near, .5, .8, 4);

  for (const w of towers) {
    const h = high(w, now(w)), x = X(w.x - WIDE / 2), dim = close * (w.name === 'marlow' || w.name === 'okada' ? 0 : 1), art = w.art;
    front.save(); front.beginPath(); front.rect(0, 0, 1080, hy); front.clip(); front.drawImage(art, x, hy - (h + 90) * z, art.w * z, art.h * z);
    if (dim) { front.globalCompositeOperation = 'source-atop'; front.fillStyle = k.alpha('#141c40', dim * .62); front.fillRect(x, 0, art.w * z, hy); } front.restore();
  }
  front.fillStyle = '#0a1128'; front.fillRect(0, hy - 7, 1080, 8); k.color.accent && (front.fillStyle = k.alpha('#ffc67a', .5), front.fillRect(0, hy - 8, 1080, 1.5));

  /* the question: in the sky, and gone before the towers climb into it */
  const gone = k.leave(t, from - .6, .5); if (gone < 1) {
    const y = -420 * gone; k.text(type, 'WHO SCORES', 510, 300 + y, { font: 'number', size: k.fill('WHO SCORES', 860), align: 'center' });
    k.text(type, 'THE MOST?', 510, 452 + y, { font: 'number', size: k.fill('THE MOST?', 860), align: 'center', color: k.color.accent });
  }
  /* the race: the season in the sky, and the two that lead with what they have */
  if (t >= from - .1 && close < 1) {
    const a = k.out(t, from - .1, .5) * (1 - k.leave(t, dt, .4)), year = towers[0].career[f > .5 ? i + 1 : i].when; k.text(type, year, 510, 300, { font: 'number', size: 190, align: 'center', opacity: a });
    const label = { holt: k.out(t, cue.holt - .1, .4) * (1 - k.ease(t, cue.climb + .4, cue.climb + .9)), marlow: k.out(t, cue.climb - .1, .4) };
    for (const w of towers) if (label[w.name]) { const y = hy - high(w, now(w)) * z - 84 * z; k.text(type, w.name.toUpperCase(), X(w.x) + 8, y - 50, { size: 30, align: 'center', opacity: label[w.name] * a }); k.text(type, t < cue.takes ? w.career[i + 1].at(now(w)) : w.total.show(), X(w.x) + 8, y - 6, { font: 'number', size: 40, fit: 122, align: 'center', opacity: label[w.name] * a, color: w.name === 'marlow' ? k.color.accent : k.color.second }); }
  }
  /* the two that count, with their place and their points on the front */
  for (const [name, n, at] of [['marlow', 1, cue.first], ['okada', 2, cue.okada]]) {
    const q = k.pop(t, at - .12, .5), w = towers.find((o) => o.name === name); if (q <= 0) continue;
    const y = hy - high(w, w.total.value) * z, x = X(w.x), g = type; g.save(); g.translate(x, y + 150 * z * .55); g.scale(q, q); g.fillStyle = '#0b1430'; g.strokeStyle = n === 1 ? k.color.accent : k.color.second; g.lineWidth = 5; g.beginPath(); g.roundRect(-112 * z / 2, -62 * z / 1.2, 224 * z / 2, 128 * z / 1.2, 10); g.fill(); g.stroke();
    k.text(g, k.rank(n), 0, -62 * z / 1.2 - 22, { font: 'number', size: 76, align: 'center', color: n === 1 ? k.color.accent : k.color.second, edge: '#0b1430' }); k.text(g, name.toUpperCase(), 0, -10, { size: 36, align: 'center', fit: 205 * z / 2 }); k.text(g, w.total.show(), 0, 50, { font: 'number', size: 56, align: 'center', fit: 205 * z / 2, color: n === 1 ? k.color.accent : k.color.second }); g.restore();
  }
  /* the lead: the light between the two roofs */
  if (apart > 0) {
    const a = towers[3], b = towers[4], y0 = hy - high(a, a.total.value) * z, y1 = hy - high(b, b.total.value) * z, x0 = X(b.x - WIDE / 2), x1 = X(b.x + WIDE / 2), q = k.out(t, cue.leads, .7);
    front.save(); front.globalCompositeOperation = 'lighter'; front.fillStyle = k.ramp(front, 0, y0, 0, y1, [[0, k.alpha('#ffb14a', .62 * q)], [1, k.alpha('#ffb14a', .12 * q)]]); front.fillRect(x0, y0, (x1 - x0) * q, y1 - y0); front.restore();
    type.strokeStyle = k.color.accent; type.lineWidth = 6; type.setLineDash([18, 12]); type.beginPath(); type.moveTo(x0, y0); type.lineTo(k.mix(x0, x1, q), y0); type.stroke(); type.setLineDash([]);
    const c = k.out(t, cue.gap - .5, .5); k.text(type, k.stat('lead').show(c), 510, 330, { font: 'number', size: 250, align: 'center', color: k.color.accent, opacity: k.sat(c * 2) }); k.text(type, 'points ahead', 510, 410, { size: 54, align: 'center', opacity: k.out(t, cue.gap, .4) });
  }
  const view = k.pass(SCENE, { back, front, hy, cam: cx * z, sun: k.mix(860, 1010, close) }, { to: 'scene' });
  k.finish([view, type], { print: .5, paper: .5, grain: .03, vignette: .34, glow: .34 });
}
