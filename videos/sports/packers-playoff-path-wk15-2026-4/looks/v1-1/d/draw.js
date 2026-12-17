/* The picture of the waiting list, ink by ink. world.js has the fans and the print. */
export function poster(k, t, { blue, yel, grn, fan, place, HOR, HMAN }) {
  const rank = k.stat('gb_nfc_rank'), wins = k.stat('gb_wins'), losses = k.stat('gb_losses'), n = rank.value, cut = n - 2;   // Seattle (NFC No. 7) holds the last spot, two ahead of Green Bay
  const INK = '#000000', drift = 4 * Math.sin(t * .4);
  const out = (g, f) => { g.save(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = INK; g.strokeStyle = INK; f(g); g.restore(); };

  // the sky at dusk, deep at the top, and the glow of the bowl at the horizon: yellow over blue prints green
  blue.fillStyle = k.ramp(blue, 0, 0, 0, HOR, [[0, k.alpha(INK, 1)], [.45, k.alpha(INK, .84)], [1, k.alpha(INK, .36)]]); blue.fillRect(0, 0, 1080, HOR);
  const BC = 470, BR = 560, rim = (x) => HOR - 70 - 150 * Math.sqrt(Math.max(0, 1 - ((x - BC) / BR) ** 2));
  yel.save(); yel.translate(BC, rim(BC)); yel.scale(1, .5); yel.fillStyle = k.ball(yel, 0, 0, 520, [[0, k.alpha(INK, .55)], [.45, k.alpha(INK, .2)], [.85, k.alpha(INK, 0)]], 0, 0); yel.fillRect(-800, -1200, 1600, 2400); yel.restore();
  // the bowl: the curved wall of the stadium on the horizon, its piers, and the rim of lights on top
  blue.fillStyle = INK; blue.beginPath(); blue.moveTo(BC - BR, HOR + 4); for (let x = BC - BR; x <= BC + BR; x += 10) blue.lineTo(x, rim(x)); blue.lineTo(BC + BR, HOR + 4); blue.closePath(); blue.fill();
  out(yel, (g) => { g.beginPath(); g.moveTo(BC - BR, HOR + 4); for (let x = BC - BR; x <= BC + BR; x += 10) g.lineTo(x, rim(x) + 4); g.lineTo(BC + BR, HOR + 4); g.closePath(); g.fill(); });
  out(blue, (g) => { g.fillStyle = k.alpha(INK, .55); for (let x = BC - BR + 30; x < BC + BR - 30; x += 30) { const top = rim(x) + 26; g.fillRect(x, top, 10, HOR - top - 18); } g.fillStyle = k.alpha(INK, .75); g.beginPath(); for (let x = BC - BR; x <= BC + BR; x += 10) g.lineTo(x, rim(x) + 10); for (let x = BC + BR; x >= BC - BR; x -= 10) g.lineTo(x, rim(x) + 15); g.fill(); });
  for (let x = BC - BR + 20; x < BC + BR - 10; x += 14) { yel.fillStyle = INK; yel.beginPath(); yel.arc(x, rim(x) - 5, 3.8, 0, 7); yel.fill(); }
  // the ground: snow, the paper itself, a blue haze toward the bowl and toward us
  blue.fillStyle = k.ramp(blue, 0, HOR, 0, HOR + 300, [[0, k.alpha(INK, .38)], [1, k.alpha(INK, 0)]]); blue.fillRect(0, HOR, 1080, 300);
  blue.fillStyle = k.ramp(blue, 0, 1460, 0, 1920, [[0, k.alpha(INK, 0)], [1, k.alpha(INK, .3)]]); blue.fillRect(0, 1460, 1080, 460);

  // the ticket booth at the head of the line: a hut with a snowy roof, a lit window and a marquee
  const b = place(1, n), BW = 230, BH = 250, bx = b.x - 140, by = b.y - 24;
  out(blue, (g) => { g.lineWidth = 12; g.lineJoin = 'round'; g.strokeRect(bx - BW / 2, by - BH * .78, BW, BH * .78); g.beginPath(); g.moveTo(bx - BW * .62, by - BH * .76); g.lineTo(bx, by - BH * 1.02); g.lineTo(bx + BW * .62, by - BH * .76); g.closePath(); g.stroke(); });
  out(yel, (g) => { g.fillRect(bx - BW / 2 - 6, by - BH * .78, BW + 12, BH * .78); });
  blue.fillStyle = INK; blue.fillRect(bx - BW / 2, by - BH * .78, BW, BH * .78);
  blue.beginPath(); blue.moveTo(bx - BW * .62, by - BH * .76); blue.lineTo(bx, by - BH * 1.02); blue.lineTo(bx + BW * .62, by - BH * .76); blue.closePath(); blue.fill();
  out(blue, (g) => { g.beginPath(); g.moveTo(bx - BW * .62, by - BH * .76); g.lineTo(bx, by - BH * 1.02); g.lineTo(bx + BW * .62, by - BH * .76); g.lineTo(bx + BW * .5, by - BH * .8); g.lineTo(bx, by - BH * .95); g.lineTo(bx - BW * .5, by - BH * .8); g.closePath(); g.fill(); g.fillRect(bx - BW * .3, by - BH * .58, BW * .6, BH * .3); });
  yel.fillStyle = INK; yel.fillRect(bx - BW * .3, by - BH * .58, BW * .6, BH * .3);
  blue.fillStyle = INK; blue.beginPath(); blue.arc(bx + BW * .05, by - BH * .43, BH * .055, 0, 7); blue.fill(); blue.beginPath(); blue.ellipse(bx + BW * .05, by - BH * .3, BH * .1, BH * .06, 0, Math.PI, 0); blue.fill(); blue.fillRect(bx - BW * .34, by - BH * .29, BW * .68, BH * .04);
  yel.save(); yel.translate(bx, by + 6); yel.scale(1, .28); yel.fillStyle = k.ball(yel, 0, 0, BW, [[0, k.alpha(INK, .6)], [.85, k.alpha(INK, 0)]], 0, 0); yel.beginPath(); yel.ellipse(0, 0, BW * 1.1, BW * 1.1, 0, 0, Math.PI); yel.fill(); yel.restore();
  const mw = 250, mh = 64, mx = bx - mw / 2, my = by - BH * 1.02 - mh - 26;
  out(blue, (g) => g.fillRect(mx - 6, my - 6, mw + 12, mh + 12)); yel.fillStyle = INK; yel.fillRect(mx, my, mw, mh); blue.fillStyle = INK; blue.fillRect(mx + 30, my + mh, 7, 28); blue.fillRect(mx + mw - 37, my + mh, 7, 28);
  for (let i = 0; i < 12; i++) for (const y of [my + 8, my + mh - 8]) { grn.fillStyle = INK; grn.beginPath(); grn.arc(mx + 12 + i * (mw - 24) / 11, y, 3.2, 0, 7); grn.fill(); }
  k.text(grn, 'PLAYOFF TICKETS', mx + mw / 2, my + mh / 2 + 11, { font: 'label', size: 30, align: 'center', color: INK, fit: mw - 34 });

  // the line, from the booth back to us: one fan per place. Shadows first, cast toward us by the glow behind them
  const fans = Array.from({ length: n }, (_, j) => ({ i: j + 1, ...place(j + 1, n) }));
  for (const f of fans) { blue.fillStyle = k.alpha(INK, .32); blue.beginPath(); blue.ellipse(f.x + 50 * f.s, f.y + 26 * f.s, 120 * f.s, 26 * f.s, .12, 0, 7); blue.fill(); }
  const kinds = [{}, { hat: 'hood', wide: 1.1 }, { hat: 'flaps' }, { wide: .9 }, { hat: 'hood' }, { wide: 1.15, hat: 'flaps' }, {}, { hat: 'hood', wide: 1.05 }];
  for (let i = 1; i < n; i++) { const f = fans[i - 1]; blue.fillStyle = INK; const one = fan(blue, f.x, f.y, f.s, kinds[(i - 1) % kinds.length]); out(yel, (g) => g.fill(one.P)); }
  // Green Bay: the back of the line, closest to us, in green and gold, its picket sign up over the right shoulder
  const gb = fans[n - 1], H = HMAN * gb.s, gx = gb.x + drift * .3, gy = gb.y;
  grn.fillStyle = INK; const me = fan(grn, gx, gy, gb.s, { raise: 1, wide: 1.05 });
  const clear = (g) => { g.translate(gx, gy - H / 2); g.scale(1.05, 1.03); g.translate(-gx, -(gy - H / 2)); g.lineWidth = 12; g.stroke(me.P); g.fill(me.P); };
  out(blue, clear); out(yel, clear);
  const gold = (g) => { g.fillRect(gx - .2 * H, gy - .815 * H, .4 * H, .05 * H); g.beginPath(); g.ellipse(gx, gy - .9 * H, .077 * H, .062 * H, 0, 0, 7); g.fill(); g.beginPath(); g.arc(gx, gy - .975 * H, .036 * H, 0, 7); g.fill(); g.save(); g.translate(gx - .06 * H, gy - .79 * H); g.rotate(.18); g.fillRect(-.03 * H, 0, .06 * H, .17 * H); g.restore(); };
  out(grn, gold); yel.fillStyle = INK; gold(yel);
  grn.fillStyle = INK; grn.fillRect(gx - .077 * H, gy - .895 * H, .154 * H, .024 * H);
  // who holds the last spot, and who is next: yellow name tags over their heads
  for (const [f, name, dx] of [[fans[cut - 1], 'SEA', -34], [fans[cut], 'LAR', -6]]) {
    const x = f.x + dx, y = f.y - 1.01 * HMAN * f.s - 14;
    out(blue, (g) => g.fillRect(x - 40, y - 32, 80, 40)); yel.fillStyle = INK; yel.fillRect(x - 36, y - 28, 72, 32);
    k.text(blue, name, x, y - 2, { font: 'label', size: 28, align: 'center', color: INK });
  }
  const SW = 320, SH = 220, sx = gx - .02 * H, sy = gy - 1.42 * H, turn = .05 + .012 * Math.sin(t * .9);
  grn.save(); grn.lineWidth = 15; grn.strokeStyle = INK; grn.beginPath(); grn.moveTo(gx + .27 * H, gy - .98 * H); grn.lineTo(sx + 30, sy + SH / 2 - 4); grn.stroke(); grn.restore();
  for (const g of [blue, grn]) out(g, (q) => { q.translate(sx, sy); q.rotate(turn); q.fillRect(-SW / 2 - 9, -SH / 2 - 9, SW + 18, SH + 18); });
  yel.save(); yel.translate(sx, sy); yel.rotate(turn); yel.fillStyle = k.alpha(INK, .42); yel.fillRect(-SW / 2, -SH / 2, SW, SH); yel.restore();
  blue.save(); blue.translate(sx, sy); blue.rotate(turn); blue.fillStyle = k.alpha(INK, .1); blue.fillRect(-SW / 2, -SH / 2, SW, SH); blue.restore();
  grn.save(); grn.translate(sx, sy); grn.rotate(turn);
  k.text(grn, 'PACKERS', 0, -SH / 2 + 54, { font: 'label', size: 44, align: 'center', color: INK, track: .08 });
  k.text(grn, k.say('{}-{}', wins, losses), 0, SH / 2 - 24, { font: 'number', size: 118, align: 'center', color: INK, fit: SW - 60 });
  grn.restore();

  // the place, knocked out of the sky at the top right
  out(blue, (g) => {
    const big = k.say('{}TH', rank); k.text(g, big, 952, 340, { font: 'number', size: k.fill(big, 600), color: INK, align: 'right' });
    k.text(g, 'IN THE NFC', 948, 428, { font: 'label', size: 72, color: INK, align: 'right', track: .04 });
  });
  // snow, knocked out of every ink
  for (const g of [blue, grn, yel]) out(g, (q) => { for (let i = 0; i < 200; i++) { const r = k.rng(500 + i), x = (r() * 1140 + t * 14 * (r() - .4)) % 1140 - 30, y = (r() * 1500 + t * (30 + r() * 40)) % 1500, rr = 2 + r() * r() * 9; q.beginPath(); q.arc(x, y, rr, 0, 7); q.fill(); } });
}
