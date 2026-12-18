/* A · Varsity patch: a chenille letter patch, as sewn on a starter's jacket. */
import { arc, star } from './common.js';
const CX = 540, CY = 960, CREAM = '#f3e8cf', ORANGE = '#e5632b', NAVY = '#101b36';
export async function setup(k) {
  const patch = k.canvas(1080, 1080, (g) => {
    const c = 540, disc = (r, f) => { g.fillStyle = f; g.beginPath(); g.arc(c, c, r, 0, 7); g.fill(); };
    disc(432, '#d9cdb1');
    g.strokeStyle = '#f6edd8'; g.lineWidth = 3; for (let i = 0; i < 900; i++) { const q = i / 900 * Math.PI * 2 + .3, r0 = 410, r1 = 434; g.beginPath(); g.moveTo(c + r0 * Math.cos(q), c + r0 * Math.sin(q)); g.lineTo(c + r1 * Math.cos(q + .012), c + r1 * Math.sin(q + .012)); g.stroke(); }
    disc(408, k.ball(g, c, c, 408, [[0, '#f27a3c'], [.7, ORANGE], [1, '#b94a1f']], 380, 330));
    disc(292, '#e9dcc0'); disc(282, k.ball(g, c, c, 282, [[0, '#1b2a52'], [.75, NAVY], [1, '#080e20']], 430, 400));
    g.setLineDash([13, 9]); g.lineWidth = 4; g.strokeStyle = '#f6e9cf'; for (const r of [394, 306, 268]) { g.beginPath(); g.arc(c, c, r, 0, 7); g.stroke(); } g.setLineDash([]);
    g.fillStyle = CREAM; for (const s of [-1, 1]) { star(g, c + s * 350, c, 28); g.fill(); }
    k.stipple(g, k.rng(4), 420000, (x, y) => { const d = Math.hypot(x - 380, y - 330) / 760; return [.55, d > .55 ? '#000000' : '#ffffff', .1 + .12 * Math.abs(d - .55)]; });
  }, 2);
  return { patch };
}
export function draw(k, t, s) {
  const back = k.layer('back'); back.fillStyle = 'rgba(0,0,0,.6)'; back.filter = k.blur(30); back.beginPath(); back.ellipse(CX + 18, CY + 30, 440, 440, 0, 0, 7); back.fill(); back.filter = 'none';
  back.drawImage(s.patch, 0, 420, 1080, 1080);
  const type = k.layer('type');
  arc(k, type, 'FIRST STRING', CX, CY, 322, -Math.PI / 2, { font: 'graduate', size: 74, color: CREAM, gap: .08, edge: '#7a2a0e', edgeWidth: 3 });
  arc(k, type, 'SPORTS', CX, CY, 380, Math.PI / 2, { font: 'graduate', size: 74, color: CREAM, gap: .2, bottom: true, edge: '#7a2a0e', edgeWidth: 3 });
  const fs = { font: 'graduate', size: 300, align: 'center' };
  k.text(type, 'FS', CX + 10, CY + 118, { ...fs, color: 'rgba(0,0,0,.55)', edge: 'rgba(0,0,0,.55)', edgeWidth: 26 });
  k.text(type, 'FS', CX, CY + 106, { ...fs, color: CREAM, edge: CREAM, edgeWidth: 26 });
  k.text(type, 'FS', CX, CY + 106, { ...fs, color: CREAM, edge: ORANGE, edgeWidth: 14 });
  const felt = k.pass(`vec4 pixel(vec2 p){ vec4 c=at(type,p); float f=.78+.38*fb(p*.32)+.22*(h(p)-.5); float lit=1.12-.3*smoothstep(0.,900.,length(p-vec2(380.,780.))); return vec4(c.rgb*f*lit,c.a); }`, { type }, { to: 'felt' });
  const cloth = k.pass(`vec4 pixel(vec2 p){ float w=.5+.5*sin(p.x*1.6+sin(p.y*.8))*sin(p.y*1.6); vec3 c=mix(base*.75,base*1.25,w*.5+.5*fb(p*.02)); return vec4(c,1.); }`, { base: '#1a2238' }, { to: 'cloth' });
  k.finish([cloth, 'back', felt], { print: .15, grain: .03, vignette: .35 });
}
