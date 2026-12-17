/* Tailgate grill. Before every home game the lot at Lambeau fills with grills, and in Wisconsin that means brats. A charcoal
   kettle on a snowy December night, seen from above at an angle, embers glowing under the grate and smoke rising into the
   floodlights. Two rows of brats, one per game played: a juicy one for each win, a charred one for each loss. Seattle's row, at
   the back, has one good brat more. Room for the camera: down into the smoke, along the rows, out over the lot. */
const CX = 540, CY = 905, RX = 640, RY = 335;
const ROWS = [
  { id: 'sea', y: 755, s: .84 },
  { id: 'gb', y: 1052, s: 1 },
];
const inBowl = (x, y, m = 1) => ((x - CX) / (RX * m)) ** 2 + ((y - CY) / (RY * m)) ** 2 < 1;

/* One brat, painted once: a plump casing, browned, with grill marks and a wet shine. Or a charred one, split and ashy. */
function brat(k, seed, w, h, good) {
  const r = k.rng(seed);
  const bow = (r() - .5) * w * .5, fat = .92 + r() * .12;
  return k.canvas(w + 40, h + 40, (g) => {
    g.translate(20, 20);
    // a sausage: a slightly bent body, full in the middle, rounded at the ends, with the twist of the casing at each tip
    const mid = (u) => w / 2 + bow * Math.sin(Math.PI * u), half = (u) => w / 2 * fat * Math.pow(Math.max(0, 1 - Math.pow(2 * u - 1, 6)), .5);
    const body = new Path2D(); for (let u = 0; u <= 1.0001; u += .02) body.lineTo(mid(u) - half(u), u * h); for (let u = 1; u >= -.0001; u -= .02) body.lineTo(mid(u) + half(u), u * h); body.closePath();
    g.save(); g.filter = k.blur(5); g.fillStyle = k.alpha('#000000', .75); g.translate(6, 8); g.fill(body); g.restore();
    for (const [u, d] of [[0, -1], [1, 1]]) { g.strokeStyle = good ? '#6a3414' : '#140e0c'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(mid(u), u * h); g.lineTo(mid(u) + d * 2, u * h + d * 7); g.stroke(); }
    g.save(); g.clip(body); g.translate(bow * .35, 0);
    if (good) {
      g.fillStyle = k.ramp(g, 0, 0, w, 0, [[0, '#f0b070'], [.22, '#c8783a'], [.6, '#8a4420'], [1, '#3a1608']]); g.fillRect(0, 0, w, h);
      g.fillStyle = k.ramp(g, 0, 0, 0, h, [[0, k.alpha('#ffe0b0', .25)], [.2, k.alpha('#ffe0b0', 0)], [.8, k.alpha('#2a0c04', 0)], [1, k.alpha('#2a0c04', .5)]]); g.fillRect(0, 0, w, h);
      for (let y = h * .18; y < h * .9; y += h * .2) { g.strokeStyle = k.alpha('#2a0e04', .55); g.lineWidth = w * .12; g.beginPath(); g.moveTo(-4, y + w * .3); g.lineTo(w + 4, y - w * .3); g.stroke(); }     // grill marks
      for (let i = 0; i < 30; i++) { g.fillStyle = k.alpha(r() < .5 ? '#5a2a10' : '#f8c890', .25); g.beginPath(); g.arc(r() * w, r() * h, .8 + r() * 1.5, 0, 7); g.fill(); }
      g.strokeStyle = k.alpha('#fff4e0', .85); g.lineWidth = w * .07; g.lineCap = 'round'; g.beginPath(); g.moveTo(w * .26, h * .14); g.lineTo(w * .24, h * .78); g.stroke();                                          // the shine of fat
      g.strokeStyle = k.alpha('#fff4e0', .4); g.lineWidth = w * .04; g.beginPath(); g.moveTo(w * .36, h * .2); g.lineTo(w * .35, h * .5); g.stroke();
      g.strokeStyle = k.alpha('#ff9a40', .5); g.lineWidth = 3; g.beginPath(); g.moveTo(w - 2, h * .2); g.lineTo(w - 2, h * .85); g.stroke();                                                                             // the coals' glow on its far side
    } else {
      g.fillStyle = k.ramp(g, 0, 0, w, 0, [[0, '#4a3a32'], [.3, '#1e1612'], [1, '#080504']]); g.fillRect(0, 0, w, h);
      for (let i = 0; i < 9; i++) { const y = r() * h; g.strokeStyle = k.alpha('#9a8a80', .55); g.lineWidth = 1 + r() * 1.5; g.beginPath(); g.moveTo(r() * w * .3, y); g.lineTo(w * (.4 + r() * .6), y + (r() - .5) * 14); g.stroke(); }   // ashy cracks
      g.strokeStyle = '#050302'; g.lineWidth = w * .2; g.beginPath(); g.moveTo(w * .55, h * .15); g.bezierCurveTo(w * .4, h * .4, w * .7, h * .6, w * .5, h * .85); g.stroke();                                             // split open
      g.strokeStyle = k.alpha('#ff5a18', .75); g.lineWidth = w * .06; g.beginPath(); g.moveTo(w * .55, h * .2); g.bezierCurveTo(w * .42, h * .4, w * .7, h * .6, w * .52, h * .8); g.stroke();                              // still glowing inside
      for (let i = 0; i < 20; i++) { g.fillStyle = k.alpha('#c8beb4', .35); g.beginPath(); g.arc(r() * w * .5, r() * h, 1 + r() * 2, 0, 7); g.fill(); }
    }
    g.restore();
  }, 2);
}

/* The kettle: the grate's bars, the enamel rim lit from the upper left, and the bowl's black side curving away at the front. */
const kettle = (k) => k.canvas(1080, 1920, (g) => {
  // the bowl's outer side, below the rim at the front, with the floodlight's long reflection
  g.fillStyle = k.ramp(g, 0, CY, 0, 1920, [[0, '#14100e'], [.45, '#060404'], [1, '#020101']]); g.beginPath(); g.ellipse(CX, CY + 40, RX + 10, RY + 300, 0, 0, Math.PI); g.lineTo(CX - RX - 10, CY); g.fill();
  g.fillStyle = k.ramp(g, 120, 0, 420, 0, [[0, k.alpha('#a8b4c0', 0)], [.5, k.alpha('#a8b4c0', .16)], [1, k.alpha('#a8b4c0', 0)]]); g.beginPath(); g.ellipse(CX, CY + 40, RX + 10, RY + 300, 0, .2, Math.PI - .2); g.lineTo(CX, CY); g.fill();
  // the bars of the grate, closer together toward the back
  g.save(); g.beginPath(); g.ellipse(CX, CY, RX - 26, RY - 16, 0, 0, 7); g.clip();
  for (let v = -1; v <= 1.001; v += .045) {
    const y = CY + v * (RY - 16) + Math.sin(v * 1.5) * 4; const thick = 4 + (v + 1) * 1.8;
    g.fillStyle = '#0a0808'; g.fillRect(0, y - thick / 2, 1080, thick);
    g.fillStyle = k.alpha('#c8c0b8', .35); g.fillRect(0, y - thick / 2, 1080, 1.2);
    g.fillStyle = k.alpha('#ff7a30', .35); g.fillRect(0, y + thick / 2 - 1.2, 1080, 1.2);
  }
  for (const x of [CX - 260, CX + 260]) { g.fillStyle = '#0a0808'; g.fillRect(x - 4, 0, 8, 1920); g.fillStyle = k.alpha('#c8c0b8', .25); g.fillRect(x - 4, 0, 1.5, 1920); }
  g.restore();
  // the rim
  // the rim: black enamel, thick, the floodlight sliding along its far edge and the embers warming its inner lip
  g.lineWidth = 44; g.strokeStyle = k.ramp(g, 0, CY - RY, 0, CY + RY, [[0, '#26221f'], [.5, '#0e0b0a'], [1, '#050404']]); g.beginPath(); g.ellipse(CX, CY, RX - 4, RY, 0, 0, 7); g.stroke();
  g.lineWidth = 10; g.strokeStyle = k.ramp(g, 0, CY - RY, 1080, CY, [[0, k.alpha('#ffffff', .0)], [.25, k.alpha('#f4f8ff', .75)], [.6, k.alpha('#a8b4c4', .35)], [1, k.alpha('#ffffff', 0)]]); g.beginPath(); g.ellipse(CX, CY, RX + 6, RY + 10, 0, Math.PI * 1.08, Math.PI * 1.75); g.stroke();
  g.lineWidth = 3; g.strokeStyle = k.alpha('#ffffff', .25); g.beginPath(); g.ellipse(CX, CY, RX - 14, RY - 10, 0, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
  g.lineWidth = 4; g.strokeStyle = k.alpha('#ff8a40', .55); g.beginPath(); g.ellipse(CX, CY, RX - 24, RY - 18, 0, .15, Math.PI - .15); g.stroke();
  // a crust of snow on the far rim, where the heat doesn't reach
  const r = k.rng(31); g.save(); g.filter = k.blur(1.2);
  for (let a = Math.PI * 1.2; a < Math.PI * 1.8; a += .01) { const x = CX + Math.cos(a) * (RX + 6), y = CY + Math.sin(a) * (RY + 8), m = Math.sin((a - Math.PI * 1.2) / (Math.PI * .6) * Math.PI); g.fillStyle = k.ramp(g, 0, y - 14, 0, y + 4, [[0, '#ffffff'], [1, '#9aa8ba']]); g.beginPath(); g.ellipse(x, y - 4, 7 + r() * 4, (4 + r() * 6) * m + 1, 0, 0, 7); g.fill(); }
  g.restore();
}, 1.5);

export function setup(k) {
  const rows = ROWS.map((row, j) => {
    const wins = k.stat(`${row.id}_wins`).value, games = wins + k.stat(`${row.id}_losses`).value;
    const half = Math.sqrt(1 - ((row.y - CY) / (RY - 30)) ** 2) * (RX - 70), span = Math.min(half * 2, 960 * row.s), slot = span / games;
    const w = slot * .74, h = 150 * row.s;
    return { ...row, wins, games, slot, x0: CX - span / 2, w, h, art: Array.from({ length: games }, (_, i) => brat(k, 40 + j * 20 + i, w, h, i < wins)) };
  });
  // the lot behind: floodlights, far away and out of focus
  const lot = k.canvas(1080, 900, (g) => {
    const r = k.rng(2); g.fillStyle = k.ramp(g, 0, 0, 0, 900, [[0, '#06080e'], [.6, '#120e10'], [1, '#1a1210']]); g.fillRect(0, 0, 1080, 900);
    g.filter = 'blur(14px)';
    for (let i = 0; i < 34; i++) { const x = r() * 1080, y = 80 + r() * 380, rr = 18 + r() * 40; g.fillStyle = k.alpha(r() < .7 ? '#ffe6b8' : '#bcd8ff', .14 + r() * .25); g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill(); }
    for (const x of [180, 820]) { g.fillStyle = k.alpha('#fff2d8', .5); g.beginPath(); g.ellipse(x, 140, 120, 44, 0, 0, 7); g.fill(); }
    g.filter = 'none';
  });
  return { rows, grill: kettle(k), lot };
}

/* Behind, the floodlit lot; in the bowl, the embers, breathing; over it all, smoke lit from below and snow coming down. */
const FIRE = `
vec3 coal(vec2 p){ vec2 q = p*vec2(.036,.058) + vec2(n(p*.01)*.8, 0.); vec2 i = floor(q), f = fract(q); float d1 = 9., d2 = 9.; vec2 id = vec2(0.);
  for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 o = vec2(x,y); vec2 c = o + .15 + .7*vec2(h(i+o), h(i+o+3.1)); float d = length(f - c); if (d < d1) { d2 = d1; d1 = d; id = i+o; } else if (d < d2) d2 = d; }
  return vec3(d1, d2 - d1, h(id)); }
vec4 pixel(vec2 p){
  vec3 c = at(lot, p).rgb;
  float e = pow((p.x-cx)/rx,2.) + pow((p.y-cy)/ry,2.);
  if (e < 1.) {
    vec3 q = coal(p); float heat = fb(p*.006 + vec2(t*.03, -t*.12)), fl = .8 + .2*sin(t*2.6 + q.z*40.);
    float crack = smoothstep(.10, .0, q.y), top = smoothstep(.0, .5, q.y);
    vec3 ash = mix(vec3(.20,.18,.17), vec3(.55,.52,.50), q.z*.6 + .2) * (.6 + .4*top);
    float hot = smoothstep(.35, .8, heat + q.z*.25) * fl;
    vec3 ember = mix(ash, mix(vec3(.85,.22,.04), vec3(1.,.62,.22), hot), hot*(1.-top*.75));
    ember = mix(ember, vec3(.04,.01,.0), crack*(1.-hot));
    ember = mix(ember, vec3(1.,.55,.15)*1.2, crack*hot);
    ember *= smoothstep(1., .5, e)*.8 + .2;
    c = ember;
  }
  c = over(c, at(grill, p));
  c = over(c, at(food, p));
  float rise = fb(vec2(p.x*.004 + sin(p.y*.004 + t*.4)*.6, p.y*.003 + t*.22)) * fb(vec2(p.x*.009, p.y*.006 + t*.35));
  float smoke = smoothstep(.14,.40, rise) * smoothstep(1250., 450., p.y) * smoothstep(-200., 500., p.y);
  c = mix(c, mix(vec3(.62,.58,.58), vec3(1.,.66,.40), smoothstep(700., 1100., p.y)*.6 + .2), smoke*.55);
  vec2 sp = p + vec2(sin(p.y*.01 + t)*20., -t*90.); vec2 cell = floor(sp/38.); vec2 f = fract(sp/38.) - .5 - (vec2(h(cell), h(cell+7.)) - .5)*.6;
  c += step(.82, h(cell+1.3)) * smoothstep(.09, .0, length(f)) * vec3(.9,.92,1.) * .8;
  return vec4(c,1.);
}`;

export function draw(k, t, s) {
  const lot = k.layer('lot'), food = k.layer('food'), grill = k.layer('grill'), type = k.layer('type');
  lot.drawImage(s.lot, 0, 0, 1080, 900); grill.drawImage(s.grill, 0, 0, 1080, 1920);
  for (const row of s.rows) {
    for (let i = 0; i < row.games; i++) {
      const x = row.x0 + (i + .5) * row.slot, sizzle = i < row.wins ? Math.sin(t * 9 + i * 2.1) * .6 : 0, a = row.art[i];
      food.save(); food.translate(x + sizzle, row.y); food.rotate((((i * 37) % 11) - 5) * .012); food.drawImage(a, -a.w / 2, -a.h / 2, a.w, a.h); food.restore();
    }
  }
  // the brat Green Bay is missing: the burnt one in the place where Seattle has a good one, ringed in mustard
  const gb = s.rows[1], sea = s.rows[0], x = gb.x0 + (gb.wins + .5) * gb.slot, y = gb.y, q = .85 + .15 * Math.sin(t * 3);
  type.strokeStyle = k.alpha('#ffc21a', q); type.lineWidth = 6; type.lineCap = 'round';
  type.beginPath(); for (let u = -.2; u < 6.3; u += .07) type.lineTo(x + Math.cos(u) * gb.w * 1.05 * (1 + u * .015), y + Math.sin(u) * gb.h * .68 * (1 + u * .015)); type.stroke();

  const gbS = k.say('{}-{}', k.stat('gb_wins'), k.stat('gb_losses')), seaS = k.say('{}-{}', k.stat('sea_wins'), k.stat('sea_losses'));
  k.text(type, 'A GOOD BRAT FOR EVERY WIN', 540, 232, { font: 'label', size: 46, track: .08, align: 'center', color: '#f2dcc0', fit: 860 });
  k.text(type, 'A BURNT BRAT FOR EVERY LOSS', 540, 284, { font: 'label', size: 46, track: .08, align: 'center', color: '#9a8a80', fit: 860 });
  k.text(type, 'SEAHAWKS', 84, 452, { font: 'label', size: 64, track: .08, color: '#cfe4ff' });
  k.text(type, seaS, 82, 608, { font: 'number', size: 150, color: '#cfe4ff', edge: '#0c0806', edgeWidth: 5 });
  k.text(type, 'PACKERS', 954, 1222, { font: 'label', size: 64, track: .08, align: 'right', color: '#ffd77a' });
  k.text(type, gbS, 954, 1362, { font: 'number', size: 150, align: 'right', color: '#ffb612', edge: '#0c0806', edgeWidth: 5 });
  k.text(type, 'a brat short', x - gb.w * .2, y + gb.h * .5 + 70, { font: 'note', size: 36, align: 'right', color: '#ffc21a', edge: '#0c0806', edgeWidth: 4 });

  const view = k.pass(FIRE, { lot, grill, food, cx: CX, cy: CY, rx: RX - 26, ry: RY - 16 }, { to: 'fire' });
  k.finish([view, 'type'], { print: .3, paper: .2, grain: .035, vignette: .45, glow: .45 });
}
