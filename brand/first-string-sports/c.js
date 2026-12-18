/* C · The first lace: a football under one light, every lace cream but the first, which is the channel's orange. */
export async function setup(k) {
  const W = 780, H = 470;
  const body = new Path2D(); body.moveTo(30, H / 2); body.bezierCurveTo(150, -40, W - 150, -40, W - 30, H / 2); body.bezierCurveTo(W - 150, H + 40, 150, H + 40, 30, H / 2);
  const ball = k.canvas(W, H, (g) => {
    g.fillStyle = k.ball(g, W / 2, H / 2, 420, [[0, '#b8653a'], [.45, '#7c3a1c'], [1, '#2a1006']], 300, 90); g.fill(body);
    g.save(); g.clip(body);
    g.strokeStyle = '#efe4cf'; g.lineWidth = 30; for (const x of [150, W - 150]) { g.beginPath(); g.moveTo(x + (x < W / 2 ? 30 : -30), -10); g.quadraticCurveTo(x - (x < W / 2 ? 20 : -20), H / 2, x + (x < W / 2 ? 30 : -30), H + 10); g.stroke(); }
    k.stipple(g, k.rng(3), 300000, (x, y) => [.7, (x + y) % 3 < 1.5 ? '#000000' : '#d98a5a', .22]);
    g.strokeStyle = 'rgba(30,10,2,.8)'; g.lineWidth = 5; g.beginPath(); g.moveTo(40, H / 2 - 10); g.bezierCurveTo(250, 80, W - 250, 80, W - 40, H / 2 - 10); g.stroke();
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = k.ball(g, W / 2, H / 2 + 40, 430, [[0, 'rgba(255,220,180,.28)'], [.35, 'rgba(255,200,150,.05)'], [.75, 'rgba(0,0,0,.35)'], [1, 'rgba(0,0,0,.8)']], 330, 120); g.fillRect(0, 0, W, H);
    g.fillStyle = k.ramp(g, 0, 0, 0, H, [[0, 'rgba(0,0,0,0)'], [.6, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.45)']]); g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(255,225,190,.35)'; g.lineWidth = 6; g.beginPath(); g.moveTo(140, 120); g.bezierCurveTo(240, 50, 420, 40, 520, 60); g.stroke(); g.restore();
  }, 2);
  return { ball, W, H };
}
export function draw(k, t, s) {
  const back = k.layer('back');
  const cx = 540, cy = 860, turn = -16 * Math.PI / 180;
  back.save(); back.translate(cx, cy + 250); back.scale(1, .2); back.filter = k.blur(24); back.fillStyle = 'rgba(0,0,0,.75)'; back.beginPath(); back.arc(0, 0, 360, 0, 7); back.fill(); back.restore();
  back.save(); back.translate(cx, cy); back.rotate(turn); back.drawImage(s.ball, -s.W / 2, -s.H / 2, s.W, s.H);
  // laces along the top seam: one long, eight across
  const lace = (x0, y0, x1, y1, c, w) => { back.lineCap = 'round'; back.strokeStyle = 'rgba(0,0,0,.45)'; back.lineWidth = w + 6; back.beginPath(); back.moveTo(x0 + 3, y0 + 5); back.lineTo(x1 + 3, y1 + 5); back.stroke(); back.strokeStyle = c; back.lineWidth = w; back.beginPath(); back.moveTo(x0, y0); back.lineTo(x1, y1); back.stroke(); };
  const seam = (x) => -s.H / 2 + 110 + (x * x) / 2400;
  lace(-150, seam(-150), 150, seam(150), '#e9dcc3', 12);
  for (let i = 0; i < 8; i++) { const x = -140 + i * 40; lace(x, seam(x) - 30, x, seam(x) + 30, i === 0 ? '#ff7a35' : '#f1e6d0', 15); }
  back.filter = k.blur(10); back.globalAlpha = .7; lace(-140, seam(-140) - 30, -140, seam(-140) + 30, '#ff7a35', 22); back.filter = 'none'; back.globalAlpha = 1;
  back.restore();
  const type = k.layer('type');
  k.text(type, 'FIRST STRING', 540, 1300, { font: 'alfa', size: k.fill('FIRST STRING', 900, 'alfa'), align: 'center', color: '#f4ead6', edge: '#05070d', edgeWidth: 8 });
  k.text(type, 'SPORTS', 540, 1392, { font: 'inter', size: 54, align: 'center', track: .55, color: '#ff7a35' });
  type.fillStyle = '#ff7a35'; type.fillRect(90, 1372, 220, 5); type.fillRect(770, 1372, 220, 5);
  const sky = k.pass(`vec4 pixel(vec2 p){ float d=length((p-vec2(540.,520.))*vec2(1.,.8)); vec3 c=mix(lit,dark,smoothstep(0.,820.,d)); float beam=smoothstep(380.,0.,abs(p.x-540.+(p.y-200.)*.05))*smoothstep(1500.,300.,p.y); c+=beam*.07*vec3(1.,.9,.75)*(.7+.3*fb(p*vec2(.02,.002)+t*.2)); return vec4(c,1.); }`, { lit: '#22324f', dark: '#04060c' }, { to: 'sky', size: .5 });
  k.finish([sky, 'back', 'type'], { glow: .3, from: .5, print: .25, grain: .035, vignette: .35 });
}
