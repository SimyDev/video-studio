/* Test your strength. A high striker on the Santa Monica Pier at night: a tall board painted Rams blue with a gold border, a
   chrome rail up its middle and a brass bell on top, PLAYOFFS on its plaque. The Rams have swung the mallet, and the puck has
   stopped as high as the playoff odds, out of the whole way up to the bell. The bulbs on the board are lit up to the puck.
   Behind it the Ferris wheel turns over the dark sea, which mirrors it, and a game booth glows on the left.
   A place for a film: the camera can ride up the rail to the bell, pan along the midway to other games, or look out to sea. */
const W = 1080, H = 1920;
const HZ = 1012;                                   // the horizon, out over the sea
const TX0 = 236, TX1 = 476, RAIL = 434;            // the board's left and right edges, and the rail the puck rides on
const BASE = 1330, BELL = 300;                     // the bottom and the top of the climb: the bell is all the way
const up = (f) => BASE - f * (BASE - BELL);
const WX = 860, WY = 640, WR = 352;                // the Ferris wheel
const LAMPS = []; for (let y = BASE - 22; y > BELL + 40; y -= 41) LAMPS.push(y);     // the bulbs on the board's edges, bottom to top

/* A bulb in its socket, unlit: lit ones are added every frame. */
function socket(k, g, x, y, r) {
  g.fillStyle = '#0a0a18'; g.beginPath(); g.arc(x, y, r + 3, 0, 7); g.fill();
  g.fillStyle = k.ball(g, x, y, r, [[0, '#8a7a60'], [.6, '#4a3e30'], [1, '#1a1410']]); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
}
function bulb(k, g, x, y, r, a = 1, warm = '#ffd27a') {
  g.fillStyle = k.ball(g, x, y, r * 7, [[0, k.alpha(warm, .5 * a)], [.18, k.alpha(warm, .16 * a)], [1, k.alpha(warm, 0)]], x, y); g.fillRect(x - r * 7, y - r * 7, r * 14, r * 14);
  g.fillStyle = k.ball(g, x, y, r, [[0, k.alpha('#ffffff', a)], [.5, k.alpha('#fff0b8', a)], [1, k.alpha(warm, a)]], x - r * .3, y - r * .3); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
}

/* Out over the sea, and mirrored in it: the lights on the far shore, and the Ferris wheel. */
function far(k) {
  return k.canvas(W, H, (g) => {
    const r = k.rng(21), steel = '#34447e';
    k.land(g, (x) => HZ - 10 - Math.max(0, (x - 520) * .05) + k.hill(x * 3, 4, 4), 480, W, HZ + 1, '#0b1030');
    for (let i = 0; i < 160; i++) { const x = 500 + r() * 580, y = HZ - 2 - r() * Math.max(0, (x - 520) * .05); g.fillStyle = k.alpha(r() < .7 ? '#ffc070' : '#dfe8ff', .4 + r() * .5); g.fillRect(x, y, 2, 1.5); }
    // the Ferris wheel: rims, spokes and cabins in steel that its own bulbs light, and bulbs everywhere
    g.strokeStyle = steel; g.lineCap = 'round';
    for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; g.lineWidth = 2.5; g.beginPath(); g.moveTo(WX, WY); g.lineTo(WX + Math.cos(a) * WR, WY + Math.sin(a) * WR); g.stroke(); }
    for (const R of [WR, WR - 18, WR * .55, 46]) { g.lineWidth = R === WR ? 8 : 5; g.beginPath(); g.arc(WX, WY, R, 0, 7); g.stroke(); }
    for (let i = 0; i < 24; i++) { const a = (i + .5) / 24 * Math.PI * 2, b = (i + 1.5) / 24 * Math.PI * 2; g.lineWidth = 1.5; g.beginPath(); g.moveTo(WX + Math.cos(a) * WR, WY + Math.sin(a) * WR); g.lineTo(WX + Math.cos(b) * (WR - 18), WY + Math.sin(b) * (WR - 18)); g.stroke(); }
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * Math.PI * 2 + .1, x = WX + Math.cos(a) * WR, y = WY + Math.sin(a) * WR;
      g.lineWidth = 3; g.strokeStyle = steel; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 22); g.stroke();
      g.fillStyle = k.ramp(g, x - 26, 0, x + 26, 0, [[0, '#4a5ca0'], [.5, '#28356c'], [1, '#141c44']]); g.beginPath(); g.roundRect(x - 24, y + 20, 48, 40, [8, 8, 16, 16]); g.fill();
      g.fillStyle = k.alpha('#ffcf80', .7); g.beginPath(); g.roundRect(x - 17, y + 27, 34, 13, 3); g.fill(); g.fillStyle = '#ffd27a'; g.fillRect(x - 24, y + 20, 48, 3);
    }
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 96; i++) { const a = i / 96 * Math.PI * 2, c = i % 3 ? '#ffd27a' : '#9cc0ff'; bulb(k, g, WX + Math.cos(a) * (WR - 8), WY + Math.sin(a) * (WR - 8), 3.4, 1, c); }
    for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; for (let d = 60; d < WR - 30; d += 34) bulb(k, g, WX + Math.cos(a) * d, WY + Math.sin(a) * d, 2.3, .75, i % 2 ? '#ffd27a' : '#ffe9c0'); }
    bulb(k, g, WX, WY, 10, 1, '#fff0c0');
    g.globalCompositeOperation = 'source-over';
  }, 1);
}

/* On the pier, in front of the sea: the wheel's legs, a game booth, the rail and the poles of the string lights. */
function midway(k) {
  return k.canvas(W, H, (g) => {
    const dark = '#0d1232';
    g.strokeStyle = '#26346a'; g.lineCap = 'round';
    for (const x0 of [WX - 160, WX + 160]) { g.lineWidth = 16; g.beginPath(); g.moveTo(x0, 1250); g.lineTo(WX, WY); g.stroke(); }
    g.strokeStyle = 'rgba(255,200,120,.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(WX - 166, 1250); g.lineTo(WX - 6, WY); g.stroke();
    g.strokeStyle = '#26346a'; g.lineWidth = 6; g.beginPath(); g.moveTo(WX - 108, 1060); g.lineTo(WX + 108, 1060); g.moveTo(WX - 130, 1160); g.lineTo(WX + 130, 1160); g.stroke();
    // a game booth on the left, behind the striker: a striped awning, a lit counter and prizes on the wall
    g.fillStyle = '#140c1c'; g.fillRect(-20, 960, 270, 290);
    g.fillStyle = k.ramp(g, 0, 1000, 0, 1170, [[0, '#e8a060'], [.5, '#9a5030'], [1, '#4a2018']]); g.fillRect(-10, 1004, 250, 160);
    for (let row = 0; row < 3; row++) for (let i = 0; i < 9; i++) {           // prizes on the shelves: plush toys, dark against the light
      const x = 6 + i * 28 + (row % 2) * 12, y = 1046 + row * 40; g.fillStyle = ['#2a2048', '#4a2430', '#1c2c58'][(i + row) % 3];
      g.beginPath(); g.arc(x, y, 12, 0, 7); g.fill(); g.beginPath(); g.arc(x, y - 15, 8, 0, 7); g.fill(); g.beginPath(); g.arc(x - 6, y - 22, 3.5, 0, 7); g.arc(x + 6, y - 22, 3.5, 0, 7); g.fill();
    }
    for (let y = 1062; y < 1160; y += 40) { g.fillStyle = 'rgba(30,14,10,.8)'; g.fillRect(-10, y, 250, 4); }
    g.fillStyle = '#2a1a14'; g.fillRect(-10, 1160, 260, 30); g.fillStyle = k.alpha('#ffd090', .6); g.fillRect(-10, 1160, 260, 3);
    for (let i = 0; i < 10; i++) { g.fillStyle = i % 2 ? '#f2e6cc' : '#1c4cc0'; g.beginPath(); g.moveTo(-20 + i * 28, 960); g.lineTo(8 + i * 28, 960); g.lineTo(8 + i * 28, 1000); g.quadraticCurveTo(-6 + i * 28, 1022, -20 + i * 28, 1000); g.fill(); }
    g.globalCompositeOperation = 'lighter'; for (let x = -4; x < 250; x += 28) bulb(k, g, x, 952, 3, .9); g.globalCompositeOperation = 'source-over';
    // the pier's rail, dark, in front of the sea
    g.fillStyle = '#0a0c1e'; g.fillRect(0, 1222, W, 10); for (let x = 10; x < W; x += 74) g.fillRect(x, 1222, 9, 40); g.fillRect(0, 1250, W, 6);
    g.fillStyle = k.alpha('#ffb870', .35); g.fillRect(0, 1222, W, 2);
    // string lights between poles, sagging across the midway
    g.fillStyle = '#0a0c1e'; for (const x of [560, 1060]) g.fillRect(x - 5, 880, 10, 380);
    g.strokeStyle = 'rgba(10,12,30,.9)'; g.lineWidth = 2; const sag = (x) => 892 + 60 * Math.sin(Math.PI * (x - 560) / 500);
    g.beginPath(); for (let x = 560; x <= 1060; x += 10) g.lineTo(x, sag(x)); g.stroke();
    g.globalCompositeOperation = 'lighter'; for (let x = 575; x < 1060; x += 30) bulb(k, g, x, sag(x) + 6, 3.2, 1, ['#ffd27a', '#ff9a5a', '#9cc0ff'][Math.floor(x / 30) % 3]); g.globalCompositeOperation = 'source-over';
  }, 1);
}

/* The striker itself: the board with its border, rail and marks, the crown and the bell, the platform and the mallet. */
function striker(k) {
  return k.canvas(W, H, (g) => {
    const r = k.rng(8), gold = (y0, y1) => k.ramp(g, 0, y0, 0, y1, [[0, '#fff0b0'], [.35, '#ffc23a'], [.7, '#c07a10'], [1, '#6a3c06']]);
    // the crown: a fan of gold rays behind the bell
    for (let i = 0; i <= 14; i++) { const a = Math.PI * (1 + i / 14), x = RAIL - 78, y = 262; g.fillStyle = i % 2 ? '#1840a8' : '#ffc23a'; g.beginPath(); g.moveTo(x, y); g.arc(x, y, 170, a - .11, a + .11); g.fill(); }
    g.fillStyle = '#0a1a5a'; g.beginPath(); g.arc(RAIL - 78, 262, 92, Math.PI, 0); g.fill();
    // the board: royal blue, lit from the left, with a side in shadow and grain
    g.fillStyle = '#071436'; g.beginPath(); g.moveTo(TX1, 262); g.lineTo(TX1 + 22, 274); g.lineTo(TX1 + 22, BASE + 10); g.lineTo(TX1, BASE); g.fill();
    g.fillStyle = k.ramp(g, TX0, 0, TX1, 0, [[0, '#3a66d8'], [.25, '#1d48b4'], [.8, '#123488'], [1, '#0b2466']]); g.fillRect(TX0, 262, TX1 - TX0, BASE - 262);
    for (let i = 0; i < 90; i++) { const x = TX0 + r() * (TX1 - TX0); g.fillStyle = `rgba(${r() < .5 ? '0,0,30' : '150,180,255'},.06)`; g.fillRect(x, 262, 1 + r() * 2, BASE - 262); }
    g.fillStyle = k.ramp(g, 0, 262, 0, BASE, [[0, 'rgba(0,0,20,0)'], [.7, 'rgba(0,0,20,.1)'], [1, 'rgba(0,0,20,.45)']]); g.fillRect(TX0, 262, TX1 - TX0, BASE - 262);
    // the gold border, and the sockets on it
    g.strokeStyle = gold(262, BASE); g.lineWidth = 12; g.strokeRect(TX0 + 8, 270, TX1 - TX0 - 16, BASE - 278);
    g.strokeStyle = 'rgba(255,240,200,.7)'; g.lineWidth = 2; g.beginPath(); g.moveTo(TX0 + 3, BASE - 8); g.lineTo(TX0 + 3, 265); g.stroke();
    for (const y of LAMPS) for (const x of [TX0 + 8, TX1 - 8]) socket(k, g, x, y, 8);
    // the rail: a slot, a chrome rod, and the marks beside it
    g.fillStyle = '#030818'; g.fillRect(RAIL - 13, BELL - 10, 26, BASE - BELL + 10);
    g.fillStyle = k.ramp(g, RAIL - 6, 0, RAIL + 6, 0, [[0, '#30364e'], [.3, '#ffffff'], [.6, '#9aa0c0'], [1, '#20243a']]); g.fillRect(RAIL - 6, BELL - 10, 12, BASE - BELL + 10);
    for (let i = 1; i < 20; i++) { const y = up(i / 20), big = i % 5 === 0; g.fillStyle = '#ffd27a'; g.fillRect(RAIL - (big ? 52 : 34), y - (big ? 3 : 1.5), big ? 34 : 18, big ? 6 : 3); }
    // the bell, brass, on its bracket
    g.fillStyle = '#2a1a06'; g.fillRect(RAIL - 8, BELL - 34, 16, 30);
    g.fillStyle = k.ball(g, RAIL, BELL - 52, 64, [[0, '#fff6c8'], [.25, '#ffd050'], [.6, '#b0700c'], [1, '#3a2004']], RAIL - 22, BELL - 80); g.beginPath(); g.ellipse(RAIL, BELL - 40, 56, 52, 0, Math.PI, 0); g.lineTo(RAIL + 62, BELL - 34); g.lineTo(RAIL - 62, BELL - 34); g.fill();
    g.fillStyle = '#ffe9a0'; g.beginPath(); g.arc(RAIL, BELL - 96, 8, 0, 7); g.fill();
    // the plaque under the bell: a gold ribbon with dark ends
    for (const s of [-1, 1]) { g.fillStyle = '#8a5408'; g.beginPath(); g.moveTo(TX0 + 22 + (s > 0 ? TX1 - TX0 - 44 : 0), 318); g.lineTo(TX0 + 22 + (s > 0 ? TX1 - TX0 - 44 : 0) + s * 34, 330); g.lineTo(TX0 + 22 + (s > 0 ? TX1 - TX0 - 44 : 0) + s * 22, 344); g.lineTo(TX0 + 22 + (s > 0 ? TX1 - TX0 - 44 : 0) + s * 34, 362); g.lineTo(TX0 + 22 + (s > 0 ? TX1 - TX0 - 44 : 0), 372); g.fill(); }
    g.fillStyle = gold(310, 372); g.fillRect(TX0 + 18, 310, TX1 - TX0 - 36, 58); g.fillStyle = 'rgba(255,250,220,.8)'; g.fillRect(TX0 + 18, 310, TX1 - TX0 - 36, 2);
    // the platform and the strike pad
    g.fillStyle = k.ramp(g, 0, BASE, 0, BASE + 90, [[0, '#2a3a8a'], [1, '#0a1240']]); g.fillRect(TX0 - 70, BASE, TX1 - TX0 + 160, 90);
    g.fillStyle = k.ramp(g, 0, BASE - 16, 0, BASE, [[0, '#ffd27a'], [1, '#a06a18']]); g.fillRect(TX0 - 70, BASE - 14, TX1 - TX0 + 160, 16);
    for (let x = TX0 - 50; x < TX1 + 90; x += 40) { g.fillStyle = 'rgba(255,210,120,.5)'; g.beginPath(); g.arc(x, BASE + 46, 5, 0, 7); g.fill(); }
    g.fillStyle = '#1a0c08'; g.beginPath(); g.ellipse(RAIL - 70, BASE - 16, 64, 14, 0, 0, 7); g.fill();
    g.fillStyle = k.ball(g, RAIL - 70, BASE - 24, 60, [[0, '#ff8a6a'], [.5, '#c0302a'], [1, '#4a0a0a']], RAIL - 90, BASE - 34); g.beginPath(); g.ellipse(RAIL - 70, BASE - 24, 58, 13, 0, 0, 7); g.fill();
    // the mallet, leaning on the platform at the left
    g.save(); g.translate(TX0 - 66, BASE + 62); g.rotate(-.1);
    g.fillStyle = k.ramp(g, -9, 0, 9, 0, [[0, '#e8b070'], [.5, '#a06a34'], [1, '#4a2a12']]); g.fillRect(-9, -470, 18, 470);
    g.fillStyle = k.ramp(g, -60, 0, 60, 0, [[0, '#f0c080'], [.35, '#b07438'], [1, '#3a200c']]); g.beginPath(); g.roundRect(-62, -560, 124, 100, 18); g.fill();
    g.fillStyle = '#1d48b4'; g.fillRect(-62, -530, 124, 14); g.fillRect(-62, -496, 124, 14); g.fillStyle = 'rgba(255,230,180,.6)'; g.fillRect(-62, -556, 4, 92);
    g.restore();
    k.stipple(g, r, 70000, (x, y) => [x > TX0 && x < TX1 + 30 && y > 250 && y < BASE + 100 ? .4 : 0, '#000418', .3]);
  }, 2);
}

/* The deck: planks running across the pier, warm in the light of the striker. */
const deck = (k) => k.canvas(W, H, (g) => {
  const r = k.rng(4), y0 = 1256, X = (i, y) => 470 + i * 62 * (y - HZ) / (H - HZ);
  g.fillStyle = k.ramp(g, 0, y0, 0, H, [[0, '#24161e'], [.35, '#3a2428'], [1, '#1a0e14']]); g.fillRect(0, y0, W, H - y0);
  for (let i = -30; i < 30; i++) {                                   // boards along the pier, toward the sea
    const tone = r(); g.fillStyle = `rgba(${tone < .5 ? '90,56,46' : '20,10,14'},${.18 + r() * .2})`; g.beginPath(); g.moveTo(X(i, y0), y0); g.lineTo(X(i + 1, y0), y0); g.lineTo(X(i + 1, H), H); g.lineTo(X(i, H), H); g.fill();
    g.strokeStyle = 'rgba(6,2,8,.85)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(X(i, y0), y0); g.lineTo(X(i, H), H); g.stroke();
    for (let y = y0 + r() * 120; y < H; y += 140 + r() * 260) { const q = (y - HZ) / (H - HZ); g.fillStyle = 'rgba(6,2,8,.8)'; g.fillRect(X(i, y), y, X(i + 1, y) - X(i, y), 1.5 + 3 * q); }
  }
  k.stipple(g, r, 60000, () => [.5, '#000008', .3]);
});

/* Near: the dark cable of another string of lights, across the top of the frame. */
const near = (k) => k.canvas(W, 260, (g) => { g.filter = k.blur(3); g.strokeStyle = '#03040c'; g.lineWidth = 6; g.beginPath(); for (let x = -20; x <= W + 20; x += 10) g.lineTo(x, 70 + 70 * Math.sin(Math.PI * (x + 20) / (W + 40))); g.stroke(); });
const cable = (x) => 70 + 70 * Math.sin(Math.PI * (x + 20) / (W + 40));

export function setup(k) { return { odds: k.stat('rams_playoff_odds'), far: far(k), midway: midway(k), striker: striker(k), deck: deck(k), near: near(k) }; }

const SEA = `
vec3 sky(vec2 p){ float q=clamp(p.y/hz,0.,1.);
  vec3 c=mix(vec3(.010,.018,.070),vec3(.030,.055,.180),smoothstep(0.,.75,q)); c=mix(c,vec3(.17,.12,.32),smoothstep(.75,1.,q));
  c+=vec3(.9,.45,.25)*exp(-(hz-p.y)/70.)*.16;
  float cl=fb(vec2(p.x*.0018+t*.004,p.y*.007)); c=mix(c,vec3(.09,.09,.22),smoothstep(.55,.85,cl)*.55*smoothstep(.3,.95,q));
  vec2 g=floor(p/4.); c+=step(.9976,h(g))*(1.-q)*.7*(.6+.4*sin(t*3.+h(g+2.)*30.))*smoothstep(.5,.1,length(fract(p/4.)-.5));
  return c; }
vec3 world(vec2 p){ return over(sky(p), at(back,p)); }
vec4 pixel(vec2 p){
  if(p.y<hz) return vec4(world(p),1.);
  float d=p.y-hz, w=(n(vec2(p.x*.025,d*.22+t*.9))-.5)*(5.+d*.16)+(n(vec2(p.x*.09,d*.6-t*1.4))-.5)*(2.+d*.05);
  vec3 c=world(vec2(p.x+w,max(hz-d*1.35-abs(w)*1.2,0.)))*vec3(.42,.46,.66)*exp(-d/380.)+vec3(.012,.022,.06);
  return vec4(c,1.); }`;

export function draw(k, t, s) {
  const { odds } = s, back = k.layer('back'), mid = k.layer('mid'), lights = k.layer('lights'), type = k.layer('type'), front = k.layer('front');
  back.drawImage(s.far, 0, 0, W, H);
  /* the midway on the pier, the deck, and the striker standing on it */
  mid.drawImage(s.midway, 0, 0, W, H); mid.drawImage(s.deck, 0, 0, W, H);
  mid.globalCompositeOperation = 'lighter'; mid.fillStyle = k.ball(mid, 360, 1380, 520, [[0, 'rgba(255,170,90,.32)'], [.5, 'rgba(255,140,80,.08)'], [1, 'rgba(255,140,80,0)']], 360, 1380); mid.fillRect(0, 1256, W, H - 1256); mid.globalCompositeOperation = 'source-over';
  mid.drawImage(s.striker, 0, 0, W, H);

  /* the puck: shot up from the pad to the odds, and stuck there. The bulbs below it light up */
  const f = odds.value / 100 * k.out(t, .2, 1.1), py = up(f);
  lights.globalCompositeOperation = 'lighter';
  for (const y of LAMPS) if (y >= py - 4) for (const x of [TX0 + 8, TX1 - 8]) bulb(k, lights, x, y, 7.5, 1);
  for (let i = 0; i <= 14; i += 2) { const a = Math.PI * (1 + i / 14); bulb(k, lights, RAIL - 78 + Math.cos(a) * 176, 262 + Math.sin(a) * 176, 5, .55); }
  lights.fillStyle = k.ball(lights, RAIL, py, 130, [[0, 'rgba(255,190,60,.55)'], [.3, 'rgba(255,160,40,.16)'], [1, 'rgba(255,140,20,0)']], RAIL, py); lights.fillRect(RAIL - 130, py - 130, 260, 260);
  lights.globalCompositeOperation = 'source-over';
  const trail = 1 - k.out(t, .9, .6); if (trail > 0) { lights.fillStyle = k.ramp(lights, 0, py, 0, py + 260, [[0, `rgba(255,220,140,${.6 * trail})`], [1, 'rgba(255,220,140,0)']]); lights.fillRect(RAIL - 8, py, 16, 260); }
  lights.fillStyle = k.ramp(lights, RAIL - 34, 0, RAIL + 34, 0, [[0, '#a06010'], [.3, '#ffe08a'], [.55, '#ffb51e'], [1, '#7a4008']]); lights.beginPath(); lights.roundRect(RAIL - 34, py - 22, 68, 44, 9); lights.fill();
  lights.fillStyle = 'rgba(255,255,235,.85)'; lights.fillRect(RAIL - 28, py - 19, 56, 3);

  /* a line from the puck out to the number */
  const nx = 600; type.strokeStyle = '#ffd27a'; type.lineWidth = 4; type.setLineDash([10, 9]); type.beginPath(); type.moveTo(RAIL + 44, py); type.lineTo(nx - 22, py); type.stroke(); type.setLineDash([]);
  type.fillStyle = '#ffd27a'; type.beginPath(); type.moveTo(RAIL + 40, py); type.lineTo(RAIL + 58, py - 10); type.lineTo(RAIL + 58, py + 10); type.fill();

  /* the words: the name painted up the board, PLAYOFFS on the plaque, the question on a hanging sign, the number at the puck */
  k.text(type, 'RAMS', TX0 + 166, 712, { font: 'number', size: 196, align: 'center', color: '#ffc23a', turn: -90, edge: '#071a5a', edgeWidth: 5 });
  k.text(type, 'PLAYOFFS', (TX0 + TX1) / 2, 354, { font: 'label', size: 38, align: 'center', color: '#1a0e02', fit: TX1 - TX0 - 56 });
  const sx0 = 566, sx1 = 958, sy0 = 226, sy1 = 392;
  for (const x of [sx0 + 40, sx1 - 40]) { type.strokeStyle = '#1a1c30'; type.lineWidth = 3; type.beginPath(); type.moveTo(x, cable(x)); type.lineTo(x, sy0); type.stroke(); }
  type.fillStyle = 'rgba(0,0,10,.5)'; type.fillRect(sx0 + 10, sy0 + 12, sx1 - sx0, sy1 - sy0);
  type.fillStyle = k.ramp(type, 0, sy0, 0, sy1, [[0, '#1a3a9a'], [1, '#0a1a5a']]); type.fillRect(sx0, sy0, sx1 - sx0, sy1 - sy0);
  type.strokeStyle = '#ffc23a'; type.lineWidth = 6; type.strokeRect(sx0 + 9, sy0 + 9, sx1 - sx0 - 18, sy1 - sy0 - 18);
  k.text(type, 'STRONG ENOUGH', (sx0 + sx1) / 2, sy0 + 76, { font: 'label', size: 46, align: 'center', color: '#fff3d8', fit: sx1 - sx0 - 60 });
  k.text(type, 'FOR THE PLAYOFFS?', (sx0 + sx1) / 2, sy0 + 134, { font: 'label', size: 40, align: 'center', color: '#ffc23a', fit: sx1 - sx0 - 60 });
  k.text(type, k.say('{}%', odds), nx, py + 62, { font: 'number', size: 168, color: '#ffc23a', fit: 360, edge: '#050a22', edgeWidth: 6 });
  k.text(type, 'CHANCE TO MAKE', nx + 4, py + 118, { font: 'label', size: 34, color: '#fff3d8', edge: '#050a22', edgeWidth: 4 });
  k.text(type, 'THE PLAYOFFS', nx + 4, py + 160, { font: 'label', size: 34, color: '#fff3d8', edge: '#050a22', edgeWidth: 4 });

  /* near: a cable of bulbs across the top */
  front.drawImage(s.near, 0, 0, W, 260); front.globalCompositeOperation = 'lighter';
  for (let x = 20; x < W; x += 64) bulb(k, front, x, cable(x) + 12, 9, .9 + .1 * Math.sin(t * 4 + x), ['#ffd27a', '#ffb070', '#cfe0ff'][Math.floor(x / 64) % 3]);
  front.globalCompositeOperation = 'source-over';

  const view = k.pass(SEA, { back, hz: HZ }, { to: 'scene' });
  k.finish([view, mid, lights, type, front], { print: .35, paper: .25, grain: .035, vignette: .42, glow: .45, from: .7 });
}
