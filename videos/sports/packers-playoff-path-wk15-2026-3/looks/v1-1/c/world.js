/* Porch lights. A Wisconsin porch on a December night, snowed in, with two strings of big old Christmas bulbs. Seattle's hangs from
   the gutter, Green Bay's is clipped along the railing. A bulb that is on is a win, a bulb that is dark is a loss. Bulb for bulb they
   match, until Seattle's eighth is on and Green Bay's is dark. The light comes from the bulbs and the window, the night is blue.
   Room for the camera: along the porch to both sides, in through the window, down to the yard. */
const N0 = 120, STEP = 70;                                    // where the first bulb hangs, and the distance between bulbs
const EAVE = 344, RAIL = 968;

/* A C9 bulb: a socket and a glass teardrop, lit in a colour or dark. Painted pointing down; turned over for the railing. */
function bulb(k, color, lit) {
  return k.canvas(44, 80, (g) => {
    g.fillStyle = k.ramp(g, 12, 0, 32, 0, [[0, '#2f7a4a'], [.35, '#4fae70'], [1, '#123822']]); g.beginPath(); g.roundRect(13, 2, 18, 22, 3); g.fill();
    g.fillStyle = k.alpha('#000000', .35); for (const y of [9, 15]) g.fillRect(13, y, 18, 2);
    const glass = new Path2D(); glass.moveTo(15, 22); glass.bezierCurveTo(4, 34, 2, 50, 10, 62); glass.quadraticCurveTo(18, 76, 22, 78); glass.quadraticCurveTo(26, 76, 34, 62); glass.bezierCurveTo(42, 50, 40, 34, 29, 22); glass.closePath();
    if (lit) {
      g.fillStyle = k.ball(g, 22, 48, 30, [[0, '#fffdf2'], [.25, k.blend(color, '#ffffff', .6)], [.7, color], [1, k.blend(color, '#000000', .35)]], 20, 44); g.fill(glass);
      g.fillStyle = k.alpha('#ffffff', .85); g.beginPath(); g.ellipse(15, 40, 3, 9, .3, 0, 7); g.fill();
    } else {
      g.fillStyle = k.ball(g, 22, 48, 30, [[0, k.blend(color, '#40465a', .75)], [.7, k.blend(color, '#1c2030', .8)], [1, '#0c0f18']], 14, 38); g.fill(glass);
      g.strokeStyle = k.alpha('#ffffff', .25); g.lineWidth = 1.5; g.stroke(glass);
      g.fillStyle = k.alpha('#d8e0ff', .45); g.beginPath(); g.ellipse(15, 40, 2.5, 8, .3, 0, 7); g.fill();
    }
  }, 2);
}

/* The porch, painted once: snow on the roof, the gutter with icicles, the siding, the lit window with a tree in it, posts, railing,
   and the yard of snow in front. Light from the window, the rest left for the bulbs to light. */
function porch(k) {
  const r = k.rng(21);
  const c = k.canvas(1080, 1920, (g) => {
    // the siding
    for (let y = EAVE; y < RAIL + 160; y += 34) { g.fillStyle = k.ramp(g, 0, y, 0, y + 34, [[0, '#18223f'], [.85, '#22305a'], [1, '#0d1328']]); g.fillRect(0, y, 1080, 34); }
    g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = k.ball(g, 340, 650, 520, [[0, k.alpha('#ff9d3c', .4)], [.5, k.alpha('#ff9d3c', .1)], [1, k.alpha('#ff9d3c', 0)]], 340, 650); g.fillRect(0, EAVE, 1080, 760); g.restore();
    // the window: a warm room with a tree in it
    const [wx, wy, ww, wh] = [178, 470, 330, 360];
    g.fillStyle = k.ramp(g, 0, wy, 0, wy + wh, [[0, '#ffcf7a'], [.6, '#f09a3e'], [1, '#a04a1c']]); g.fillRect(wx, wy, ww, wh);
    g.fillStyle = k.ball(g, wx + 240, wy + 200, 200, [[0, k.alpha('#fff0c0', .9)], [1, k.alpha('#fff0c0', 0)]], wx + 240, wy + 200); g.fillRect(wx, wy, ww, wh);
    g.fillStyle = '#3a1a0c'; g.beginPath(); g.moveTo(wx + 150, wy + 70); for (let i = 0; i <= 6; i++) { const y = wy + 70 + i * 44, w = 18 + i * 20; g.lineTo(wx + 150 + w, y + 40); g.lineTo(wx + 150 + w * .55, y + 40); } g.lineTo(wx + 158, wy + wh); g.lineTo(wx + 142, wy + wh);
    for (let i = 6; i >= 0; i--) { const y = wy + 70 + i * 44, w = 18 + i * 20; g.lineTo(wx + 150 - w * .55, y + 40); g.lineTo(wx + 150 - w, y + 40); } g.closePath(); g.fill();
    for (let i = 0; i < 26; i++) { const y = wy + 110 + r() * 250, w = (y - wy - 70) * .4; g.fillStyle = ['#fff1b0', '#ff6a5a', '#7fe0a0', '#ffd23a'][i % 4]; g.beginPath(); g.arc(wx + 150 + (r() - .5) * w * 1.6, y, 3, 0, 7); g.fill(); }
    g.fillStyle = '#5a2a14'; g.fillRect(wx, wy, 46, wh); g.fillRect(wx + ww - 46, wy, 46, wh);                      // curtains
    g.fillStyle = k.alpha('#ffb060', .35); for (let x = wx + 8; x < wx + 46; x += 10) g.fillRect(x, wy, 2, wh);
    g.fillStyle = '#e9e1d2'; for (const x of [wx - 14, wx + ww / 2 - 5, wx + ww]) g.fillRect(x, wy - 14, x === wx + ww / 2 - 5 ? 10 : 14, wh + 28); g.fillRect(wx - 14, wy - 14, ww + 28, 14); g.fillRect(wx - 14, wy + wh / 2 - 5, ww + 28, 10);
    g.fillStyle = '#e9e1d2'; g.fillRect(wx - 26, wy + wh, ww + 52, 16);
    g.fillStyle = '#f5f8ff'; g.beginPath(); g.moveTo(wx - 30, wy + wh + 2); for (let x = wx - 30; x <= wx + ww + 30; x += 12) g.lineTo(x, wy + wh - 8 - r() * 8); g.lineTo(wx + ww + 30, wy + wh + 4); g.fill();    // snow on the sill
    g.fillStyle = k.alpha('#7c8ac0', .6); g.fillRect(wx - 26, wy + wh + 14, ww + 52, 6);
    // the roof: snow, thick and soft, and the gutter with its icicles
    g.fillStyle = k.ramp(g, 0, 60, 0, EAVE - 40, [[0, '#1a2250'], [.55, '#3d4a86'], [.9, '#7d8cc8'], [1, '#b4c0ec']]); g.beginPath(); g.moveTo(0, 60); g.lineTo(1080, 60); g.lineTo(1080, EAVE - 30);
    for (let x = 1080; x >= 0; x -= 20) g.lineTo(x, EAVE - 34 + Math.sin(x * .05) * 5 + r() * 6); g.fill();
    for (let i = 0; i < 70; i++) { const x = r() * 1180 - 50, y = 90 + r() * 200, w = 60 + r() * 140; g.strokeStyle = k.alpha('#a9b6ea', .25 + (y - 90) / 400); g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y - 7, x + w, y + 2); g.stroke(); g.strokeStyle = k.alpha('#0c1230', .3); g.beginPath(); g.moveTo(x, y + 3); g.quadraticCurveTo(x + w / 2, y - 3, x + w, y + 5); g.stroke(); }
    g.fillStyle = k.alpha('#e9eeff', .9); g.beginPath(); g.moveTo(0, EAVE - 30); for (let x = 0; x <= 1080; x += 16) g.lineTo(x, EAVE - 44 - Math.sin(x * .03) * 6 - r() * 5); g.lineTo(1080, EAVE - 30); g.fill();   // the lip of snow over the gutter
    g.fillStyle = '#0c1226'; g.fillRect(0, EAVE - 34, 1080, 38);
    g.fillStyle = k.alpha('#6b7bb8', .7); g.fillRect(0, EAVE - 34, 1080, 3);
    for (let x = 6; x < 1080; x += 9 + r() * 22) {
      const len = 10 + r() ** 2 * 90, w = 3 + r() * 6;
      g.fillStyle = k.ramp(g, x - w, 0, x + w, 0, [[0, k.alpha('#ffffff', .85)], [.4, k.alpha('#b9c6ff', .5)], [1, k.alpha('#5a68a8', .4)]]); g.beginPath(); g.moveTo(x - w, EAVE + 2); g.lineTo(x + w, EAVE + 2); g.lineTo(x + r() * 2, EAVE + 2 + len); g.fill();
    }
    // posts
    for (const x of [26, 1000]) { g.fillStyle = k.ramp(g, x, 0, x + 56, 0, [[0, '#f2ece0'], [.5, '#c9c1b2'], [1, '#6c6a72']]); g.fillRect(x, EAVE, 56, RAIL + 170 - EAVE); g.fillStyle = k.alpha('#000000', .25); g.fillRect(x + 50, EAVE, 6, RAIL + 170 - EAVE); }
    // the porch floor and the railing
    g.fillStyle = k.ramp(g, 0, RAIL, 0, RAIL + 170, [[0, '#121a33'], [1, '#1c2648']]); g.fillRect(0, RAIL + 20, 1080, 150);
    for (let x = 10; x < 1080; x += 38) { g.fillStyle = k.ramp(g, x, 0, x + 18, 0, [[0, '#e6e0d4'], [1, '#7c7a86']]); g.fillRect(x, RAIL + 24, 18, 120); }
    g.fillStyle = '#d9d2c4'; g.fillRect(0, RAIL + 140, 1080, 16);
    g.fillStyle = k.ramp(g, 0, RAIL, 0, RAIL + 26, [[0, '#ffffff'], [1, '#a8a3a0']]); g.fillRect(0, RAIL, 1080, 26);
    g.fillStyle = '#f6f8ff'; g.beginPath(); g.moveTo(0, RAIL + 2); for (let x = 0; x <= 1080; x += 14) g.lineTo(x, RAIL - 6 - r() * 6); g.lineTo(1080, RAIL + 2); g.fill();
    // the yard: deep snow, a path, and the porch's shadow
    g.fillStyle = k.ramp(g, 0, RAIL + 156, 0, 1920, [[0, '#0e1530'], [.15, '#2d3a6e'], [.6, '#56649c'], [1, '#7d8bc0']]); g.fillRect(0, RAIL + 156, 1080, 1920);
    for (let i = 0; i < 14; i++) { const x = r() * 1200 - 60, y = RAIL + 220 + r() * 600, w = 120 + r() * 260; g.fillStyle = k.ramp(g, 0, y - 30, 0, y + 30, [[0, k.alpha('#9aa8e0', .5)], [1, k.alpha('#9aa8e0', 0)]]); g.beginPath(); g.ellipse(x, y, w, 30, 0, Math.PI, 0); g.fill(); }
    for (let i = 0; i < 16; i++) { const y = RAIL + 260 + i * 44, x = 470 + Math.sin(i * .7) * 30 + (i % 2) * 40; g.fillStyle = k.alpha('#1c2550', .55); g.beginPath(); g.ellipse(x, y, 11 + i * .6, 6 + i * .4, 0, 0, 7); g.fill(); }
  }, 1.5);
  k.stipple(c.getContext('2d'), r, 160000, (x, y) => [.18, '#05081a', .35]);
  return c;
}

export function setup(k) {
  const gbLit = ['#ffc23a', '#3fd47c'], seaLit = ['#4fa3ff', '#a6e83c'];
  return { porch: porch(k), gb: gbLit.map((c) => [bulb(k, c, true), bulb(k, c, false)]), sea: seaLit.map((c) => [bulb(k, c, true), bulb(k, c, false)]), colors: { gb: gbLit, sea: seaLit } };
}

const NIGHT = `
vec4 pixel(vec2 p){
  vec3 c = mix(vec3(.02, .03, .09), vec3(.08, .10, .24), smoothstep(0., 360., p.y));
  c += step(.997, h(floor(p / 3.))) * (.5 + .5 * sin(t * 3. + h(floor(p / 3.) + 2.) * 30.)) * .8;      // stars over the roof
  c = over(c, at(porch, p));
  c += at(halo, p).rgb;                                                                   // the bulbs light what is near them
  float fall = 0.;
  for (int i = 0; i < 3; i++) { float s = 26. + float(i) * 26.; vec2 q = p / s + vec2(sin(t * .5 + p.y * .003 + float(i)) * .4, -t * (1.1 + float(i) * .45));
    vec2 cell = floor(q), f = fract(q) - .5; float on = step(.9, h(cell + float(i) * 17.)); fall += on * smoothstep(.09 + float(i) * .04, .0, length(f + (vec2(h(cell + 3.), h(cell + 5.)) - .5) * .6)); }
  c = mix(c, vec3(.92, .95, 1.), clamp(fall, 0., 1.) * .75);
  return vec4(c, 1.);
}`;

export function draw(k, t, s) {
  const gbW = k.stat('gb_wins'), gbL = k.stat('gb_losses'), seaW = k.stat('sea_wins'), seaL = k.stat('sea_losses');
  const z = 1.01 + .01 * Math.sin(t * .3), cx = 6 * Math.sin(t * .22);
  const porch = k.layer('porch'), halo = k.layer('halo'), lights = k.layer('lights'), type = k.layer('type');
  const cam = (g) => { g.translate(540, 900); g.scale(z, z); g.translate(-540 - cx, -900); };
  for (const g of [porch, halo, lights, type]) { g.save(); cam(g); }
  porch.drawImage(s.porch, 0, 0, 1080, 1920);

  const string = (n, lit, y0, sag, up, art, colors, sway) => {
    const y = (x) => y0 + sag * (1 - ((x - 540) / 620) ** 2);
    lights.strokeStyle = '#0f2a1a'; lights.lineWidth = 4; lights.beginPath(); for (let x = -20; x <= 1100; x += 10) x === -20 ? lights.moveTo(x, y(x)) : lights.lineTo(x, y(x)); lights.stroke();
    lights.strokeStyle = k.alpha('#5fae7a', .5); lights.lineWidth = 1.2; lights.stroke();
    for (let i = 0; i < n; i++) {
      const x = N0 + i * STEP, on = i < lit, c = colors[i % 2], b = art[i % 2][on ? 0 : 1], a = sway * Math.sin(t * 1.3 + i * .9);
      lights.save(); lights.translate(x, y(x)); lights.rotate(up ? Math.PI + a * .3 : a); lights.drawImage(b, -28, -5, 56, 102); lights.restore();
      if (on) {
        const cy = y(x) + (up ? -56 : 56);
        halo.fillStyle = k.ball(halo, x, cy, 170, [[0, k.alpha(c, .7)], [.25, k.alpha(c, .22)], [1, k.alpha(c, 0)]], x, cy); halo.fillRect(x - 180, cy - 180, 360, 360);
      }
    }
    return y;
  };
  const sea = string(seaW.value + seaL.value, seaW.value, EAVE + 6, 54, false, s.sea, s.colors.sea, .05);
  const gb = string(gbW.value + gbL.value, gbW.value, RAIL - 2, -6, true, s.gb, s.colors.gb, .02);

  // the eighth bulb: on in Seattle's string, dark in Green Bay's. A dotted thread from one to the other
  const x8 = N0 + gbW.value * STEP, y0 = sea(x8) + 106, y1 = gb(x8) - 110;
  type.strokeStyle = k.alpha('#ffc23a', .9); type.lineWidth = 3; type.setLineDash([3, 9]); type.lineCap = 'round'; type.beginPath(); type.moveTo(x8, y0); type.lineTo(x8, y1); type.stroke(); type.setLineDash([]);
  type.strokeStyle = '#ffc23a'; type.lineWidth = 3; type.beginPath(); type.arc(x8, gb(x8) - 52, 42, 0, 7); type.stroke();
  k.text(type, 'LAST PLAYOFF SPOT', x8 - 18, y1 - 6, { font: 'label', size: 28, align: 'right', color: '#ffd77a', track: .06, edge: '#0b1022', edgeWidth: 4 });

  k.text(type, 'SEAHAWKS', 950, 560, { font: 'label', size: 36, align: 'right', color: '#cfe3ff', track: .1, edge: '#0b1022', edgeWidth: 4 });
  k.text(type, k.say('{}-{}', seaW, seaL), 954, 690, { font: 'number', size: 120, align: 'right', color: '#9fd0ff', edge: '#0b1022', edgeWidth: 6 });
  k.text(type, 'PACKERS', 950, 1196, { font: 'label', size: 40, align: 'right', color: '#ffe7a6', track: .1, edge: '#0b1022', edgeWidth: 4 });
  k.text(type, k.say('{}-{}', gbW, gbL), 956, 1356, { font: 'number', size: 168, align: 'right', color: '#ffc23a', edge: '#0b1022', edgeWidth: 7 });
  k.text(type, 'A bulb that\'s on is a win.', 70, 1250, { font: 'label', size: 34, color: '#ffffff', edge: '#0b1022', edgeWidth: 4 });
  k.text(type, 'A dark bulb is a loss.', 70, 1298, { font: 'label', size: 34, color: '#c4cdf0', edge: '#0b1022', edgeWidth: 4 });
  for (const g of [porch, halo, lights, type]) g.restore();

  const view = k.pass(NIGHT, { porch, halo }, { to: 'scene' });
  k.finish([view, 'lights', 'type'], { print: .3, paper: .2, grain: .03, vignette: .36, glow: .55, from: .7 });
}
