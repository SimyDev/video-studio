/* L · Media brand: an app-icon F built like a depth chart, the first bar longest, and a clean wordmark. */
let C, NAVY, DARK, ORANGE, WHITE, GOLD;
const use = (k) => { C = k.color; NAVY = C.base; DARK = C.dark; ORANGE = C.accent; WHITE = C.ink; GOLD = [C.hi, C.accent, C.lo]; };
export function draw(k, t, s) {
  use(k);
  const g = k.layer('mark'), x = 330, y = 500, w = 420;
  g.save(); g.filter = k.blur(30); g.fillStyle = 'rgba(0,0,0,.55)'; g.beginPath(); g.roundRect(x + 10, y + 30, w, w, 104); g.fill(); g.restore();
  g.fillStyle = k.ramp(g, x, y, x + w, y + w, [[0, C.hi], [.55, ORANGE], [1, C.lo]]); g.beginPath(); g.roundRect(x, y, w, w, 104); g.fill();
  g.save(); g.beginPath(); g.roundRect(x, y, w, w, 104); g.clip(); g.fillStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.ellipse(x + w * .3, y - 40, 380, 230, -.3, 0, 7); g.fill(); g.restore();
  const bar = (bx, by, bw, bh, a) => { g.fillStyle = k.alpha(C.on, a); g.beginPath(); g.roundRect(bx, by, bw, bh, bh / 2); g.fill(); };
  bar(x + 112, y + 96, 56, 236, 1);                 // the stem
  bar(x + 112, y + 96, 214, 56, 1);                 // the first string: the longest
  bar(x + 112, y + 186, 150, 52, .62);              // the second
  bar(x + 112, y + 272, 96, 48, .32);               // the third
  g.fillStyle = WHITE; g.beginPath(); g.arc(x + 344, y + 124, 0, 0, 7); g.fill();
  k.text(g, 'FIRST STRING', 540, 1190, { font: 'black', size: k.fill('FIRST STRING', 860, 'black', -.02), align: 'center', color: WHITE, track: -.02 });
  k.text(g, 'SPORTS', 540, 1278, { font: 'inter', size: 50, align: 'center', track: .9, color: ORANGE });
  const bg = k.pass(`vec4 pixel(vec2 p){ float d=length(p-vec2(540.,760.)); return vec4(mix(lit,dark,smoothstep(0.,900.,d)),1.); }`, { lit: C.bgLit, dark: C.bgDark }, { to: 'bg', size: .5 });
  k.finish([bg, 'mark'], { grain: .012, vignette: .2 });
}
