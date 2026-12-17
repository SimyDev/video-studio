/* The forecast. A printed weather chart of the West Coast, folded twice and opened on a desk, light from the left: the coast from
   Baja up to Vancouver Island with its water lines, relief drawn in hachures, the Cascades' volcanoes, rivers and state lines.
   A hundred forecast tracks leave Los Angeles for Seattle, the team the Rams chase, like storm tracks on a spaghetti plot. The blue
   ones die out on the way; only as many as the playoff odds, in gold, arrive. The chart is a real place in lon and lat, so the camera
   can fly along the coast, zoom to Santa Clara or Seattle, or follow one track. */
const W = 1080, H = 1920, LA = [-118.25, 34.05], SEA = [-122.33, 47.61], ALL = 100;
const SY = 76, SXk = 76 * Math.cos(40.8 * Math.PI / 180);
const P = ([lon, lat]) => [760 + (lon - LA[0]) * SXk, 1290 - (lat - LA[1]) * SY];

const COAST = [[-128.5, 51.4], [-127.6, 50.6], [-127.2, 50.0], [-126.5, 49.55], [-125.9, 49.15], [-125.1, 48.85], [-124.4, 48.6], [-123.9, 48.45],
  [-124.72, 48.38], [-124.65, 48.0], [-124.64, 47.9], [-124.37, 47.35], [-124.15, 46.95], [-124.08, 46.6], [-124.05, 46.28], [-123.95, 45.9], [-123.96, 45.5],
  [-124.03, 45.0], [-124.08, 44.6], [-124.12, 44.0], [-124.22, 43.4], [-124.56, 42.84], [-124.42, 42.4], [-124.21, 42.0], [-124.2, 41.75], [-124.12, 41.0],
  [-124.24, 40.75], [-124.41, 40.44], [-124.05, 40.0], [-123.82, 39.5], [-123.74, 38.95], [-123.3, 38.5], [-123.02, 38.0], [-122.75, 37.95], [-122.5, 37.8],
  [-122.5, 37.5], [-122.42, 37.2], [-122.1, 36.96], [-121.85, 36.85], [-121.8, 36.65], [-121.93, 36.55], [-121.85, 36.25], [-121.45, 35.9], [-121.28, 35.67],
  [-120.9, 35.45], [-120.86, 35.36], [-120.64, 34.9], [-120.65, 34.57], [-120.47, 34.45], [-120.0, 34.46], [-119.7, 34.4], [-119.3, 34.27], [-119.06, 34.08],
  [-118.8, 34.0], [-118.52, 34.03], [-118.42, 33.9], [-118.4, 33.75], [-118.3, 33.71], [-118.2, 33.76], [-118.0, 33.66], [-117.9, 33.6], [-117.7, 33.46],
  [-117.4, 33.2], [-117.25, 32.85], [-117.15, 32.7], [-117.12, 32.53], [-116.9, 32.0], [-116.65, 31.5], [-116.3, 31.0], [-116.0, 30.4], [-115.8, 30.0],
  [-115.0, 29.4], [-114.3, 28.6], [-114.1, 28.0], [-113.5, 27.0], [-112.8, 25.5]];
const SOUND = [[-124.72, 48.38], [-124.2, 48.18], [-123.6, 48.13], [-123.1, 48.12], [-122.75, 48.1], [-122.5, 47.95], [-122.38, 47.65], [-122.38, 47.35], [-122.55, 47.25],
  [-122.9, 47.05], [-122.95, 47.15], [-122.75, 47.35], [-122.6, 47.6], [-122.65, 47.85], [-122.8, 48.0], [-122.55, 48.3], [-122.6, 48.75], [-122.85, 49.0],
  [-123.15, 49.25], [-123.7, 49.6], [-124.6, 50.0], [-125.3, 50.4], [-125.8, 51.2], [-126.2, 51.2], [-125.2, 50.0], [-124.5, 49.6], [-124.0, 49.3], [-123.6, 48.9],
  [-123.4, 48.6], [-123.35, 48.42], [-123.8, 48.35], [-124.4, 48.55], [-124.8, 48.6]];
const BAY = [[-122.48, 37.81], [-122.4, 37.83], [-122.33, 37.95], [-122.4, 38.05], [-122.25, 38.07], [-122.2, 37.95], [-122.3, 37.83], [-122.2, 37.7], [-122.1, 37.55],
  [-122.0, 37.45], [-122.1, 37.47], [-122.25, 37.6], [-122.38, 37.75], [-122.45, 37.79]];
const COLUMBIA = [[-124.03, 46.26], [-123.7, 46.2], [-123.2, 46.15], [-122.9, 46.0], [-122.75, 45.65], [-122.4, 45.57], [-121.9, 45.65], [-121.2, 45.65], [-120.6, 45.75],
  [-119.9, 45.85], [-119.3, 46.0], [-119.25, 46.25], [-119.4, 46.6], [-119.9, 47.0], [-119.75, 47.6], [-118.9, 47.95], [-118.3, 48.0], [-118.0, 48.4], [-117.6, 49.2], [-117.5, 51.5]];
const LINES = [[[-119.0, 46.0], [-116.9, 46.0], [-117.0, 44.3], [-117.0, 42.0]], [[-124.21, 42.0], [-114.0, 42.0]], [[-120.0, 42.0], [-120.0, 39.0], [-114.63, 35.0], [-114.7, 32.72], [-117.12, 32.53]],
  [[-117.04, 46.0], [-117.04, 49.0]], [[-123.3, 49.0], [-110, 49.0]]];
const RIDGES = [[[-121.3, 40.3], [-120.6, 39.5], [-120.1, 38.8], [-119.6, 38.0], [-118.9, 37.2], [-118.4, 36.5], [-118.2, 35.8], [-118.5, 35.2]],
  [[-119.4, 34.65], [-118.5, 34.42], [-117.8, 34.3], [-117.0, 34.15], [-116.6, 33.9]],
  [[-123.6, 41.6], [-123.0, 40.4], [-122.5, 39.4], [-121.9, 38.0], [-121.3, 36.8], [-120.4, 35.3]],
  [[-121.9, 40.5], [-122.2, 41.4], [-122.1, 42.9], [-121.8, 44.1], [-121.7, 45.37], [-121.5, 46.2], [-121.76, 46.85], [-121.3, 47.5], [-121.4, 48.3], [-121.6, 48.9], [-121.4, 50.0]],
  [[-123.9, 47.6], [-123.5, 47.85], [-123.2, 47.75]], [[-123.8, 45.8], [-123.6, 44.6], [-123.7, 43.5], [-123.4, 42.6]], [[-117.6, 45.5], [-117.2, 44.9], [-118.4, 44.5]]];
const PEAKS = [[-121.5, 40.49], [-122.19, 41.41], [-121.7, 45.37], [-121.49, 46.2], [-121.76, 46.85], [-121.81, 48.78], [-118.29, 36.58]];

const path = (g, pts, close = false) => { g.beginPath(); pts.map(P).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); if (close) g.closePath(); };
const along = (pts, step) => { const out = []; const q = pts.map(P); for (let i = 0; i < q.length - 1; i++) { const [a, b] = [q[i], q[i + 1]], d = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let s = 0; s < d; s += step) out.push([a[0] + (b[0] - a[0]) * s / d, a[1] + (b[1] - a[1]) * s / d, (b[0] - a[0]) / d, (b[1] - a[1]) / d]); } return out; };

/* The chart: water, land, relief, rivers, lines. Printed in a few inks, painted once. */
function chart(k) {
  return k.canvas(W, H, (g) => {
    const r = k.rng(3), sea = '#c9d9e0', ring = '#7f9fb4';
    g.fillStyle = sea; g.fillRect(0, 0, W, H);
    const land = [...COAST, [-100, 20], [-100, 60], [-128.5, 60]];
    g.lineJoin = 'round';
    for (let i = 9; i >= 1; i--) { path(g, land, true); g.strokeStyle = k.alpha(ring, .5 - i * .04); g.lineWidth = i * 22; g.stroke(); path(g, land, true); g.strokeStyle = sea; g.lineWidth = i * 22 - 2.2; g.stroke(); }    // the water lines
    path(g, land, true); g.fillStyle = k.ramp(g, 0, 0, 0, H, [[0, '#dfe0bf'], [.35, '#e6e0c0'], [.7, '#efdcae'], [1, '#f0d6a2']]); g.fill();
    for (const water of [SOUND, BAY]) { path(g, water, true); g.fillStyle = sea; g.fill(); g.strokeStyle = '#5d7f96'; g.lineWidth = 1.4; g.stroke(); }
    path(g, COAST); g.strokeStyle = '#3e5f78'; g.lineWidth = 2.2; g.stroke();
    // the relief: hachures across each range, heavier on the side away from the light (east)
    g.lineCap = 'round';
    for (const ridge of RIDGES) for (const [x, y, dx, dy] of along(ridge, 3.2)) {
      const nx = -dy, ny = dx, len = 8 + r() * 20;
      for (const side of [-1, 1]) { const east = side * nx > 0; g.strokeStyle = k.alpha(east ? '#6a4a2a' : '#9a7a52', east ? .55 : .28); g.lineWidth = east ? 1.3 : .9;
        const l = len * (east ? 1.15 : .8) * (.6 + r() * .6); g.beginPath(); g.moveTo(x + nx * side * 2, y + ny * side * 2); g.lineTo(x + nx * side * l + (r() - .5) * 3, y + ny * side * l + (r() - .5) * 3); g.stroke(); }
    }
    for (const pk of PEAKS) { const [x, y] = P(pk); g.fillStyle = '#7a5a36'; g.beginPath(); g.moveTo(x - 14, y + 10); g.lineTo(x, y - 14); g.lineTo(x + 14, y + 10); g.fill(); g.fillStyle = '#f6f1e2'; g.beginPath(); g.moveTo(x - 5, y - 5); g.lineTo(x, y - 14); g.lineTo(x + 5, y - 5); g.lineTo(x + 2, y - 3); g.lineTo(x, y - 6); g.lineTo(x - 2, y - 3); g.fill(); }
    path(g, COLUMBIA); g.strokeStyle = '#5d7f96'; g.lineWidth = 2.4; g.stroke();
    g.setLineDash([9, 5, 2, 5]); g.strokeStyle = 'rgba(120,70,90,.55)'; g.lineWidth = 1.6; for (const l of LINES) { path(g, l); g.stroke(); } g.setLineDash([]);
    // the graticule, every two degrees, in the chart's blue
    g.strokeStyle = 'rgba(60,90,140,.18)'; g.lineWidth = 1; for (let lon = -130; lon <= -110; lon += 2) { path(g, [[lon, 20], [lon, 60]]); g.stroke(); } for (let lat = 24; lat <= 52; lat += 2) { path(g, [[-130, lat], [-100, lat]]); g.stroke(); }
    // faint isobars of a low far out at sea
    g.strokeStyle = 'rgba(70,80,120,.22)'; g.lineWidth = 1.5; for (let i = 1; i < 9; i++) { g.beginPath(); g.ellipse(-180, 380, 280 + i * 95, 210 + i * 80, .5, 0, 7); g.stroke(); }
    k.stipple(g, r, 90000, (x, y) => [.25, '#5a4630', .12]);
  }, 2);
}

/* A hundred tracks out of LA: curves toward Seattle, each with a wobble of its own. The blue ones stop somewhere on the way. */
function tracks(k, odds) {
  const r = k.rng(17), [ax, ay] = P(LA), [bx, by] = P(SEA), dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy), nx = -dy / d, ny = dx / d, free = Math.round(odds.value * ALL / 100), out = [];
  for (let i = 0; i < ALL; i++) {
    const gold = i < free, spread = gold ? (i / Math.max(1, free - 1) - .5) * 300 + (r() - .5) * 8 : (r() - .5) * 400, ph = [r() * 7, r() * 7, r() * 7], amp = [8 + r() * 14, 4 + r() * 8, 2 + r() * 4], end = gold ? 1 : .12 + Math.pow(r(), .8) * .82, pts = [];
    for (let u = 0; u <= end + 1e-6; u += .008) { const bend = spread * Math.sin(Math.PI * u) * (gold ? 1 : 1 + .4 * u), w = (amp[0] * Math.sin(u * 9 + ph[0]) + amp[1] * Math.sin(u * 23 + ph[1]) + amp[2] * Math.sin(u * 51 + ph[2])) * Math.sin(Math.PI * Math.min(u, .98));
      pts.push([ax + dx * u + nx * (bend + w), ay + dy * u + ny * (bend + w)]); }
    out.push({ gold, pts });
  }
  return out;
}

const PAPER = `
vec4 pixel(vec2 p){
  vec4 m=at(map,p); vec3 c=m.rgb+(1.-m.a)*vec3(.94,.90,.81);
  c*=.95+.08*fb(p*vec2(.05,.012))+.04*n(p*.9);                                      /* paper fibre */
  c=over(c,at(ink,p)); c=over(c,at(type,p));
  float fx=(p.x-540.)/1.5, fy=(p.y-980.)/1.5;                                          /* the two folds: one side catches the light from the left */
  c*=1.+.07*exp(-fx*fx/90.)*sign(-fx)-.10*exp(-fx*fx/8.)+.05*exp(-fy*fy/90.)*sign(-fy)-.08*exp(-fy*fy/8.);
  c*=mix(1.06,.86,smoothstep(0.,1080.,p.x))*(1.-.12*smoothstep(700.,1100.,abs(p.y-960.)));
  return vec4(c,1.); }`;

export function setup(k) { const odds = k.stat('rams_playoff_odds'); return { odds, chart: chart(k), tracks: tracks(k, odds) }; }

export function draw(k, t, s) {
  const { odds } = s, map = k.layer('map'), ink = k.layer('ink'), type = k.layer('type');
  map.drawImage(s.chart, 0, 0, W, H);
  ink.lineJoin = 'round'; ink.lineCap = 'round';
  const flow = (t * 40) % 1000;
  for (const tr of s.tracks.filter((o) => !o.gold)) {                                  // the blue ones, and where each gives out
    ink.strokeStyle = 'rgba(18,58,154,.5)'; ink.lineWidth = 2.1; ink.beginPath(); tr.pts.forEach(([x, y], i) => (i ? ink.lineTo(x, y) : ink.moveTo(x, y))); ink.stroke();
    const [x, y] = tr.pts.at(-1); ink.strokeStyle = 'rgba(18,58,154,.8)'; ink.lineWidth = 2.2; ink.beginPath(); ink.moveTo(x - 5, y - 5); ink.lineTo(x + 5, y + 5); ink.moveTo(x + 5, y - 5); ink.lineTo(x - 5, y + 5); ink.stroke();
  }
  for (const tr of s.tracks.filter((o) => o.gold)) {                                   // the gold ones, on top, with a dark edge so they read
    const line = () => { ink.beginPath(); tr.pts.forEach(([x, y], i) => (i ? ink.lineTo(x, y) : ink.moveTo(x, y))); ink.stroke(); };
    ink.strokeStyle = 'rgba(90,50,0,.6)'; ink.lineWidth = 5.4; line(); ink.strokeStyle = '#ffb21e'; ink.lineWidth = 3.4; line();
    ink.setLineDash([2, 46]); ink.lineDashOffset = -flow; ink.strokeStyle = '#fff4c8'; ink.lineWidth = 2.6; line(); ink.setLineDash([]);
  }
  const [lx, ly] = P(LA), [sx, sy] = P(SEA);
  ink.fillStyle = '#0b2d7a'; ink.beginPath(); ink.arc(lx, ly, 13, 0, 7); ink.fill(); ink.fillStyle = '#fff8ea'; ink.beginPath(); ink.arc(lx, ly, 6, 0, 7); ink.fill();
  ink.save(); ink.translate(sx, sy); ink.fillStyle = '#0b2d7a'; ink.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 10 : 24; ink.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ink.fill();
  ink.fillStyle = '#ffb21e'; ink.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 6 : 15; ink.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ink.fill(); ink.restore();

  k.text(type, 'LOS ANGELES', lx - 22, ly + 46, { font: 'label', size: 30, color: '#0b2d7a', track: .08, align: 'right' });
  k.text(type, 'SEATTLE', sx + 32, sy + 10, { font: 'label', size: 30, color: '#0b2d7a', track: .08 });
  const [fx, fy] = P([-122.5, 37.77]); k.text(type, 'San Francisco', fx - 14, fy + 8, { font: 'map', size: 26, color: '#2e4a62', align: 'right' });
  k.text(type, 'Pacific Ocean', 230, 1335, { font: 'map', size: 34, color: '#3e5f78', align: 'center', track: .12 });

  k.text(type, 'PLAYOFF FORECAST', 958, 196, { font: 'label', size: 30, color: '#7a1c1c', align: 'right', track: .16 });
  k.text(type, 'Los Angeles to Seattle, every way it can go', 958, 228, { font: 'map', size: 22, color: '#3e4a5a', align: 'right' });
  type.fillStyle = '#7a1c1c'; type.fillRect(620, 206, 338, 2);
  k.text(type, 'Still a', 76, 216, { font: 'label', size: 46, color: '#0b2d7a' });
  k.text(type, 'playoff shot?', 76, 266, { font: 'label', size: 46, color: '#0b2d7a' });
  k.text(type, 'RAMS', 300, 1235, { font: 'number', size: 290, color: '#123a9a', turn: -90, fit: 900, edge: '#efe5cf', edgeWidth: 5 });

  // the legend, printed in a box on land
  const bx = 600, by = 470; type.fillStyle = 'rgba(248,242,226,.94)'; type.fillRect(bx, by, 350, 300); type.strokeStyle = '#0b2d7a'; type.lineWidth = 3; type.strokeRect(bx + 8, by + 8, 334, 284); type.lineWidth = 1; type.strokeRect(bx + 14, by + 14, 322, 272);
  k.text(type, k.say('{}%', odds), bx + 175, by + 150, { font: 'number', size: 120, color: '#e89a00', align: 'center', edge: '#0b2d7a', edgeWidth: 4, fit: 300 });
  k.text(type, 'CHANCE TO MAKE', bx + 175, by + 200, { font: 'label', size: 28, color: '#0b2d7a', align: 'center', track: .08 });
  k.text(type, 'THE PLAYOFFS', bx + 175, by + 234, { font: 'label', size: 28, color: '#0b2d7a', align: 'center', track: .08 });
  type.strokeStyle = '#ffb21e'; type.lineWidth = 5; type.beginPath(); type.moveTo(bx + 60, by + 262); type.lineTo(bx + 290, by + 262); type.stroke();

  const view = k.pass(PAPER, { map, ink, type }, { to: 'scene' });
  k.finish([view], { print: .45, paper: .3, grain: .03, vignette: .2 });
}
