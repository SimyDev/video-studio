/* The long receipt. A kitchen table on a winter morning, seen from straight above, with the sun coming in low through a window on
   the left. The draft order is printed on a till roll that runs all the way down the table: one line per pick, and his is the last
   one, circled in orange marker. A sticky note asks the question; a Browns-brown mug and the uncapped marker lie beside it.
   Room for the camera: up the roll to the first picks, across the table to more notes (Brady, Purdy), along the paper. */
const PX0 = 92, PX1 = 462, TOP = 214, END = 1352;           // the paper: its sides, where it leaves the roll, where it was torn off
const L0 = 404, L1 = 1252;                                    // the first and the last printed line before his

/* The paper, with every line before his printed on it as small blocks of ink. */
const paper = (k, before) => k.canvas(1080, 1920, (g) => {
  const r = k.rng(12), torn = [];
  for (let x = PX0; x <= PX1; x += 9) torn.push([x, END - (x / 9 % 2 ? 7 : 0) - r() * 4]);
  const shape = () => { g.beginPath(); g.moveTo(PX0, TOP); g.lineTo(PX1, TOP); for (const [x, y] of torn.slice().reverse()) g.lineTo(x, y); g.closePath(); };
  g.save(); g.filter = 'blur(10px)'; g.translate(16, 14); shape(); g.fillStyle = k.alpha('#3a2010', .38); g.fill(); g.restore();       // its shadow, away from the window
  g.save(); g.filter = 'blur(2px)'; g.translate(4, 4); shape(); g.fillStyle = k.alpha('#2a1408', .3); g.fill(); g.restore();
  shape(); g.fillStyle = k.ramp(g, PX0, 0, PX1, 0, [[0, '#fbf8f1'], [.12, '#f6f2e8'], [.8, '#efe9dc'], [1, '#ddd5c4']]); g.fill();       // a little curl across it
  g.save(); shape(); g.clip();
  g.fillStyle = k.ramp(g, 0, TOP, 0, TOP + 140, [[0, k.alpha('#8a7a60', .4)], [1, k.alpha('#8a7a60', 0)]]); g.fillRect(PX0, TOP, PX1 - PX0, 140);   // where it leaves the roll
  g.fillStyle = k.ramp(g, 0, END - 70, 0, END, [[0, k.alpha('#ffffff', 0)], [1, k.alpha('#c8bca8', .6)]]); g.fillRect(PX0, END - 70, PX1 - PX0, 70);   // the end lifts a little
  // the header and the dashes under it
  const blocks = (x, y, len, h, ink) => { for (let c = 0; c < len; c++) if (r() > .12) { g.fillStyle = k.alpha(ink, .55 + r() * .35); g.fillRect(x + c * 9.2, y, 6.6 + r() * 1.4, h); } };
  for (let x = PX0 + 24; x < PX1 - 24; x += 14) { g.fillStyle = k.alpha('#2a2a30', .6); g.fillRect(x, 366, 8, 2); g.fillRect(x, L1 + 18, 8, 2); }
  // every pick before his: a number, a name, a position, a team
  for (let i = 0; i < before; i++) {
    const y = k.mix(L0, L1, i / (before - 1)), fade = .75 + .25 * k.hill(y, 2, 1);
    blocks(PX0 + 18, y, i < 9 ? 1 : i < 99 ? 2 : 3, 3.6, '#26262c');
    blocks(PX0 + 64, y, 7 + Math.floor(r() * 10), 3.6, fade > .6 ? '#26262c' : '#4a4a50');
    blocks(PX0 + 240, y, 2, 3.6, '#26262c'); blocks(PX0 + 290, y, 3, 3.6, '#26262c');
  }
  // a coffee ring, and the grey of a thermal print that has been handled
  g.strokeStyle = k.alpha('#9a6a3a', .22); g.lineWidth = 7; g.beginPath(); g.ellipse(330, 720, 92, 90, 0, .3, 5.6); g.stroke(); g.lineWidth = 2; g.strokeStyle = k.alpha('#7a4a20', .25); g.beginPath(); g.ellipse(330, 720, 96, 94, 0, .2, 5.9); g.stroke();
  g.restore();
  k.stipple(g, r, 60000, (x, y) => [.18, '#b8ab94', .22]);
}, 1.5);

/* The roll, lying on its side at the top: a cylinder of paper with a cardboard core. */
const roll = (k) => k.canvas(1080, 400, (g) => {
  g.save(); g.filter = 'blur(12px)'; g.fillStyle = k.alpha('#3a2010', .45); g.fillRect(PX0 - 2, 150, PX1 - PX0 + 40, 150); g.restore();
  g.fillStyle = k.ramp(g, 0, 70, 0, 250, [[0, '#cfc6b4'], [.25, '#fffdf8'], [.45, '#f6f1e6'], [.85, '#c8bfae'], [1, '#8a8070']]); g.beginPath(); g.roundRect(PX0 - 12, 70, PX1 - PX0 + 24, 180, 10); g.fill();
  for (let y = 80; y < 245; y += 5) { g.fillStyle = k.alpha('#a89a84', .18); g.fillRect(PX0 - 12, y, PX1 - PX0 + 24, 1); }
  for (const x of [PX0 - 12, PX1 + 12]) { g.fillStyle = k.ramp(g, 0, 70, 0, 250, [[0, '#d8ccb4'], [.5, '#f4ecdc'], [1, '#9a8e78']]); g.beginPath(); g.ellipse(x, 160, 14, 90, 0, 0, 7); g.fill(); g.fillStyle = '#a07a4a'; g.beginPath(); g.ellipse(x, 160, 6, 30, 0, 0, 7); g.fill(); g.fillStyle = '#4a3420'; g.beginPath(); g.ellipse(x, 160, 3.5, 22, 0, 0, 7); g.fill(); }
}, 1.5);

/* A mug from above: Browns brown with an orange band, coffee with a little light on it, and the handle. */
const mug = (k) => k.canvas(360, 360, (g) => {
  const x = 170, y = 170;
  g.save(); g.filter = 'blur(14px)'; g.fillStyle = k.alpha('#2a1408', .45); g.beginPath(); g.arc(x + 24, y + 22, 128, 0, 7); g.fill(); g.restore();
  g.fillStyle = k.ramp(g, x + 100, y - 30, x + 100, y + 30, [[0, '#8a5a36'], [.4, '#5a341c'], [1, '#2a160a']]); g.beginPath(); g.roundRect(x + 90, y - 30, 82, 60, 26); g.fill();
  g.fillStyle = k.ramp(g, 0, y - 12, 0, y + 12, [[0, '#4a3020'], [1, '#c8a27a']]); g.beginPath(); g.roundRect(x + 118, y - 11, 34, 22, 11); g.fill();
  g.fillStyle = k.ball(g, x, y, 124, [[0, '#8a5a36'], [.6, '#5a341c'], [1, '#2a160a']], x - 70, y - 70); g.beginPath(); g.arc(x, y, 122, 0, 7); g.fill();
  g.strokeStyle = '#ff5a14'; g.lineWidth = 9; g.beginPath(); g.arc(x, y, 113, 0, 7); g.stroke();
  g.fillStyle = k.ramp(g, x - 100, y - 100, x + 100, y + 100, [[0, '#fbf4e8'], [1, '#bfae98']]); g.beginPath(); g.arc(x, y, 106, 0, 7); g.fill();
  g.fillStyle = k.ramp(g, x - 90, y - 90, x + 90, y + 90, [[0, '#2a1206'], [.5, '#3e1e0c'], [1, '#26100a']]); g.beginPath(); g.arc(x, y, 96, 0, 7); g.fill();
  g.save(); g.beginPath(); g.arc(x, y, 96, 0, 7); g.clip(); g.filter = 'blur(6px)';
  g.fillStyle = k.alpha('#fff4e0', .32); g.beginPath(); g.moveTo(x - 80, y - 20); g.lineTo(x - 20, y - 90); g.lineTo(x + 10, y - 66); g.lineTo(x - 54, y + 6); g.fill();      // the window, in the coffee
  g.fillStyle = k.alpha('#c08050', .3); g.beginPath(); g.arc(x, y, 96, 0, 7); g.lineWidth = 10; g.strokeStyle = k.alpha('#a0683a', .5); g.stroke(); g.restore();
}, 2);

/* The marker that did the circling, uncapped, and its cap. */
const marker = (k) => k.canvas(520, 200, (g) => {
  g.save(); g.filter = 'blur(8px)'; g.fillStyle = k.alpha('#2a1408', .4); g.beginPath(); g.roundRect(70, 92, 360, 54, 26); g.fill(); g.restore();
  g.fillStyle = k.ramp(g, 0, 70, 0, 124, [[0, '#ffd2a8'], [.25, '#ff7a30'], [.7, '#e84a0a'], [1, '#8a2a04']]); g.beginPath(); g.roundRect(110, 70, 300, 54, 24); g.fill();
  g.fillStyle = k.ramp(g, 0, 76, 0, 118, [[0, '#f4f4f4'], [.5, '#c8c8c8'], [1, '#6a6a6a']]); g.beginPath(); g.moveTo(110, 76); g.lineTo(62, 86); g.lineTo(62, 108); g.lineTo(110, 118); g.fill();
  g.fillStyle = '#ff5a14'; g.beginPath(); g.moveTo(62, 89); g.lineTo(34, 94); g.lineTo(30, 100); g.lineTo(62, 105); g.fill();
  g.fillStyle = k.alpha('#ffffff', .5); g.fillRect(150, 78, 220, 6);
  g.fillStyle = k.ramp(g, 0, 140, 0, 196, [[0, '#ffc89a'], [.3, '#ff6a20'], [1, '#9a3004']]); g.beginPath(); g.roundRect(330, 142, 120, 48, 16); g.fill(); g.fillStyle = '#c84008'; g.fillRect(338, 150, 8, 32);
}, 2);

/* A sticky note, a little lifted at its free end. */
const note = (k) => k.canvas(400, 400, (g) => {
  g.save(); g.filter = 'blur(9px)'; g.fillStyle = k.alpha('#3a2008', .35); g.beginPath(); g.moveTo(34, 30); g.lineTo(374, 30); g.lineTo(386, 392); g.lineTo(40, 384); g.fill(); g.restore();
  g.fillStyle = k.ramp(g, 0, 20, 0, 380, [[0, '#ffe46a'], [.2, '#ffe98a'], [.85, '#ffdf6a'], [1, '#e8c44a']]); g.beginPath(); g.moveTo(20, 20); g.lineTo(370, 20); g.lineTo(372, 360); g.quadraticCurveTo(300, 386, 22, 372); g.closePath(); g.fill();
  g.fillStyle = k.ramp(g, 0, 20, 0, 70, [[0, k.alpha('#c8a030', .35)], [1, k.alpha('#c8a030', 0)]]); g.fillRect(20, 20, 350, 50);
  k.stipple(g, k.rng(3), 40000, () => [.2, '#c8a838', .25]);
}, 2);

/* A football on the table, from above: pebbled leather, the seam, white laces. */
const ball = (k) => k.canvas(560, 340, (g) => {
  const x = 280, y = 170, rx = 240, ry = 138, r = k.rng(8), body = () => { g.beginPath(); g.moveTo(x - rx, y); g.bezierCurveTo(x - rx * .6, y - ry * 1.32, x + rx * .6, y - ry * 1.32, x + rx, y); g.bezierCurveTo(x + rx * .6, y + ry * 1.32, x - rx * .6, y + ry * 1.32, x - rx, y); g.closePath(); };
  g.save(); g.filter = 'blur(14px)'; g.translate(22, 20); body(); g.fillStyle = k.alpha('#2a1408', .5); g.fill(); g.restore();
  body(); g.fillStyle = k.ball(g, x, y, rx, [[0, '#b0683a'], [.45, '#7a3c1c'], [1, '#3a1608']], x - 90, y - 60); g.fill();
  g.save(); body(); g.clip(); for (let i = 0; i < 2600; i++) { const a = r() * 560, b = r() * 340; g.fillStyle = k.alpha(r() < .5 ? '#2a1006' : '#d89060', .25); g.fillRect(a, b, 2, 2); }
  g.strokeStyle = k.alpha('#2a1006', .7); g.lineWidth = 3; g.beginPath(); g.moveTo(x - rx, y); g.bezierCurveTo(x - rx * .5, y - 10, x + rx * .5, y - 10, x + rx, y); g.stroke(); g.restore();
  g.fillStyle = '#f4ece0'; g.beginPath(); g.roundRect(x - 92, y - 42, 184, 12, 6); g.fill();
  for (let i = 0; i < 8; i++) { const lx = x - 80 + i * 23; g.fillStyle = k.ramp(g, 0, y - 62, 0, y - 18, [[0, '#ffffff'], [1, '#c8c0b4']]); g.beginPath(); g.roundRect(lx - 4, y - 62, 9, 46, 4); g.fill(); }
  for (const s of [-1, 1]) { g.fillStyle = '#f4ece0'; g.beginPath(); g.ellipse(x + s * 168, y + s * 4, 12, 80, 0, 0, 7); g.fill(); }
}, 2);

const TABLE = `
vec4 pixel(vec2 p){
  float plank=floor((p.x+40.)/248.), x=p.x+40.-plank*248.;
  float grain=fb(vec2(p.x*.05+plank*7.,p.y*.0035+plank*3.)); float rings=sin((p.x*.09+grain*9.+plank*3.)*1.0)*.5+.5;
  vec3 c=mix(vec3(.76,.58,.40),vec3(.86,.69,.50),grain); c=mix(c,c*vec3(.86,.78,.70),smoothstep(.55,1.,rings)*.6);
  c*=.94+.12*h(vec2(plank,3.)); c*=1.-.45*smoothstep(4.,0.,x)-.15*smoothstep(10.,0.,248.-x);
  c=over(c,at(things,p)); c=over(c,at(type,p)); c=over(c,at(ink,p));
  vec2 w=vec2(p.x*.92+p.y*.42, p.y*.9-p.x*.32)+vec2(-160.,140.);
  float pane=smoothstep(26.,4.,abs(mod(w.x,520.)-260.))+smoothstep(22.,4.,abs(mod(w.y,600.)-300.));
  float sun=smoothstep(1500.,350.,length((p-vec2(-150.,760.))*vec2(.6,.8)))*(1.-clamp(pane,0.,1.)*.55);
  c*=mix(vec3(.62,.62,.72),vec3(1.12,1.04,.94),sun); c+=vec3(.08,.05,.02)*sun*sun;
  return vec4(c,1.);
}`;

export function setup(k) {
  const pick = k.stat('shedeur_draft_pick');
  return { paper: paper(k, pick.value - 1), roll: roll(k), mug: mug(k), marker: marker(k), note: note(k), ball: ball(k) };
}

export function draw(k, t, s) {
  const pick = k.stat('shedeur_draft_pick'), things = k.layer('things'), type = k.layer('type'), ink = k.layer('ink'), front = k.layer('front');
  things.drawImage(s.paper, 0, 0, 1080, 1920); things.drawImage(s.roll, 0, 60, 1080, 400);
  const drift = 4 * Math.sin(t * .5);
  things.save(); things.translate(150, 1730); things.rotate(.5); things.drawImage(s.ball, -280, -170, 560, 340); things.restore();
  things.save(); things.translate(800, 760); things.rotate(.04); things.drawImage(s.mug, -170, -170, 360, 360); things.restore();
  things.save(); things.translate(700, 1680 + drift * .3); things.rotate(-.22); things.drawImage(s.marker, -260, -100, 520, 200); things.restore();
  things.save(); things.translate(790, 376); things.rotate(.06); things.drawImage(s.note, -200, -200, 400, 400); things.restore();
  // steam over the mug, slow
  for (let i = 0; i < 3; i++) { front.save(); front.filter = k.blur(16); front.strokeStyle = k.alpha('#ffffff', .1); front.lineWidth = 26; front.beginPath(); const x = 770 + i * 30; front.moveTo(x, 760); front.bezierCurveTo(x + 40 * Math.sin(t * .9 + i), 680, x - 40 * Math.sin(t * .7 + i * 2), 620, x + 20 * Math.sin(t + i), 560); front.stroke(); front.restore(); }

  /* the print: the header, and his line at the very end */
  k.text(type, 'DRAFT ORDER', (PX0 + PX1) / 2, 312, { font: 'label', size: 40, color: '#202026', align: 'center', track: .12 });
  k.text(type, 'PICK  PLAYER             POS  TEAM', PX0 + 18, 350, { font: 'label', size: 15, color: '#3a3a40' });
  k.text(type, k.say('{} SANDERS, S.  QB  CLE', pick), PX0 + 18, L1 + 66, { font: 'label', size: 25, color: '#16161c', fit: PX1 - PX0 - 36 });
  /* the marker: a loop around his line, drawn on, an arrow, and what was written next to it */
  const q = k.out(t, .2, 1.1), mid = (PX0 + PX1) / 2;
  ink.save(); ink.globalAlpha = .9; ink.strokeStyle = '#ff5a14'; ink.lineWidth = 10; ink.lineCap = 'round'; ink.lineJoin = 'round'; ink.beginPath();
  for (let i = 0; i <= 60 * q; i++) { const a = -2.9 + i / 60 * Math.PI * 2.15, rx = 212 + 10 * Math.sin(i * .2), x = mid + Math.cos(a) * rx, y = L1 + 56 + Math.sin(a) * (44 + 4 * Math.sin(i * .3)) - i * .12; i ? ink.lineTo(x, y) : ink.moveTo(x, y); }
  ink.stroke();
  const a = k.out(t, 1.0, .5); if (a > 0) { const x1 = k.mix(490, 586, a), y1 = k.mix(L1 + 30, L1 - 74, a); ink.beginPath(); ink.moveTo(490, L1 + 34); ink.quadraticCurveTo(560, L1 + 10, x1, y1); ink.stroke(); if (a > .95) { ink.beginPath(); ink.moveTo(556, L1 - 70); ink.lineTo(588, L1 - 78); ink.lineTo(594, L1 - 44); ink.stroke(); } }
  ink.restore();
  k.text(ink, k.say('{}TH!', pick), 506, L1 - 112, { font: 'number', size: 250, color: '#ff5a14', turn: -6, fit: 450 });
  k.wrap(ink, pick.label, 612, L1 - 6, { font: 'number', size: 48, width: 340, lines: 2, leading: 1, color: '#2a1a10' });
  /* the sticky note */
  k.text(ink, 'SHEDEUR', 792, 330, { font: 'number', size: 112, color: '#1a1a20', align: 'center', turn: 6, fit: 310 });
  k.text(ink, 'the next Purdy?', 786, 476, { font: 'number', size: 64, color: '#d8400a', align: 'center', turn: 6, fit: 300 });
  const view = k.pass(TABLE, { things, type, ink }, { to: 'table' });
  k.finish([view, front], { print: .2, paper: .35, grain: .03, vignette: .3, glow: .1, from: .85 });
}
