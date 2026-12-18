/* Running on fumes. The view from the driver's seat of a Rams-blue convertible, top down, rolling west on a palm-lined LA
   boulevard into the sunset. Across the top of the windshield is a tinted sun strip with the name on it. Below it, the dash:
   padded blue leather, a chrome strip, and the big fuel gauge. Its needle has dropped from F to the playoff odds, out of the
   whole sweep from E to F, and the low-fuel lamp burns amber beside it.
   A place for a film: the camera can look out at the road ahead, down along the dash at the other gauges, or into the mirror. */
const W = 1080, H = 1920;
const HZ = 566, VX = 612, F = 900, CAM = 1.25;     // the horizon, the boulevard's vanishing point, the lens and the eye's height in metres
const TOP = 214, DASH = 700;                       // the windshield's top rail, and the top of the dash
const GX = 540, GY = 1062, GR = 286;               // the fuel gauge: its centre and the outside of its chrome bezel
const FACE = GR - 40;                              // the dial inside the bezel
const SUN = [640, 508], LAMP = [GX - 150, GY + 104];   // the low sun, straight down the road, and the low-fuel lamp on the dial
const P = (X, Z, Y = 0) => [VX + X * F / Z, HZ + (CAM - Y) * F / Z];
const pane = (g) => { g.beginPath(); g.moveTo(40, DASH + 40); g.lineTo(118, TOP); g.lineTo(962, TOP); g.lineTo(1040, DASH + 40); g.closePath(); };
const angle = (f) => Math.PI * (1 - f);            // E is on the left, F on the right, over the top
const dial = (f, r) => [GX + Math.cos(angle(f)) * r, GY - Math.sin(angle(f)) * r];

/* A Mexican fan palm: a tall thin trunk that leans a little, a skirt of dead leaves, and a spiky crown. One colour. */
function palm(g, r, x, y, h, color) {
  const lean = (r() - .5) * .09, tx = x + lean * h, ty = y - h, w0 = Math.max(.7, h * .021), w1 = Math.max(.5, h * .012), s = h * .16;
  g.fillStyle = color; g.strokeStyle = color; g.lineCap = 'round';
  g.beginPath(); g.moveTo(x - w0, y); g.quadraticCurveTo(x + lean * h * .3 - w0, y - h * .6, tx - w1, ty); g.lineTo(tx + w1, ty); g.quadraticCurveTo(x + lean * h * .3 + w0, y - h * .6, x + w0, y); g.fill();
  g.beginPath(); g.moveTo(tx - s * .13, ty - s * .05); g.quadraticCurveTo(tx - s * .19, ty + s * .5, tx, ty + s * .66); g.quadraticCurveTo(tx + s * .19, ty + s * .5, tx + s * .13, ty - s * .05); g.fill();
  for (let i = 0; i < 18; i++) {
    const a = Math.PI * (.9 + 1.2 * i / 17) + (r() - .5) * .24, L = s * (.8 + r() * .45), dx = Math.cos(a), dy = Math.sin(a), droop = L * (.12 + .6 * (1 - Math.abs(dy)));
    const c = [tx + dx * L * .55, ty + dy * L * .6 - L * .1], e = [tx + dx * L, ty + dy * L * .7 + droop];
    g.lineWidth = Math.max(.6, h * .0045); g.beginPath(); g.moveTo(tx, ty); g.quadraticCurveTo(c[0], c[1], e[0], e[1]); g.stroke();
    for (let u = .3; u <= 1.001; u += .065) {
      const px = (1 - u) ** 2 * tx + 2 * (1 - u) * u * c[0] + u * u * e[0], py = (1 - u) ** 2 * ty + 2 * (1 - u) * u * c[1] + u * u * e[1], ll = L * .22 * (1.15 - u * .7);
      g.lineWidth = Math.max(.45, h * .0026);
      for (const side of [-1, 1]) { const b = a + side * .55; g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.cos(b) * ll * .55, py + Math.sin(b) * ll * .4 + ll * .6); g.stroke(); }
    }
  }
}

/* What is outside: hills on the horizon, the boulevard and its two rows of palms, a few cars ahead. The sky is the shader's. */
function outside(k) {
  return k.canvas(W, 800, (g) => {
    const r = k.rng(12);
    k.land(g, (x) => HZ - 30 + k.hill(x * 1.6, 2, 20) + Math.max(0, 26 - Math.abs(x - SUN[0]) * .1), 0, W, HZ + 2, '#c07488');
    k.land(g, (x) => HZ - 12 + k.hill(x * 2.4, 6, 10) + Math.max(0, 10 - Math.abs(x - SUN[0]) * .05), 0, W, HZ + 2, '#844a7c');
    // the road, its curbs and its lines, with the low sun on it
    const poly = (pts, fill) => { g.fillStyle = fill; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.fill(); };
    g.fillStyle = k.ramp(g, 0, HZ, 0, 800, [[0, '#8a5a7c'], [.06, '#4a2e5c'], [.4, '#22163a'], [1, '#150e28']]); g.fillRect(0, HZ, W, 800 - HZ);
    poly([P(-9, 900), P(9, 900), P(9, 3), P(-9, 3)], k.ramp(g, 0, HZ, 0, 800, [[0, '#c08070'], [.05, '#6a3c5a'], [.35, '#2e1f44'], [1, '#1a1230']]));
    for (const X of [-9.2, 9.2]) poly([P(X - .25, 900, .15), P(X + .25, 900, .15), P(X + .25, 3, .15), P(X - .25, 3, .15)], '#9a6a7a');
    for (const X of [-.18, .18]) poly([P(X - .07, 900), P(X + .07, 900), P(X + .07, 3), P(X - .07, 3)], '#ffc86a');
    for (const X of [-4.5, 4.5]) for (let z = 4; z < 600; z *= 1.22) poly([P(X - .07, z * 1.08), P(X + .07, z * 1.08), P(X + .07, z), P(X - .07, z)], '#e8c8b0');
    g.save(); g.globalCompositeOperation = 'lighter'; g.beginPath(); const sx = SUN[0]; g.moveTo(sx - 30, HZ); g.lineTo(sx + 30, HZ); g.lineTo(sx + 420, 800); g.lineTo(sx - 300, 800); g.closePath();
    g.fillStyle = k.ramp(g, 0, HZ, 0, 800, [[0, 'rgba(255,170,90,.55)'], [.3, 'rgba(255,140,80,.18)'], [1, 'rgba(255,120,80,0)']]); g.fill(); g.restore();
    // two cars far ahead, small and dark against the light, with their tail lights
    for (const [X, Z] of [[-2.4, 150], [2.3, 240]]) {
      const [x0, y0] = P(X - .9, Z), [x1] = P(X + .9, Z), [, y1] = P(X, Z, 1.35), [, y2] = P(X, Z, .75), w = x1 - x0;
      g.fillStyle = '#2a1636'; g.beginPath(); g.roundRect(x0, y1, w, y0 - y1, w * .14); g.fill();
      for (const sx of [x0 + w * .06, x1 - w * .2]) { g.fillStyle = '#ff4a30'; g.fillRect(sx, y2, w * .14, (y0 - y1) * .16); g.fillStyle = 'rgba(255,60,40,.25)'; g.beginPath(); g.arc(sx + w * .07, y2, w * .3, 0, 7); g.fill(); }
    }
    // the palms, every so often along both curbs, from the far ones to the near ones, fading into the haze with distance
    const rows = [];
    for (const X of [-12.5, 12.5]) for (let Z = 13 + r() * 6; Z < 520; Z += 17 + r() * 7) rows.push([X + (r() - .5) * .8, Z, 14 + r() * 9]);
    for (const [X, Z, tall] of rows.sort((a, b) => b[1] - a[1])) {
      const [x, y] = P(X, Z), haze = Math.min(1, Math.pow(Z / 300, .65));
      palm(g, r, x, y, tall * F / Z, k.blend('#12081f', '#c87890', haze * .92));
    }
    k.stipple(g, k.rng(3), 50000, (x, y) => [y > HZ ? .35 : .15, '#0a0418', .25]);
  }, 2);
}

/* The car: windshield tint and sun strip, the frame, the dash with its leather, chrome and gauges. Painted once. */
function car(k) {
  return k.canvas(W, H, (g) => {
    const r = k.rng(5);
    // the glass: a faint tint, and the sun strip along its top
    g.save(); pane(g); g.clip();
    g.fillStyle = 'rgba(40,70,120,.10)'; g.fillRect(0, 0, W, H);
    g.fillStyle = k.ramp(g, 0, TOP, 0, TOP + 222, [[0, 'rgba(4,22,100,.93)'], [.5, 'rgba(12,44,150,.78)'], [.96, 'rgba(28,66,186,.5)'], [1, 'rgba(28,66,186,0)']]); g.fillRect(0, TOP, W, 218);
    g.fillStyle = 'rgba(255,200,140,.4)'; g.fillRect(0, TOP + 214, W, 2);
    g.fillStyle = k.ramp(g, 0, DASH - 160, 0, DASH + 40, [[0, 'rgba(80,110,200,0)'], [1, 'rgba(80,110,200,.16)']]); g.fillRect(0, DASH - 160, W, 200);     // the dash, faint in the glass
    g.restore();
    // the frame: chrome pillars and the top rail
    const chrome = (x0, y0, x1, y1) => k.ramp(g, x0, y0, x1, y1, [[0, '#1a1c34'], [.25, '#8a8fb4'], [.42, '#ffe2bc'], [.55, '#ffffff'], [.7, '#7d86ac'], [1, '#14162c']]);
    g.lineCap = 'round';
    for (const [a, b, c, d] of [[40, DASH + 40, 118, TOP], [1040, DASH + 40, 962, TOP]]) { g.strokeStyle = chrome(a - 14, 0, a + 14, 0); g.lineWidth = 26; g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); }
    g.strokeStyle = chrome(0, TOP - 13, 0, TOP + 13); g.lineWidth = 24; g.beginPath(); g.moveTo(118, TOP); g.lineTo(962, TOP); g.stroke();
    // the leather pad along the top of the dash, with the sunset on its edge and a seam
    const pad = (x) => DASH + 26 * ((x - 540) / 540) ** 2;
    g.fillStyle = k.ramp(g, 0, DASH - 10, 0, DASH + 96, [[0, '#2a4ab0'], [.12, '#11307e'], [.5, '#0a1c56'], [1, '#040b26']]); g.beginPath(); g.moveTo(-10, pad(-10) - 8); for (let x = -10; x <= W + 10; x += 10) g.lineTo(x, pad(x) - 8); g.lineTo(W + 10, DASH + 104); g.lineTo(-10, DASH + 104); g.fill();
    g.strokeStyle = 'rgba(255,190,120,.85)'; g.lineWidth = 3; g.beginPath(); for (let x = -10; x <= W + 10; x += 10) g.lineTo(x, pad(x) - 7); g.stroke();
    g.setLineDash([9, 7]); g.strokeStyle = 'rgba(170,190,255,.35)'; g.lineWidth = 2; g.beginPath(); for (let x = -10; x <= W + 10; x += 10) g.lineTo(x, pad(x) + 20); g.stroke(); g.setLineDash([]);
    // the chrome strip
    g.fillStyle = k.ramp(g, 0, DASH + 96, 0, DASH + 122, [[0, '#2a2c48'], [.3, '#ffd8b0'], [.45, '#ffffff'], [.62, '#6a72a0'], [1, '#101228']]); g.fillRect(0, DASH + 96, W, 26);
    // the face of the dash: glossy royal blue in the shade, with the sky's light in it
    g.fillStyle = k.ramp(g, 0, DASH + 122, 0, H, [[0, '#1a48b8'], [.08, '#103592'], [.45, '#0a2468'], [1, '#040e30']]); g.fillRect(0, DASH + 122, W, H);
    g.fillStyle = k.ramp(g, 0, DASH + 122, 0, DASH + 260, [[0, 'rgba(255,170,120,.22)'], [1, 'rgba(255,170,120,0)']]); g.fillRect(0, DASH + 122, W, 140);
    g.save(); g.globalCompositeOperation = 'lighter'; g.filter = k.blur(30);
    g.fillStyle = 'rgba(255,150,110,.16)'; g.beginPath(); g.ellipse(860, 900, 420, 70, -.18, 0, 7); g.fill();
    g.fillStyle = 'rgba(110,150,255,.10)'; g.beginPath(); g.ellipse(200, 1420, 380, 60, -.12, 0, 7); g.fill(); g.restore();
    // the gauges at the edges, half out of the picture: a speedometer and a temperature gauge
    const bezel = (x, y, R, face) => {
      g.fillStyle = 'rgba(2,6,24,.55)'; g.beginPath(); g.arc(x + 6, y + 14, R + 6, 0, 7); g.fill();
      g.fillStyle = k.ramp(g, x - R, y - R, x + R * .6, y + R, [[0, '#ffffff'], [.18, '#ffd6a8'], [.4, '#7a82aa'], [.7, '#181a34'], [1, '#8a92c0']]); g.beginPath(); g.arc(x, y, R, 0, 7); g.fill();
      g.fillStyle = k.ramp(g, x - R, y - R, x + R * .6, y + R, [[0, '#141630'], [.5, '#6a7298'], [.8, '#f0f0ff'], [1, '#9aa0c8']]); g.beginPath(); g.arc(x, y, R - 16, 0, 7); g.fill();
      g.fillStyle = k.ball(g, x, y, face, [[0, '#101c44'], [.75, '#070d26'], [1, '#02040e']], x, y - face * .3); g.beginPath(); g.arc(x, y, face, 0, 7); g.fill();
    };
    bezel(-34, 1034, 236, 200); bezel(1114, 1034, 236, 200);
    g.strokeStyle = 'rgba(248,234,208,.8)'; g.lineCap = 'butt';
    for (const [x, y, a0, a1, n] of [[-34, 1034, -.6, .9, 16], [1114, 1034, 2.3, 3.8, 10]]) for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n, big = i % 4 === 0; g.lineWidth = big ? 5 : 2.5; g.beginPath(); g.moveTo(x + Math.cos(a) * 184, y - Math.sin(a) * 184); g.lineTo(x + Math.cos(a) * (big ? 150 : 164), y - Math.sin(a) * (big ? 150 : 164)); g.stroke(); }
    // the fuel gauge: a shadow, a turned chrome bezel and the dark dial
    g.fillStyle = 'rgba(2,6,24,.6)'; g.filter = k.blur(14); g.beginPath(); g.arc(GX + 10, GY + 22, GR + 8, 0, 7); g.fill(); g.filter = 'none';
    g.fillStyle = k.ramp(g, GX - GR, GY - GR, GX + GR * .7, GY + GR, [[0, '#ffffff'], [.14, '#ffe0b4'], [.32, '#9aa2c8'], [.62, '#1c1e3a'], [.86, '#5a6290'], [1, '#c8cce8']]); g.beginPath(); g.arc(GX, GY, GR, 0, 7); g.fill();
    for (let i = 0; i < 180; i++) { const a = i / 180 * Math.PI * 2; g.strokeStyle = `rgba(${i % 2 ? '255,255,255' : '10,12,30'},.10)`; g.lineWidth = 2; g.beginPath(); g.moveTo(GX + Math.cos(a) * (GR - 2), GY + Math.sin(a) * (GR - 2)); g.lineTo(GX + Math.cos(a) * (GR - 18), GY + Math.sin(a) * (GR - 18)); g.stroke(); }
    g.fillStyle = k.ramp(g, GX - GR, GY - GR, GX + GR * .7, GY + GR, [[0, '#0c0e24'], [.45, '#4a5280'], [.78, '#eef0ff'], [1, '#a0a8d0']]); g.beginPath(); g.arc(GX, GY, GR - 20, 0, 7); g.fill();
    g.fillStyle = k.ball(g, GX, GY, FACE, [[0, '#13214e'], [.7, '#081232'], [.93, '#040918'], [1, '#010208']], GX, GY - FACE * .25); g.beginPath(); g.arc(GX, GY, FACE, 0, 7); g.fill();
    for (let rr = 18; rr < FACE; rr += 7) { g.strokeStyle = `rgba(120,150,230,${.025 + .02 * ((rr / 7) % 2)})`; g.lineWidth = 3; g.beginPath(); g.arc(GX, GY, rr, 0, 7); g.stroke(); }
    g.fillStyle = k.ramp(g, 0, GY - FACE, 0, GY - FACE + 90, [[0, 'rgba(0,0,8,.7)'], [1, 'rgba(0,0,8,0)']]); g.beginPath(); g.arc(GX, GY, FACE, 0, 7); g.fill();     // the bezel's shadow on the dial
    // the marks, glowing a little, from E to F
    for (let i = 0; i <= 16; i++) {
      const f = i / 16, big = i % 4 === 0, [x0, y0] = dial(f, FACE - 22), [x1, y1] = dial(f, FACE - (big ? 66 : 46));
      g.strokeStyle = '#fbeacb'; g.lineWidth = big ? 9 : 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
    }
    g.strokeStyle = 'rgba(251,234,203,.5)'; g.lineWidth = 2; g.beginPath(); g.arc(GX, GY, FACE - 22, Math.PI, 0); g.stroke();
    // a fuel pump on the dial
    const pump = (x, y, s, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x - s * .5, y - s * .7, s * .62, s * 1.2, s * .08); g.fill(); g.fillStyle = 'rgba(0,0,0,.65)'; g.fillRect(x - s * .38, y - s * .55, s * .38, s * .3); g.fillStyle = c; g.fillRect(x - s * .62, y + s * .5, s * .86, s * .14); g.strokeStyle = c; g.lineWidth = s * .1; g.beginPath(); g.moveTo(x + s * .12, y - s * .3); g.lineTo(x + s * .42, y - s * .2); g.lineTo(x + s * .42, y + s * .3); g.lineTo(x + s * .56, y + s * .3); g.lineTo(x + s * .56, y - s * .45); g.stroke(); };
    pump(GX, GY - 118, 46, '#fbeacb');
    // the low-fuel lamp, on the dial near E: a faceted amber jewel with a dark pump in it
    const [lx, ly] = LAMP;
    g.fillStyle = k.ramp(g, lx - 30, ly - 30, lx + 26, ly + 30, [[0, '#ffffff'], [.3, '#a0a8cc'], [.7, '#1a1c38'], [1, '#9098c0']]); g.beginPath(); g.arc(lx, ly, 31, 0, 7); g.fill();
    for (let i = 0; i < 8; i++) { const a0 = i * Math.PI / 4, a1 = a0 + Math.PI / 4; g.fillStyle = ['#ffb43a', '#ff8a10', '#ffd070', '#ffa020'][i % 4]; g.beginPath(); g.moveTo(lx, ly); g.arc(lx, ly, 24, a0, a1); g.fill(); }
    pump(lx + 2, ly + 2, 24, '#5a2400');
    // a row of chrome knobs in their bezels, low on the dash
    for (const x of [300, 420, 660, 780]) { const y = 1700; g.fillStyle = k.ramp(g, x - 44, y - 44, x + 40, y + 44, [[0, '#ffffff'], [.4, '#6a72a0'], [1, '#0c0e22']]); g.beginPath(); g.arc(x, y, 44, 0, 7); g.fill(); g.fillStyle = '#040a24'; g.beginPath(); g.arc(x, y, 38, 0, 7); g.fill(); g.fillStyle = k.ball(g, x, y, 30, [[0, '#ffffff'], [.25, '#d8dcf4'], [.6, '#5a628e'], [1, '#14162e']], x - 10, y - 14); g.beginPath(); g.arc(x, y, 30, 0, 7); g.fill(); }
    k.stipple(g, r, 90000, (x, y) => [y > DASH ? .35 : 0, '#000412', .3]);
  }, 2);
}

/* The steering wheel's rim, near and out of focus, low on the left. */
const wheel = (k) => k.canvas(W, H, (g) => {
  const cx = 250, cy = 2420, R = 900;
  g.filter = k.blur(4); g.lineCap = 'butt';
  g.strokeStyle = 'rgba(0,2,12,.45)'; g.lineWidth = 90; g.beginPath(); g.arc(cx + 10, cy - 30, R, Math.PI * 1.05, Math.PI * 1.95); g.stroke();      // its shadow on the dash
  g.strokeStyle = k.ramp(g, 0, cy - R - 40, 0, cy - R + 40, [[0, '#2a3a7c'], [.3, '#0e1636'], [1, '#02040e']]); g.lineWidth = 72; g.beginPath(); g.arc(cx, cy, R, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
  g.strokeStyle = 'rgba(255,196,140,.7)'; g.lineWidth = 5; g.beginPath(); g.arc(cx, cy, R + 30, Math.PI * 1.28, Math.PI * 1.7); g.stroke();
  for (let a = Math.PI * 1.1; a < Math.PI * 1.9; a += .022) { g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(cx + Math.cos(a) * (R - 34), cy + Math.sin(a) * (R - 34)); g.lineTo(cx + Math.cos(a) * (R - 14), cy + Math.sin(a) * (R - 14)); g.stroke(); }   // the finger grips
});

export function setup(k) { return { odds: k.stat('rams_playoff_odds'), outside: outside(k), car: car(k), wheel: wheel(k) }; }

const SKY = `
vec4 pixel(vec2 p){
  float q=clamp(p.y/hz,0.,1.2);
  vec3 c=mix(vec3(.025,.050,.190),vec3(.080,.150,.460),smoothstep(0.,.40,q));
  c=mix(c,vec3(.500,.290,.560),smoothstep(.40,.74,q));
  c=mix(c,vec3(1.,.500,.290),smoothstep(.70,.90,q));
  c=mix(c,vec3(1.,.790,.470),smoothstep(.90,1.,q));
  float d=length(p-sun);
  c+=vec3(1.,.60,.30)*exp(-d/260.)*.55+vec3(1.,.86,.6)*exp(-d/70.)*.45;
  c=mix(c,vec3(1.,.97,.86),smoothstep(46.,41.,d));
  float cl=fb(vec2(p.x*.0015+t*.006,p.y*.012));
  c=mix(c,mix(vec3(.24,.15,.40),vec3(1.,.58,.44),smoothstep(.45,.98,q)),smoothstep(.56,.80,cl)*.65*smoothstep(.12,.7,q)*smoothstep(1.02,.9,q));
  vec2 g=floor(p/5.); c+=step(.996,h(g))*(1.-q)*(1.-q)*.55*smoothstep(.5,.1,length(fract(p/5.)-.5));
  c=over(c,at(far,p));
  return vec4(c,1.); }`;

export function draw(k, t, s) {
  const { odds } = s, far = k.layer('far'), dash = k.layer('dash'), face = k.layer('face'), gloss = k.layer('gloss'), near = k.layer('near'), type = k.layer('type');
  far.drawImage(s.outside, 0, 0, W, 800); dash.drawImage(s.car, 0, 0, W, H);

  /* the dial's words, under the needle and the glass */
  const [ex, ey] = dial(0, FACE - 106), [fx, fy] = dial(1, FACE - 106);
  k.text(face, 'E', ex, ey + 22, { font: 'gauge', size: 64, align: 'center', color: '#fbeacb' });
  k.text(face, 'F', fx, fy + 22, { font: 'gauge', size: 64, align: 'center', color: '#fbeacb' });
  k.text(face, k.say('{}%', odds), GX, GY + 150, { font: 'gauge', size: 150, align: 'center', color: '#ffb020', track: .02 });
  k.text(face, 'CHANCE TO MAKE', GX, GY + 188, { font: 'label', size: 25, align: 'center', color: '#fbeacb', track: .16 });
  k.text(face, 'THE PLAYOFFS', GX, GY + 218, { font: 'label', size: 25, align: 'center', color: '#fbeacb', track: .16 });

  /* the needle: down from F to the odds, with its shadow on the dial */
  const f = k.mix(1, odds.value / 100, k.out(t, .15, 1.5)), a = angle(f), ca = Math.cos(a), sa = -Math.sin(a), L = FACE - 30;
  const needle = (g, dx, dy, fill) => { g.fillStyle = fill; g.beginPath(); g.moveTo(GX + dx - sa * 9 - ca * 46, GY + dy + ca * 9 - sa * 46); g.lineTo(GX + dx + ca * L - sa * 2, GY + dy + sa * L + ca * 2); g.lineTo(GX + dx + ca * L + sa * 2, GY + dy + sa * L - ca * 2); g.lineTo(GX + dx + sa * 9 - ca * 46, GY + dy - ca * 9 - sa * 46); g.closePath(); g.fill(); };
  face.save(); face.filter = k.blur(5); needle(face, 12, 16, 'rgba(0,0,6,.65)'); face.restore();
  needle(face, 0, 0, k.ramp(face, GX, GY, GX + ca * L, GY + sa * L, [[0, '#ff7a10'], [.6, '#ffb020'], [1, '#ffe08a']]));
  face.fillStyle = k.ball(face, GX, GY, 34, [[0, '#ffffff'], [.3, '#c8cce8'], [.7, '#3a4270'], [1, '#0a0c20']], GX - 10, GY - 12); face.beginPath(); face.arc(GX, GY, 34, 0, 7); face.fill();

  /* the glass over the dial: the sky in a crescent, and the lamp's glow */
  gloss.save(); gloss.beginPath(); gloss.arc(GX, GY, FACE, 0, 7); gloss.clip();
  gloss.fillStyle = k.ramp(gloss, GX - FACE, GY - FACE, GX, GY, [[0, 'rgba(255,220,190,.30)'], [.5, 'rgba(255,220,190,.06)'], [1, 'rgba(255,220,190,0)']]); gloss.beginPath(); gloss.arc(GX, GY, FACE, Math.PI * .95, Math.PI * 1.75); gloss.arc(GX + 40, GY + 50, FACE * 1.02, Math.PI * 1.75, Math.PI * .95, true); gloss.fill();
  gloss.strokeStyle = 'rgba(255,236,214,.22)'; gloss.lineWidth = 7; gloss.lineCap = 'round'; gloss.beginPath(); gloss.arc(GX, GY, FACE - 14, Math.PI * 1.62, Math.PI * 1.86); gloss.stroke(); gloss.restore();
  const pulse = .8 + .2 * Math.sin(t * 5), [lx, ly] = LAMP;
  gloss.globalCompositeOperation = 'lighter'; gloss.fillStyle = k.ball(gloss, lx, ly, 120, [[0, `rgba(255,170,40,${.6 * pulse})`], [.3, `rgba(255,140,20,${.2 * pulse})`], [1, 'rgba(255,120,0,0)']], lx, ly); gloss.fillRect(lx - 130, ly - 130, 260, 260);
  gloss.fillStyle = k.ball(gloss, GX, GY, 300, [[0, 'rgba(255,170,60,.10)'], [1, 'rgba(255,170,60,0)']], GX, GY); gloss.fillRect(GX - 300, GY - 300, 600, 600);
  gloss.globalCompositeOperation = 'source-over';
  near.drawImage(s.wheel, 0, 0, W, H);

  /* the sun strip: the name, and the question */
  k.text(type, 'RAMS', 540, TOP + 150, { font: 'number', size: k.fill('RAMS', 620), align: 'center', color: '#ffffff', edge: '#061a6e', edgeWidth: 4 });
  k.text(type, 'Enough gas for the playoffs?', 540, TOP + 200, { font: 'label', size: 42, align: 'center', color: '#ffd27a', fit: 760 });

  const view = k.pass(SKY, { far, hz: HZ, sun: SUN }, { to: 'scene' });
  k.finish([view, dash, face, gloss, near, type], { print: .3, paper: .2, grain: .03, vignette: .35, glow: .4, from: .72 });
}
