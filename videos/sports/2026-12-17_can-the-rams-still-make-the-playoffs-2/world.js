/* Pinned deep. One late December afternoon in SoFi Stadium, and a camera that moves through it. The field is the season: the Rams
   line up on their own yard line that is the playoff odds, and the gold PLAYOFFS end zone is the whole field away. Every other number
   is somewhere in the same stadium: on the long screen that hangs over the field, in the stands, and painted on the turf. The sun goes
   down as the film goes on, until only the far end zone is still in the light.
   stadium.js has the place (camera, turf, screen, players, and the shader that traces the bowl); this file has the shots. */
import { FW, U, D2R, camera, blendCam, flat, fill, line3, field, screen, band, onScreen, onTurf, onWall, faceFrame, faces, player, lit, sunAt, dotSize, WORLD } from './stadium.js';

const W = 1080, H = 1920;
const C0 = { x: 0, y: -70, z: 45, yaw: 0, pitch: Math.atan2(45, 125) / D2R, roll: 0, fl: 2200, y0: 865 };     // the still's seat
const at = (o) => ({ ...C0, ...o });
const RAMS = { jersey: '#2149c0', pants: '#ffc72c', helmet: '#1a3a9c', socks: '#1a3a9c', stripe: '#ffc72c' };
const THEM = { jersey: '#eef0f4', pants: '#1c2a48', helmet: '#aeb6c6', socks: '#1c2a48' };
const SEA = { jersey: '#0f2a4a', pants: '#a5acaf', helmet: '#16365c', socks: '#0f2a4a', stripe: '#69be28', trim: '#69be28' };
const GB = { jersey: '#1f3d2c', pants: '#ffb612', helmet: '#ffb612', socks: '#1f3d2c', stripe: '#1f3d2c' };
const DAL = { jersey: '#f2f3f5', pants: '#a9b1ba', helmet: '#a9b1ba', socks: '#0c2340', stripe: '#0c2340', trim: '#0c2340' };
const HASH = 3.08;                                     // the ball is spotted on the right hash mark
const D = [[-3, .9, 1], [-1, .9, 1], [1, .9, 1], [3, .9, 1], [-4.5, 4.6, 0], [.6, 5, 0], [5, 4.6, 0], [-24.7, 6, 0], [16.2, 6.4, 0], [-8, 12, 0], [7.4, 12.5, 0]];
const O = [[-25, -.6, 0], [7.5, -1.2, 0], [-2.3, -.7, 1], [-1.15, -.7, 1], [0, -.6, 1], [1.15, -.7, 1], [2.3, -.7, 1], [3.6, -.8, 1], [16, -1, 0], [0, -5.2, 0], [1.4, -5.4, 0]];
const CREAM = '#fbf8ee', GOLD = '#ffc72c', NAVY = '#143a9a', GREEN = '#b9e27f';
const ROUTE = { x0: -21, x1: 21, y: 30, step: 3 };     // Nacua's season, run sideline to sideline up the field
const STREAK = at({ x: -27, y: 2, z: 4, yaw: 62, pitch: -5, fl: 700 });       // on the field by the west sideline, looking across at the east stand
const SPOT = [STREAK.x + 13 * Math.sin((STREAK.yaw - 6) * D2R), STREAK.y + 13 * Math.cos((STREAK.yaw - 6) * D2R)];    // the turf just in front of it
const TIE = 57;                                        // where the Rams and the Packers run side by side

export function setup(k) {
  const st = (id) => k.stat(id), s = {
    odds: st('rams_playoff_odds'), wins: st('rams_wins'), losses: st('rams_losses'), won: st('rams_win_streak_nov'), lost: st('rams_losing_streak'),
    sf: st('sf_score_wk14'), lar: st('rams_score_wk14'), seaW: st('seahawks_wins'), seaL: st('seahawks_losses'), gbW: st('packers_wins'), gbL: st('packers_losses'),
    back: st('rams_games_back'), vsGB: st('rams_score_vs_gb'), gbVs: st('gb_score_vs_rams'), games: st('nacua_games'), rec: st('nacua_rec'), yds: st('nacua_yds'),
    td: st('nacua_td'), left: st('rams_games_left_vs_sea'),
  };
  s.los = s.odds.value / 100 * 100;                    // the odds are a yard line: so many of the hundred yards to go
  /* the stand under the still's seat, near and out of focus: the backs of heads and a glass rail, in the shade */
  s.near = k.canvas(W, H, (g) => {
    const rr = k.rng(9); g.filter = k.blur(5);
    g.fillStyle = k.ramp(g, 0, 1600, 0, H, [[0, '#0c1226'], [1, '#04060e']]); g.fillRect(0, 1612, W, H);
    g.fillStyle = 'rgba(150,180,230,.18)'; g.fillRect(0, 1606, W, 10);
    for (let row = 0; row < 4; row++) for (let i = 0; i < 16; i++) {
      const y = 1700 + row * 86 + rr() * 16, x = (i + (row % 2) * .5 + (rr() - .5) * .4) * 74, rad = 26 + row * 7;
      g.fillStyle = ['#101a3c', '#1a2a5c', '#3a2a10', '#141820'][Math.floor(rr() * 4)]; g.beginPath(); g.ellipse(x, y + rad * 1.3, rad * 1.5, rad * .9, 0, 0, 7); g.fill();
      g.fillStyle = '#05060a'; g.beginPath(); g.arc(x, y, rad * .62, 0, 7); g.fill();
    }
  });
  /* the route: across the field and a step up it, again and again, until it is as long as his yards */
  const legs = []; let y = ROUTE.y, dir = 1, run = 0;
  while (run < s.yds.value + 60) { const a = dir > 0 ? ROUTE.x0 : ROUTE.x1, b = dir > 0 ? ROUTE.x1 : ROUTE.x0; legs.push([a, y, b, y], [b, y, b, y + ROUTE.step]); run += ROUTE.x1 - ROUTE.x0 + ROUTE.step; y += ROUTE.step; dir = -dir; }
  s.route = legs;
  return s;
}
/* The route after so many yards: its corners, and the point it has reached last. */
function along(route, yards) {
  const pts = [[route[0][0], route[0][1]]]; let left = yards;
  for (const [a, b, c, d] of route) { const L = Math.hypot(c - a, d - b); if (left <= L) { const q = left / L; pts.push([a + (c - a) * q, b + (d - b) * q]); return pts; } left -= L; pts.push([c, d]); }
  return pts;
}

/* Where the runners are, from the wild card race to the end. */
function runners(k, t, s) {
  const c = k.cue, S = (n) => k.start(n), out = [];
  if (t >= S('race') - .6 && t < S('nacua') - .2) {
    /* the race from behind: Seattle on the line, the Rams a game back, Green Bay coming. On the flip, the Rams and the Packers side by side. */
    const gap = 7 * (s.seaW.value - s.wins.value), drift = (t - S('race')) * .35, fq = k.move(t, c.flip - .35, 1.2), yt = TIE + Math.max(0, t - S('tiebreak')) * .3;
    const close = 3.2 * k.out(t, c.fat - .1, .7) - 1.4 * k.out(t, c.cake, .5), mix = (a, b) => a + (b - a) * fq;
    out.push({ who: 'sea', x: 5, y: 53 + gap + drift, kit: SEA, run: 1, op: k.out(t, c.seattle - .5, .5) * (1 - fq) });
    out.push({ who: 'rams', x: mix(0, .8), y: mix(53 + drift, yt + 1.2 * k.out(t, c.own - .1, .6)), kit: RAMS, run: 1 });
    out.push({ who: 'gb', x: mix(-6, -3.2), y: mix(46.5 + close + drift - 6 * (1 - k.out(t, c.green - .6, .8)), yt), kit: GB, run: 1, op: Math.max(fq, k.out(t, c.green - .6, .5)) });
    return { kind: fq > .5 ? 'tie' : 'race', yt, fq, list: out.filter((r) => (r.op ?? 1) > .01), line: 53 + gap + drift - .8, lineQ: k.out(t, c.race - .3, .9) * (1 - fq) };
  }
  if (t >= S('seattle') - .7) {
    const win = k.ease(t, c.both - .1, c.past + .7), lose = k.ease(t, c.lose - .15, c.lose + .8), back = k.move(t, c.lose - .45, .35);
    const ry = back > 0 ? 50 + 14.6 * Math.min(1, lose * 1.25) * back : 50 + 44 * win;
    const jump = (y0) => Math.max(0, 1 - Math.abs(ry - y0 + .4) / 3.4) ** .7;
    out.push({ who: 'rams', x: 0, y: ry, kit: RAMS, op: 1 - k.ease(t, S('close') - .5, S('close')), run: t >= c.both - .2 ? 1 : .25, air: back > 0 ? 0 : Math.max(jump(66), jump(76)) * 1.7, fall: back > 0 ? k.out(t, c.lose + .45, .45) : 0 });
    const up = (a) => k.out(t, a - .3, .5);
    out.push({ who: 'dal', x: 0, y: 56, kit: DAL, facing: -1, op: up(c.dallas) * (1 - k.ease(t, S('sweep') - .5, S('sweep'))) });
    out.push({ who: 'sea1', x: 0, y: 66, kit: SEA, facing: -1, op: up(c.twice - .15) });
    out.push({ who: 'sea2', x: 0, y: 76, kit: SEA, facing: -1, op: up(c.twice + .1) });
    return { kind: 'sweep', list: out.filter((r) => (r.op ?? 1) > .01), ry, line: 86, lineQ: k.out(t, c.whole - .2, .8) };
  }
  return null;
}

/* The camera's path: where it starts, and every move after it, each hung on a word. */
function path(k, t, s, run, nac) {
  const c = k.cue, S = (n) => k.start(n);
  const fallen = at({ x: nac.hx + Math.sign(nac.hx) * 1.5, y: nac.hy - 1.2, z: 9, yaw: 0, pitch: 89.9, fl: 600 });
  const ry = run && run.kind === 'sweep' ? run.ry : 50, cy = Math.min(92, Math.max(55, ry + 4.5));
  const dr = Math.max(0, t - S('race')) * .35, yr = TIE + 1.2 + Math.max(0, t - S('tiebreak')) * .3;
  return [
    [0, 0, at({ y: -82, z: 47.5, pitch: 19.2, fl: 2040 })],
    [0, c.odds - .2, C0, 'glide'],
    [c.odds - .2, S('record') - .45, at({ y: -68, z: 44.7, fl: 2220 }), 'glide'],
    [S('record') - .45, 1.0, at({ x: -6, y: 0, z: 36.5, yaw: 12, pitch: -3, fl: 600 })],
    [S('record') + .55, S('streak') - .45, at({ x: -4.5, y: 2.5, z: 36.8, yaw: 10, pitch: -3.5, fl: 630 }), 'glide'],
    [S('streak') - .45, 1.0, STREAK],
    [S('streak') + .55, S('sf') - .05, at({ ...STREAK, x: STREAK.x + 1, y: STREAK.y + 2, fl: STREAK.fl + 25 }), 'glide'],
    [S('sf') - .05, 1.1, at({ x: 44, y: 53, z: 37, yaw: -91, pitch: 2, fl: 640 })],
    [S('sf') + 1.05, c.losing - .35, at({ x: 43.4, y: 54.6, z: 36.7, yaw: -90.4, pitch: 2, fl: 655 }), 'glide'],
    [c.losing - .35, 1.2, at({ x: -.8, y: -22, z: 27, yaw: 0, pitch: 40, fl: 950 })],
    [c.losing + .85, S('race') - .45, at({ x: -.8, y: -21, z: 26.6, yaw: 0, pitch: 40, fl: 960 }), 'glide'],
    [S('race') - .55, 1.3, at({ x: 0, y: 81 + dr, z: 14, yaw: 180, pitch: 24, fl: 1250 })],                 // in front of the race, moving with it
    [S('race') + .75, c.flip - .35, at({ x: -.4, y: 80 + dr, z: 13.6, yaw: 180.8, pitch: 24, fl: 1280 }), 'glide'],
    [c.flip - .35, 1.2, at({ x: -1.2, y: yr - 9.5, z: 11, yaw: 0, pitch: 43, fl: 950 })],                // over their heads to the other side
    [c.flip + .85, S('nacua') - .45, at({ x: -1, y: yr - 10, z: 10.7, yaw: -1.5, pitch: 43, fl: 980 }), 'glide'],
    [S('nacua') - .45, 1.2, at({ x: 0, y: 36, z: 27, yaw: 0, pitch: 89.9, fl: 420 })],
    [S('nacua') + .75, c.hurts - .2, at({ x: 0, y: 37, z: 26.5, yaw: 0, pitch: 89.9, fl: 432 }), 'glide'],
    [c.hurts - .2, 2.2, fallen, 'glide'],
    [c.hurts + 2, S('seattle') - .55, at({ ...fallen, z: 10.5, fl: 590 }), 'glide'],
    [S('seattle') - .55, 1.3, at({ x: 0, y: 96, z: 14, yaw: 180, pitch: 26, fl: 1000 })],                // from behind Seattle's end, what is left
    [S('seattle') + .75, c.twogames - .4, at({ x: .4, y: 94.5, z: 13.7, yaw: 179, pitch: 25, fl: 1030 }), 'glide'],
    [c.twogames - .4, 1.0, at({ x: .4, y: 94.5, z: 13.7, yaw: 179, pitch: 10, fl: 1000 })],                  // up to the screen: two of them are Seattle
    [c.twogames + .6, S('sweep') - .45, at({ x: .3, y: 94, z: 13.5, yaw: 179, pitch: 10, fl: 1020 }), 'glide'],
    [S('sweep') - .45, 1.1, at({ x: 18, y: cy, z: 6, yaw: 270, pitch: 8, fl: 950 })],                    // from the east sideline, running with him
    [S('close') - .5, 1.2, at({ yaw: 360 })],
    [S('close') + .7, k.duration, at({ y: -68, z: 44.7, fl: 2220, yaw: 360 }), 'glide'],
  ];
}

export function draw(k, t, s) {
  const c = k.cue, S = (n) => k.start(n), shot = k.at(t).name, { los } = s;
  const paint = k.layer('paint'), players = k.layer('players'), scrn = k.layer('scrn'), mask = k.layer('mask'), led = k.layer('led'), cards = k.layer('cards');
  const sunk = 22 * k.ease(t, S('record'), S('close')) + 24 * k.ease(t, c.again17, c.over + .6);

  /* ---- where everyone is ---- */
  const slide = k.move(t, c.now - .05, 1.0), shown = t < S('race') - .25 || t >= S('close') - .1;
  const line = shown ? 82 + (los - 82) * slide : null;                    // near the goal in the hook, then pushed back almost the whole field
  const go = k.ease(t, c.catches - .4, c.yards + .4), yards = s.yds.value * go, pts = along(s.route, yards), [hx, hy] = pts.at(-1);
  const nac = { go, yards, pts, hx, hy, fall: k.out(t, c.hurts + .1, .5) };
  const run = runners(k, t, s);

  /* ---- the camera ---- */
  const plan = path(k, t, s, run, nac); let cm = plan[0][2];
  for (const [a, len, to, how] of plan.slice(1)) { const q = how === 'glide' ? k.ease(t, a, len) : k.move(t, a, len); if (q > 0) cm = blendCam(cm, to, q); }
  const cam = camera(cm), yaw = ((cam.yaw % 360) + 540) % 360 - 180;      // the same yaw, from -180 to 180
  const view = Math.min(1, Math.abs(cam.y - C0.y) / 20 + Math.abs(cam.z - C0.z) / 14 + Math.abs(cam.x) / 14 + Math.abs(yaw) / 12 + Math.abs(cam.pitch - C0.pitch) / 12);

  /* ---- the turf ---- */
  const squeeze = (FW - 10.5) * k.move(t, c.room - .1, 1.1) * (1 - k.ease(t, S('race') - .45, S('race') + .3));
  field(paint, cam, {});
  if (squeeze > 0) {                                                       // no room for error: the sidelines close in ahead of them
    const w = FW - squeeze;
    for (const sg of [-1, 1]) { fill(paint, cam, [[sg * w, los, 0], [sg * (FW + 2), los, 0], [sg * (FW + 2), 112, 0], [sg * w, 112, 0]], 'rgba(8,14,30,.62)'); flat(paint, cam, sg * w - .5, sg * w + .5, los, 110, '#f2efe4'); }
  }
  const pf = k.fill('PLAYOFFS', 40.5 * U, 'field');
  if (cam.y < 100) onTurf(k, paint, cam, 'PLAYOFFS', 0, 103.4, { font: 'field', size: pf / U, align: 'center', color: NAVY, edge: '#fff6dc', edgeWidth: .4, lift: 1.25 });

  /* the hook: Super Bowl favorites, then the 17 */
  const fav = k.out(t, c.super - .1, .4) * (1 - k.leave(t, c.now - .1, .35));
  if (fav > 0) {
    onTurf(k, paint, cam, 'PRESEASON', -11.6, 21.4, { font: 'field', size: 1.5, align: 'center', color: CREAM, track: .06, opacity: fav, lift: 1.2 });
    onTurf(k, paint, cam, 'SUPER BOWL', -11.6, 13.6, { font: 'yard', size: 7.6, align: 'center', color: CREAM, opacity: fav, lift: 1.1, fit: 15.5 });
    onTurf(k, paint, cam, 'FAVORITES', -11.6, 6.4, { font: 'yard', size: 7.6, align: 'center', color: GOLD, opacity: fav, lift: 1.1, fit: 15.5 });
  }
  const close = t >= S('close') - .5, odd = close ? k.out(t, c.again17 - .45, .5) : k.out(t, c.odds - .45, .5);
  if ((t >= c.odds - .5 && t < S('streak') - .2) || (shot === 'sf' && t >= c.losing - .4) || t >= c.again17 - .5) {
    onTurf(k, paint, cam, k.say('{}%', s.odds.show(odd)), -10.9, los - 8.4, { font: 'yard', size: 12.15, align: 'center', color: CREAM, fit: 14.2, lift: 1.1 });
    const lab = close ? k.out(t, c.again17 + .25, .4) : shot === 'sf' ? 1 : k.out(t, c.chance - .1, .4);
    for (const [i, words] of [[0, 'CHANCE TO MAKE'], [1, 'THE PLAYOFFS']]) onTurf(k, paint, cam, words, -10.9, los - 11.4 - i * 2.3, { font: 'field', size: 1.376, align: 'center', color: CREAM, track: .04, fit: 13.4, lift: 1.2, opacity: lab });
  }

  /* ---- the long screen ---- */
  const inner = shot === 'seattle';
  const red = shot === 'sf' ? k.hit(t, c.whooped, 2.5) : 0;
  screen(k, cam, scrn, mask, led, { inner, tint: k.alpha(k.blend('#ffbe3c', '#ff3a24', red), .10 + .4 * red) });
  if (view < 1) for (const [f0, f1, col] of [[1.0, 1.16, GOLD], [1.84, 2.0, GOLD], [1.17, 1.21, '#2a5ad0'], [1.79, 1.83, '#2a5ad0']]) band(led, cam, f0, f1, col, .55 * (1 - view));
  south(k, t, s, cam, led);

  /* ---- the players ---- */
  const crowd = [];
  if (line !== null) {
    const za = cam.space(-FW, line)[2], zb = cam.space(FW, line)[2];
    if (za > 1 && zb > 1) { const [ax, ay] = cam.P(-FW, line), [bx, by] = cam.P(FW, line); players.strokeStyle = 'rgba(70,150,255,.75)'; players.lineWidth = Math.max(2, 7 * cam.fl / 2200 * 88 / Math.max(20, cam.space(0, line)[2])); players.beginPath(); players.moveTo(ax, ay); players.lineTo(bx, by); players.stroke(); }
    for (const [X, dy, low] of D) crowd.push([X + HASH, line + dy, THEM, { low: !!low, facing: -1 }]);
    for (const [X, dy, low] of O) crowd.push([X + HASH, line + dy, RAMS, { low: !!low, facing: 1 }]);
  }
  if (run) {
    if (run.line != null && run.lineQ > 0) flat(paint, cam, -FW, -FW + 2 * FW * run.lineQ, run.line - .35, run.line + .35, 'rgba(255,214,40,.92)');
    for (const r of run.list) crowd.push([r.x, r.y, r.kit, { run: r.run ?? 0, phase: t * 9 + r.y * .2, facing: r.facing ?? 1, size: 1.25, air: r.air ?? 0, alpha: r.op ?? 1, fall: r.fall ?? 0 }]);
  }
  if (t >= S('nacua') - .7 && t < S('seattle') - .2) route(k, t, s, cam, paint, players, crowd, nac, sunk);
  crowd.sort((a, b) => cam.space(b[0], b[1])[2] - cam.space(a[0], a[1])[2]);
  crowd.forEach(([X, Y, kit, o], i) => player(k, players, cam, X, Y, kit, { sway: t * 2.2 + i * 1.7, sunk, ...o }));
  goalposts(k, players, cam, sunk);

  /* ---- the words of each shot ---- */
  words(k, t, s, cam, { paint, led, cards, players, run, nac });

  const scene = k.pass(WORLD, {
    cp: [cam.x, cam.y, cam.z], cv: cam.view, cr: cam.right, cu: cam.up, fl: cam.fl, y0: cam.y0, paint, players, scrn, mask, led, cards,
    sunk, cheer: Math.max(k.out(t, c.super - .2, .5) * (1 - k.leave(t, c.now, .4)), shot === 'streak' ? .7 * k.ease(t, c.won - .2, c.won + .2) * (1 - k.ease(t, c.lost - .2, c.lost + .2)) : 0),
    lamps: k.ease(t, c.again, c.over), dusk: k.ease(t, S('record'), c.over + .6) * .7, ribbons: 1, haze: 1,
    dots: dotSize(cam, shot === 'sf' ? 0 : run?.kind === 'tie' ? 0 : shot === 'seattle' ? 1.5 : 1.5, inner ? 1.4 : 0), sc: [540, 420],
    beams: 1 - .7 * view * (1 - k.ease(t, S('close') - .6, S('close') + .6)), topg: 1 - view, bo: [-yaw * cam.fl * D2R * .5, (cam.pitch - C0.pitch) * cam.fl * D2R * .5],
    flash: .05 * red,
  }, { to: 'scene' });
  const near = k.layer('near'); if (view < 1) { near.globalAlpha = 1 - view; near.drawImage(s.near, 0, 0, W, H); near.globalAlpha = 1; }
  k.finish([scene, near], { print: .25, paper: .15, grain: .03, vignette: .32, glow: .4, from: .72 });
}

/* The south face of the screen: the name and the question, the record, and the question at the end. */
function south(k, t, s, cam, led) {
  const c = k.cue, S = (n) => k.start(n), f = 1.5;
  if (t < S('record') + .1 || t >= S('close') - .6) {
    const q = t >= S('close') ? k.ease(t, c.sweeping - .25, c.sweeping + .15) : 0;
    if (q < 1) { onScreen(k, led, cam, 'RAMS', f, 34.3, { font: 'number', size: 9.6, align: 'center', color: GOLD, fit: 26, opacity: 1 - q }); onScreen(k, led, cam, 'Still a playoff path?', f, 31.6, { font: 'label', size: 1.8, align: 'center', color: '#fff4e0', opacity: 1 - q }); }
    if (q > 0) { onScreen(k, led, cam, 'SWEEP', f, 36.2, { font: 'number', size: 6.4, align: 'center', color: GOLD, fit: 30, opacity: q }); onScreen(k, led, cam, 'OR DONE?', f, 31.0, { font: 'number', size: 4.0, align: 'center', color: '#fff4e0', fit: 30, opacity: q }); }
  } else if (t < S('sf')) {                                               // the record, and one light for every game
    const r = k.out(t, c.record - .35, .4), n = s.wins.value + s.losses.value, on0 = (t - c.la) / .05;
    onScreen(k, led, cam, 'LA RAMS', f, 43.4, { font: 'label', size: 2.6, align: 'center', color: '#fff4e0', track: .14, opacity: k.out(t, c.look - .2, .4) });
    onScreen(k, led, cam, k.say('{}-{}', s.wins, s.losses), f, 34.6, { font: 'number', size: 9.4, align: 'center', color: GOLD, opacity: r, fit: 30 });
    if (faces(cam, f) && faceFrame(led, cam, f, 31.2)) {
      for (let i = 0; i < n; i++) {
        const win = i < s.wins.value, x = (i - (n - 1) / 2) * 2.4 * U + (win ? -.35 : .35) * U, on = Math.min(1, Math.max(0, on0 - i));
        led.fillStyle = win ? k.alpha(GOLD, .2 + .8 * on) : k.alpha('#5a7aff', .2 + .5 * on); led.fillRect(x - .85 * U, -1.7 * U, 1.7 * U, 1.7 * U);
      }
      led.resetTransform();
    }
  }
}

/* Nacua's route on the turf: a gold line for his yards, a dot for every catch, and him at the end of it. */
function route(k, t, s, cam, paint, players, crowd, nac, sunk) {
  const c = k.cue, dim = k.ease(t, c.hurts, c.out + .3), px = (x, y) => cam.fl / Math.max(5, cam.space(x, y)[2]);
  paint.lineJoin = 'round'; paint.lineCap = 'round';
  for (const [col, wd] of [[k.alpha('#ffd76a', .25 * (1 - dim * .6)), 1.5], [k.blend(GOLD, '#8d8a80', dim), .5]]) {
    paint.strokeStyle = col; paint.lineWidth = wd * px(nac.hx, nac.hy); paint.beginPath();
    nac.pts.forEach(([x, y], i) => { const p = cam.P(x, y); i ? paint.lineTo(p[0], p[1]) : paint.moveTo(p[0], p[1]); }); paint.stroke();
  }
  const every = s.yds.value / s.rec.value;                                 // one catch for every so many yards
  for (let i = 1; i <= s.rec.value && i * every <= nac.yards; i++) {
    const [x, y] = along(s.route, i * every).at(-1), p = cam.P(x, y);
    paint.fillStyle = k.blend(CREAM, '#b8b2a4', dim); paint.beginPath(); paint.arc(p[0], p[1], .42 * px(x, y), 0, 7); paint.fill();
  }
  crowd.push([nac.hx, nac.hy, RAMS, { run: (1 - nac.fall) * (nac.go > 0 && nac.go < 1 ? 1 : .15), phase: nac.yards * .9, fall: nac.fall, facing: 1, size: 1.3 }]);
  if (t >= c.out - .4) { const q = k.ease(t, c.out - .4, c.tweeted), x = (nac.hx > 0 ? 34 : -34) + ((nac.hx > 0 ? nac.hx + 3 : nac.hx - 3) - (nac.hx > 0 ? 34 : -34)) * q; cart(k, players, cam, x, nac.hy + 1.2, sunk); }
}

/* The goalposts at the back of both end zones. */
function goalposts(k, g, cam, sunk) {
  for (const Y of [-11, 111]) {
    if ((Y < 0) === (cam.y < Y) && Math.abs(cam.y - Y) < 90) continue;    // never the near one, from behind it: it would cut the picture in two
    const col = lit(k, '#f6c635', sunAt(0, Y, 6, sunk)), w = Math.max(1, .25 * cam.fl / Math.max(5, cam.space(0, Y, 5)[2]));
    g.strokeStyle = col; g.lineCap = 'round'; g.lineWidth = w * 1.3; line3(g, cam, [0, Y + Math.sign(Y) * 1.5, 0], [0, Y + Math.sign(Y) * 1.5, 3.3]); line3(g, cam, [0, Y + Math.sign(Y) * 1.5, 3.3], [0, Y, 3.3]);
    g.lineWidth = w; line3(g, cam, [-3.08, Y, 3.33], [3.08, Y, 3.33]); for (const x of [-3.08, 3.08]) line3(g, cam, [x, Y, 3.33], [x, Y, 15]);
  }
}
/* The cart that drives out for an injured player. */
function cart(k, g, cam, X, Y, sunk) {
  const s0 = sunAt(X, Y, 1, sunk), body = lit(k, '#e9ecef', s0), seat = lit(k, '#2a2f3a', s0);
  fill(g, cam, [[X - 1.4, Y - .7, 0], [X + 1.4, Y - .7, 0], [X + 1.4, Y + .7, 0], [X - 1.4, Y + .7, 0]], 'rgba(4,16,6,.4)');
  fill(g, cam, [[X - 1.2, Y - .6, .9], [X + 1.2, Y - .6, .9], [X + 1.2, Y + .6, .9], [X - 1.2, Y + .6, .9]], body);
  fill(g, cam, [[X - 1.2, Y - .6, .3], [X + 1.2, Y - .6, .3], [X + 1.2, Y - .6, .9], [X - 1.2, Y - .6, .9]], lit(k, '#c9ced4', s0));
  fill(g, cam, [[X - 1.0, Y - .5, 1.0], [X + .2, Y - .5, 1.0], [X + .2, Y + .5, 1.0], [X - 1.0, Y + .5, 1.0]], seat);
  fill(g, cam, [[X - 1.2, Y - .6, 1.9], [X + .3, Y - .6, 1.9], [X + .3, Y + .6, 1.9], [X - 1.2, Y + .6, 1.9]], lit(k, '#d9dde2', s0));
}
/* A tag that stands over a player's head and faces the camera, like the broadcast's. */
function tag(k, g, cam, words, X, Y, Z, o) {
  const dx = X - cam.x, dy = Y - cam.y, L = Math.hypot(dx, dy) || 1, nx = dx / L, ny = dy / L, side = o.side ?? 0;   // side: yards to the right, as the camera sees it
  onWall(k, g, cam, words, X + ny * side, Y - nx * side, Z, nx, ny, { edge: '#0a1436', edgeWidth: o.size * .07, ...o });     // a dark edge, so it reads over the crowd
}

/* The words of every shot: painted on the turf, on the long screen, in the stands. */
function words(k, t, s, cam, { paint, led, cards, players, run, nac }) {
  const c = k.cue, S = (n) => k.start(n), shot = k.at(t).name;
  const px = (r) => Math.hypot(r.x - cam.x, r.y - cam.y) / cam.fl;          // yards per pixel at a runner: the tags keep one size on screen

  if (t >= S('streak') - .5 && t < S('sf') + .3) {                       // sections of the east stand hold up gold for the wins, then blue
    const games = s.won.value + s.lost.value, Zf = (d) => 1.6 + .58 * d + (d > 22 ? 2.4 : 0) + (d > 40 ? 2.4 : 0);
    for (let i = 0; i < games; i++) {
      const win = i < s.won.value, when = win ? c.won + i * .11 : i === s.won.value ? c.lost : c.two, q = k.out(t, when - .05, .25);
      if (q <= 0) continue;
      const u0 = 14 * (games - 1 - i) + 8, u1 = u0 + 12.6, side = [0, 21.99, 22.01, 39.99, 40.01, 62];
      fill(cards, cam, [...side.map((d) => [36 + d, u0, Zf(d) + .7]), ...side.slice().reverse().map((d) => [36 + d, u1, Zf(d) + .7])], k.alpha(win ? GOLD : '#1f45b5', q));
      const um = (u0 + u1) / 2, dm = 30, p = cam.P(36 + dm, um, Zf(dm) + .7), pu = cam.P(36 + dm, um - .25, Zf(dm) + .7), pv = cam.P(36 + dm + .25, um, Zf(dm) + .7 + .145);
      cards.setTransform((pu[0] - p[0]) / .25 / U, (pu[1] - p[1]) / .25 / U, -(pv[0] - p[0]) / .25 / U * 1.5, -(pv[1] - p[1]) / .25 / U * 1.5, p[0], p[1]);
      k.text(cards, win ? 'W' : 'L', 0, 12 * U, { font: 'number', size: 26 * U, align: 'center', color: win ? NAVY : GOLD, opacity: q, fit: 10.5 * U });
      cards.resetTransform();
    }
    const wq = k.out(t, c.straight - .35, .4) * (1 - k.ease(t, c.lost - .35, c.lost - .05)), lq = k.out(t, c.two - .1, .4);
    if (wq > 0) onTurf(k, paint, cam, k.say('{} STRAIGHT WINS', s.won), SPOT[0], SPOT[1], { font: 'yard', size: 1.9, align: 'center', color: GOLD, turn: -STREAK.yaw, lift: 1.3, opacity: wq, fit: 9.5 });
    if (lq > 0) onTurf(k, paint, cam, k.say('{} STRAIGHT LOSSES', s.lost), SPOT[0], SPOT[1], { font: 'yard', size: 1.9, align: 'center', color: '#ffffff', edge: '#1f45b5', edgeWidth: .16, turn: -STREAK.yaw, lift: 1.3, opacity: lq, fit: 9.5 });
  }

  if (shot === 'sf') {                                                     // Sunday's final, on the east face of the screen
    const q = k.out(t, c.sunday - .3, .4), sc = k.out(t, c.francisco - .25, .5), hit = 1 + .1 * k.hit(t, c.whooped, 5);
    onScreen(k, led, cam, 'SUNDAY · FINAL', 0, 44.0, { font: 'label', size: 2.4, align: 'center', color: '#fff4e0', track: .14, opacity: q });
    onScreen(k, led, cam, 'SF', -.045, 40.4, { font: 'label', size: 2.6, align: 'center', color: '#ff9a8a', opacity: sc });
    onScreen(k, led, cam, s.sf.show(sc), -.045, 32.2, { font: 'number', size: 7.0 * hit, align: 'center', color: '#ff7a66', opacity: sc });
    onScreen(k, led, cam, 'LAR', .045, 40.4, { font: 'label', size: 2.6, align: 'center', color: '#a9bcff', opacity: sc });
    onScreen(k, led, cam, s.lar.show(sc), .045, 32.2, { font: 'number', size: 7.0, align: 'center', color: GOLD, opacity: sc });
    const nr = k.out(t, c.room - .2, .5);
    if (nr > 0) {
      onTurf(k, paint, cam, 'NO ROOM', 0, 50, { font: 'yard', size: 6.4, align: 'center', color: CREAM, fit: 18.5, opacity: nr, lift: 1.3 });
      onTurf(k, paint, cam, 'FOR ERROR', 0, 42, { font: 'yard', size: 6.4, align: 'center', color: GOLD, fit: 18.5, opacity: k.out(t, c.room + .1, .5), lift: 1.3 });
    }
  }

  if (run?.kind === 'race' && shot === 'race') {                           // the race for the last wild card: a tag over every runner, like the broadcast's
    const by = (w) => run.list.find((r) => r.who === w), fade = 1 - Math.min(1, run.fq * 3);
    const block = (r, rank, name, rec, col, when, recWhen, top) => {
      if (!r) return;
      const q = k.out(t, when - .2, .4) * (r.op ?? 1) * fade, p = px(r), Z = 2.6 + 16 * p, l = { side: 8 * p, align: 'left' };   // the rank on the left, name and record on the right
      if (top) tag(k, players, cam, top, r.x, r.y, Z + 98 * p, { ...l, font: 'label', size: 24 * p, color: '#ffe14a', track: .1, opacity: k.out(t, c.wildcard - .2, .4) * q });
      tag(k, players, cam, k.rank(rank), r.x, r.y, Z, { side: -8 * p, align: 'right', font: 'number', size: 76 * p, color: col, opacity: q });
      tag(k, players, cam, name, r.x, r.y, Z + 60 * p, { ...l, font: 'label', size: 26 * p, color: CREAM, track: .08, opacity: q });
      tag(k, players, cam, rec, r.x, r.y, Z, { ...l, font: 'yard', size: 54 * p, color: col, opacity: k.out(t, recWhen - .2, .4) * (r.op ?? 1) * fade });
    };
    block(by('sea'), 7, 'SEAHAWKS', k.say('{}-{}', s.seaW, s.seaL), GREEN, c.seattle, c.eightfive, 'LAST WILD CARD');
    block(by('rams'), 8, 'RAMS', k.say('{} GAME BACK', s.back), GOLD, c.rams, c.one);
    block(by('gb'), 9, 'PACKERS', k.say('{}-{}', s.gbW, s.gbL), '#ffcf5a', c.behind, c.behind);
  }

  if (run?.kind === 'tie') {                                               // the Thanksgiving week win, painted on the turf around the two of them
    const q = k.out(t, c.own - .2, .5), sc = k.out(t, c.score - .4, .5), y0 = run.yt, o = { align: 'center', lift: 1.3 }, X = -1.2;
    onTurf(k, paint, cam, 'RAMS OWN THE', X, y0 + 15.5, { ...o, font: 'field', size: 1.6, color: CREAM, track: .1, opacity: q });
    onTurf(k, paint, cam, 'TIEBREAKER', X, y0 + 8, { ...o, font: 'yard', size: 3.9, color: GOLD, fit: 16.5, opacity: q });
    onTurf(k, paint, cam, k.say('LAR {}  GB {}', s.vsGB.show(sc), s.gbVs.show(sc)), X, y0 - 2.9, { ...o, font: 'number', size: 1.45, color: CREAM, fit: 10, opacity: Math.min(1, sc * 3) });
    onTurf(k, paint, cam, 'FINAL · THANKSGIVING WEEK', X, y0 - 3.9, { ...o, font: 'label', size: .5, color: '#d6dcef', track: .1, opacity: k.out(t, c.thanksgiving - .3, .4) });
  }

  if (shot === 'nacua' || shot === 'sweeney') {                           // his season, painted under the route he ran
    const q = k.out(t, c.puka - .2, .5), dim = k.ease(t, c.hurts, c.out + .3), ink = k.blend(CREAM, '#8f8a80', dim * .6), gold = k.blend(GOLD, '#9a9078', dim * .7);
    onTurf(k, paint, cam, 'BEST RECEIVER', 0, 27.2, { font: 'field', size: 1.5, align: 'center', color: ink, track: .1, opacity: k.out(t, c.receiver - .3, .4) });
    onTurf(k, paint, cam, 'PUKA NACUA', 0, 19.2, { font: 'yard', size: 7.6, align: 'center', color: ink, fit: 44, opacity: q });
    const cols = [[s.rec, 'CATCHES', c.catches], [s.games, 'GAMES', c.seven], [s.yds, 'YARDS', c.yards], [s.td, 'TD', c.yards + .5]];
    cols.forEach(([st, label, when], i) => {
      const x = -18 + i * 12, a = k.out(t, when - .4, .5), num = st === s.yds ? st.at(Math.min(st.value, nac.yards)) : st.show(a);
      onTurf(k, paint, cam, num, x, 8.4, { font: 'yard', size: 6.2, align: 'center', color: gold, opacity: Math.min(1, a * 3) });
      onTurf(k, paint, cam, label, x, 4.6, { font: 'field', size: 1.5, align: 'center', color: ink, track: .08, opacity: Math.min(1, a * 3) });
    });
    const o = k.out(t, c.out - .2, .5);
    if (o > 0) onTurf(k, paint, cam, 'OUT FOR THE SEASON', nac.hx + Math.sign(nac.hx) * 1.5, nac.hy + 3.2, { font: 'yard', size: 1.5, align: 'center', color: '#ff9478', opacity: o, fit: 11.5 });
  }

  if (shot === 'seattle' && run) {                                         // what is left: Dallas, then Seattle twice
    const by = (w) => run.list.find((r) => r.who === w);
    for (const [who, a, b, when, col, side] of [['dal', 'DALLAS', 'SUNDAY', c.dallas, '#e6e9ee', 1], ['sea1', '@ SEATTLE', 'CHRISTMAS NIGHT', c.christmas, GREEN, -1], ['sea2', 'SEATTLE', 'FINAL WEEK · HOME', c.final, GREEN, 1]]) {
      const r = by(who); if (!r) continue;
      const q = k.out(t, when - .3, .4) * (r.op ?? 1), p = px(r), X = r.x + side * (.9 + 14 * p), al = side > 0 ? 'right' : 'left';   // beside him, on alternate sides
      tag(k, players, cam, a, X, r.y, 1.3 + 12 * p, { font: 'yard', size: 82 * p, align: al, color: col, opacity: q });
      tag(k, players, cam, b, X, r.y, 1.3 - 34 * p, { font: 'field', size: 28 * p, align: al, color: CREAM, track: .06, opacity: q });
    }
    const two = k.out(t, c.twogames - .35, .5);
    onScreen(k, led, cam, s.left.show(two), 1.5, 34.5, { font: 'number', size: 11, align: 'center', color: GOLD, opacity: Math.min(1, two * 3), inner: true });
    onScreen(k, led, cam, 'GAMES LEFT VS SEATTLE', 1.5, 31.2, { font: 'label', size: 2.0, align: 'center', color: '#fff4e0', track: .08, opacity: k.out(t, c.twogames + .1, .4), inner: true });
  }

  const runner = shot === 'sweep' && run?.list.find((x) => x.who === 'rams');    // gone from the list once he has faded out
  if (runner) {                                                            // win both and jump them, or lose one and need luck
    const r = runner, p = px(r), Z = 2.7 + (r.air ?? 0) * (1 - (r.fall ?? 0));
    const a = k.out(t, c.both - .2, .4) * (1 - k.ease(t, c.lose - .45, c.lose - .15)), b = k.out(t, c.lose - .1, .4);
    if (a > 0) { tag(k, players, cam, 'WIN BOTH', r.x, r.y, Z + 62 * p, { font: 'yard', size: 84 * p, align: 'center', color: GOLD, opacity: a });
      tag(k, players, cam, 'PASS SEATTLE', r.x, r.y, Z + 14 * p, { font: 'field', size: 32 * p, align: 'center', color: CREAM, track: .06, opacity: k.out(t, c.jump - .2, .4) * a }); }
    if (b > 0) { tag(k, players, cam, 'LOSE EITHER', r.x, r.y, Z + 62 * p, { font: 'yard', size: 84 * p, align: 'center', color: '#b4c6ff', opacity: b });
      tag(k, players, cam, 'NEED LUCK', r.x, r.y, Z + 14 * p, { font: 'field', size: 32 * p, align: 'center', color: CREAM, track: .06, opacity: k.out(t, c.luck - .3, .4) }); }
  }
}
