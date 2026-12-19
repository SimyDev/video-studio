/* 2. The musical. A street in the rain, seen from straight above. A hundred people, one for every hundredth of his passes: the completed ones
   open a gold umbrella, the others stay shut. He dances in the light next to them. */
import { fill, glow, grad, line, oval, poly, put, round, sprite } from './oil.js';
import { ball, limb } from './hero.js';
const ALL = 100, HIM = [822, 1142];

/** An umbrella from above, lit from the top left. */
function brolly(k, g, R, tints, dark) {
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + .2, b = a + Math.PI / 4, m = (a + b) / 2, lit = .5 - .5 * Math.cos(m - Math.PI * .25), c = k.blend(tints[i % 2], dark, lit * .62); fill(g, `M0 0L${Math.cos(a) * R} ${Math.sin(a) * R}Q${Math.cos(m) * R * .80} ${Math.sin(m) * R * .80} ${Math.cos(b) * R} ${Math.sin(b) * R}Z`, c); }
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + .2; line(g, `M0 0L${Math.cos(a) * R} ${Math.sin(a) * R}`, R * .035, dark); } fill(g, oval(-R * .34, -R * .36, R * .2, R * .1, -.8), 'rgba(255,255,240,.55)'); fill(g, oval(0, 0, R * .08), '#fff6d8');
}
/** Somebody from above, with an umbrella that is still shut. */
function walker(g, coat) { fill(g, oval(4, 8, 30, 19), '#050b18'); fill(g, oval(0, 0, 29, 17), coat); fill(g, oval(0, -2, 19, 19), '#0a1424'); fill(g, oval(-2, -4, 12, 12), '#22385a'); line(g, 'M20 6L44 -26', 8, '#0a1424'); line(g, 'M20 6L40 -22', 3, '#4a6a94'); }
/** Him, from above: a cream raincoat that swings out, and the ball at arm's length. */
function dancer(k, g) {
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, b = a + Math.PI / 6, m = (a + b) / 2, R = 66; fill(g, `M0 0L${Math.cos(a) * R} ${Math.sin(a) * R}Q${Math.cos(m) * R * 1.22} ${Math.sin(m) * R * 1.22} ${Math.cos(b) * R} ${Math.sin(b) * R}Z`, i % 2 ? '#f6e4ba' : '#c99a5c'); }
  limb(g, -26, 0, -62, -34, 15, 12, '#ffeec4', '#b8884c'); limb(g, -62, -34, -98, -42, 12, 9, '#ffeec4', '#b8884c'); limb(g, 26, 0, 64, 22, 15, 12, '#ffeec4', '#b8884c'); limb(g, 64, 22, 96, 34, 12, 9, '#ffeec4', '#b8884c'); fill(g, oval(-104, -44, 9, 9), '#5b3320'); fill(g, oval(102, 36, 9, 9), '#5b3320');
  g.save(); g.translate(120, 44); g.rotate(.4); g.scale(.9, .9); ball(g, 26); g.restore(); fill(g, oval(0, 2, 48, 25), grad(g, -40, -20, 40, 24, '#fff2cc', '#d0a060'));
  fill(g, oval(0, -4, 31, 37), round(g, -10, -16, 48, '#ffb050', '#f0641c', '#a03010')); fill(g, 'M-6 -40C-7 -14 -7 10 -5 32L5 32C7 10 7 -14 6 -40Z', '#4a2412'); line(g, 'M-10 -39C-11 -14 -11 10 -9 31M10 -39C11 -14 11 10 9 31', 3.4, '#fff0d0'); line(g, 'M-24 -24C-14 -50 14 -50 24 -24', 5, '#f3ead6');
}

export function prepare(k) {
  const s = { pct: k.stat('shedeur_last2_cmp_pct'), starts: k.stat('shedeur_last2_starts') }, r = k.rng(81), mix = Array.from({ length: ALL }, (_, i) => i); for (let i = ALL - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [mix[i], mix[j]] = [mix[j], mix[i]]; }
  const open = new Set(mix.slice(0, s.pct.value)); s.people = mix.map((_, n) => { const i = n % 10, j = Math.floor(n / 10), x = 48 + i * 100 + (j % 2) * 46 + (r() - .5) * 12, y = 112 + j * 89 + (r() - .5) * 10; return { x, y, j, open: open.has(n), far: Math.hypot(x - HIM[0], (y - HIM[1]) * 1.1), turn: r() * 6.28, coat: ['#16263e', '#1c2c4a', '#122036'][n % 3] }; });
  const near = s.people.filter((p) => p.open).sort((a, b) => a.far - b.far); near.forEach((p, i) => { p.rank = i / (near.length - 1); });
  s.street = k.canvas(1240, 2080, (g) => { g.translate(80, 80); fill(g, poly(-80, -80, 1160, -80, 1160, 2000, -80, 2000), grad(g, 0, 0, 900, 1900, '#1d4a5e', '#12324c', '#0c2038', '#081528'));
    for (let y = -70, j = 0; y < 1700; y += 34, j++) for (let x = -80 + (j % 2) * 29; x < 1160; x += 58) { const d = Math.hypot(x - HIM[0], y - HIM[1]), warm = Math.exp(-((d / 330) ** 2)), q = r(); fill(g, oval(x, y, 26, 14), k.blend(k.blend(['#1a4258', '#23546a', '#163850'][Math.floor(q * 3)], '#0a1c34', y / 2200), '#c98a44', warm * .7)); if (q > .45) line(g, `M${x - 17} ${y - 6}Q${x - 4} ${y - 14} ${x + 12} ${y - 8}`, 4, warm > .3 ? '#ffd48a' : '#5f9aae'); }
    /* puddles, and the lamps in them */
    for (let i = 0; i < 26; i++) { const x = r() * 1160, y = 60 + r() * 1500, w = 50 + r() * 90; fill(g, oval(x, y, w, w * .42, r() - .5), 'rgba(96,170,190,.30)'); glow(g, x, y, w * 1.1, r() < .6 ? '255,180,80' : '120,190,230', .34, .5); }
    /* the kerb and the pavement below */
    fill(g, poly(-80, 1640, 1160, 1560, 1160, 2000, -80, 2000), grad(g, 0, 1600, 0, 2000, '#3a5a74', '#1a2c46', '#0c1830')); line(g, 'M-80 1640L1160 1560', 20, '#86a8b8'); line(g, 'M-80 1656L1160 1576', 9, '#071020'); for (let x = -80; x < 1160; x += 150) line(g, `M${x} ${1650 - x * .064}L${x - 26} 2000`, 5, '#0c1a30');
    /* the tram rails */
    for (const y of [1392, 1470]) { line(g, `M-80 ${y + 30}L1160 ${y - 50}`, 13, '#071020'); line(g, `M-80 ${y + 26}L1160 ${y - 54}`, 5, '#a8d0d8'); } }, 1);
  s.gold = sprite(k, 150, 150, (g) => brolly(k, g, 64, ['#ffd24a', '#fff0b4'], '#b8540f'), { size: 1.6, ox: 75, oy: 75 }); s.shut = ['#16263e', '#1c2c4a', '#122036'].map((coat) => sprite(k, 120, 100, (g) => walker(g, coat), { size: 1.6, ox: 60, oy: 50 }));
  s.black = sprite(k, 620, 620, (g) => brolly(k, g, 300, ['#24365a', '#14213c'], '#04070f'), { size: .7, ox: 310, oy: 310 }); s.him = sprite(k, 300, 240, (g) => dancer(k, g), { size: 2.2, ox: 140, oy: 120 });
  return s;
}

export function draw(c, s) {
  const { k, t, u, cue, cam } = c, ground = c.L('ground'), mid = c.L('mid'), near = c.L('near'), fine = c.L('fine');
  cam.cy = 900; cam.z = 1.09 - .07 * k.ease(t, c.start - .3, cue.pct + .4); const sway = .022 * Math.sin(u * 1.5);
  c.view(ground, 1, (g) => g.drawImage(s.street, -80, -80, 1240, 2080));
  const a = cue.completing - .62, b = cue.pct + .06, when = (p) => a + (b - a) * p.rank, at = (p) => [p.x + Math.sin(u * 3.1 + p.j * .9) * 9, p.y + Math.cos(u * 3.1 + p.j * .9) * 4];
  c.view(mid, 1, (g) => { g.save(); g.translate(540, 520); g.rotate(sway); g.translate(-540, -520);
    for (const p of s.people) { const [x, y] = at(p), q = p.open ? k.pop(t, when(p), .34) : 0; if (q <= 0) put(g, s.shut[p.j % 3], x, y, 1, false, p.turn); }
    for (const p of s.people) if (p.open) { const [x, y] = at(p), q = k.pop(t, when(p), .34); if (q > 0) { g.save(); g.globalAlpha = .5; fill(g, oval(x + 16, y + 26, 58 * q, 54 * q), '#040a16'); g.restore(); } }
    for (const p of s.people) if (p.open) { const [x, y] = at(p), q = k.pop(t, when(p), .34); if (q > 0) put(g, s.gold, x, y, .86 * q, false, p.turn + u * (p.j % 2 ? .7 : -.7)); }
    g.restore();
    /* him, in his own light */
    glow(g, HIM[0], HIM[1], 330, '255,206,120', .62); g.save(); g.globalAlpha = .5; fill(g, oval(HIM[0] + 30, HIM[1] + 42, 104, 84), '#0a0c18'); g.restore(); for (let i = 0; i < 2; i++) { const q = (u * .9 + i * .5) % 1; line(g, oval(HIM[0], HIM[1], 70 + 130 * q, 70 + 130 * q), 7 * (1 - q) + 1, `rgba(255,232,180,${.6 * (1 - q)})`); } });
  const spin = u * 1.7 + 2.4 * k.out(t, cue.pct - .1, .7); for (const g of [mid, fine]) c.view(g, 1, () => put(g, s.him, HIM[0] + Math.sin(u * 3.1) * 8, HIM[1], 1.42, false, spin));
  /* umbrellas that pass close to the lens, and the rain, which falls away from it */
  c.view(near, 2.4, (g) => { put(g, s.black, -40 + u * 10, 1800, 1, false, u * .12); put(g, s.black, 1110 - u * 8, 1690, .8, false, -u * .15); });
  const q = k.rng(5); for (let i = 0; i < 110; i++) { const w = q() * 6.28, l = (q() + u * (1.3 + q())) % 1, d = 1150 * (1 - l) + 40, x = 540 + Math.cos(w) * d, y = 960 + Math.sin(w) * d, e = 16 + 46 * (1 - l); line(near, `M${x} ${y}L${x - Math.cos(w) * e} ${y - Math.sin(w) * e}`, 1.5 + 3.5 * (1 - l), `rgba(206,236,244,${.5 * (1 - l) + .12})`); }
  c.title(c.say('{}%', s.pct), 336, 1252, { at: cue.pct - .05, size: 376, hit: cue.pct + .1 }); c.note(c.say('OF PASSES, LAST {} STARTS', s.starts), 64, 1338, { at: cue.passes - .1, size: 96, fit: 560, align: 'left' });
  return { layers: ['ground', 'mid', 'near'], fine: 'fine', lean: 2.3, epic: { to: [700, 700], deep: .07 }, finish: { glow: .24, from: .78 } };
}
