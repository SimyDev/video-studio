/* Where the camera goes in the night. Each place paints the back (B), the land (F) and the air (A) of one frame, and returns what
   the sky needs. world.js moves from one place to the next. Every count, height and distance comes from data/stats.json. */
import { MR, PITCH, STEM, above, ballMoon, boughs, cl, eyes, facing, forest, hill, inn, io, mist, mix, out, p, paw, pine, rng, snow, soft, stand, stipple, tally, wolf } from './brush.js';
const W = 1080, H = 1920, INK = '#f6ecd6', GREY = '#a9bcc8', GREEN = '#9be04a', NAVY = '#0b2640';
const IDS = ['23ddcc50', '5e56c4e5', '8621c5e8', '8cad2b22', '9f3d85eb', 'c25c97a5'];
const LW = 4600, RW = 1900, LAKE = 2500;
const ridgeY = (x) => 250 - 95 * Math.exp(-(((x - 800) / 420) ** 2)) + hill(x, 2.2, 12) + cl((x - 1150) / 700) * 210;

export async function prepare(k) {
  const canvas = (w, h, size = 1) => k.canvas(w, h, null, size), S = {}, shape = {};
  for (const id of IDS) shape[id] = await k.shape(`looks/v7-1/a/assets/wolf-${id}.svg`);
  const sprite = (id, h, m, o) => wolf(canvas, shape[id], h, m, o);
  S.stat = (id) => k.stat(id);

  /* ---- the still: far hills, two forests, the ridge, the pack, the moon and the near shore ---- */
  S.far = canvas(LW, 900); { const g = S.far.getContext('2d'), r = rng(5);
    for (const [s, a, b, col] of [[1.2, 90, 330, '#2b6f86'], [3.9, 70, 420, '#225d76']]) { g.fillStyle = col; g.beginPath(); g.moveTo(0, 900); for (let x = 0; x <= LW; x += 12) g.lineTo(x, b + hill(x, s, a) - Math.abs(Math.sin(x * .19) * 5)); g.lineTo(LW, 900); g.fill(); }
    mist(S.far, 300, 620, '#5fa3a6', .9); stipple(S.far, r, 90000, (x, y) => [cl((y - 260) / 420), 'rgba(160,214,205,.35)']); }
  S.back = forest(canvas, LW, 11, 420, 26, 70, 190, 17, '#17495f', null, '#3f8791', 110);
  S.midd = forest(canvas, LW, 23, 440, 30, 130, 330, 34, '#0e3048', 'rgba(140,196,206,.30)', '#1d566b', 70);
  S.ridge = snow(canvas, RW, 1200, ridgeY, 8, { lit: [360, 1240], dots: 260000 });
  S.PACK = [['8621c5e8', 168, false, 395], ['c25c97a5', 196, false, 590], ['9f3d85eb', 176, false, 1015], ['8cad2b22', 186, true, 1200]].map(([id, h, m, x]) => ({ s: sprite(id, h, m), x }));
  S.LEAD = { s: sprite('5e56c4e5', 292, false), x: 800 };
  S.bits = (() => { const { s } = S.LEAD, d = s.getContext('2d').getImageData(0, 0, s.width, s.height).data, r = rng(77), a = []; for (let y = 0; y < s.height; y += 4) for (let x = 0; x < s.width; x += 4) if (d[(y * s.width + x) * 4 + 3] > 120) a.push([x, y, r(), r(), r()]); return a; })();
  S.moon = ballMoon(canvas);
  S.near = [[61, 1150], [62, 980], [63, 1250]].map(([s, h]) => { const c = canvas(640, 1500), g = c.getContext('2d'); g.filter = 'blur(5px)'; pine(g, rng(s), 320, 1480, h, '#051423', 'rgba(96,150,170,.28)'); return c; });
  S.shore = canvas(1500, 620); { const g = S.shore.getContext('2d'), r = rng(14), y = (x) => 150 + hill(x, 5, 16) - 46 * Math.exp(-(((x - 560) / 330) ** 2)), q = g.createLinearGradient(0, 90, 0, 560);
    q.addColorStop(0, '#8fc0bf'); q.addColorStop(.14, '#3f7d90'); q.addColorStop(.45, '#14405c'); q.addColorStop(1, '#081f36'); g.fillStyle = q; g.beginPath(); g.moveTo(0, 620); for (let x = 0; x <= 1500; x += 10) g.lineTo(x, y(x)); g.lineTo(1500, 620); g.fill();
    stipple(S.shore, r, 90000, (x, yy) => { const d = yy - y(x); return d < 60 ? [cl(1 - d / 60) * .6, 'rgba(206,255,214,.55)'] : [.3, 'rgba(6,26,50,.4)']; });
    for (const [id, h, m, x] of [['8621c5e8', 74, false, 360], ['c25c97a5', 88, false, 478], ['9f3d85eb', 78, true, 668], ['8cad2b22', 82, true, 775]]) { const s = sprite(id, h, m); g.drawImage(s, x - s.width / 2, y(x) - s.foot + 5); }
    for (const [x, h, s] of [[60, 330, 1], [150, 230, 2], [990, 260, 3], [1080, 380, 4], [1190, 300, 5]]) pine(g, rng(s + 90), x, y(x) + 30, h * .5, '#06182a', 'rgba(150,230,190,.28)'); }

  /* ---- the clearing: a pine for each season, a bough for each win ---- */
  const n27 = k.stat('wolves_2027_win_pace').value, n04 = k.stat('wolves_2004_wins').value, n24 = k.stat('wolves_2024_wins').value;
  S.t27 = tally(canvas, n27, { body: '#0f4446', edge: GREEN, seed: 3 }); S.g27 = tally(canvas, n27, { edge: '#9be04a', ghost: true, seed: 3 });
  S.t04 = tally(canvas, n04, { body: '#123c58', edge: '#d6e8ea', seed: 4 }); S.t24 = tally(canvas, n24, { body: '#123c58', edge: '#d6e8ea', seed: 5 });
  S.clear = snow(canvas, 2600, 700, (x) => 60 + hill(x, 4, 14), 31, { top: 40, deep: 520, dots: 120000, glow: 120 });

  /* ---- the crest under the moon ---- */
  S.crest = snow(canvas, W, 900, (x) => 70 + ((x - 540) / 540) ** 2 * 120 + hill(x, 6, 6), 41, { top: 60, deep: 700, lit: [180, 900], dots: 130000 });
  S.duo = [sprite('5e56c4e5', 330, false), sprite('5e56c4e5', 330, true)];

  /* ---- the hoop on the pine ---- */
  S.board = canvas(660, 430); { const g = S.board.getContext('2d'), r = rng(51);
    for (let i = 0; i < 6; i++) { const y = i * 430 / 6; g.fillStyle = ['#d8c9a6', '#cfbf9b', '#dccfae'][i % 3]; g.fillRect(0, y, 660, 430 / 6 + 1); g.strokeStyle = 'rgba(70,52,30,.35)'; g.lineWidth = 2; for (let j = 0; j < 7; j++) { g.beginPath(); const yy = y + 8 + r() * 56; g.moveTo(0, yy); g.bezierCurveTo(200, yy + r() * 8 - 4, 420, yy + r() * 8 - 4, 660, yy + r() * 6 - 3); g.stroke(); } g.fillStyle = 'rgba(40,30,20,.5)'; g.fillRect(0, y, 660, 2); }
    g.strokeStyle = '#d9582a'; g.lineWidth = 14; g.strokeRect(18, 18, 624, 394); g.fillStyle = '#e9eff0'; for (let x = 0; x < 660; x += 14) { g.beginPath(); g.ellipse(x + 7, 2, 10, 6 + r() * 5, 0, 0, 7); g.fill(); }
    for (const [x, y] of [[40, 40], [620, 40], [40, 390], [620, 390]]) { g.fillStyle = '#3a3a3a'; g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); }
    const q = g.createLinearGradient(0, 0, 660, 430); q.addColorStop(0, 'rgba(255,214,160,.10)'); q.addColorStop(1, 'rgba(10,40,70,.45)'); g.fillStyle = q; g.fillRect(0, 0, 660, 430);
    stipple(S.board, r, 70000, (x, y) => [.35, 'rgba(60,44,28,.4)']); }
  S.trunk = canvas(220, 1400); { const g = S.trunk.getContext('2d'), r = rng(52), q = g.createLinearGradient(40, 0, 180, 0); q.addColorStop(0, '#041220'); q.addColorStop(.7, '#0b2a40'); q.addColorStop(.92, '#3f7d90'); q.addColorStop(1, '#0b2a40'); g.fillStyle = q; g.beginPath(); g.moveTo(52, 0); g.lineTo(168, 0); g.lineTo(186, 1340); g.lineTo(214, 1400); g.lineTo(6, 1400); g.lineTo(34, 1340); g.fill();
    g.strokeStyle = 'rgba(2,10,20,.55)'; g.lineWidth = 3; for (let i = 0; i < 90; i++) { const x = 50 + r() * 130, y = r() * 1380; g.beginPath(); g.moveTo(x, y); g.lineTo(x + r() * 6 - 3, y + 40 + r() * 90); g.stroke(); } stipple(S.trunk, r, 60000, (x, y) => [.4, 'rgba(2,12,24,.5)']); }
  S.guard = [sprite('8621c5e8', 170, false), sprite('8621c5e8', 170, true)];
  S.floor6 = snow(canvas, 1400, 700, (x) => 60 + hill(x, 9, 10), 61, { top: 40, deep: 560, dots: 120000, glow: 120, lit: [0, 1400], litColor: 'rgba(255,227,181,.55)' });

  /* ---- the canyon: the gaps are as wide as the margins ---- */
  S.PX = 82; S.EDGE = 130; const g88 = k.stat('wolves_2027_point_diff').value * S.PX, g54 = k.stat('wolves_2004_point_diff').value * S.PX;
  const cliff = (w, h, seed, top, dark) => { const c = canvas(w, h), g = c.getContext('2d'), r = rng(seed), q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, dark ? '#123a55' : '#1d5470'); q.addColorStop(.5, dark ? '#0a2236' : '#11344e'); q.addColorStop(1, '#06182a'); g.fillStyle = q; g.beginPath(); g.moveTo(0, 24); for (let x = 0; x <= w; x += 10) g.lineTo(x, 22 + Math.sin(x * .05 + seed) * 3); g.lineTo(w, h); g.lineTo(0, h); g.fill();
    g.strokeStyle = 'rgba(2,10,22,.5)'; g.lineWidth = 3; for (let i = 0; i < w * h / 9000; i++) { const x = r() * w, y = 60 + r() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + r() * 40 - 20, y + 30 + r() * 120); g.stroke(); }
    g.fillStyle = top; g.beginPath(); g.moveTo(-4, 26); for (let x = 0; x <= w + 4; x += 8) g.lineTo(x, 8 + Math.sin(x * .07 + seed) * 3); for (let x = w + 4; x >= -4; x -= 8) g.lineTo(x, 30 + Math.abs(Math.sin(x * .09 + seed)) * 16); g.fill();
    stipple(c, r, w * h * .45, (x, y) => (y < 34 ? [.4, 'rgba(255,240,208,.6)'] : [.5, 'rgba(2,12,26,.45)'])); return c; };
  S.cliffs = { ul: cliff(S.EDGE + 40, 1400, 71, '#cfe3e6', false), ur: cliff(W - S.EDGE - g88 + 40, 1400, 72, '#cfe3e6', false), ll: cliff(S.EDGE + 40, 900, 73, '#a9c6cc', true), lr: cliff(W - S.EDGE - g54 + 40, 900, 74, '#a9c6cc', true) };
  S.leap = [sprite('23ddcc50', 150, true, { edge: '#c9ff9a' }), sprite('23ddcc50', 130, true, { edge: '#cfe3e6' })];
  S.abyss = forest(canvas, 2200, 81, 420, 30, 120, 260, 22, '#14435a', null, '#2f7183', 200);

  /* ---- the cave ---- */
  const arch = (x) => 300 + 150 * ((x - 540) / 430) ** 2 + 10 * Math.sin(x * .03);
  S.archY = arch;
  S.cave = canvas(W, H); { const g = S.cave.getContext('2d'), r = rng(91), q = g.createRadialGradient(540, 800, 300, 540, 900, 1100); q.addColorStop(0, '#174a63'); q.addColorStop(.4, '#0a2538'); q.addColorStop(1, '#030c18'); g.fillStyle = q; g.beginPath(); g.rect(0, 0, W, H);
    g.moveTo(110, 1250); for (let x = 110; x <= 970; x += 10) g.lineTo(x + Math.sin(x * .11) * 6, arch(x) + (x < 160 || x > 920 ? (Math.abs(x - 540) - 380) * 3 : 0)); g.lineTo(970, 1250); for (let x = 970; x >= 110; x -= 12) g.lineTo(x, 1250 + Math.sin(x * .05) * 8); g.fill('evenodd'); g.save(); g.clip('evenodd');
    g.strokeStyle = 'rgba(1,6,14,.55)'; g.lineWidth = 4; for (let i = 0; i < 140; i++) { const x = r() * W, y = r() * H; g.beginPath(); g.moveTo(x, y); g.lineTo(x + r() * 80 - 40, y + r() * 80 - 40); g.lineTo(x + r() * 120 - 60, y + r() * 120 - 20); g.stroke(); }
    g.lineWidth = 7; g.strokeStyle = 'rgba(143,192,191,.35)'; g.beginPath(); for (let x = 120; x <= 960; x += 10) g[x === 120 ? 'moveTo' : 'lineTo'](x + Math.sin(x * .11) * 6, arch(x) - 3); g.stroke(); g.restore();
    stipple(S.cave, r, 700000, (x, y) => [.45, r() < .5 ? 'rgba(1,8,18,.5)' : 'rgba(80,150,170,.18)']); }
  S.cavewolf = sprite('8cad2b22', 230, false, { edge: '#cfe3e6' });

  /* ---- the snow from above, with the trails ---- */
  S.top = canvas(W, 2300); { const g = S.top.getContext('2d'), r = rng(101), q = g.createRadialGradient(600, 900, 100, 540, 1000, 1400); q.addColorStop(0, '#5d97a8'); q.addColorStop(.5, '#3b7590'); q.addColorStop(1, '#16405c'); g.fillStyle = q; g.fillRect(0, 0, W, 2300);
    for (let i = 0; i < 60; i++) { const x = r() * W, y = r() * 2300, w = 200 + r() * 500; g.fillStyle = r() < .5 ? `rgba(8,34,62,${.06 + r() * .08})` : `rgba(205,232,230,${.05 + r() * .08})`; g.beginPath(); g.ellipse(x, y, w, 30 + r() * 40, -.5, 0, 7); g.fill(); }
    for (const [x, y, R] of [[40, 220, 150], [1030, 140, 170], [990, 560, 110], [30, 760, 120], [1050, 1000, 140], [20, 1260, 150], [1000, 1500, 130], [70, 1700, 160], [960, 1950, 150], [80, 2150, 120], [520, 2200, 140], [300, 60, 90], [760, 40, 100]]) above(g, r, x, y, R);
    stipple(S.top, r, 900000, (x, y) => [.35, r() < .55 ? 'rgba(4,22,44,.4)' : 'rgba(220,240,236,.3)']); }

  /* ---- the knoll under 27 moons ---- */
  S.knoll = snow(canvas, W, 800, (x) => 90 + ((x - 540) / 380) ** 2 * 120, 111, { top: 80, deep: 600, lit: [300, 780], dots: 120000 });
  S.alone = sprite('5e56c4e5', 250, false);

  /* ---- three ridges of the pack ---- */
  S.ridges = [[620, 121, '#9cc3cb', '#3f7d90', '#1d566b'], [850, 122, '#8fb9c2', '#2f6883', '#123c58'], [1205, 123, '#86aeb8', '#1f5672', '#081f36']].map(([y0, seed, a, b, c]) => ({ y0, c: snow(canvas, W + 200, 1920 - y0 + 200, (x) => 30 + hill(x, seed, 22), seed, { top: 30, deep: 520, stops: [[0, a], [.2, b], [1, c]], dots: 90000, glow: 90 }) }));
  S.runners = [0, 1, 2].map((j) => [['8621c5e8', false], ['9f3d85eb', true], ['23ddcc50', true]].map(([id, m]) => sprite(id, [58, 64, 84][j], m, { edge: j < 2 ? GREEN : GREY })));

  /* ---- the deep forest: trunks at six depths ---- */
  S.trunks = [0, 1, 2, 3, 4, 5].map((j) => { const c = canvas(1600, H), g = c.getContext('2d'), r = rng(130 + j), far = j / 5, col = ['#06182a', '#0a2236', '#0e3048', '#17495f', '#225d76', '#2b6f86'][j], base = 1300;
    const q = g.createLinearGradient(0, base - 20, 0, base + 400); q.addColorStop(0, ['#8fb9c2', '#7aa9b6', '#6a9bab', '#5d91a2', '#5a8e9c', '#5fa3a6'][j]); q.addColorStop(1, col); g.fillStyle = q; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= 1600; x += 20) g.lineTo(x, base + hill(x, j, 14)); g.lineTo(1600, H); g.fill();
    for (let n = 0, x = r() * 120; x < 1600; x += 150 + r() * 230, n++) { if (Math.abs(x - 800) < 110 + 40 * j) continue; const w = 54 + r() * 70, lean = (r() - .5) * 24;
      g.fillStyle = col; g.beginPath(); g.moveTo(x - w * .42 + lean, -10); g.lineTo(x + w * .42 + lean, -10); g.lineTo(x + w * .55, base + 10); g.lineTo(x + w * .8, base + 26); g.lineTo(x - w * .8, base + 26); g.lineTo(x - w * .55, base + 10); g.fill();
      const lit = x < 800 ? 1 : -1; g.fillStyle = `rgba(160,220,215,${.35 - far * .2})`; g.beginPath(); g.moveTo(x + lit * w * .42 + lean, -10); g.lineTo(x + lit * w * .3 + lean, -10); g.lineTo(x + lit * w * .42, base + 10); g.lineTo(x + lit * w * .55, base + 10); g.fill();
      for (let b = 0; b < 4; b++) { const y = 120 + r() * 900, s = x < 800 ? -1 : 1; g.fillStyle = col; g.beginPath(); g.moveTo(x, y); g.lineTo(x + s * (90 + r() * 120), y + 50 + r() * 50); g.lineTo(x, y + 18); g.fill(); } }
    stipple(c, r, 260000, (x, y) => [.3, 'rgba(2,12,26,.4)']); return c; });
  S.ayo = sprite('8cad2b22', 250, false, { edge: GREEN }); S.melo = sprite('c25c97a5', 290, true, { edge: GREEN });

  /* ---- the beams of the scorers ---- */
  S.stage = snow(canvas, W, 800, (x) => 90 + hill(x, 14, 10), 141, { top: 80, deep: 540, lit: [0, W], dots: 110000, glow: 110 });
  S.six = ['8621c5e8', '9f3d85eb', '8cad2b22', 'c25c97a5', '23ddcc50', '5e56c4e5'].map((id, i) => sprite(id, 84, id === '9f3d85eb' || id === '23ddcc50', { edge: GREEN }));
  S.big = facing(canvas, 900);

  /* ---- the mountain of the season ---- */
  S.mountain = canvas(W, 1500); { const g = S.mountain.getContext('2d'), r = rng(151), top = [560, 520];
    const q = g.createLinearGradient(0, 520, 0, 1500); q.addColorStop(0, '#e4efe9'); q.addColorStop(.18, '#9cc3cb'); q.addColorStop(.5, '#3f7d90'); q.addColorStop(1, '#0e3048'); g.fillStyle = q; g.beginPath(); g.moveTo(-200, 1500); for (let x = -200; x <= 1280; x += 8) g.lineTo(x, Math.max(top[1] + Math.abs(x - top[0]) * (x < top[0] ? .78 : .92) + hill(x, 3, 22), 0)); g.lineTo(1280, 1500); g.fill();
    g.save(); g.clip(); g.fillStyle = 'rgba(6,26,50,.42)'; g.beginPath(); g.moveTo(top[0], top[1]); for (let y = top[1]; y < 1500; y += 20) g.lineTo(top[0] + (y - top[1]) * .18 + Math.sin(y * .02) * 30, y); g.lineTo(1300, 1500); g.lineTo(1300, 0); g.fill(); g.restore();
    stipple(S.mountain, r, 500000, (x, y) => [.35, y < 700 ? 'rgba(255,240,208,.4)' : 'rgba(4,22,44,.45)']); }
  const legs = [[290, 1350], [790, 1265], [330, 1150], [740, 1050], [400, 950], [680, 860], [470, 775], [610, 700], [540, 630]]; let total = 0; const seg = legs.slice(1).map((b, i) => { const a = legs[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); total += l; return [a, b, l]; });
  S.trail = legs; S.lanterns = Array.from({ length: k.stat('nba_season_games').value }, (_, i) => { let d = total * i / (k.stat('nba_season_games').value - 1); for (const [a, b, l] of seg) { if (d <= l + 1e-6) return [mix(a[0], b[0], d / l), mix(a[1], b[1], d / l)]; d -= l; } return legs.at(-1); });
  S.hikers = [sprite('8621c5e8', 44, false), sprite('c25c97a5', 50, false), sprite('9f3d85eb', 44, true)];

  /* ---- the pack, facing you ---- */
  S.front = [300, 360, 470].map((h) => facing(canvas, h));
  S.fbits = (() => { const s = S.front[2], d = s.getContext('2d').getImageData(0, 0, s.width, s.height).data, r = rng(78), a = []; for (let y = 0; y < s.height; y += 5) for (let x = 0; x < s.width; x += 5) if (d[(y * s.width + x) * 4 + 3] > 120) a.push([x, y, r(), r(), r()]); return a; })();
  S.crest2 = snow(canvas, W, 900, (x) => 60 + ((x - 540) / 600) ** 2 * 90, 161, { top: 50, deep: 700, lit: [0, W], dots: 130000 });

  /* ---- dawn: the pack on the shore ---- */
  S.dawnShore = snow(canvas, W + 200, 700, (x) => 70 + hill(x, 17, 18), 171, { top: 60, deep: 560, stops: [[0, '#f1d2b0'], [.12, '#8fb3bb'], [.4, '#2f6883'], [1, '#0b2640']], dots: 120000, warm: 'rgba(255,214,170,.55)', litColor: '#ffd6a0', lit: [0, W + 200] });
  S.dawnPack = [['8621c5e8', 150, false], ['c25c97a5', 170, false], ['5e56c4e5', 210, false], ['9f3d85eb', 156, true], ['8cad2b22', 166, true]].map(([id, h, m]) => sprite(id, h, m, { edge: '#ffc98a' }));
  S.rays = [new Float32Array(W * 4), new Float32Array(W * 4)];
  return S;
}

/* ===================================================================================================================== */
const say = (c, g, words, x, y, size, o = {}) => { if (!c.mute) c.k.text(g, words, x, y, { font: 'number', size, align: 'center', ...o }); };
const label = (c, g, words, x, y, size, o = {}) => say(c, g, words, x, y, size, { font: 'label', ...o });
/* Snow in the air, and the pines that pass the lens. */
function air(c, cam = 0, v = 0, much = 1) {
  const { A, t } = c, r = rng(91); A.setTransform(1, 0, 0, 1, 0, 0);
  for (let i = 0; i < 120 * much; i++) { const d = .3 + r() * r() * 1.5, x0 = r() * 1400, y0 = r() * 2100, sp = 46 + 90 * d, x = ((x0 - cam * d * .7 + t * 22 * d + Math.sin(t * .9 + i) * 16 * d) % 1400 + 1400) % 1400 - 160, y = (y0 + t * sp) % 2100 - 90; A.fillStyle = `rgba(240,246,240,${.16 + .42 * cl(d)})`; A.beginPath(); A.ellipse(x, y, 1.3 + 2.6 * d + Math.abs(v) * .12 * d, 1.3 + 2.6 * d, 0, 0, 7); A.fill(); }
}
function foot(c, a = .78) { const { A } = c, q = A.createLinearGradient(0, 1370, 0, 1700); q.addColorStop(0, 'rgba(5,20,36,0)'); q.addColorStop(1, `rgba(5,20,36,${a})`); A.fillStyle = q; A.fillRect(0, 1370, W, 550); }
function moonAt(c, g, x, y, r, turn = 0) { const s = c.s; g.save(); g.translate(x, y); g.rotate(turn + c.t * .035); g.scale(r / MR, r / MR); g.drawImage(s.moon, -MR - 10, -MR - 10); g.restore(); return { mp: [x, y], mr: r }; }
function layers(c, list) { for (const [img, x, y, sc = 1] of list) c.F.drawImage(img, x, y, img.w * sc, img.h * sc); }
const rays = (c) => { const r = c.ray; r.fill(0); return r; };

/* ---------------- 1-3: the ridge and the lake, as in the still ---------------- */
function night(c) {
  const { k, t, s, B, F, A } = c, T = k.cue, PAN = [T.minn - .6, .8];
  const { far, back, midd, ridge, PACK, LEAD, bits, shore } = s;
  const wins = k.stat('wolves_2027_wins'), losses = k.stat('wolves_2027_losses'), rate = k.stat('wolves_2027_win_pct'), pace = k.stat('wolves_2027_win_pace'), WINS = wins.value, LOSSES = losses.value, GAMES = WINS + LOSSES, PACE = pace.value, SEASON = k.stat('nba_season_games').value;
  const pan = io(p(t, ...PAN)), v = (io(p(t + .02, ...PAN)) - io(p(t - .02, ...PAN))) * LAKE / .04 / 30;
  const push = io(p(t, T.been - .35, 1.2)), back2 = io(p(t, T.and_ - .1, 2.4)), titleOut = inn(p(t, T.title, .4));
  const atLake = pan > .5 ? 1 : 0, z = atLake ? 1.035 : (1 + .035 * Math.min(t, 8) / 2) * mix(1, 1.3, push), cam = pan * LAKE;
  const hy = mix(1230, mix(1118, 1150, back2), atLake);
  const FX = 540, FY = 1080, zoom = (g, q0) => { const q = 1 + (z - 1) * q0; g.setTransform(q, 0, 0, q, FX - FX * q, FY - FY * q); };

  const mx = 540 - cam * .55, my = 905 - 22 * soft(p(t, 0, 4)) + 62 * push; zoom(B, .42); const mq = B.getTransform(), mpx = mq.a * mx + mq.e, mpy = mq.d * my + mq.f;
  if (mx > -600) { B.save(); B.translate(mx, my); B.rotate(t * .035); B.drawImage(s.moon, -MR - 10, -MR - 10); B.restore(); }
  const mk = .40, lmx = 790 + (1 - pan) * 900, lmy = hy - 118 - 34 * soft(p(t, PAN[0], 7)); if (atLake) { B.setTransform(1, 0, 0, 1, 0, 0); B.save(); B.translate(lmx, lmy); B.rotate(t * .035); B.scale(mk, mk); B.drawImage(s.moon, -MR - 10, -MR - 10); B.restore(); }
  B.setTransform(1, 0, 0, 1, 0, 0);
  if (titleOut < 1) { let y = 190; for (const [s0, i] of [['BEST WOLVES', 0], ['TEAM EVER?', 1]]) { const size = k.fill(s0, 840); y += size * .74; say(c, B, s0, 540, y - 720 * titleOut * (1 + i * .12), size); y += 34; } }

  const layer = (g, img, par, y, q0 = 1) => { const n = Math.abs(v * par) > 14 ? 7 : 1; zoom(g, q0); for (let i = 0; i < n; i++) { g.globalAlpha = n === 1 ? 1 : 1 / (i + 1); g.drawImage(img, -(cam + v * (i / n - .5)) * par - 180, y); } g.globalAlpha = 1; };
  layer(F, far, .22, mix(720, hy - 395, atLake), .5); layer(F, back, .34, mix(760, hy - 448, atLake), .6);
  if (!atLake || pan < .98) layer(F, midd, .62, 800 + pan * 300, .8);
  if (atLake) { F.setTransform(1, 0, 0, 1, 0, 0); F.globalCompositeOperation = 'destination-out'; F.fillStyle = '#000'; F.fillRect(0, hy, W, H); F.globalCompositeOperation = 'source-over'; }

  const rx = -260 - cam, ry = 1010; if (rx > -RW - 200) { zoom(F, 1); const gone = p(t, T.without - .05, 1.2);
    const shadow = (w, a) => { const cv = w.s; F.save(); F.globalAlpha = a; F.translate(rx + w.x, ry + ridgeY(w.x) + 10); F.transform(1, 0, -(w.x - 800) * .0016 - .12, -1.25, 0, 0); F.drawImage(cv.shade, -cv.width / 2 - 30, -cv.foot - 30); F.restore(); };
    F.drawImage(ridge, rx, ry); for (const w of PACK) shadow(w, .62); if (gone < 1) shadow(LEAD, .72 * (1 - gone));
    if (gone > 0) { F.fillStyle = `rgba(9,40,68,${.72 * soft(gone)})`; for (let i = 0; i < 17; i++) { const q = i / 16, x = rx + 800 + 250 * q * q + (i % 2 ? 13 : -13) * (1 + q), y = ry + ridgeY(800) + 22 + 390 * Math.pow(q, 1.25), sz = 5 + 11 * q; F.beginPath(); F.ellipse(x, y, sz, sz * .62, 0, 0, 7); F.fill(); for (let j = -1; j <= 1; j++) { F.beginPath(); F.ellipse(x + j * sz * .72, y - sz * .95 + Math.abs(j) * sz * .22, sz * .3, sz * .28, 0, 0, 7); F.fill(); } } }
    PACK.forEach((w, i) => F.drawImage(w.s, rx + w.x - w.s.width / 2, ry + ridgeY(w.x) - w.s.foot + 8 + Math.sin(t * 1.7 + i * 2) * .8));
    const lx = rx + LEAD.x - LEAD.s.width / 2, ly = ry + ridgeY(LEAD.x) - LEAD.s.foot + 8;
    if (gone <= 0) F.drawImage(LEAD.s, lx, ly); else if (gone < 1) for (const [x, y, a, b, cc] of bits) { const st = .55 * (1 - x / LEAD.s.width) * .6 + y / LEAD.s.height * .25 + a * .15, q = cl((gone - st) / .42); if (q >= 1) continue; const e = q * q; F.fillStyle = q < .06 ? '#0a2036' : `rgba(${mix(10, 235, cl(q * 3)) | 0},${mix(32, 240, cl(q * 3)) | 0},${mix(54, 235, cl(q * 3)) | 0},${1 - e})`; const sz = 4.6 * (1 - q * .55); F.fillRect(lx + x + e * (180 + 260 * b), ly + y - e * (60 + 170 * cc) + Math.sin(q * 6 + b * 9) * 14 * q, sz, sz); } }

  if (pan > 0) { F.setTransform(1, 0, 0, 1, 0, 0); const n = Math.abs(v) > 14 ? 7 : 1, y = mix(1268, 1290, back2); for (let i = 0; i < n; i++) { F.globalAlpha = 1 / (i + 1); F.drawImage(shore, -60 + (LAKE - cam - v * (i / n - .5)), y); } F.globalAlpha = 1; }

  const inAE = p(t, T.major - .12, .4), outAE = inn(p(t, PAN[0] + .02, .4));
  if (inAE > 0 && outAE < 1) { const x = -cam * .9, size = k.fill('NO EDWARDS', 840), base = 190 + size * .74; B.setTransform(1, 0, 0, 1, 0, 0); B.save(); B.beginPath(); B.rect(-9999, 170, 99999, size * .74 + 40); B.clip(); say(c, B, 'NO EDWARDS', 540 + x, base + (1 - out(inAE)) * 170, size); B.restore();
    label(c, B, k.say("He's played {} of {} games", k.stat('edwards_2027_games'), k.stat('wolves_2027_games')), 540 + x, base + 80, 46, { opacity: out(p(t, T.major + .2, .4)) }); }

  const row = rays(c); let glow = 0, shown = WINS;
  if (atLake) { const grow = p(t, T.keep - .15, T.pace - T.keep + .1), g2 = back2; shown = WINS + Math.round((PACE - WINS) * soft(grow));
    const x0 = mix(116, 14, g2), pitch = mix(848 / GAMES, 1052 / SEASON, g2), half = pitch * mix(.31, .36, g2);
    const one = (i, b, win, h) => { if (b <= 0) return; const cx = x0 + (i + .5) * pitch; for (let x = Math.max(0, Math.floor(cx - half * 2.4)); x < Math.min(W, cx + half * 2.4); x++) { const e = Math.abs(x + .5 - cx) / half, f = e < 1 ? 1 - .25 * e * e : .75 * Math.exp(-(e - 1) * 4.2), q = x * 4; row[q + (win ? 0 : 1)] = Math.max(row[q + (win ? 0 : 1)], b * f); row[q + 2] = Math.max(row[q + 2], h * Math.min(1, f + .5)); } };
    const r = rng(40), ht = Array.from({ length: SEASON }, () => .80 + r() * .34), wi = T.minn + .12, li = T.num + .16;
    for (let i = 0; i < SEASON; i++) { const at = i < WINS ? wi + i * .04 : T.keep - .1 + (i - WINS) / (PACE - WINS) * (T.pace - T.keep); if (i < PACE) { const q = p(t, at, .4); if (q > 0) { one(i, out(q) * (1 + .9 * Math.exp(-(t - at) * 7)), true, ht[i] * out(q)); glow += out(q); } } }
    for (let j = 0; j < SEASON - PACE; j++) { const from = WINS + j, to = PACE + j, at = j < LOSSES ? li + j * .04 : T.keep + (j - LOSSES) / (SEASON - PACE - LOSSES) * (T.pace - T.keep) * .8, q = out(p(t, at, .4)), pos = j < LOSSES ? mix(from, to, back2) : to; one(pos, q, false, .74 * ht[(j * 7) % SEASON] * q); } }
  for (let x = 0; x < W; x++) { row[x * 4] *= .52; row[x * 4 + 2] /= 1.2; row[x * 4 + 3] = cl(glow / PACE); }
  B.setTransform(1, 0, 0, 1, 0, 0); F.setTransform(1, 0, 0, 1, 0, 0);
  if (atLake) { const wi0 = T.minn + .12, a = out(p(t, wi0, .4)), b = out(p(t, T.num + .12, .4)), gone = inn(p(t, T.and_ - .12, .4)), up = -520 * gone, pw = 848 / GAMES, cw = 116 + WINS * pw / 2, cl2 = 116 + (WINS + LOSSES / 2) * pw;
    if (gone < 1) { say(c, B, wins.show(p(t, wi0, .7)), cw, 382 + up + (1 - a) * 60, 236, { opacity: cl(a * 1.6) }); label(c, B, 'wins', cw, 446 + up, 44, { opacity: a }); say(c, B, losses.show(), cl2, 382 + up + (1 - b) * 60, 236, { opacity: cl(b * 1.6), color: GREY }); label(c, B, 'losses', cl2, 446 + up, 44, { opacity: b, color: GREY }); }
    const q = out(p(t, T.pct - .06, .4)), cg = inn(p(t, T.and_ - .2, .4)); if (q > 0 && cg < 1) { const words = k.say('{}% WIN RATE', rate); say(c, F, words, 540, 1222, k.fill(words, 700), { opacity: q * (1 - cg) }); }
    const n = p(t, T.and_ + .16, .4); if (n > 0) { const w = out(n); say(c, B, pace.at(shown), 540, 520 + (1 - w) * 90, 430, { opacity: cl(w * 1.5) }); label(c, B, k.say('wins, on an {}-game pace', k.stat('nba_season_games')), 540, 592, 46, { opacity: out(p(t, T.pace, .4)) }); } }

  air(c, cam, v);
  for (const [i, x, y, q0] of [[0, -215, 520, 1], [1, 960, 660, 1], [2, 1500, 160, 1.5], [0, 2380, 60, 1.7]]) { const q = 1.75, xx = x - cam * q * .85 + (x < 1300 ? (x < 500 ? -1 : 1) * push * 130 : 0), n = Math.abs(v) > 14 ? 8 : 1; if (xx < -1500 || xx > 1500) continue; for (let j = 0; j < n; j++) { A.globalAlpha = n === 1 ? 1 : 1 / (j + 1); A.drawImage(s.near[i], xx - 160 - v * q * (j / n - .5), y, 640 * q0, 1500 * q0); } A.globalAlpha = 1; }
  foot(c);
  const wild = p(t, T.insane - .06, .5) * (1 - pan), fl = t > T.pace ? Math.exp(-(t - T.pace) * 5) : 0, f2 = t > T.insane ? Math.exp(-(t - T.insane) * 5) * .7 : 0;
  return { cx: cam, hy, lake: atLake, wild: wild * 1.1, flash: fl + f2, moonGlow: atLake ? .9 : 1, mr: atLake ? MR * mk : MR * z, mp: atLake ? [lmx, lmy] : [mpx, mpy] };
}

/* ---------------- 4: the clearing, a pine per season and a bough per win ---------------- */
function clearing(c) {
  const { k, t, s, B, F } = c, T = k.cue, end = k.end('history');
  const p27 = k.stat('wolves_2027_win_pace'), w27 = k.stat('wolves_2027_wins'), w04 = k.stat('wolves_2004_wins'), w24 = k.stat('wolves_2024_wins');
  const uB = io(p(t, T.before - .2, 1.1)), uC = io(p(t, T.y24 - .5, 1.3)), z = mix(mix(1.2, 1.2, uB), .96, uC), ox = mix(mix(328 + 30 * p(t, k.start('history'), 3), 672, uB), 510, uC) , G = mix(1300, 1272, uC) + 6 * Math.sin(t * .4);
  const X = (wx) => ox + wx * z, d = ox - 510;
  const m = moonAt(c, B, mix(mix(720, 310, uB), 830, uC), mix(520, 660, uC), mix(165, 120, uC));
  layers(c, [[s.far, -1400 + d * .15, G - 560], [s.back, -1600 + d * .3, G - 500], [s.midd, -1900 + d * .55, G - 445]]);
  F.drawImage(s.clear, ox - 1300, G - 60);
  const grow04 = p(t, T.y04 - .2, T.w58 - T.y04 + .2), grow24 = p(t, T.y24 + .1, T.w56 - T.y24 - .1), ghost = p(t, k.start('history') + .1, 1.6);
  const n04 = Math.round(w04.value * soft(grow04)), n24 = Math.round(w24.value * soft(grow24)), n27g = Math.round(w27.value + (p27.value - w27.value) * soft(ghost));
  for (const [img, wx] of [[s.t04, -330], [s.t24, 0], [s.t27, 330]]) { F.save(); F.globalAlpha = .55; F.translate(X(wx), G + 2); F.transform(1, 0, -.6, .14, 0, 0); F.fillStyle = '#04182c'; F.beginPath(); F.ellipse(0, 0, 150 * z, 60, 0, 0, 7); F.fill(); F.restore(); }
  boughs(F, s.t04, X(-330), G, z, 0, n04); boughs(F, s.t24, X(0), G, z, 0, n24);
  boughs(F, s.g27, X(330), G, z, w27.value, n27g); boughs(F, s.t27, X(330), G, z, 0, w27.value);
  for (const [wx] of [[-330], [0]]) { F.fillStyle = '#071b2c'; F.fillRect(X(wx) - 9 * z, G - (STEM + 26) * z, 18 * z, (STEM + 30) * z); }
  const top = (n) => G - (STEM + n * PITCH) * z;
  /* this season, close */
  const aA = 1 - p(t, T.before - .3, .35);
  if (aA > 0) { say(c, F, p27.show(), 70, 470, 250, { align: 'left', opacity: aA }); label(c, F, 'wins, if they keep it up', 76, 540, 42, { align: 'left', opacity: aA });
    label(c, F, k.say('{} won so far, the rest to come', w27), 76, 600, 32, { align: 'left', opacity: aA * out(p(t, k.start('history') + .5, .5)), color: GREEN });
    const q = out(p(t, T.record - .15, .45)); for (const [w, i] of [['FRANCHISE', 0], ['RECORD?', 1]]) say(c, F, w, 70, 760 + i * 92 + (1 - q) * 40, k.fill('FRANCHISE', 430), { align: 'left', opacity: q * aA, color: i ? '#f7b25c' : INK }); }
  /* 2003-04, close */
  const aB = out(p(t, T.before + .3, .5)) * (1 - p(t, T.y24 - .55, .3));
  if (aB > 0) { label(c, F, '2003-04', 530, 360, 50, { align: 'left', opacity: aB, color: GREY }); label(c, F, "Kevin Garnett's MVP season", 530, 420, 34, { align: 'left', fit: 420, opacity: aB * out(p(t, T.garnett - .1, .4)) });
    if (n04 >= 1) say(c, F, w04.at(n04), 524, 720, 300, { align: 'left', fit: 420, opacity: aB, color: '#d6e8ea' }); label(c, F, 'wins', 534, 790, 44, { align: 'left', opacity: aB * out(p(t, T.y04, .4)) }); }
  /* all three */
  const aC = out(p(t, T.y24 + .2, .5));
  if (aC > 0) {
    const line = top(w04.value) - 6, q = out(p(t, T.w56 + .15, .6)); F.save(); F.strokeStyle = 'rgba(214,232,234,.8)'; F.lineWidth = 4; F.setLineDash([14, 12]); F.beginPath(); F.moveTo(X(-330) - 120, line); F.lineTo(mix(X(-330) - 120, X(330) + 140, q), line); F.stroke(); F.restore();
    for (const [wx, st, n, col, yr] of [[-330, w04, null, '#d6e8ea', '2003-04'], [0, w24, n24, '#d6e8ea', '2023-24'], [330, p27, null, GREEN, '2026-27']]) {
      const h = n ?? st.value, y = top(wx === 330 ? p27.value : h) - 26; say(c, F, n === null ? st.show() : st.at(n), X(wx), y, 84, { opacity: aC, color: col }); label(c, F, yr, X(wx), G + 64, 36, { opacity: aC, color: wx === 330 ? GREEN : GREY }); }
    say(c, F, k.say('{} TO BEAT', w04), 540, 300, k.fill('58 TO BEAT', 640), { opacity: out(p(t, T.w56 + .25, .5)) });
  }
  air(c, d * 2, 0, .8); foot(c);
  return { cx: d, hy: G - 40, moonGlow: .8, ...m, wild: .25 };
}

/* ---------------- 5: back to back on the moon ---------------- */
function moonback(c) {
  const { k, t, s, B, F } = c, T = k.cue, st = k.start('finals');
  const push = io(p(t, T.again - .15, 1.4)), spin = io(p(t, T.again - .1, 1.6)) * Math.PI * 2, z = 1 + .1 * push + .015 * (t - st);
  const Z = (g) => g.setTransform(z, 0, 0, z, 540 - 540 * z, 980 - 980 * z); Z(B); Z(F);
  const m = moonAt(c, B, 540, 720, 380, spin);
  F.drawImage(s.back, -1500, 600); F.drawImage(s.crest, 0, 1010);
  const slide = 250 * (1 - io(p(t, T.back - .55, .75))), arrive = out(p(t, st - .1, .9)), [R, L] = s.duo, yy = (x) => 1010 + 70 + ((x - 540) / 540) ** 2 * 120;
  const xr = 540 + R.width / 2 - 34 + slide + 300 * (1 - arrive), xl = 540 - L.width / 2 + 34 - slide - 300 * (1 - arrive);
  stand(F, L, xl, yy(xl) + 6, { lean: .3 }); stand(F, R, xr, yy(xr) + 6, { lean: -.3 });
  F.setTransform(1, 0, 0, 1, 0, 0); B.setTransform(1, 0, 0, 1, 0, 0);
  const q = out(p(t, T.too - .15, .45)); say(c, F, 'WEST FINALS', 540, 290 + (1 - q) * 40, k.fill('WEST FINALS', 840), { opacity: q });
  const w04 = k.stat('wolves_2004_wins'), w24 = k.stat('wolves_2024_wins'), b = out(p(t, T.back - .1, .45));
  say(c, F, '2004', 290, 1300, 96, { opacity: b, fit: 330 }); say(c, F, '2024', 770, 1300, 96, { opacity: b, fit: 330 });
  label(c, F, k.say('{} wins', w04), 290, 1356, 38, { opacity: b, color: GREY }); label(c, F, k.say('{} wins', w24), 770, 1356, 38, { opacity: b, color: GREY });
  air(c, 0, 0, .9); foot(c);
  return { hy: 1150, moonGlow: 1.1, mp: [540 + (z - 1) * 0, 720 - (z - 1) * 260], mr: 380 * z, wild: .3 + .5 * Math.exp(-Math.abs(t - T.jordan) * 2), flash: t > T.back ? Math.exp(-(t - T.back) * 6) * .4 : 0 };
}

/* ---------------- 6: a hoop on the pine, and the pack under it ---------------- */
function hoop(c) {
  const { k, t, s, B, F } = c, T = k.cue, st = k.start('defense'), drift = 10 * Math.sin(t * .5) - 18 * p(t, st, 3.3);
  const m = moonAt(c, B, 860, 360, 150);
  layers(c, [[s.far, -900 + drift * .3, 700], [s.back, -1300 + drift * .5, 760]]);
  F.drawImage(s.trunk, 430 + drift, -120);
  F.drawImage(s.floor6, -160 + drift * 1.2, 1150);
  F.save(); F.translate(drift, 0); F.drawImage(s.board, 210, 210);
  F.fillStyle = '#0a1a26'; F.fillRect(500, 640, 80, 22);
  const sw = Math.sin(t * 2.2) * 3; F.strokeStyle = 'rgba(232,240,240,.78)'; F.lineWidth = 2.4;
  for (let i = 0; i <= 12; i++) { const a = i / 12, x0 = 540 + (a - .5) * 230, x1 = 540 + (a - .5) * 130 + sw; F.beginPath(); F.moveTo(x0, 690); F.lineTo(x1 + 18, 860); F.moveTo(x0, 690); F.lineTo(x1 - 18, 860); F.stroke(); }
  F.strokeStyle = '#e0682c'; F.lineWidth = 11; F.beginPath(); F.ellipse(540, 690, 118, 20, 0, 0, 7); F.stroke(); F.strokeStyle = 'rgba(255,214,160,.8)'; F.lineWidth = 3; F.beginPath(); F.ellipse(540, 686, 118, 20, 0, Math.PI * 1.05, Math.PI * 1.95); F.stroke();
  F.restore();
  /* the guard: they pace under it */
  [150, 345, 540, 735, 930].forEach((x0, i) => { const ph = t * .55 + i * 1.7, x = x0 + Math.sin(ph) * 34 + drift * 1.2, dir = Math.cos(ph) >= 0 ? 0 : 1, y = 1222 + (i % 2) * 22; stand(F, s.guard[dir], x, y + Math.abs(Math.sin(ph * 6)) * 1.5, { shade: .5 }); });
  const n = out(p(t, T.luck - .2, .35)) * (1 - p(t, T.number - .25, .2)), one = k.pop(t, T.number - .1, .55), d = k.stat('wolves_2027_drtg_rank'), dr = k.stat('wolves_2027_drtg');
  if (n > 0) { say(c, F, 'NOT', 540 + drift, 390, 120, { color: NAVY, opacity: n }); say(c, F, 'LUCK', 540 + drift, 530, 120, { color: NAVY, opacity: n }); }
  if (one > 0) { F.save(); F.translate(540 + drift, 470); F.scale(one, one); say(c, F, d.show(), 0, 0, 270, { color: NAVY }); F.restore(); say(c, F, 'DEFENSE', 540 + drift, 590, k.fill('DEFENSE', 440), { color: NAVY, opacity: out(p(t, T.number + .2, .4)) }); }
  label(c, F, k.say('Defensive rating {}, top {} in the NBA', dr, k.stat('wolves_2027_drtg_rank_plain')), 540, 1360, 40, { opacity: out(p(t, T.nba - .3, .4)) });
  air(c, drift, 0, .8); foot(c);
  return { hy: 1220, moonGlow: .9, ...m, wild: .2 };
}

/* ---------------- 7: the canyon. The gaps are as wide as the margins ---------------- */
function canyon(c) {
  const { k, t, s, B, F } = c, T = k.cue, st = k.start('margin'), PX = s.PX, E = s.EDGE;
  const d27 = k.stat('wolves_2027_point_diff'), d04 = k.stat('wolves_2004_point_diff'), g88 = d27.value * PX, g54 = d04.value * PX;
  const tilt = io(p(t, T.t04 - .5, 1.1)), z = mix(1.1, 1, tilt) + .01 * (t - st), oy = mix(80, 0, tilt);
  const Z = (g) => g.setTransform(z, 0, 0, z, 540 - 540 * z, 700 - 700 * z + oy); Z(B); Z(F);
  const m = moonAt(c, B, 880, 300, 105);
  F.drawImage(s.far, -1200, 380); F.drawImage(s.abyss, -400, 900); F.drawImage(s.abyss, -900, 1150);
  const U = 620, L = 1130, C = s.cliffs; F.drawImage(C.ul, -40, U - 20); F.drawImage(C.ur, E + g88, U - 20);
  const leap = (y0, gap, sprite, at, col, dur) => { const q = p(t, at - .3, dur), x = mix(E - 60, E + gap + 70, q), y = y0 - Math.sin(Math.PI * q) * 150; const trail = io(q);
    F.save(); F.strokeStyle = col; F.lineWidth = 5; F.setLineDash([3, 14]); F.lineCap = 'round'; F.beginPath(); for (let i = 0; i <= 40 * trail; i++) { const u = i / 40, xx = mix(E - 60, E + gap + 70, u), yy = y0 - Math.sin(Math.PI * u) * 150 - sprite.height * .45; F[i ? 'lineTo' : 'moveTo'](xx, yy); } F.stroke(); F.restore();
    F.save(); F.strokeStyle = col; F.globalAlpha = .9; F.lineWidth = 3; F.beginPath(); F.moveTo(E, y0 + 34); F.lineTo(E + gap * trail, y0 + 34); F.stroke(); for (let i = 0; i <= gap / PX * trail; i++) { F.beginPath(); F.moveTo(E + i * PX, y0 + 24); F.lineTo(E + i * PX, y0 + 44); F.stroke(); } F.restore();
    stand(F, sprite, x, y, { shade: q > 0 && q < 1 ? 0 : .55, turn: q > 0 && q < 1 ? -Math.cos(Math.PI * q) * .3 : 0 }); };
  leap(U, g88, s.leap[0], T.m88, GREEN, .95);
  F.drawImage(C.ll, -40, L - 20); F.drawImage(C.lr, E + g54, L - 20);
  leap(L, g54, s.leap[1], T.m54, '#cfe3e6', .85);
  F.setTransform(1, 0, 0, 1, 0, 0); B.setTransform(1, 0, 0, 1, 0, 0);
  const a = out(p(t, T.m88 - .2, .5)); if (a > 0) { say(c, F, d27.show(a), E + g88 / 2, 330 + oy * .5, 190, { color: INK }); label(c, F, 'points a game, 2026-27', E + g88 / 2, 392 + oy * .5, 38, { opacity: a, color: GREEN }); }
  const b = out(p(t, T.m54 - .2, .5)); if (b > 0) { say(c, F, d04.show(b), E + g54 / 2, 880, 160); label(c, F, '2003-04', E + g54 / 2, 935, 38, { opacity: b, color: GREY }); }
  const h = out(p(t, st + .1, .5)) * (1 - p(t, T.m88 - .35, .2)); label(c, F, 'Winning by', 540, 330, 56, { opacity: h });
  air(c, 0, 0, .7); foot(c);
  return { hy: 1400, moonGlow: .8, ...m, wild: .15 };
}

/* ---------------- 8: the cave. One icicle per point ---------------- */
function cave(c) {
  const { k, t, s, B, F, A } = c, T = k.cue, st = k.start('then'), pull = io(p(t, st - .4, 1.6)), z = mix(1.35, 1, pull) + .008 * (t - st);
  const Z = (g) => g.setTransform(z, 0, 0, z, 540 - 540 * z, 800 - 800 * z); Z(B); Z(F); Z(A);
  const m = moonAt(c, B, 600, 780, 120);
  F.drawImage(s.far, -1300, 470); F.drawImage(s.back, -1700, 560);
  F.drawImage(s.floor6, -160, 1110);
  stand(F, s.cavewolf, 790, 1225, { shade: .5 });
  const d24 = k.stat('wolves_2024_point_diff'), n = d24.value, grow = p(t, T.winning - .1, T.m65 - T.winning + .2);
  for (let i = 0; i < Math.ceil(n); i++) { const part = Math.min(1, n - i), q = soft(cl(grow * Math.ceil(n) - i)); if (q <= 0) continue; const x = 210 + i * 108, y0 = s.archY(x) - 6, len = 300 * part * q, w = 34;
    const g = A.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, '#7fc7d2'); g.addColorStop(.35, '#effcff'); g.addColorStop(1, '#3d8aa0'); A.fillStyle = g; A.beginPath(); A.moveTo(x - w / 2, y0); for (let j = 0; j <= 6; j++) A.lineTo(x - w / 2 + j * w / 6, y0 + (j % 2) * 8); A.lineTo(x + 2, y0 + len); A.closePath(); A.fill();
    A.fillStyle = 'rgba(255,255,255,.85)'; A.fillRect(x - 6, y0 + 10, 3, len * .6); if (part < 1) { A.fillStyle = '#9be0ea'; A.beginPath(); A.ellipse(x + 2, y0 + len + 4, 3, 5, 0, 0, 7); A.fill(); } }
  A.drawImage(s.cave, 0, 0);
  F.setTransform(1, 0, 0, 1, 0, 0); B.setTransform(1, 0, 0, 1, 0, 0); A.setTransform(1, 0, 0, 1, 0, 0);
  const r24 = k.stat('wolves_2024_drtg_rank'), q = out(p(t, T.best - .25, .45));
  label(c, A, '2023-24', 540, 190, 40, { color: GREY, opacity: out(p(t, T.t24 - .1, .4)) });
  say(c, A, k.say('{} DEFENSE', r24), 540, 270 + (1 - q) * 30, k.fill('#1 DEFENSE', 700), { opacity: q });
  const b = out(p(t, T.m65 - .3, .5)); if (b > 0) { say(c, A, d24.show(b), 330, 1120, 180); label(c, A, 'points a game', 330, 1180, 40, { opacity: b, color: GREY }); }
  air(c, 0, 0, .5);
  return { hy: 1180, moonGlow: .9, mp: [600, 780], mr: 120, wild: .35 };
}

/* ---------------- 9: the snow from above. One paw print per point ---------------- */
function tracks(c) {
  const { k, t, s, F, A } = c, T = k.cue, st = k.start('never'), drift = 60 * p(t, st - .5, 4.5), tilt = io(p(t, st - .4, 1));
  F.drawImage(s.top, 0, -260 + drift * .4 + (1 - tilt) * 120);
  const STEP = 96, Y0 = 1290, list = [[250, k.stat('wolves_2004_point_diff'), '2003-04', '#0c2c45', st + .05], [510, k.stat('wolves_2024_point_diff'), '2023-24', '#0c2c45', st + .35], [770, k.stat('wolves_2027_point_diff'), '2026-27', GREEN, st + .6]];
  const hi = out(p(t, T.big - .3, .5));
  for (const [x, v, yr, col, at] of list) { const live = col === GREEN, n = v.value * io(p(t, at, 1.6 + v.value * .08));
    for (let j = 0; j < Math.ceil(n); j++) { const part = Math.min(1, n - j), y = Y0 - (j + .5) * STEP, xx = x + (j % 2 ? 17 : -17);
      F.save(); F.beginPath(); F.rect(xx - 40, y + 30 - 64 * part, 80, 64 * part + 6); F.clip();
      if (live) { F.save(); F.globalCompositeOperation = 'lighter'; F.fillStyle = `rgba(155,224,74,${.25 + .35 * hi})`; F.filter = 'blur(8px)'; paw(F, xx, y, 46); F.restore(); F.fillStyle = '#d4ff9c'; } else { F.fillStyle = 'rgba(214,236,240,.45)'; paw(F, xx + 2, y + 3, 40); F.fillStyle = col; }
      paw(F, xx, y, 40); F.restore(); }
    const top = Y0 - v.value * STEP, a = out(p(t, at + .3, .5)); say(c, F, v.show(p(t, at, 1.6 + v.value * .08)), x, top - 26, 74, { color: live ? GREEN : INK, opacity: a }); label(c, F, yr, x, Y0 + 56, 34, { color: live ? GREEN : GREY, opacity: a }); }
  say(c, F, 'BIGGER THAN BOTH', 540, 260, k.fill('BIGGER THAN BOTH', 820), { opacity: hi });
  for (let i = 0; i < 5; i++) { const r = rng(200 + i), x = ((r() * 1600 + t * 30) % 1700) - 300, y = r() * 1800; A.save(); A.filter = 'blur(60px)'; A.fillStyle = 'rgba(3,14,30,.22)'; A.beginPath(); A.ellipse(x, y, 320, 180, -.4, 0, 7); A.fill(); A.restore(); }
  air(c, 0, 0, .6); foot(c, .6);
  return { hy: 9000, moonGlow: 0 };
}

/* ---------------- 10: one wolf under 27 moons, one for each game ---------------- */
function moons(c) {
  const { k, t, s, B, F } = c, T = k.cue, st = k.start('edwards');
  const g = k.stat('edwards_2027_games'), all = k.stat('wolves_2027_games'), last = k.stat('edwards_last_game'), G = all.value;
  const lift = io(p(t, st - .4, 1.4)), z = 1 + .03 * (t - st) / 8, Z = (q) => q.setTransform(z, 0, 0, z, 540 - 540 * z, 1100 - 1100 * z); Z(B); Z(F);
  const spot = 1 - .45 * p(t, T.knee - .2, 1);
  const pos = (i) => { const a = Math.PI + .25 - i * (Math.PI + .5) / (G - 1); return [510 + 420 * Math.cos(a), 1010 - 650 * Math.sin(a)]; };
  for (let i = 0; i < G; i++) { const [x, y] = pos(i), r = 23, on = i < g.value; const seen = out(p(t, (on ? T.four - .3 + i * .14 : T.hasnt - .2 + (i - g.value) * .045), .4)) * (1 - .4 * (1 - lift));
    if (seen <= 0) continue; if (on) { B.save(); B.globalAlpha = seen; moonAt(c, B, x, y, r * (1 + .25 * Math.exp(-(t - T.four - i * .14) * 4) * (t > T.four ? 1 : 0)), i); B.restore(); }
    else { B.save(); B.globalAlpha = seen; B.fillStyle = '#0a2238'; B.beginPath(); B.arc(x, y, r, 0, 7); B.fill(); B.strokeStyle = 'rgba(143,192,191,.55)'; B.lineWidth = 2; B.stroke(); B.strokeStyle = 'rgba(143,192,191,.22)'; B.beginPath(); B.moveTo(x - r, y); B.quadraticCurveTo(x, y + 4, x + r, y); B.moveTo(x, y - r); B.quadraticCurveTo(x + 4, y, x, y + r); B.stroke(); B.restore(); } }
  F.drawImage(s.back, -2000, 860); F.drawImage(s.knoll, 0, 1150);
  stand(F, s.alone, 560, 1252, { shade: .6 * spot });
  if (spot < 1) { F.save(); F.globalCompositeOperation = 'source-atop'; F.fillStyle = `rgba(4,16,30,${(1 - spot) * .9})`; F.fillRect(380, 960, 340, 320); F.restore(); }
  F.setTransform(1, 0, 0, 1, 0, 0); B.setTransform(1, 0, 0, 1, 0, 0);
  const n = out(p(t, T.edwards - .3, .5)); say(c, F, 'ANTHONY', 510, 540, k.fill('EDWARDS', 520), { opacity: n }); say(c, F, 'EDWARDS', 510, 540 + k.fill('EDWARDS', 520) * .82, k.fill('EDWARDS', 520), { opacity: n });
  const f = out(p(t, T.four - .2, .4)); if (f > 0) { say(c, F, g.show(), 520, 930, 240, { color: '#f7b25c', opacity: f }); label(c, F, k.say('of {} games', all), 520, 990, 42, { opacity: f }); }
  const o = out(p(t, T.oct - .2, .45)); const [lx, ly] = pos(g.value - 1); if (o > 0) { label(c, F, 'Last game', lx + 40, ly + 70, 30, { align: 'left', opacity: o, color: GREY }); say(c, F, last.show(), lx + 40, ly + 124, 52, { align: 'left', opacity: o }); }
  air(c, 0, 0, .8); foot(c);
  return { hy: 1260, moonGlow: 0, wild: .12 };
}

/* ---------------- 11: the pack without him: a wolf for every game since ---------------- */
function ridges(c) {
  const { k, t, s, B, F } = c, T = k.cue, st = k.start('since');
  const w = k.stat('wolves_since_edwards_wins'), l = k.stat('wolves_since_edwards_losses'), last = k.stat('edwards_last_game');
  const m = moonAt(c, B, 860, 700, 250);
  F.drawImage(s.far, -1000 - t * 4, 300);
  const rows = [[0, 9, 0, 108], [1, w.value - 9, 9, 108], [2, l.value, 0, 140]];
  s.ridges.forEach((r, j) => { const dx = -100 - (t - st) * (8 + j * 6); F.drawImage(r.c, dx, r.y0 - 30); const [, count, first, gap] = rows[j];
    for (let i = 0; i < count; i++) { const sp = s.runners[j][(i + j) % 3], q = out(p(t, st - .2 + (first + i) * .05 + j * .1, 1)), x = 110 + i * gap + (j === 1 ? 50 : 0) - 700 * (1 - q) + Math.sin(t * 3 + i) * 3, y = r.y0 + 2 + hill(x - dx, [121, 122, 123][j], 22) + Math.abs(Math.sin(t * 6 + i * 1.3)) * -3;
      stand(F, sp, x, y, { shade: .4 }); } });
  const a = out(p(t, T.then - .3, .4)); say(c, F, k.say('SINCE {}', last), 540, 260, k.fill('SINCE OCT 26', 700), { opacity: a });
  const b = out(p(t, T.w17 - .25, .4)); say(c, F, k.say('{} WINS', w), 70, 530, 92, { align: 'left', opacity: b, edge: '#0b2640', edgeWidth: 5 });
  const d = out(p(t, T.l6 - .25, .4)); say(c, F, k.say('{} LOSSES', l), 70, 1095, 80, { align: 'left', opacity: d, color: GREY });
  air(c, 0, 0, .7); foot(c);
  return { hy: 1000, moonGlow: .9, ...m, wild: .2 };
}

/* ---------------- 12: the deep forest ---------------- */
function woods(c) {
  const { k, t, s, B, F } = c, T = k.cue, st = k.start('deep'), cam = 2.3 * io(p(t, st - .3, T.ayo - st - .1)), VX = 540, VY = 880;
  const m = moonAt(c, B, VX, 800, 120);
  { const q = F.createLinearGradient(0, 1150, 0, H); q.addColorStop(0, '#5a8e9c'); q.addColorStop(1, '#0b2640'); F.fillStyle = q; F.fillRect(0, 1150, W, H - 1150); }
  for (let j = 5; j >= 0; j--) { const d = 1 + j * .85 - cam; if (d < .3) continue; const sc = 1 / d, a = cl((d - .3) / .35), img = s.trunks[j];
    F.save(); F.globalAlpha = a; if (d < .9) F.filter = `blur(${(.9 - d) * 14}px)`; F.drawImage(img, VX - 800 * sc, VY - 880 * sc, 1600 * sc, H * sc); F.restore();
    if (j === 4 || j === 3) { const word = j === 4 ? 'HELLA' : 'DEEP', sz = Math.min(250, 300 * sc), show = out(p(t, (j === 4 ? T.hella : T.deep) - .3, .4)) * cl((d - 1.05) / .4) * (1 - p(t, T.ayo - .55, .3)); if (show > 0) say(c, F, word, VX, VY + (j === 4 ? -330 : 130) * sc, sz, { opacity: show, color: j === 3 ? GREEN : INK }); } }
  const ayo = k.stat('dosunmu_2027_ppg'), melo = k.stat('ball_2027_ppg');
  const a = out(p(t, T.ayo - .3, .6)), b = out(p(t, T.lamelo - .3, .6));
  if (a > 0) { stand(F, s.ayo, 300 + 60 * (1 - a), 1150, { a }); label(c, F, 'AYO DOSUNMU', 300, 720, 34, { opacity: a }); say(c, F, ayo.show(a), 300, 860, 130, { opacity: a, color: GREEN }); label(c, F, 'points a game', 300, 910, 32, { opacity: a, color: GREY }); }
  if (b > 0) { stand(F, s.melo, 770 - 60 * (1 - b), 1270, { a: b }); label(c, F, 'LAMELO BALL', 770, 840, 34, { opacity: b }); say(c, F, melo.show(b), 770, 980, 130, { opacity: b, color: GREEN }); label(c, F, 'points a game', 770, 1030, 32, { opacity: b, color: GREY }); }
  air(c, 0, 0, .7); foot(c);
  return { hy: 1150, moonGlow: .9, ...m, wild: .1 };
}

/* ---------------- 13: six wolves, and a beam as high as each one's points ---------------- */
function beams(c) {
  const { k, t, s, F, A } = c, T = k.cue, st = k.start('scorers'), PX = 20, BASE = 1180;
  const list = [['Dosunmu', 'dosunmu_2027_ppg_exact'], ['Ball', 'ball_2027_ppg_exact'], ['McDaniels', 'mcdaniels_2027_ppg'], ['Kuminga', 'kuminga_2027_ppg'], ['Shannon', 'shannon_2027_ppg'], ['Hyland', 'hyland_2027_ppg']].map(([n, id]) => [n, k.stat(id)]);
  const high = k.stat('mcdaniels_career_high'), dfs = k.stat('double_figure_scorers');
  const gob = io(p(t, T.gobert - .3, 1)), fade = 1 - .75 * gob, row = rays(c);
  F.drawImage(s.far, -1600, 880); F.drawImage(s.stage, 0, 1180);
  list.forEach(([name, v], i) => { const x = 135 + 150 * i, q = out(p(t, st - .1 + i * .12, .7)), mc = name === 'McDaniels', lit = mc ? out(p(t, T.jaden - .2, .4)) : 0, jump = mc ? io(p(t, T.high - .45, .7)) : 0;
    const h = mix(v.value, high.value, jump) * PX * q;
    for (let xx = Math.max(0, x - 46); xx < Math.min(W, x + 46); xx++) { const e = Math.abs(xx - x) / 34, f = e < 1 ? 1 - .3 * e * e : .7 * Math.exp(-(e - 1) * 5), o = xx * 4; row[o] = Math.max(row[o], f * fade * (mc ? 1 : 1 - .35 * lit)); row[o + 2] = h / 1000; row[o + 3] = Math.max(row[o + 3], f * lit * fade); }
    stand(F, s.six[i], x, 1268 + Math.sin(i * 2.1) * 4, { shade: .5, a: 1 - .5 * gob });
    const a = q * (1 - gob); if (a > 0.01) { label(c, F, name, x, 1336, 28, { opacity: a, color: mc && lit > .5 ? GREEN : INK }); say(c, F, jump > .5 ? high.show() : v.show(), x, BASE - h - 22, mc && jump > .5 ? 96 : 40, { opacity: a, color: mc && lit > .5 ? GREEN : INK }); }
    if (mc && jump > 0) label(c, F, 'career high', x + 6, BASE - h - 124, 30, { opacity: jump * (1 - gob), color: GREEN }); });
  say(c, F, k.say('{} DOUBLE-FIGURE SCORERS', dfs), 540, 250, k.fill('6 DOUBLE-FIGURE SCORERS', 840), { opacity: out(p(t, st, .5)) * (1 - gob) });
  if (gob > 0) { const y = 1800 + 900 * (1 - gob) * .6; A.drawImage(s.big, 540 - s.big.width / 2, y - s.big.foot); eyes(A, 540, y, s.big.k, out(p(t, T.paint - .3, .4)));
    say(c, A, 'RUDY GOBERT', 540, 300, k.fill('RUDY GOBERT', 760), { opacity: gob }); label(c, A, 'Still an elite paint deterrent', 540, 372, 44, { opacity: out(p(t, T.paint - .3, .5)) }); }
  air(c, 0, 0, .5); foot(c, .5);
  return { hy: 1220, moonGlow: 0, crisp: 1, rb: BASE, wild: .1 };
}

/* ---------------- 14a: the season as a trail up the mountain, a lantern for every game ---------------- */
function mountain(c) {
  const { k, t, s, B, F } = c, T = k.cue, st = k.start('sample'), g = k.stat('wolves_2027_games'), all = k.stat('nba_season_games');
  const rise = io(p(t, st - .4, 2)), z = mix(1.12, 1, rise), Z = (q) => q.setTransform(z, 0, 0, z, 540 - 540 * z, 1300 - 1300 * z); Z(B); Z(F);
  const m = moonAt(c, B, 800, 520, 170);
  F.drawImage(s.mountain, 0, 0); F.drawImage(s.back, -2400, 1160); F.drawImage(s.midd, -2600, 1240);
  F.save(); F.strokeStyle = 'rgba(232,244,240,.55)'; F.lineWidth = 3; F.setLineDash([6, 9]); F.beginPath(); s.trail.forEach(([x, y], i) => F[i ? 'lineTo' : 'moveTo'](x, y)); F.stroke(); F.restore();
  const lit = g.value * io(p(t, T.games - .5, .9));
  s.lanterns.forEach(([x, y], i) => { const on = i < lit, r = 7 - 2.2 * (1300 - y) / 700; if (on) { F.save(); F.globalCompositeOperation = 'lighter'; const q = F.createRadialGradient(x, y, 0, x, y, r * 4); q.addColorStop(0, 'rgba(255,200,110,.8)'); q.addColorStop(1, 'rgba(255,170,80,0)'); F.fillStyle = q; F.fillRect(x - r * 4, y - r * 4, r * 8, r * 8); F.restore(); F.fillStyle = '#ffe2a8'; } else F.fillStyle = 'rgba(7,26,48,.85)';
    F.beginPath(); F.arc(x, y, r, 0, 7); F.fill(); if (!on) { F.strokeStyle = 'rgba(207,227,230,.6)'; F.lineWidth = 1.5; F.stroke(); } });
  const at = s.lanterns[Math.max(0, Math.round(lit) - 1)]; s.hikers.forEach((h, i) => stand(F, h, at[0] - 26 + i * 24, at[1] + 4 + i * 3, { shade: 0 }));
  F.setTransform(1, 0, 0, 1, 0, 0); B.setTransform(1, 0, 0, 1, 0, 0);
  label(c, F, "It's only December", 540, 200, 44, { opacity: out(p(t, T.december - .3, .4)), color: GREY });
  const a = out(p(t, T.games - .3, .45)); say(c, F, k.say('{} OF {} GAMES', g, all), 540, 300, k.fill('27 OF 82 GAMES', 800), { opacity: a });
  label(c, F, 'a small sample', 540, 366, 42, { opacity: out(p(t, T.small - .25, .4)), color: '#f7b25c' });
  air(c, 0, 0, .8); foot(c);
  return { hy: 1300, moonGlow: .8, ...m, wild: .15 };
}

/* ---------------- 14b: he comes back. The pack, facing you ---------------- */
function pack(c) {
  const { k, t, s, B, F } = c, T = k.cue, st = T.but;
  const push = .02 * (t - st), sc = io(p(t, T.scary - .2, .5)), z = 1 + push + .06 * sc, Z = (q) => q.setTransform(z, 0, 0, z, 540 - 540 * z, 1100 - 1100 * z); Z(B); Z(F);
  const m = moonAt(c, B, 540, 700, 420);
  F.drawImage(s.back, -1200, 640);
  const [s1, s2, s3] = s.front, y = (x) => 1080 + 60 + ((x - 540) / 600) ** 2 * 90, open = out(p(t, T.scary - .25, .3)), sink = (img) => img.foot * .26, seen = [];
  for (const [img, x] of [[s1, 140], [s1, 940], [s2, 330], [s2, 750]]) { const yy = y(x) + sink(img); F.drawImage(img, x - img.width / 2, yy - img.foot); seen.push([x, yy, img.k]); }
  const L = s3, lx = 540 - L.width / 2, ly = y(540) + sink(L) - L.foot, come = io(p(t, T.ae - .1, T.comes + .6 - T.ae));
  if (come >= 1) { F.drawImage(L, lx, ly); seen.push([540, ly + L.foot, L.k]); } else for (const [x, yy, a, b, cc] of s.fbits) { const st0 = .5 * (x / L.width) + (1 - yy / L.height) * .2 + a * .3, q = cl((come - st0 * .6) / .4); if (q <= 0) continue; const e = (1 - q) ** 2; F.fillStyle = q > .94 ? '#0a2036' : `rgba(${mix(235, 10, q) | 0},${mix(240, 32, q) | 0},${mix(235, 54, q) | 0},${q})`; F.fillRect(lx + x + e * (300 + 400 * b), yy + ly - e * (120 + 260 * cc), 5.5, 5.5); }
  F.drawImage(s.crest2, 0, 1080); for (const [x, yy, kk] of seen) eyes(F, x, yy, kk, open);
  F.setTransform(1, 0, 0, 1, 0, 0); B.setTransform(1, 0, 0, 1, 0, 0);
  const a = out(p(t, T.ae - .2, .45)); say(c, F, '+ EDWARDS', 540, 290, k.fill('+ EDWARDS', 640), { opacity: a * (1 - .6 * sc) });
  say(c, F, 'SCARY.', 540, 1380, k.fill('SCARY.', 760), { opacity: sc, color: '#f7b25c' });
  air(c, 0, 0, 1.2); foot(c, .5);
  return { hy: 1160, moonGlow: 1.1 + .5 * sc, mp: [540, 700 - (z - 1) * 400], mr: 420 * z, wild: .4 + 1.1 * sc, flash: t > T.scary ? Math.exp(-(t - T.scary) * 5) * .6 : 0 };
}

/* ---------------- 15: first light over the lake ---------------- */
function dawn(c) {
  const { k, t, s, B, F } = c, T = k.cue, st = k.start('ask'), hy = 1020, d = soft(p(t, T.or_ - .4, 2.6)), drift = 20 * (t - st);
  const m = moonAt(c, B, 210 - drift * .2, 860 + 80 * d, 70);
  F.drawImage(s.far, -1600 + drift * .3, hy - 395); F.drawImage(s.back, -2200 + drift * .4, hy - 448);
  F.globalCompositeOperation = 'destination-out'; F.fillStyle = '#000'; F.fillRect(0, hy, W, H); F.globalCompositeOperation = 'source-over';
  F.drawImage(s.dawnShore, -100 + drift * .2, 1250);
  const xs = [150, 320, 540, 740, 920]; s.dawnPack.forEach((w, i) => stand(F, w, xs[i] + Math.sin(t * .7 + i) * 4, 1322 + hill(xs[i] + 100, 17, 18) * 0 + (i % 2) * 10, { shade: .4 }));
  const row = rays(c), wins = k.stat('wolves_2027_wins').value, games = k.stat('wolves_2027_games').value, pw = 848 / games;
  for (let i = 0; i < games; i++) { const cx = 116 + (i + .5) * pw, win = i < wins; for (let x = Math.floor(cx - pw * .8); x < cx + pw * .8; x++) { if (x < 0 || x >= W) continue; const e = Math.abs(x + .5 - cx) / (pw * .32), f = e < 1 ? 1 - .25 * e * e : .75 * Math.exp(-(e - 1) * 4.2), o = x * 4; row[o + (win ? 0 : 1)] = Math.max(row[o + (win ? 0 : 1)], f * .5 * (1 - .75 * d)); row[o + 2] = Math.max(row[o + 2], .9 * Math.min(1, f + .5)); } }
  const a = out(p(t, T.askbest - .3, .45)); say(c, B, 'BEST EVER?', 540, 330, k.fill('BEST EVER?', 820), { opacity: a });
  const b = out(p(t, T.or_ - .2, .45)); say(c, B, 'OR TOO EARLY?', 540, 470, k.fill('OR TOO EARLY?', 700), { opacity: b, color: '#f7b25c' });
  const e = out(p(t, T.tell - .2, .45)); label(c, B, 'Tell me in the comments', 540, 560, 50, { opacity: e });
  air(c, 0, 0, .5); foot(c, .5);
  return { hy, lake: 1, moonGlow: .7 * (1 - d * .5), ...m, dawn: d, wild: .2 * (1 - d) };
}

/* The places, in order, with the move that brings the camera there. */
export const PLACES = (k) => [
  { draw: night, from: 0 },
  { draw: clearing, from: k.start('history'), move: 'r' },
  { draw: moonback, from: k.start('finals'), move: 'zoom' },
  { draw: hoop, from: k.start('defense'), move: 'l' },
  { draw: canyon, from: k.start('margin'), move: 'd' },
  { draw: cave, from: k.start('then'), move: 'zoom' },
  { draw: tracks, from: k.start('never'), move: 'd' },
  { draw: moons, from: k.start('edwards'), move: 'u' },
  { draw: ridges, from: k.start('since'), move: 'r' },
  { draw: woods, from: k.start('deep'), move: 'zoom' },
  { draw: beams, from: k.start('scorers'), move: 'u' },
  { draw: mountain, from: k.start('sample'), move: 'l' },
  { draw: pack, from: k.cue.but, move: 'zoom' },
  { draw: dawn, from: k.start('ask'), move: 'u' },
];
