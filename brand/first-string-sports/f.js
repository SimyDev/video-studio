/* F · The coach's board: a play drawn in chalk, and the starter circled in orange. */
const CHALK = '#f2f0e6', ORANGE = '#ff8a4c';
const wob = (r) => (x) => x + (r() - .5) * 3;
export function draw(k, t, s) {
  const ch = k.layer('chalk'), r = k.rng(11), j = wob(r);
  ch.lineCap = 'round'; ch.lineJoin = 'round';
  const O = (x, y, c = CHALK) => { ch.strokeStyle = c; ch.lineWidth = 7; ch.beginPath(); for (let a = 0; a <= 6.5; a += .25) ch.lineTo(j(x + 30 * Math.cos(a)), j(y + 30 * Math.sin(a))); ch.stroke(); };
  const X = (x, y) => { ch.strokeStyle = CHALK; ch.lineWidth = 7; ch.beginPath(); ch.moveTo(x - 24, y - 24); ch.lineTo(x + 24, y + 24); ch.moveTo(x + 24, y - 24); ch.lineTo(x - 24, y + 24); ch.stroke(); };
  const route = (pts, c = CHALK, w = 6) => { ch.strokeStyle = c; ch.lineWidth = w; ch.beginPath(); ch.moveTo(...pts[0]); for (let i = 1; i < pts.length - 1; i++) ch.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2); ch.lineTo(...pts.at(-1)); ch.stroke();
    const [a, b] = [pts.at(-2), pts.at(-1)], q = Math.atan2(b[1] - a[1], b[0] - a[0]); ch.beginPath(); for (const d of [-.5, .5]) { ch.moveTo(...b); ch.lineTo(b[0] - 30 * Math.cos(q + d), b[1] - 30 * Math.sin(q + d)); } ch.stroke(); };
  ch.strokeStyle = k.alpha(CHALK, .5); ch.lineWidth = 4; ch.setLineDash([18, 14]); ch.beginPath(); ch.moveTo(120, 905); ch.lineTo(960, 905); ch.stroke(); ch.setLineDash([]);
  for (const x of [380, 460, 540, 620, 700]) O(x, 950);
  X(420, 850); X(540, 830); X(660, 850); X(250, 800); X(840, 760);
  O(160, 950); O(920, 950); O(540, 1040);
  route([[160, 950], [160, 760], [260, 640]]); route([[920, 950], [930, 700], [800, 590]]);
  // the starter
  O(540, 1040, ORANGE); ch.strokeStyle = ORANGE; ch.lineWidth = 8; ch.beginPath(); for (let a = -.4; a <= 6.9; a += .2) ch.lineTo(j(540 + 62 * Math.cos(a) * (1 + .04 * a)), j(1040 + 58 * Math.sin(a))); ch.stroke();
  k.text(ch, '1', 540, 1062, { font: 'caveat', size: 62, align: 'center', color: ORANGE });
  route([[600, 1010], [700, 760], [600, 560]], ORANGE, 8);
  k.text(ch, 'First String', 540, 1290, { font: 'caveat', size: k.fill('First String', 860, 'caveat'), align: 'center', color: CHALK, turn: -3 });
  k.text(ch, 'SPORTS', 540, 1400, { font: 'caveat', size: 96, align: 'center', track: .3, color: ORANGE });
  ch.strokeStyle = CHALK; ch.lineWidth = 6; ch.beginPath(); ch.moveTo(250, 1318); ch.quadraticCurveTo(540, 1300, 830, 1312); ch.stroke();
  const dust = k.pass(`vec4 pixel(vec2 p){ vec4 c=at(ch,p); float g=smoothstep(.28,.62,n(p*.8)*.45+h(p)*.4+.2+.2*fb(p*.05)); return c*g*.95; }`, { ch }, { to: 'dust' });
  const board = k.pass(`vec4 pixel(vec2 p){ vec3 c=slate*(.85+.3*fb(p*.004)); float smear=fb(vec2(p.x*.003+sin(p.y*.01)*.4,p.y*.012)); c+=vec3(.06)*smoothstep(.55,.8,smear); c+=(h(p)-.5)*.03; float frame=step(p.x,36.)+step(1044.,p.x)+step(p.y,456.)+step(1464.,p.y); c=mix(c,wood*(.75+.4*fb(vec2(p.x*.1,p.y*.006))+.0),min(frame,1.)); return vec4(c,1.); }`, { slate: '#1d2b27', wood: '#7a5230' }, { to: 'board' });
  k.finish([board, dust], { print: .15, grain: .04, vignette: .3 });
}
