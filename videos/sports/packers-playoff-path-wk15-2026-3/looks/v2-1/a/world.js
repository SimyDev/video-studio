/* Tip-ups. The city is named for the bay, and in December the bay freezes and fills with ice fishermen. Seen from straight above,
   with a low sun from the left: one column of augered holes per team, one hole per game played, a tip-up over each. A flag that
   has sprung up is a win, and throws a long shadow; a flag lying flat over a hole that froze shut is a loss. Seattle's column has
   one flag more. Room for the camera: down the columns, along the ice to the shanty, out over the bay. */
const TOP = 530, STEP = 63;
const TEAMS = [
  { id: 'gb', name: 'PACKERS', x: 425, stick: '#2d5040', flag: '#ffb612', ink: '#1d3a2e' },
  { id: 'sea', name: 'SEAHAWKS', x: 790, stick: '#22355a', flag: '#7ed43a', ink: '#15264a' },
];
const SUN = [1.7, .42], LIFT = .28;                        // a shadow per unit of height (right, a little down), and how much height shows
const SHADE = '#3c5f8c';

/* What lies on the ice and never moves: the holes and their slush, the cross sticks, the shanty, the sled, tracks and footprints. */
function ice(k, teams) {
  return k.canvas(1080, 1920, (g) => {
    const r = k.rng(11);
    // a snowmobile track, curving down the bay, and boot prints from hole to hole
    for (const off of [-17, 17]) { g.strokeStyle = k.alpha('#6f8aac', .22); g.lineWidth = 13; g.setLineDash([5, 4]); g.beginPath(); g.moveTo(1040 + off, -20); g.bezierCurveTo(900 + off, 520, 1010 + off, 980, 640 + off, 1960); g.stroke(); }
    g.setLineDash([]);
    for (const tm of teams) for (let i = 0; i < 19; i++) { const y = TOP - 60 + i * STEP * .72, x = tm.x - 84 + (i % 2) * 20 + r() * 6; g.fillStyle = k.alpha('#5f7ca0', .26); g.beginPath(); g.ellipse(x + 2, y + 2, 8, 14, .15, 0, 7); g.fill(); g.fillStyle = k.alpha('#ffffff', .6); g.beginPath(); g.ellipse(x - 2, y - 2, 5, 10, .15, 0, 7); g.fill(); }
    for (const tm of teams) {
      for (let i = 0; i < tm.games; i++) {
        const x = tm.x + (i % 2 ? 9 : -9), y = TOP + i * STEP, won = i < tm.wins, turn = Math.PI / 4 + (r() - .5) * .35;
        // the spoil the auger threw out: grey slush, darker where it is wet, chips of ice
        g.fillStyle = k.alpha('#91a8c2', .5); g.beginPath(); for (let a = 0; a < 6.3; a += .25) { const rr = 27 + r() * 9; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr * .92); } g.fill();
        g.fillStyle = k.alpha('#d3dee9', .95); g.beginPath(); g.ellipse(x, y, 23, 21, 0, 0, 7); g.fill();
        for (let j = 0; j < 12; j++) { const a = r() * 6.3, d = 26 + r() * 16; g.fillStyle = k.alpha(r() < .55 ? '#ffffff' : '#7890ab', .75); g.beginPath(); g.ellipse(x + Math.cos(a) * d, y + Math.sin(a) * d, 1.5 + r() * 2.5, 1 + r() * 2, r() * 3, 0, 7); g.fill(); }
        if (won) {      // open water, deep and dark, with the light caught on its far rim
          g.fillStyle = k.ball(g, x, y, 15, [[0, '#03101b'], [.7, '#0b2a40'], [1, '#2a5a78']], x + 3, y + 3); g.beginPath(); g.arc(x, y, 15, 0, 7); g.fill();
          g.strokeStyle = k.alpha('#ffffff', .85); g.lineWidth = 2; g.beginPath(); g.arc(x, y, 15, -.6, 1.2); g.stroke();
        } else {        // frozen shut: grey skim ice, cracked, snow blown onto it
          g.fillStyle = k.ball(g, x, y, 15, [[0, '#b2c6d8'], [1, '#7690aa']]); g.beginPath(); g.arc(x, y, 15, 0, 7); g.fill();
          g.strokeStyle = k.alpha('#ffffff', .75); g.lineWidth = 1.1; for (let j = 0; j < 4; j++) { const a = r() * 6.3; g.beginPath(); g.moveTo(x + 1, y); g.lineTo(x + Math.cos(a) * 14, y + Math.sin(a) * 14); g.stroke(); }
          g.fillStyle = k.alpha('#ffffff', .6); g.beginPath(); g.ellipse(x - 5, y - 4, 7, 4, -.4, 0, 7); g.fill();
        }
        // the two cross sticks, an X of painted wood over the hole, with their shadow on the snow
        g.save(); g.translate(x, y); g.rotate(turn);
        for (const [w, h, a] of [[80, 8, 0], [60, 8, Math.PI / 2]]) {
          g.save(); g.rotate(a); g.fillStyle = k.alpha(SHADE, .3); g.fillRect(-w / 2 + 4, -h / 2 + 4, w, h);
          g.fillStyle = k.ramp(g, 0, -h / 2, 0, h / 2, [[0, k.blend(tm.stick, '#ffffff', .4)], [.45, tm.stick], [1, k.blend(tm.stick, '#000000', .45)]]); g.fillRect(-w / 2, -h / 2, w, h);
          g.fillStyle = k.alpha('#000000', .3); g.fillRect(-w / 2, -h / 2, 3, h); g.fillRect(w / 2 - 3, -h / 2, 3, h); g.restore();
        }
        g.fillStyle = '#dfe4ea'; g.beginPath(); g.arc(0, 0, 5, 0, 7); g.fill(); g.fillStyle = '#56616c'; g.beginPath(); g.arc(1, 1, 2.5, 0, 7); g.fill(); g.restore();
      }
    }
    // the shanty at the bottom left: a tin roof seen from above, snow on the ridge, a stove pipe, and its soft shadow
    g.save(); g.translate(40, 1650); g.rotate(-.07);
    g.save(); g.filter = k.blur(14); g.fillStyle = k.alpha(SHADE, .3); g.beginPath(); g.moveTo(300, 10); g.lineTo(520, 70); g.lineTo(520, 330); g.lineTo(300, 270); g.closePath(); g.fill(); g.restore();
    for (const [x0, x1, lit] of [[0, 150, 1], [150, 300, 0]]) {
      g.fillStyle = lit ? k.ramp(g, x0, 0, x1, 0, [[0, '#d8573e'], [1, '#a8382a']]) : k.ramp(g, x0, 0, x1, 0, [[0, '#6e2219'], [1, '#521810']]); g.fillRect(x0, 0, x1 - x0, 280);
      for (let x = x0 + 10; x < x1; x += 20) { g.fillStyle = k.alpha('#36424e', .45); g.fillRect(x, 0, 3, 280); g.fillStyle = k.alpha('#ffffff', lit ? .7 : .25); g.fillRect(x - 3, 0, 2, 280); }
    }
    g.fillStyle = '#5c6874'; g.fillRect(146, 0, 8, 280);
    g.fillStyle = k.alpha('#ffffff', .9); g.beginPath(); g.moveTo(120, 0); for (let y = 0; y <= 280; y += 14) g.lineTo(130 + Math.sin(y * .09) * 6, y); for (let y = 280; y >= 0; y -= 14) g.lineTo(176 + Math.sin(y * .07 + 1) * 7, y); g.fill();
    g.fillStyle = '#2a2a2c'; g.beginPath(); g.arc(225, 90, 15, 0, 7); g.fill(); g.fillStyle = '#6a6a70'; g.beginPath(); g.arc(221, 86, 6, 0, 7); g.fill();
    g.restore();
    // a sled with a bucket and an auger, bottom right
    g.save(); g.translate(860, 1690); g.rotate(.4);
    g.save(); g.filter = k.blur(8); g.fillStyle = k.alpha(SHADE, .35); g.beginPath(); g.roundRect(26, 14, 240, 110, 30); g.fill(); g.restore();
    g.fillStyle = k.ramp(g, 0, 0, 0, 110, [[0, '#e8634a'], [.5, '#c8402a'], [1, '#7a2414']]); g.beginPath(); g.roundRect(0, 0, 220, 110, 30); g.fill();
    g.strokeStyle = k.alpha('#ffffff', .4); g.lineWidth = 3; g.beginPath(); g.roundRect(8, 8, 204, 94, 24); g.stroke();
    g.fillStyle = k.ball(g, 70, 55, 36, [[0, '#f6f8fa'], [1, '#8e9aa6']]); g.beginPath(); g.arc(70, 55, 36, 0, 7); g.fill(); g.fillStyle = '#26323e'; g.beginPath(); g.arc(70, 55, 28, 0, 7); g.fill();
    g.fillStyle = '#b8c0c8'; g.fillRect(112, 48, 110, 9); g.fillStyle = '#e8b030'; g.fillRect(196, 40, 40, 26); g.restore();
  }, 1.5);
}

export function setup(k) {
  const teams = TEAMS.map((tm) => { const w = k.stat(`${tm.id}_wins`).value, l = k.stat(`${tm.id}_losses`).value; return { ...tm, wins: w, games: w + l }; });
  return { teams, ice: ice(k, teams) };
}

/* Snow carved into ridges by the west wind and lit from the left, glitter where the sun catches it, and loose snow streaming over. */
const BAY = `
mat2 R(float a){ return mat2(cos(a),-sin(a),sin(a),cos(a)); }
float rid(vec2 p){ return 1. - abs(n(p)*2. - 1.); }
float hgt(vec2 p){ vec2 q = R(.35)*p; float a = fb(q*vec2(.0024,.0060)+vec2(3.,1.));
  float s = rid(R(-.2)*p*vec2(.0045,.02) + a*2.)*.24 + rid(R(.5)*p*vec2(.011,.04) + 7.)*.07;
  return a*.7 + s; }
vec4 pixel(vec2 p){
  vec2 q = p - vec2(cam, 0.);
  float a = hgt(q), b = hgt(q + vec2(5., 1.3));
  float lit = clamp(.58 + (a - b) * 7.5, 0., 1.);
  vec3 c = mix(vec3(.58,.65,.84), vec3(.89,.91,.96), smoothstep(.1,.65,lit)); c = mix(c, vec3(1.,.96,.89), smoothstep(.65,1.,lit));
  c *= .95 + .08*smoothstep(.35,.85,a);
  float g = h(floor(q/2.)); c += step(.9975, g) * smoothstep(.55,.9,lit) * (.6+.4*sin(t*5.+g*90.));
  c = over(c, at(things, p));
  float s = fb(R(.08)*vec2(p.x*.0018 - t*.8, p.y*.022));
  c = mix(c, vec3(.97,.98,1.), smoothstep(.6,.85,s)*.3);
  c += vec3(1.,.80,.55)*.10*smoothstep(1100.,0.,p.x + p.y*.25);
  c *= mix(vec3(1.), vec3(.86,.88,1.), smoothstep(400.,1100.,p.x)*.5);
  return vec4(c,1.);
}`;

export function draw(k, t, s) {
  const things = k.layer('things'), type = k.layer('type');
  const drift = 4 * Math.sin(t * .25);
  things.save(); things.translate(drift, 0); things.drawImage(s.ice, 0, 0, 1080, 1920);
  for (const tm of s.teams) {
    for (let i = 0; i < tm.games; i++) {
      const x = tm.x + (i % 2 ? 9 : -9), y = TOP + i * STEP, won = i < tm.wins, sway = Math.sin(t * 2.3 + i * 1.7 + tm.x) * 2.5;
      if (won) {      // sprung: a steel strip standing straight up, the flag on top, and the long shadow they throw over the snow
        const H = 82, tx = x + sway * .4, ty = y - H * LIFT, sx = x + H * SUN[0] + sway, sy = y + H * SUN[1], wave = Math.sin(t * 6 + i) * 3;
        things.strokeStyle = k.alpha(SHADE, .55); things.lineWidth = 3.5; things.beginPath(); things.moveTo(x + 4, y + 1); things.lineTo(sx, sy); things.stroke();
        things.fillStyle = k.alpha(SHADE, .55); things.beginPath(); things.moveTo(sx, sy); things.lineTo(sx - 24 * SUN[0] * .55, sy - 24 * SUN[1] * .55); things.lineTo(sx - 13 + 30, sy - 5 + 16 + wave); things.lineTo(sx + 30, sy + 14 + wave); things.closePath(); things.fill();
        things.strokeStyle = '#d0d6dc'; things.lineWidth = 3; things.beginPath(); things.moveTo(x, y); things.lineTo(tx, ty); things.stroke();
        things.fillStyle = k.ramp(things, tx, ty - 14, tx + 30, ty + 14, [[0, k.blend(tm.flag, '#ffffff', .45)], [.5, tm.flag], [1, k.blend(tm.flag, '#000000', .25)]]);
        things.beginPath(); things.moveTo(tx - 2, ty - 14); things.lineTo(tx + 30, ty - 12 + wave * .5); things.lineTo(tx + 30, ty + 10 + wave * .5); things.lineTo(tx - 2, ty + 12); things.closePath(); things.fill();
        things.strokeStyle = k.alpha('#ffffff', .8); things.lineWidth = 2; things.beginPath(); things.moveTo(tx - 2, ty - 14); things.lineTo(tx + 30, ty - 12 + wave * .5); things.stroke();
        things.fillStyle = '#e8ecf0'; things.beginPath(); things.arc(tx - 2, ty - 1, 3.5, 0, 7); things.fill();
      } else {        // the flag lies flat along the stick, folded down, still waiting
        things.save(); things.translate(x, y); things.rotate(Math.PI / 4 + .05);
        things.fillStyle = k.alpha(SHADE, .28); things.fillRect(6, 3, 40, 12);
        things.strokeStyle = '#9aa4ae'; things.lineWidth = 2.5; things.beginPath(); things.moveTo(0, 0); things.lineTo(24, 0); things.stroke();
        things.fillStyle = k.blend(tm.flag, '#7a8a9a', .6); things.fillRect(22, -6, 20, 12); things.fillStyle = k.alpha('#000000', .2); things.fillRect(22, 3, 20, 3); things.restore();
      }
    }
  }
  // the hole where Seattle has its flag up and Green Bay does not: a ring of blaze-orange spray paint
  const gb = s.teams[0], sea = s.teams[1], gx = gb.x + (gb.wins % 2 ? 9 : -9), yy = TOP + gb.wins * STEP;
  things.strokeStyle = k.alpha('#ff5014', .9); things.lineWidth = 6; things.lineCap = 'round';
  things.beginPath(); for (let a = -.5; a < 5.9; a += .08) { const rr = 50 + Math.sin(a * 3 + 1) * 3; things.lineTo(gx + Math.cos(a) * rr * 1.08, yy + Math.sin(a) * rr * .96); } things.stroke();
  things.beginPath(); things.moveTo(gx - 62, yy + 6); things.lineTo(gx - 140, yy + 22); things.stroke();
  things.restore();

  // the words, sprayed through a stencil onto the snow, and a fisherman's notes in marker
  for (const tm of s.teams) {
    const st = k.say('{}-{}', k.stat(`${tm.id}_wins`), k.stat(`${tm.id}_losses`));
    k.text(type, tm.name, tm.x + drift, 232, { font: 'label', size: 38, track: .2, align: 'center', color: tm.ink, opacity: .92 });
    k.text(type, st, tm.x + drift, 405, { font: 'number', size: 150, align: 'center', color: tm.ink, fit: 270 });
  }
  k.wrap(type, 'Flag up: a win', 64 + drift, TOP + 20, { font: 'hand', size: 50, width: 260, lines: 2, color: '#16304a', leading: 1 });
  k.wrap(type, 'Frozen: a loss', 64 + drift, TOP + (gb.games - 2) * STEP, { font: 'hand', size: 50, width: 260, lines: 2, color: '#16304a', leading: 1 });
  k.wrap(type, 'A flag short', 64 + drift, yy + 42, { font: 'hand', size: 54, width: 220, lines: 2, color: '#e2440e', leading: 1 });

  const view = k.pass(BAY, { things, cam: drift }, { to: 'bay' });
  k.finish([view, 'type'], { print: .2, paper: .25, grain: .025, vignette: .24, glow: .15 });
}
