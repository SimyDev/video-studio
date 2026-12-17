/* With the 144th pick. A pop-art comic panel: the draft podium microphone, in thick black outlines and Ben-Day dots, has just
   called the pick, and the number bursts out of it. A yellow caption box names him, a thought balloon asks the question.
   The light comes from the upper left; the shade is dots, as in a cheap comic printed on newsprint.
   Room for the camera: in on the burst, down the gooseneck to the podium, across to the next panel. */
const W = 1080, H = 1920;
const B = [560, 880];                      // the burst
const M = [262, 1262], MA = -0.62;         // the microphone's head, and where it points

/* Ben-Day dots inside whatever path is clipped: a diagonal grid, the dots bigger where size() says. */
function dots(g, color, step, size, x0 = 0, y0 = 0, x1 = W, y1 = H) {
  g.fillStyle = color;
  for (let y = y0; y < y1; y += step * .7071) {
    const row = Math.round((y - y0) / (step * .7071));
    for (let x = x0 + (row % 2) * step / 2; x < x1; x += step) { const r = size(x, y); if (r > .3) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } }
  }
}

/* A jagged burst, its points a little uneven. */
function burst(g, k, cx, cy, R, r0, n, seed) {
  const r = k.rng(seed); g.beginPath();
  for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2 - Math.PI / 2, rr = i % 2 ? r0 * (.92 + r() * .12) : R * (.86 + r() * .2); g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); }
  g.closePath();
}

const art = (k) => k.canvas(W, H, (g) => {
  g.lineJoin = 'round'; g.lineCap = 'round';
  // the burst: a black shadow, red outside, yellow inside, all outlined
  g.save(); g.translate(16, 16); burst(g, k, ...B, 430, 330, 16, 3); g.fillStyle = '#111'; g.fill(); g.restore();
  burst(g, k, ...B, 430, 330, 16, 3); g.fillStyle = '#e8202a'; g.fill(); g.save(); g.clip(); dots(g, '#a80e18', 16, (x, y) => 2 + 3.5 * Math.max(0, (x - B[0] + y - B[1]) / 500)); g.restore(); g.lineWidth = 10; g.strokeStyle = '#111'; g.stroke();
  burst(g, k, ...B, 336, 262, 13, 8); g.fillStyle = '#ffe21a'; g.fill(); g.save(); g.clip(); dots(g, '#f4a400', 14, (x, y) => 1 + 3.2 * Math.max(0, (x - B[0] + y - B[1]) / 340)); g.restore(); g.lineWidth = 8; g.stroke();
  // the podium, low on the left: navy, a red band, a white star or two
  g.save(); g.beginPath(); g.moveTo(-20, 1560); g.lineTo(560, 1560); g.lineTo(600, 1940); g.lineTo(-20, 1940); g.closePath();
  g.fillStyle = '#1c3c8c'; g.fill(); g.clip(); dots(g, '#0e2258', 15, (x, y) => 1.5 + 4 * (x / 600)); g.fillStyle = '#e8202a'; g.fillRect(-20, 1600, 640, 46); g.restore();
  g.lineWidth = 10; g.strokeStyle = '#111'; g.beginPath(); g.moveTo(-20, 1560); g.lineTo(560, 1560); g.lineTo(600, 1940); g.stroke(); g.beginPath(); g.moveTo(-20, 1600); g.lineTo(565, 1600); g.moveTo(-20, 1646); g.lineTo(572, 1646); g.lineWidth = 6; g.stroke();
  g.fillStyle = '#e9eef8'; g.fillRect(-20, 1546, 600, 18); g.strokeRect(-20, 1546, 600, 18);
  // the gooseneck, from the podium up to the microphone: black, a grey line of light, rings
  const [hx, hy] = [M[0] + Math.cos(MA) * -250, M[1] + Math.sin(MA) * -250];
  const C = [230, 1556, 236, 1490, 150, 1470];
  const neck = () => { g.beginPath(); g.moveTo(C[0], C[1]); g.bezierCurveTo(C[2], C[3], C[4], C[5], hx, hy); };
  neck(); g.lineWidth = 40; g.strokeStyle = '#111'; g.stroke(); neck(); g.lineWidth = 24; g.strokeStyle = '#5a6270'; g.stroke();
  g.save(); g.translate(-5, -4); neck(); g.lineWidth = 6; g.strokeStyle = '#d8dee8'; g.stroke(); g.restore();
  for (let i = 1; i < 14; i++) { const q = i / 14, a = 1 - q, x = a * a * a * C[0] + 3 * a * a * q * C[2] + 3 * a * q * q * C[4] + q * q * q * hx, y = a * a * a * C[1] + 3 * a * a * q * C[3] + 3 * a * q * q * C[5] + q * q * q * hy; g.fillStyle = '#111'; g.beginPath(); g.ellipse(x, y, 13, 4, -.6, 0, 7); g.fill(); }
  // the microphone, turned toward the burst
  g.save(); g.translate(...M); g.rotate(MA);
  g.fillStyle = '#111'; g.beginPath(); g.roundRect(-262, -56, 230, 112, 20); g.fill();
  g.fillStyle = k.ramp(g, 0, -50, 0, 50, [[0, '#7a8290'], [.3, '#3a404a'], [1, '#1a1c22']]); g.beginPath(); g.roundRect(-254, -48, 216, 96, 16); g.fill();
  g.fillStyle = '#d8dee8'; g.fillRect(-240, -38, 180, 8);
  g.fillStyle = '#111'; g.beginPath(); g.roundRect(-52, -82, 50, 164, 10); g.fill(); g.fillStyle = '#c8ced8'; g.beginPath(); g.roundRect(-46, -76, 38, 152, 8); g.fill(); g.fillStyle = '#ffffff'; g.fillRect(-40, -70, 10, 140);
  const head = () => { g.beginPath(); g.roundRect(-14, -112, 270, 224, 112); };
  head(); g.fillStyle = '#e4e8ee'; g.fill();
  g.save(); head(); g.clip();
  g.strokeStyle = '#7a8494'; g.lineWidth = 3; for (let x = -260; x < 300; x += 22) { g.beginPath(); g.moveTo(x, -120); g.lineTo(x + 240, 120); g.moveTo(x + 240, -120); g.lineTo(x, 120); g.stroke(); }
  g.restore();
  // the shade on its lower side, in dots, and a hard white highlight on its upper side
  g.save(); head(); g.clip(); g.beginPath(); g.rect(-20, 10, 300, 120); g.clip(); dots(g, '#2a3242', 13, (x, y) => 1.2 + (y - 10) / 22, -20, 4, 280, 120); g.restore();
  g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(80, -62, 92, 22, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(190, -54, 18, 12, 0, 0, 7); g.fill();
  head(); g.lineWidth = 10; g.strokeStyle = '#111'; g.stroke();
  g.restore();
  // the thought balloon, white, in puffs, with three small puffs trailing down to the left
  const puffs = [[600, 470, 90], [690, 410, 100], [800, 410, 96], [890, 460, 84], [860, 540, 88], [740, 560, 96], [620, 548, 84], [560, 500, 64]];
  g.fillStyle = '#111'; for (const [x, y, r] of puffs) { g.beginPath(); g.arc(x, y, r + 9, 0, 7); g.fill(); }
  g.fillStyle = '#ffffff'; for (const [x, y, r] of puffs) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  g.save(); g.beginPath(); for (const [x, y, r] of puffs) { g.moveTo(x + r, y); g.arc(x, y, r, 0, 7); } g.clip(); dots(g, '#c8d4e4', 12, (x, y) => (y - 470) / 26, 480, 360, 1000, 660); g.restore();
  // the caption box, yellow, a little crooked, with a hard black shadow
  const box = (x, y, w, h, turn, fill) => { g.save(); g.translate(x, y); g.rotate(turn); g.fillStyle = '#111'; g.fillRect(10, 10, w, h); g.fillStyle = fill; g.fillRect(0, 0, w, h); g.lineWidth = 8; g.strokeStyle = '#111'; g.strokeRect(0, 0, w, h); g.restore(); };
  box(76, 190, 560, 170, -.05, '#ffe21a');
  box(470, 1258, 480, 100, .03, '#ffffff');
  // the panel's own border, and the white gutter of the page around it
  g.fillStyle = '#f6f1e4'; g.fillRect(0, 0, W, 40); g.fillRect(0, H - 40, W, 40); g.fillRect(0, 0, 30, H); g.fillRect(W - 30, 0, 30, H);
  g.lineWidth = 10; g.strokeStyle = '#111'; g.strokeRect(30, 40, W - 60, H - 80);
}, 1);

/* The background behind it all: blue rays out of the burst, and Ben-Day dots that grow toward the edges. */
const BACK = `
vec4 pixel(vec2 p){
  vec2 d=p-vec2(bx,by); float a=atan(d.y,d.x)+t*.04, r=length(d);
  float ray=step(.5,fract(a*22./6.2832));
  vec3 c=mix(vec3(.30,.72,.95),vec3(.50,.84,1.),ray);
  vec2 q=mat2(.7071,-.7071,.7071,.7071)*p/17.; vec2 f=fract(q)-.5;
  float rad=.12+.26*smoothstep(250.,1100.,r)+.1*smoothstep(0.,900.,p.x-p.y*.3);
  float pip=smoothstep(rad+.04,rad-.04,length(f));
  c=mix(c,vec3(.08,.38,.74),pip*.85);
  c=over(c,at(art,p)); c=over(c,at(fx,p));
  return vec4(c,1.); }`;

export function setup(k) { return { art: art(k) }; }

export function draw(k, t, s) {
  const pick = k.stat('shedeur_draft_pick');
  const art = k.layer('art'), fx = k.layer('fx'), type = k.layer('type');
  // the whole drawing shakes a little, the way a burst does
  const kick = 1 + .015 * Math.sin(t * 9) * Math.exp(-((t % 1.2)) * 2);
  art.save(); art.translate(B[0], B[1]); art.scale(kick, kick); art.translate(-B[0], -B[1]); art.drawImage(s.art, 0, 0, W, H); art.restore();
  // sound marks: the arcs of what the microphone just said, rolling out of its head toward the burst
  const tip = [M[0] + Math.cos(MA) * 290, M[1] + Math.sin(MA) * 290];
  fx.lineCap = 'round'; fx.strokeStyle = '#111';
  for (let i = 0; i < 3; i++) { const q = (t * .9 + i / 3) % 1, r = 24 + q * 110; fx.lineWidth = 11 * (1 - q * .7); fx.beginPath(); fx.arc(tip[0] - Math.cos(MA) * 30, tip[1] - Math.sin(MA) * 30, r, MA - .55, MA + .55); fx.stroke(); }
  // the words: him in the caption box, the question in the balloon, the pick in the burst, what it counts in the box under it
  k.text(type, 'SHEDEUR', 350, 320, { font: 'label', size: 150, color: '#111111', align: 'center', fit: 500, turn: -2.9 });
  k.text(type, 'THE NEXT', 728, 452, { font: 'label', size: 76, color: '#111111', align: 'center', fit: 300 });
  k.text(type, 'PURDY?', 728, 540, { font: 'label', size: 96, color: '#e8202a', align: 'center', fit: 320, edge: '#111111', edgeWidth: 4 });
  k.text(type, k.say('{}TH!', pick), B[0] + 10, B[1] + 50, { font: 'number', size: 260, color: '#e8202a', align: 'center', fit: 640, edge: '#111111', edgeWidth: 10, turn: -8 });
  k.text(type, pick.label.upper(), 712, 1324, { font: 'label', size: 54, color: '#111111', align: 'center', fit: 430, turn: 1.7 });
  const view = k.pass(BACK, { art, fx, bx: B[0], by: B[1] }, { to: 'view' });
  k.finish([view, type], { print: .05, paper: .55, grain: .03, vignette: .06, glow: 0, from: .95 });
}
