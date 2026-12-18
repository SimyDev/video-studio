/* E · The string is the data: a plucked string that turns into a rising line, ending at number one. */
const ORANGE = '#ff7434', BLUE = '#4d97ff', CREAM = '#eef2ff';
export function draw(k, t, s) {
  const str = k.layer('string'), x0 = 110, y0 = 1000, x1 = 560;
  str.lineCap = 'round';
  // the plucked part: the same string at a few moments of its swing
  for (let i = -3; i <= 3; i++) { const amp = 70 * Math.cos(i / 3 * Math.PI / 2) * (i % 2 ? -1 : 1) * (i ? 1 : 0); str.strokeStyle = i ? k.alpha(BLUE, .28) : CREAM; str.lineWidth = i ? 4 : 7;
    str.beginPath(); for (let x = x0; x <= x1; x += 4) str.lineTo(x, y0 + amp * Math.sin(Math.PI * (x - x0) / (x1 - x0))); str.stroke(); }
  // then it climbs, like a season that keeps getting better
  const pts = [[x1, y0], [650, 930], [720, 955], [800, 820], [870, 760], [960, 620]];
  str.strokeStyle = ORANGE; str.lineWidth = 9; str.lineJoin = 'round'; str.beginPath(); pts.forEach(([x, y]) => str.lineTo(x, y)); str.stroke();
  const fillDown = str.createLinearGradient(0, 600, 0, 1000); fillDown.addColorStop(0, k.alpha(ORANGE, .3)); fillDown.addColorStop(1, k.alpha(ORANGE, 0));
  str.fillStyle = fillDown; str.beginPath(); pts.forEach(([x, y]) => str.lineTo(x, y)); str.lineTo(960, y0); str.closePath(); str.fill();
  for (const [x, y] of pts.slice(1, -1)) { str.fillStyle = '#0b1226'; str.beginPath(); str.arc(x, y, 10, 0, 7); str.fill(); str.strokeStyle = ORANGE; str.lineWidth = 5; str.stroke(); }
  str.fillStyle = CREAM; str.beginPath(); str.arc(x0, y0, 14, 0, 7); str.fill();
  const [px, py] = pts.at(-1); str.fillStyle = ORANGE; str.beginPath(); str.arc(px, py, 56, 0, 7); str.fill();
  str.strokeStyle = k.alpha(ORANGE, .5); str.lineWidth = 4; str.beginPath(); str.arc(px, py, 78, 0, 7); str.stroke();
  k.text(str, '1', px, py + 30, { font: 'bebas', size: 92, align: 'center', color: '#0b1226' });
  k.text(str, 'FIRST STRING', 106, 1262, { font: 'bebas', size: k.fill('FIRST STRING', 868, 'bebas'), color: '#ffffff' });
  k.text(str, 'SPORTS', 112, 1352, { font: 'inter', size: 52, track: .62, color: BLUE });
  str.fillStyle = ORANGE; str.fillRect(540, 1334, 434, 6);
  const sky = k.pass(`vec4 pixel(vec2 p){ vec3 c=mix(top,low,p.y/1920.); c+=.10*hi*smoothstep(700.,0.,length(p-vec2(820.,700.))); vec2 q=mod(p-vec2(110.,40.),vec2(70.)); float grid=(1.-smoothstep(0.,2.,min(q.x,q.y)))*smoothstep(560.,1300.,p.y)*0.+(1.-smoothstep(0.,2.,min(q.x,q.y)))*.10*smoothstep(1100.,500.,abs(p.y-860.)+abs(p.x-540.)*.6); c+=grid*hi; return vec4(c,1.); }`, { top: '#0e1a3a', low: '#050812', hi: '#4d97ff' }, { to: 'sky' });
  k.finish([sky, 'string'], { glow: .45, from: .5, print: .2, grain: .03, vignette: .35 });
}
