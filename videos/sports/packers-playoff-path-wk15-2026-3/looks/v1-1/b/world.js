/* Shovel crew. After a snowfall Lambeau pays fans to shovel out the stands. Seen from straight above, two sections of aluminium
   bleachers: a row dug out for every win, a row still buried for every loss. Seattle's crew has dug one row further, up to the gold
   rope of the last playoff spot. At Green Bay's snow line somebody is still digging. Low winter sun from the upper left, long blue
   shadows. Room for the camera: the stands go on to both sides and up, the field is below. */
const TOP = 196, BOT = 1196, AISLE = [494, 586];
const SECT = { gb: [-140, AISLE[0]], sea: [AISLE[1], 1220] };
const SUN = '#fff4df', SHADE = '#2d4870';

/* The stands, painted once: rows of concrete steps with an aluminium bench on each, dug out from the front up to `clear` rows. */
function stands(k, rows, clearGB, clearSEA) {
  const ROW = (BOT - TOP) / rows, r = k.rng(7);
  const c = k.canvas(1080, 1920, (g) => {
    const cleared = (x0, x1, y0) => {
      g.fillStyle = '#3b4656'; g.fillRect(x0, y0, x1 - x0, 13);                                               // the riser, in shade
      g.fillStyle = k.ramp(g, 0, y0 + 13, 0, y0 + ROW, [[0, '#6f7a88'], [1, '#8f99a5']]); g.fillRect(x0, y0 + 13, x1 - x0, ROW - 13);     // the tread, wet
      for (let n = 0; n < 70; n++) { g.fillStyle = k.alpha(r() < .5 ? '#56616e' : '#a9b6c4', .35); g.fillRect(x0 + r() * (x1 - x0), y0 + 14 + r() * (ROW - 16), 3 + r() * 16, 1 + r() * 2); }
      for (let n = 0; n < 5; n++) { g.fillStyle = k.alpha('#c9d9ea', .45); g.beginPath(); g.ellipse(x0 + r() * (x1 - x0), y0 + 22 + r() * 14, 18 + r() * 40, 3 + r() * 3, 0, 0, 7); g.fill(); }   // puddles with the sky in them
      g.fillStyle = k.alpha('#eef3f8', .9); g.beginPath(); g.moveTo(x0, y0 + 13);                                   // slush the shovel left against the riser
      for (let x = x0; x <= x1; x += 12) g.lineTo(x, y0 + 15 + r() * 7 * (.4 + .6 * Math.sin(x * .03) ** 2)); g.lineTo(x1, y0 + 13); g.fill();
      const by = y0 + ROW - 38;
      g.fillStyle = k.alpha(SHADE, .5); g.beginPath(); g.moveTo(x0 + 18, by + 26); g.lineTo(x1 + 18, by + 26); g.lineTo(x1 + 30, by + 40); g.lineTo(x0 + 30, by + 40); g.fill();   // the bench's shadow, down and to the right
      for (let x = x0 + 40; x < x1; x += 150) { g.fillStyle = k.alpha(SHADE, .5); g.fillRect(x + 14, by + 26, 10, 14); g.fillStyle = '#2b3440'; g.fillRect(x, by + 6, 12, 22); }
      g.fillStyle = k.ramp(g, 0, by, 0, by + 26, [[0, '#ffffff'], [.2, '#e1e8ee'], [.7, '#a6b3bf'], [1, '#5f6d7b']]); g.fillRect(x0, by, x1 - x0, 26);
      g.fillStyle = k.alpha('#55636f', .55); for (const d of [8, 14, 20]) g.fillRect(x0, by + d, x1 - x0, 1.2);
      for (let x = x0 + r() * 90; x < x1; x += 50 + r() * 110) { g.fillStyle = k.alpha('#ffffff', .95); g.fillRect(x, by + 1, 10 + r() * 40, 2.5); }
    };
    const buried = (x0, x1, y0) => {                                       // a pillow of snow over the bench and the step
      g.fillStyle = k.ramp(g, 0, y0, 0, y0 + ROW, [[0, '#dbe5f0'], [.3, SUN], [.62, '#f7f9fc'], [.88, '#d9e3ef'], [1, '#d3deeb']]); g.fillRect(x0, y0, x1 - x0, ROW);
      for (let n = 0; n < 26; n++) {                                         // wind ripples
        const x = x0 + r() * (x1 - x0), y = y0 + ROW * (.25 + r() * .5), w = 40 + r() * 120;
        g.strokeStyle = k.alpha('#a9bfda', .5); g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y - 5 - r() * 5, x + w, y + r() * 4); g.stroke();
        g.strokeStyle = k.alpha('#ffffff', .9); g.lineWidth = 2; g.beginPath(); g.moveTo(x, y - 2.5); g.quadraticCurveTo(x + w / 2, y - 8 - r() * 5, x + w, y - 2); g.stroke();
      }
    };
    for (const [key, clear] of [['gb', clearGB], ['sea', clearSEA]]) {
      const [x0, x1] = SECT[key];
      for (let i = 0; i < rows; i++) (i < clear ? cleared : buried)(x0, x1, BOT - (i + 1) * ROW);
      // where the shovelling stopped: the cut face of the snow, in shade, and the snow thrown up on top of it
      const y = BOT - clear * ROW;
      g.fillStyle = '#7d97bb'; g.beginPath(); g.moveTo(x0, y - 8); for (let x = x0; x <= x1; x += 10) g.lineTo(x, y + 8 + r() * 8); g.lineTo(x1, y - 8); g.fill();
      for (let n = 0; n < 60; n++) {
        const w = 10 + r() * 26, x = x0 + r() * (x1 - x0), yy = y - 6 - r() * 22;
        g.fillStyle = '#93abcb'; g.beginPath(); g.ellipse(x + 4, yy + 5, w, w * .55, 0, 0, 7); g.fill();
        g.fillStyle = k.ramp(g, x - w, yy - w, x + w, yy + w, [[0, '#ffffff'], [.6, SUN], [1, '#d5e0ee']]); g.beginPath(); g.ellipse(x, yy, w, w * .55, 0, 0, 7); g.fill();
      }
    }
    // the aisle: steps with yellow noses and a hand rail, dug out as far as the higher crew got
    const [a0, a1] = AISLE, dug = BOT - Math.max(clearGB, clearSEA) * ROW;
    for (let y = BOT - ROW / 2; y > TOP - ROW; y -= ROW / 2) {
      if (y >= dug) { g.fillStyle = '#87929e'; g.fillRect(a0, y, a1 - a0, ROW / 2); g.fillStyle = '#3b4656'; g.fillRect(a0, y, a1 - a0, 6); g.fillStyle = '#e8b52c'; g.fillRect(a0, y + 6, a1 - a0, 5); }
      else { g.fillStyle = k.ramp(g, 0, y, 0, y + ROW / 2, [[0, '#c9d7e8'], [.4, SUN], [1, '#dde6f1']]); g.fillRect(a0, y, a1 - a0, ROW / 2); }
    }
    for (let y = dug + 10; y < BOT; y += 38) { g.fillStyle = k.alpha('#4c5764', .5); g.beginPath(); g.ellipse(a0 + 22 + (Math.round(y / 38) % 2) * 40, y, 7, 13, 0, 0, 7); g.fill(); }
    for (let y = TOP - 30; y < dug - 20; y += 42) { const x = a0 + 24 + (Math.round(y / 42) % 2) * 38; g.fillStyle = k.alpha('#7d97bb', .75); g.beginPath(); g.ellipse(x, y, 8, 15, .1, 0, 7); g.fill(); g.fillStyle = k.alpha('#ffffff', .8); g.beginPath(); g.ellipse(x - 2, y - 3, 6, 9, .1, 0, 7); g.fill(); }
    g.fillStyle = k.alpha(SHADE, .45); g.fillRect(556, TOP - 60, 12, BOT - TOP + 60);                          // the rail's shadow
    g.fillStyle = k.ramp(g, 532, 0, 548, 0, [[0, '#ffffff'], [.45, '#c6ced6'], [1, '#4a5662']]); g.fillRect(532, TOP - 60, 16, BOT - TOP + 60);
    for (let y = BOT - ROW; y > TOP - 60; y -= ROW) { g.fillStyle = k.alpha(SHADE, .45); g.beginPath(); g.arc(552, y + 10, 11, 0, 7); g.fill(); g.fillStyle = '#2b3440'; g.beginPath(); g.arc(540, y, 11, 0, 7); g.fill(); g.fillStyle = '#e3e9ee'; g.beginPath(); g.arc(536, y - 4, 4.5, 0, 7); g.fill(); }
    // the concourse at the top, in shadow, and the rim of snow on its edge
    g.fillStyle = k.ramp(g, 0, 0, 0, TOP, [[0, '#1d2938'], [1, '#3e4d61']]); g.fillRect(0, 0, 1080, TOP);
    g.fillStyle = '#eef3f9'; g.beginPath(); g.moveTo(0, TOP); for (let x = 0; x <= 1080; x += 16) g.lineTo(x, TOP - 8 - r() * 8); g.lineTo(1080, TOP + 4); g.fill();
    // the wall at the front, painted green, and the snowy field below it
    g.fillStyle = k.ramp(g, 0, BOT, 0, BOT + 40, [[0, SUN], [1, '#c7d3df']]); g.fillRect(0, BOT, 1080, 40);
    g.fillStyle = k.ramp(g, 0, BOT + 40, 0, BOT + 226, [[0, '#2b6a4a'], [1, '#123826']]); g.fillRect(0, BOT + 40, 1080, 186);
    g.fillStyle = k.alpha('#ffffff', .3); g.fillRect(0, BOT + 40, 1080, 3);
    g.fillStyle = k.ramp(g, 0, BOT + 226, 0, 1920, [[0, '#0b1d14'], [.22, '#29483a'], [1, '#71907f']]); g.fillRect(0, BOT + 226, 1080, 1920 - BOT - 226);
    for (let n = 0; n < 3200; n++) { const y = BOT + 240 + r() * (1920 - BOT - 240); g.fillStyle = k.alpha(r() < .55 ? '#e9f0f5' : '#173022', .5); g.fillRect(r() * 1080, y, 2 + r() * 6, 1 + r() * 2); }
    g.fillStyle = k.alpha('#f4f7f9', .8); g.fillRect(0, 1716, 1080, 12);
  }, 1.5);
  k.stipple(c.getContext('2d'), r, 220000, (x, y) => [y > BOT ? .12 : .07, y > BOT ? '#0a1a10' : '#5a7396', .3]);
  return c;
}

/* Somebody digging, from above: a green parka, a gold knit hat with a pompom, and a shovel pushed into the snow ahead. */
const digger = (k) => k.canvas(260, 340, (g) => {
  const r = k.rng(3);
  g.save(); g.filter = 'blur(4px)'; g.fillStyle = k.alpha(SHADE, .5);                                            // the long shadow, down and right
  g.beginPath(); g.ellipse(160, 250, 52, 34, .5, 0, 7); g.fill(); g.fillRect(150, 64, 26, 150); g.beginPath(); g.ellipse(168, 70, 72, 22, 0, 0, 7); g.fill(); g.restore();
  // boots, behind the body, one a step back
  for (const [x, y] of [[104, 292], [156, 306]]) { g.fillStyle = '#1b1612'; g.beginPath(); g.ellipse(x, y, 15, 24, 0, 0, 7); g.fill(); g.fillStyle = k.alpha('#8a7a66', .8); g.beginPath(); g.ellipse(x - 4, y - 6, 6, 12, 0, 0, 7); g.fill(); }
  g.fillStyle = '#20262e'; g.beginPath(); g.ellipse(104, 268, 20, 26, 0, 0, 7); g.ellipse(156, 280, 20, 26, 0, 0, 7); g.fill();   // the legs, foreshortened
  // the shovel: a wide blade pushing into the snow, the shaft back to the hands
  g.fillStyle = k.ramp(g, 50, 0, 210, 0, [[0, '#fff0b8'], [.35, '#f2b631'], [1, '#8a5c08']]); g.beginPath(); g.moveTo(52, 46); g.lineTo(208, 46); g.lineTo(198, 84); g.lineTo(62, 84); g.closePath(); g.fill();
  g.fillStyle = k.alpha('#6a4606', .7); g.fillRect(62, 80, 136, 4);
  g.fillStyle = '#ffffff'; for (let i = 0; i < 11; i++) { g.beginPath(); g.ellipse(60 + i * 14, 46 - r() * 8, 15, 11, 0, 0, 7); g.fill(); }
  g.fillStyle = k.ramp(g, 122, 0, 138, 0, [[0, '#f5d6a0'], [1, '#7a5228']]); g.fillRect(124, 82, 12, 112);
  // the parka from above: broad shoulders, the back, the arms reaching forward to the shaft
  g.fillStyle = k.ball(g, 130, 210, 74, [[0, '#4a9c6e'], [.55, '#1f5a3e'], [1, '#0c2c1c']], 100, 176); g.beginPath(); g.moveTo(66, 196); g.quadraticCurveTo(70, 160, 130, 156); g.quadraticCurveTo(190, 160, 194, 196); g.quadraticCurveTo(196, 250, 130, 258); g.quadraticCurveTo(64, 250, 66, 196); g.fill();
  g.strokeStyle = '#174a30'; g.lineCap = 'round'; g.lineWidth = 24; g.beginPath(); g.moveTo(78, 184); g.quadraticCurveTo(92, 136, 124, 124); g.moveTo(182, 184); g.quadraticCurveTo(170, 150, 136, 150); g.stroke();
  g.strokeStyle = k.alpha('#8fd4aa', .7); g.lineWidth = 4; g.beginPath(); g.moveTo(70, 182); g.quadraticCurveTo(84, 134, 118, 118); g.stroke();
  g.fillStyle = '#16181a'; g.beginPath(); g.arc(126, 124, 12, 0, 7); g.arc(136, 150, 12, 0, 7); g.fill();          // gloves on the shaft
  g.fillStyle = k.ball(g, 130, 192, 30, [[0, '#ffe7a0'], [.55, '#f2b631'], [1, '#7a5006']], 118, 180); g.beginPath(); g.arc(130, 194, 29, 0, 7); g.fill();   // the knit hat
  g.strokeStyle = k.alpha('#7a5006', .45); g.lineWidth = 2.5; for (let a = 0; a < 6.28; a += .45) { g.beginPath(); g.moveTo(130 + Math.cos(a) * 10, 194 + Math.sin(a) * 10); g.lineTo(130 + Math.cos(a) * 27, 194 + Math.sin(a) * 27); g.stroke(); }
  g.fillStyle = k.ball(g, 130, 192, 13, [[0, '#ffffff'], [.7, '#dfe6dc'], [1, '#1f5a3e']], 125, 186); g.beginPath(); g.arc(130, 192, 12, 0, 7); g.fill();     // the pompom
}, 2);

export function setup(k) {
  const gbW = k.stat('gb_wins').value, gbL = k.stat('gb_losses').value, seaW = k.stat('sea_wins').value;
  return { stands: stands(k, gbW + gbL, gbW, seaW), digger: digger(k) };
}

/* Snow that drifts down, and the glitter of the sun on the fresh snow. */
const SKY = `
vec4 pixel(vec2 p){
  vec3 c = at(ground, p).rgb;
  float lum = dot(c, vec3(.3, .5, .2));
  vec2 g = floor(p / 4.); float glint = step(.996, h(g + floor(t * 3.) * 1.7)) * smoothstep(.86, .97, lum);
  c += vec3(1., .97, .9) * glint;
  float fall = 0.;
  for (int i = 0; i < 3; i++) { float s = 30. + float(i) * 24.; vec2 q = p / s + vec2(t * (.25 + float(i) * .1) + sin(p.y * .004 + float(i)), -t * (1.4 + float(i) * .5));
    vec2 cell = floor(q), f = fract(q) - .5; float on = step(.9, h(cell + float(i) * 13.)); fall += on * smoothstep(.1 + float(i) * .03, .0, length(f + (vec2(h(cell + 3.), h(cell + 5.)) - .5) * .6)); }
  c = mix(c, vec3(1.), clamp(fall, 0., 1.) * .8);
  c *= mix(vec3(1.05, 1.0, .93), vec3(.86, .93, 1.08), smoothstep(300., 1500., p.x * .55 + p.y * .6));    // warm sun upper left, cold lower right
  return vec4(c, 1.);
}`;

export function draw(k, t, s) {
  const gbW = k.stat('gb_wins'), gbL = k.stat('gb_losses'), seaW = k.stat('sea_wins'), seaL = k.stat('sea_losses');
  const ROW = (BOT - TOP) / (gbW.value + gbL.value), z = 1.015 + .01 * Math.sin(t * .35), cy = 6 * Math.sin(t * .25);
  const ground = k.layer('ground'), type = k.layer('type');
  const cam = (g) => { g.translate(540, 760); g.scale(z, z); g.translate(-540, -760 - cy); };
  ground.save(); cam(ground); type.save(); cam(type);
  ground.drawImage(s.stands, 0, 0, 1080, 1920);
  const gbLine = BOT - gbW.value * ROW, line = BOT - seaW.value * ROW, dig = Math.sin(t * 2.4) * 4;
  ground.drawImage(s.digger, 170, gbLine - 66 + dig, s.digger.w * 1.45, s.digger.h * 1.45);

  // the rope at the last playoff spot, with its shadow on the snow
  const sag = (x) => line - 4 + (x < AISLE[0] ? 12 * Math.sin((x + 140) / (AISLE[0] + 140) * Math.PI) : x > AISLE[1] ? 12 * Math.sin((x - AISLE[1]) / (1220 - AISLE[1]) * Math.PI) : 0);
  for (const [dx, dy, col, w] of [[14, 14, k.alpha(SHADE, .35), 7], [0, 0, '#e2a51e', 7], [-1, -2, k.alpha('#fff0b0', .9), 2]]) {
    ground.strokeStyle = col; ground.lineWidth = w; ground.beginPath(); for (let x = -20; x <= 1100; x += 10) x === -20 ? ground.moveTo(x + dx, sag(x) + dy) : ground.lineTo(x + dx, sag(x) + dy); ground.stroke();
  }
  ground.fillStyle = '#8a5c08'; for (let x = -20; x <= 1100; x += 20) { ground.beginPath(); ground.arc(x, sag(x), 2, 0, 7); ground.fill(); }

  // the records, trampled into the snow above each section, and what a row means, on the front wall
  for (const [x, team, w, l, ink] of [[250, 'PACKERS', gbW, gbL, '#ffc94a'], [800, 'SEAHAWKS', seaW, seaL, '#fffaf0']]) {
    k.text(type, team, x, BOT + 76, { font: 'label', size: 34, align: 'center', color: '#cfe6d8', track: .18 });
    k.text(type, k.say('{}-{}', w, l), x, BOT + 168, { font: 'number', size: 96, align: 'center', color: ink, edge: '#0f2e1f', edgeWidth: 5 });
  }
  k.text(type, 'LAST PLAYOFF SPOT', 950, line - 24, { font: 'number', size: 28, align: 'right', color: '#9a6a08', edge: '#fffaf0', edgeWidth: 4 });
  k.text(type, 'EVERY WIN, A ROW DUG OUT', 510, 316, { font: 'number', size: 50, align: 'center', fit: 860, color: '#1f5a3e', edge: '#fffaf0', edgeWidth: 6 });
  k.text(type, 'EVERY LOSS, A ROW BURIED', 510, 388, { font: 'number', size: 50, align: 'center', fit: 860, color: '#25384c', edge: '#fffaf0', edgeWidth: 6 });
  ground.restore(); type.restore();

  const view = k.pass(SKY, { ground }, { to: 'scene' });
  k.finish([view, 'type'], { print: .35, paper: .3, grain: .025, vignette: .24, glow: .2, from: .82 });
}
