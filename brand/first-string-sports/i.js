/* I · Broadcast wordmark: slanted block letters with depth, a swoosh like a snapped string, and a pill. */
let C, NAVY, DARK, ORANGE, WHITE, GOLD;
const use = (k) => { C = k.color; NAVY = C.base; DARK = C.dark; ORANGE = C.accent; WHITE = C.ink; GOLD = [C.hi, C.accent, C.lo]; };
const slant = (g, y, f) => { g.save(); g.translate(0, y); g.transform(1, 0, -.2, 1, 0, 0); g.translate(0, -y); f(); g.restore(); };
function block(k, g, words, x, y, size, fill) {
  const o = { font: 'black', size, align: 'center' };
  slant(g, y, () => {
    for (let i = 16; i >= 1; i--) k.text(g, words, x + i * 1.1, y + i * 1.5, { ...o, color: i > 12 ? DARK : C.base, edge: DARK, edgeWidth: 12 });
    k.text(g, words, x, y, { ...o, color: WHITE, edge: WHITE, edgeWidth: 7 });
    k.text(g, words, x, y, { ...o, color: fill });
  });
}
export function draw(k, t, s) {
  use(k);
  const g = k.layer('mark');
  block(k, g, 'FIRST', 540, 900, k.fill('FIRST', 640, 'black'), k.ramp(g, 0, 700, 0, 900, [[0, C.hi], [1, C.lo]]));
  block(k, g, 'STRING', 540, 1120, k.fill('STRING', 820, 'black'), k.ramp(g, 0, 950, 0, 1120, [[0, C.ink], [1, C.inkLo]]));
  // the swoosh: thick in the middle, sharp at both ends
  const sw = new Path2D(); sw.moveTo(110, 1210); sw.quadraticCurveTo(560, 1130, 990, 1170); sw.quadraticCurveTo(560, 1185, 110, 1210);
  g.strokeStyle = DARK; g.lineWidth = 10; g.lineJoin = 'round'; g.stroke(sw); g.fillStyle = C.accent; g.fill(sw);
  g.fillStyle = DARK; g.beginPath(); g.roundRect(345, 1236, 390, 96, 48); g.fill(); g.strokeStyle = WHITE; g.lineWidth = 6; g.beginPath(); g.roundRect(355, 1246, 370, 76, 38); g.stroke();
  k.text(g, 'SPORTS', 548, 1302, { font: 'black', size: 46, align: 'center', track: .42, color: WHITE });
  const bg = k.pass(`vec4 pixel(vec2 p){ float d=length((p-vec2(540.,960.))*vec2(1.,1.3)); vec3 c=mix(lit,dark,smoothstep(0.,700.,d)); float st=step(.5,fract((p.x*.98-p.y*.2)/90.)); c*=1.+.06*st*smoothstep(700.,100.,d); return vec4(c,1.); }`, { lit: C.bgLit, dark: C.bgDark }, { to: 'bg', size: .5 });
  k.finish([bg, 'mark'], { grain: .015, vignette: .3 });
}
